// The memory measurement: what it reads of `ps` and of macOS's `footprint`,
// which processes it counts as the app itself, which run it throws away, the
// tables it prints, and its driving of the built app's window through a
// scenario. Its launch and its reading of the memory are the editors'
// measurement's too (`editor-measurement.ts`), which copies neither.
// `memory-measurement.test.ts` holds the cases of the functions,
// `memory-printer.test.ts` the case of the printer a pane runs, and
// `memory.test.ts`, under its variable, the measurement.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { basename, join } from "node:path";
import { startsInBackground } from "../src/main/background";
import { BuiltApp, endNow, formPlanOf, untilGone } from "./built-app";
import { pause, until } from "./waits";
import { git, temporaryRepository } from "./repositories";

/** The pane's process: `SHELL` for the app the measurement starts. */
export const PRINTER = join(__dirname, "fixtures", "printer.sh");

/** 1 MB, as Activity Monitor counts it. */
const MB = 1_048_576;

/** The seconds after a scenario's last step at which a sample is taken. */
const SAMPLE_SECONDS = [20, 25, 30] as const;

/** What a process of the app itself is. `other` is a process below the main process that names no type. */
export type Kind = "main" | "renderer" | "gpu" | "utility" | "daemon" | "other";

const KINDS: readonly Kind[] = ["main", "renderer", "gpu", "utility", "daemon", "other"];

/**
 * Who started the app. `agent`: under `OWLERY_BACKGROUND=1`, with the page
 * told that it has the focus. `person`: as the app ships, with the system's
 * focus.
 */
export type Start = "agent" | "person";

/**
 * `inbox`: the app as it opens, no view opened. `one`: one pane on the
 * stage. `eight-in-turn`: eight panes in two work items, each put in front
 * once, the last one left on the stage. `four`: four panes of one work item
 * side by side. `four-dom`: `four` with WebGL refused to the page's
 * canvases, so that the app's own fallback keeps the DOM renderer.
 * `four-after-eight`: the panes of `eight-in-turn` each shown once, then the
 * four of the second work item side by side. `inbox-after-four`: `four`,
 * then the inbox screen in front. The four scenarios of the Changes tab
 * stand on one work item with one pane, whose branch changes the files of
 * `CHANGED`: `changes-before`, its view with the pane in front and the tab
 * never opened; `changes-open`, the tab in front on the branch, its list
 * scrolled to its end and back to its top; `changes-after`, `changes-open`,
 * then the pane in front again; `changes-press`, each row of `OPENED` in the
 * view's changed files pressed with the pane in front, the pane put in front
 * again after each, and timed.
 */
export const SCENARIOS = ["inbox", "one", "eight-in-turn", "four", "four-dom", "four-after-eight", "inbox-after-four", "changes-before", "changes-open", "changes-after", "changes-press"] as const;
export type Scenario = (typeof SCENARIOS)[number];

/** The scenario that measures the daemon alone, once the app has quit and a check of a pull request keeps the daemon (`memory-stay.ts`). It has no window, so its runs stand in a table of their own. */
export const STAY = "stay";
/** Every scenario `pnpm run measure:memory` can be asked for. */
const MEASURED = [...SCENARIOS, STAY] as const;

export interface ProcessRow {
  pid: number;
  ppid: number;
  command: string;
}

/** The processes `ps -axo pid=,ppid=,command=` printed, one per line. */
export function processRows(text: string): ProcessRow[] {
  return text.split("\n").flatMap((line) => {
    const row = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line);
    return row ? [{ pid: Number(row[1]), ppid: Number(row[2]), command: row[3] as string }] : [];
  });
}

/** Each process's footprint in bytes, by its process id, as `footprint --noCategories -f bytes` printed them. The summary line names no process and is not read. */
export function footprints(text: string): Map<number, number> {
  return new Map([...text.matchAll(/\[(\d+)\]: .*\bFootprint: (\d+) B/g)].map((line) => [Number(line[1]), Number(line[2])]));
}

export interface Split {
  /** The app itself: the main process, every process below it and the daemon. */
  app: { pid: number; kind: Kind }[];
  /** The processes below the daemon, which are the panes' and are summed apart. */
  panes: number[];
}

/** Sorts the listed processes into the app's own and the panes', given the process ids of the app's main process and of its daemon. */
export function splitProcesses(rows: readonly ProcessRow[], main: number, daemon: number): Split {
  const below = (root: number): Set<number> => {
    const found = new Set<number>();
    const walk = (pid: number): void => {
      for (const row of rows) {
        if (row.ppid !== pid || found.has(row.pid)) continue;
        found.add(row.pid);
        walk(row.pid);
      }
    };
    walk(root);
    return found;
  };
  const ofPanes = below(daemon);
  const ofMain = below(main);
  const kindOf = (row: ProcessRow): Kind => {
    if (row.pid === main) return "main";
    if (row.pid === daemon) return "daemon";
    const type = /--type=(\S+)/.exec(row.command)?.[1];
    if (type === "renderer") return "renderer";
    if (type === "gpu-process") return "gpu";
    return type === "utility" ? "utility" : "other";
  };
  const own = rows.filter((row) => row.pid === main || (ofMain.has(row.pid) && !ofPanes.has(row.pid)));
  // A daemon that is no child of this start of the app is the app's all the same.
  const apart = own.some((row) => row.pid === daemon) ? [] : rows.filter((row) => row.pid === daemon);
  return { app: [...own, ...apart].map((row) => ({ pid: row.pid, kind: kindOf(row) })), panes: rows.filter((row) => ofPanes.has(row.pid)).map((row) => row.pid) };
}

export interface Sums {
  /** The sum for the app itself, in bytes. */
  app: number;
  /** The sum for the panes' processes, in bytes. */
  panes: number;
  /** The app itself by the kind of its processes, in bytes. */
  byKind: Record<Kind, number>;
}

/** Which of the app's processes `footprint` gave no number for, as the sentence `measure` fails the launch with, or null where it read them all. A sum without one of them is not the app's. */
export function unread(split: Split, bytes: ReadonlyMap<number, number>): string | null {
  const missing = split.app.filter((process) => !bytes.has(process.pid));
  if (missing.length === 0) return null;
  return `\`footprint\` gave no number for ${missing.map((process) => `the ${process.kind} process ${process.pid}`).join(", ")}, so the sum is not the app's. The measurement is macOS's.`;
}

/** The sums of one reading. A pane's process that ended before `footprint` read it has no number and adds none; `unread` names a process of the app that has none. */
export function sums(split: Split, bytes: ReadonlyMap<number, number>): Sums {
  const byKind: Record<Kind, number> = { main: 0, renderer: 0, gpu: 0, utility: 0, daemon: 0, other: 0 };
  for (const { pid, kind } of split.app) byKind[kind] += bytes.get(pid) ?? 0;
  return { app: KINDS.reduce((sum, kind) => sum + byKind[kind], 0), panes: split.panes.reduce((sum, pid) => sum + (bytes.get(pid) ?? 0), 0), byKind };
}

/** What the page said of itself while a sample was taken. */
export interface PageRead {
  visibility: string;
  focused: boolean;
  /** The frames the page drew in one second. */
  frames: number;
  /** The terminals the page holds, and how many of them are displayed. */
  terminals: number;
  displayed: number;
  canvases: number;
}

export interface Sample extends Sums, PageRead {
  /** The seconds after the scenario's last step. */
  at: number;
  /** The machine's load average over the last minute when the sample was taken, as `os.loadavg` gives it. */
  load: number;
}

/**
 * Why a run is thrown away, or null where it is kept. A page that is hidden
 * or draws no frame is a window that draws nothing, which holds less than
 * half of what a drawing one holds, so no sample of such a run is published.
 * An agent's run emulates the focus, so only a person's run is read for it.
 */
export function thrownAway(samples: readonly Sample[], start: Start): string | null {
  if (samples.length === 0) return "the run took no sample";
  for (const sample of samples) {
    if (sample.visibility !== "visible") return `the page was ${sample.visibility} at ${sample.at} s`;
    if (sample.frames === 0) return `the page drew no frame at ${sample.at} s`;
    if (start === "person" && !sample.focused) return `the window did not have the focus at ${sample.at} s`;
  }
  return null;
}

/** The kind of start a run of the measurement makes: the app reads the same switch. */
export function startOf(env: NodeJS.ProcessEnv): Start {
  return startsInBackground(env) ? "agent" : "person";
}

/**
 * The scenarios to measure and how many launches each gets, as the
 * environment names them: `OWLERY_MEMORY_SCENARIOS`, the scenarios' names
 * with commas between, and `OWLERY_MEMORY_RUNS`. Absent, every scenario is
 * measured three times.
 */
export function planOf(env: NodeJS.ProcessEnv): { scenarios: (typeof MEASURED)[number][]; runs: number } {
  const names = env.OWLERY_MEMORY_SCENARIOS === undefined ? [...MEASURED] : env.OWLERY_MEMORY_SCENARIOS.split(",").map((name) => name.trim());
  const unknown = names.find((name) => !MEASURED.includes(name as Scenario));
  if (unknown !== undefined) throw new Error(`OWLERY_MEMORY_SCENARIOS names "${unknown}". The scenarios are ${MEASURED.join(", ")}.`);
  const runs = env.OWLERY_MEMORY_RUNS ?? "3";
  if (!/^[1-9]\d*$/.test(runs)) throw new Error(`OWLERY_MEMORY_RUNS is "${runs}". It is a whole number above zero.`);
  return { scenarios: names as (typeof MEASURED)[number][], runs: Number(runs) };
}

/** What the window measured at a run's last sample, in pixels of the page's layout. */
export interface Layout {
  /** The window's width and height, and the stage's. A stage that is not displayed is 0 by 0. */
  window: [number, number];
  stage: [number, number];
  /** The width and height of the element each terminal on the stage is fitted to, in the tabs' order. */
  terminals: [number, number][];
  /** The columns and rows the strip under the stage names: those of the terminal in front. Empty where no terminal is. */
  size: string;
  /** The device's pixels to one pixel of the layout. */
  scale: number;
}

/** What a scenario of the Changes tab read of the tab. */
export interface ChangesRead {
  /** At the last sample: the files the tab lists, those it holds a drawing of, and the lines those drawings hold. */
  files: number;
  drawings: number;
  lines: number;
  /** The longest task of the page's thread while the tab opened and was scrolled, in ms; 0 where none took 50 ms or more, and null where the scenario did not open the tab so. */
  longestTask: number | null;
  /** Each file whose row was pressed, by its changed lines, with the ms from the press to its first drawn lines. */
  opened: { lines: number; ms: number }[];
}

/** One launch of the app for one scenario, and what was read of it. */
export interface Run {
  scenario: Scenario;
  run: number;
  start: Start;
  samples: Sample[];
  layout: Layout;
  /** What a scenario of the Changes tab read of it; no other scenario reads it. */
  changes?: ChangesRead;
}

/** The line over the tables: the day, the versions, and the commit of the tree the app was built from. */
export function heading(day: { date: string; macos: string; electron: string; xterm: string }, tree: { commit: string; changed: boolean }): string {
  return `Measured ${day.date} on macOS ${day.macos}, Electron ${day.electron}, xterm.js ${day.xterm}, at commit ${tree.commit}${tree.changed ? " with changes under apps/desktop that are not committed" : ""}.`;
}

/** The commit the tree stands at, and whether the app's folder holds changes that commit does not. */
export function treeNow(): { commit: string; changed: boolean } {
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: join(__dirname, ".."), encoding: "utf8" }).trim();
  return { commit: git("rev-parse", "--short", "HEAD"), changed: git("status", "--porcelain", "--", ".") !== "" };
}

/**
 * What the measurement prints: one row per run with its samples and the
 * machine's load average at each, one row per run with its last sample by
 * the kind of its processes, one row per run with the sizes of the window
 * and of the terminals on its stage, one row per run of the Changes tab with
 * what it read of the tab, and what the words of the tables mean. A run that is thrown away has one row, which
 * says why and holds no number.
 */
export function tables(runs: readonly Run[]): string {
  const mb = (bytes: number): string => (bytes / MB).toFixed(1);
  const each = (samples: readonly Sample[], cell: (sample: Sample) => string | number): string => samples.map(cell).join(" / ");
  const row = (cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
  const kept = runs.filter((run) => thrownAway(run.samples, run.start) === null);
  const last = SAMPLE_SECONDS[SAMPLE_SECONDS.length - 1];
  return [
    row(["Scenario", "Run", "Start", `App itself, MB, at ${SAMPLE_SECONDS.map((seconds) => `${seconds} s`).join(" / ")}`, "Highest, MB", "Panes' processes, MB", "Terminals", "Displayed", "Canvases", "Frames a second", "Load average, 1 min"]),
    "|---|---|---|---|---|---|---|---|---|---|---|",
    ...runs.map(({ scenario, run, start, samples }) => {
      const why = thrownAway(samples, start);
      if (why !== null) return `| ${scenario} | ${run} | ${start} | thrown away: ${why} | | | | | | | |`;
      return row([
        scenario,
        run,
        start,
        each(samples, (sample) => mb(sample.app)),
        mb(Math.max(...samples.map((sample) => sample.app))),
        each(samples, (sample) => mb(sample.panes)),
        each(samples, (sample) => sample.terminals),
        each(samples, (sample) => sample.displayed),
        each(samples, (sample) => sample.canvases),
        each(samples, (sample) => sample.frames),
        each(samples, (sample) => sample.load.toFixed(2)),
      ]);
    }),
    "",
    row(["Scenario", "Run", "Main", "Renderer", "GPU", "Utility", "Daemon", "Other", `App itself, MB, at ${last} s`]),
    "|---|---|---|---|---|---|---|---|---|",
    ...kept.map(({ scenario, run, samples }) => {
      const sample = samples[samples.length - 1] as Sample;
      return row([scenario, run, ...KINDS.map((kind) => mb(sample.byKind[kind])), mb(sample.app)]);
    }),
    "",
    row(["Scenario", "Run", "Window, px", "Stage, px", "Each terminal on the stage, px", "Columns \u00d7 rows of the terminal in front", "Device pixels to a px"]),
    "|---|---|---|---|---|---|---|",
    ...kept.map(({ scenario, run, layout }) => {
      const by = ([width, height]: [number, number]): string => `${width} by ${height}`;
      return row([scenario, run, by(layout.window), by(layout.stage), layout.terminals.map(by).join(", ") || "none", layout.size || "none", layout.scale]);
    }),
    ...changesTable(kept),
    "",
    "A start `agent` is made under `OWLERY_BACKGROUND=1`, with the page told that it has the focus. A start `person` is the app as it ships, with the system's focus.",
    "1 MB is 1,048,576 bytes. The app itself is the main process, every process below it and the daemon. The panes' processes are the ones below the daemon.",
    "A px is a pixel of the page's layout. A terminal's size is that of the element it is fitted to.",
  ].join("\n");
}

/** The table of the Changes tab's runs among the kept ones, with what its words mean under it and a blank line before it, or nothing where no kept run is the tab's. */
function changesTable(kept: readonly Run[]): string[] {
  const read = kept.flatMap(({ scenario, run, changes }) => (changes === undefined ? [] : [{ scenario, run, changes }]));
  if (read.length === 0) return [];
  const task = (ms: number | null): string => (ms === null ? "not read" : ms === 0 ? "none of 50 or more" : ms.toFixed(0));
  const opened = (files: ChangesRead["opened"]): string => files.map((file) => `${file.lines.toLocaleString("en-US")} lines: ${file.ms.toFixed(0)}`).join("; ") || "none pressed";
  return [
    "",
    "| Scenario | Run | Files in the tab | Files drawn | Lines drawn | Longest task of the page, ms | From the press of a file's row to its first drawn lines, ms |",
    "|---|---|---|---|---|---|---|",
    ...read.map(({ scenario, run, changes }) => `| ${[scenario, run, changes.files, changes.drawings, changes.lines, task(changes.longestTask), opened(changes.opened)].join(" | ")} |`),
    "",
    "The longest task is the longest the page's thread ran without a break while the tab opened and was scrolled to its end and back, as the page's `longtask` entries give it, which name a task of 50 ms or more. A file's time runs from the press of its row in the view's changed files to the frame in which its first lines stand in the page.",
  ];
}

/** Every process the system lists, as `ps` printed it. */
export function listed(): ProcessRow[] {
  return processRows(execFileSync("ps", ["-axo", "pid=,ppid=,command="], { encoding: "utf8", maxBuffer: 64 * MB }));
}

/** Each process's footprint in bytes, by its process id, as `footprint` read it. */
export function footprintsOf(pids: readonly number[]): Map<number, number> {
  try {
    return footprints(execFileSync("footprint", ["--noCategories", "-f", "bytes", ...pids.map(String)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch (error) {
    // It exits with an error where a process ended before it was read, and has printed the others.
    return footprints(String((error as { stdout?: unknown }).stdout ?? ""));
  }
}

/** Read in the page: what it says of itself, and how many frames it draws in the second that starts at the call. */
const PAGE_READ = `(async () => {
  const frames = await new Promise((resolve) => {
    let drawn = 0;
    const began = performance.now();
    // A hidden page is given no frame, so a timer ends the count as well.
    const late = setTimeout(() => resolve(drawn), 2000);
    const frame = () => {
      if (performance.now() - began >= 1000) {
        clearTimeout(late);
        resolve(drawn);
        return;
      }
      drawn += 1;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const terminals = [...document.querySelectorAll("#stage .xterm")];
  return {
    visibility: document.visibilityState,
    focused: document.hasFocus(),
    frames,
    terminals: terminals.length,
    displayed: terminals.filter((terminal) => terminal.getClientRects().length > 0).length,
    canvases: document.querySelectorAll("#stage canvas").length,
  };
})()`;

/** Read in the page at a run's last sample: the sizes of the window, of the stage and of the element each terminal on the stage is fitted to. */
const LAYOUT_READ = `(() => {
  const size = (element) => { const box = element.getBoundingClientRect(); return [Math.round(box.width * 10) / 10, Math.round(box.height * 10) / 10]; };
  const stage = document.getElementById("stage");
  const shown = [...stage.querySelectorAll(".pane:not([hidden])")].filter((pane) => pane.getClientRects().length > 0);
  shown.sort((a, b) => Number(a.dataset.tile) - Number(b.dataset.tile));
  return {
    window: [window.innerWidth, window.innerHeight],
    stage: size(stage),
    terminals: shown.map(size),
    size: shown.length > 0 ? document.getElementById("strip-size").textContent : "",
    scale: window.devicePixelRatio,
  };
})()`;

/** Refuses WebGL to every canvas the page makes from here on, so a terminal made after it keeps the DOM renderer through the app's own fallback. */
const REFUSE_WEBGL = `(() => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return String(kind).startsWith("webgl") ? null : real.call(this, kind, ...rest); };
})()`;

/** The pane processes the daemon runs now: the printers, without the `sleep` each starts between its lines. The editors' typed run reads its scene's pane with it after each item (`editor-typed.test.ts`). */
export function printers(main: number, daemon: number): number[] {
  const rows = listed();
  const below = new Set(splitProcesses(rows, main, daemon).panes);
  return rows.filter((row) => below.has(row.pid) && row.command.includes(PRINTER)).map((row) => row.pid);
}

async function untilPrinters(main: number, daemon: number, count: number): Promise<void> {
  await until(() => (printers(main, daemon).length === count ? true : undefined), `the scenario's ${count} panes' processes`, { poll: 100, fails: () => `the daemon runs ${printers(main, daemon).length} of the panes' processes, and the scenario has ${count}` });
}

/** Types `text` into a field of the form in place of what it holds: the form keeps the repository of the last work item. */
async function fill(app: BuiltApp, id: string, text: string): Promise<void> {
  await app.click(`#${id}`);
  await app.evaluate(`document.getElementById(${JSON.stringify(id)}).select()`);
  await app.type(`#${id}`, text);
}

/** Waits for the view to show `tabs` tabs, the last of them in front with the one terminal that is displayed. */
function untilInFront(app: BuiltApp, tabs: number): Promise<void> {
  return app.until(
    `!document.getElementById("work-item-view").hidden && document.querySelectorAll("#tabs .tab").length === ${tabs} && document.querySelector("#tabs .tab:last-child").classList.contains("active") && [...document.querySelectorAll("#stage .xterm")].filter((terminal) => terminal.getClientRects().length > 0).length === 1`,
    `${tabs} tabs with the last one's terminal in front`,
  );
}

/** Makes a work item with one shell pane through the "New work item" form, as `korean-pane.ts#openReceiverPane` makes one. Its pane is in front when it returns. */
async function openWorkItem(app: BuiltApp, repo: string, title: string): Promise<void> {
  await app.click("#new-work-item");
  await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
  await fill(app, "work-item-repo", repo);
  await fill(app, "work-item-title", title);
  // The kind's menu is the system's own, which the debugging port does not reach, so the choice is set on the field.
  await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
  // Create creates nothing before the form shows the plan of its folder. The press waits for the plan of the name typed (`built-app.ts#formPlanOf`).
  await app.until(formPlanOf(title), `the plan of the folder for ${title}`);
  await app.click("#work-item-create");
  try {
    await untilInFront(app, 1);
  } catch (error) {
    const refused = await app.evaluate<string>(`document.getElementById("work-item-error").textContent`);
    throw new Error(`${(error as Error).message}; the form says: ${refused || "nothing"}`);
  }
}

/** Starts one more shell pane in the view on screen with the view head's own button. The window puts a pane it starts in front. */
async function addPane(app: BuiltApp, tabs: number): Promise<void> {
  // The head names its buttons by the labels the daemon sent, which the form's menu holds by kind.
  const place = await app.evaluate<number>(
    `(() => { const label = "+ " + document.querySelector('#work-item-kind option[value="shell"]').textContent; return [...document.querySelectorAll("#pane-buttons button")].findIndex((button) => button.textContent === label) + 1; })()`,
  );
  if (place === 0) throw new Error("the view's head has no button for a shell pane");
  await app.click(`#pane-buttons button:nth-child(${place})`);
  await untilInFront(app, tabs);
}

/** The repository a launch makes its work items from, and the folder their worktrees stand in. */
export type Repository = Pick<ReturnType<typeof temporaryRepository>, "repo" | "root">;

/** A scenario's steps on the window as it opened, answered with the count of panes they leave running. `started` waits until the daemon runs that many panes' processes. */
export type Step = (app: BuiltApp, repository: Repository, started: (panes: number) => Promise<void>) => Promise<number>;

/** Makes `items` work items of four shell panes each, every pane in front once, as it starts. The last one is left on the stage. */
async function fourPanesEach(app: BuiltApp, repo: string, started: (panes: number) => Promise<void>, items: number): Promise<number> {
  for (let item = 0; item < items; item += 1) {
    await openWorkItem(app, repo, `Memory ${item + 1}`);
    await started(item * 4 + 1);
    for (const tab of [2, 3, 4]) {
      await addPane(app, tab);
      await started(item * 4 + tab);
    }
  }
  return items * 4;
}

/** Presses "Side by side" in the view on screen, and waits for its four panes as tiles, each with a terminal that is displayed. */
async function sideBySide(app: BuiltApp): Promise<void> {
  await app.click("#side-by-side");
  await app.until(
    `document.getElementById("side-by-side").getAttribute("aria-pressed") === "true" && document.getElementById("stage").dataset.tiles === "4" && [...document.querySelectorAll("#stage .xterm")].filter((terminal) => terminal.getClientRects().length > 0).length === 4`,
    "four terminals side by side",
  );
}

const four: Step = async (app, { repo }, started) => {
  const panes = await fourPanesEach(app, repo, started, 1);
  await sideBySide(app);
  return panes;
};

/** Each scenario's steps on the window as it opened. The editors' measurement (`editor-measurement.ts`) takes `one` and `four` from here. */
export const STEPS: Record<Scenario, Step> = {
  inbox: async () => 0,
  one: async (app, { repo }, started) => {
    await openWorkItem(app, repo, "Memory 1");
    await started(1);
    return 1;
  },
  "eight-in-turn": (app, { repo }, started) => fourPanesEach(app, repo, started, 2),
  four,
  "four-dom": async (app, repo, started) => {
    // No terminal is made before a pane comes onto the stage, so every terminal of the run is made after this.
    await app.evaluate(REFUSE_WEBGL);
    return four(app, repo, started);
  },
  "four-after-eight": async (app, { repo }, started) => {
    const panes = await fourPanesEach(app, repo, started, 2);
    await sideBySide(app);
    return panes;
  },
  "inbox-after-four": async (app, repository, started) => {
    const panes = await four(app, repository, started);
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false && document.getElementById("work-item-view").hidden`, "the inbox screen in front");
    return panes;
  },
  "changes-before": async (app, repository, started) => {
    await changedWorkItem(app, repository, started);
    return 1;
  },
  "changes-open": async (app, repository, started) => {
    await changedWorkItem(app, repository, started);
    await openAndScroll(app);
    return 1;
  },
  "changes-after": async (app, repository, started) => {
    await changedWorkItem(app, repository, started);
    await openAndScroll(app);
    await paneInFront(app);
    return 1;
  },
  "changes-press": async (app, repository, started) => {
    await changedWorkItem(app, repository, started);
    const opened: ChangesRead["opened"] = [];
    for (const lines of OPENED) {
      opened.push({ lines, ms: await pressed(app, openedPath(lines)) });
      await paneInFront(app);
    }
    await app.evaluate(`window.owleryChanges = { longestTask: null, ...window.owleryChanges, opened: ${JSON.stringify(opened)} }`);
    return 1;
  },
};

/** How many small files the branch of the Changes tab's scenarios adds, as acceptance row 12 of #62 has a branch of 2,000 files. */
const MANY = 2000;
/** The file of that branch whose diff passes the daemon's bound on a file's diff, of 2 MiB: 22,000 lines of 100 bytes. */
const BIG = "zz-big.txt";
/** The changed lines of the files whose rows `changes-press` presses, as acceptance row 15 of #62 names them. */
export const OPENED = [1000, 10000] as const;
/** A pressed file's path: it stands before the small files by its bytes, so the view's changed files, which list the first 50 by path, hold its row. */
const openedPath = (lines: number): string => `a-${String(lines)}.txt`;
/** The files the branch of the Changes tab's scenarios changes: the pressed ones, the small ones under `many/`, and the one too large to draw. */
export const CHANGED = OPENED.length + MANY + 1;

/** The row of a file in the view's changed files, which opens the Changes tab on the branch at that file. */
const fileRow = (path: string): string => `button.open[title=${JSON.stringify(`Show ${path} in the Changes tab, in the branch's changes`)}]`;

/**
 * Makes the work item of the Changes tab's scenarios through the form, with
 * its one pane in front, and commits in its worktree the files of `CHANGED`,
 * so the daemon makes its branch at that commit. It returns once the view's
 * changed files hold the rows of `OPENED`.
 */
async function changedWorkItem(app: BuiltApp, { repo, root }: Repository, started: (panes: number) => Promise<void>): Promise<void> {
  await openWorkItem(app, repo, "Memory changes");
  await started(1);
  const folder = join(root, basename(repo));
  const [worktree] = readdirSync(folder);
  if (worktree === undefined || readdirSync(folder).length !== 1) throw new Error(`${folder} holds ${readdirSync(folder).length} worktrees, and the scenario made one`);
  const at = join(folder, worktree);
  for (const lines of OPENED) writeFileSync(join(at, openedPath(lines)), Array.from({ length: lines }, (_, line) => `line ${String(line + 1)} of a file the scenario presses\n`).join(""));
  mkdirSync(join(at, "many"));
  for (let file = 0; file < MANY; file += 1) writeFileSync(join(at, "many", `file-${String(file).padStart(4, "0")}.txt`), `line one of ${String(file)}\nline two\nline three\n`);
  writeFileSync(join(at, BIG), `${"x".repeat(99)}\n`.repeat(22_000));
  git(at, "add", "--all");
  git(at, "commit", "--quiet", "-m", "feat: add the files the Changes tab's scenarios read");
  // Longer than `STATE_MS`: the commit holds `MANY` files and one of 22 000 lines, which the daemon reads before the view lists them. Only `pnpm run measure:memory` runs it: its Changes scenarios took 36 to 58 s a case on the owner's Mac on 2026-12-07, launch and samples among them, and no run has timed the wait alone.
  await app.until(OPENED.map((lines) => `document.querySelector(${JSON.stringify(fileRow(openedPath(lines)))})`).join(" && "), "the rows of the pressed files in the view's changed files", 60_000);
}

/** Puts the pane's tab in front, which lets the Changes tab go, and waits until the tab's place is empty. */
async function paneInFront(app: BuiltApp): Promise<void> {
  await app.click("#tabs .tab .label");
  await app.until(`document.getElementById("changes").hidden && document.getElementById("changes").childElementCount === 0 && !document.getElementById("stage").hidden`, "the pane in front, with the Changes tab let go");
}

/**
 * Puts the Changes tab in front on the branch, scrolls its list to its end
 * and back to its top a screen at a time, two frames after each step, as a
 * person scrolls it, and waits until the first file's lines are drawn again.
 * The page notes the longest task of its thread from before the press to
 * that last wait.
 */
async function openAndScroll(app: BuiltApp): Promise<void> {
  await app.evaluate(`(() => { window.owleryChanges = { longestTask: 0, opened: [] }; window.owleryLongTasks = new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.owleryChanges.longestTask = Math.max(window.owleryChanges.longestTask, entry.duration); }); window.owleryLongTasks.observe({ type: "longtask" }); })()`);
  await app.click("#place-tabs .tab.changes .label");
  const first = `document.querySelector('#changes [data-path="${openedPath(OPENED[0])}"] .cm-line')`;
  // Longer than `STATE_MS`, for the list of `MANY` files and more, as the wait for the view's rows above. Only `pnpm run measure:memory` runs it: its Changes scenarios took 36 to 58 s a case on the owner's Mac on 2026-12-07, launch and samples among them, and no run has timed the wait alone.
  await app.until(`document.querySelectorAll("#changes .file-head").length === ${String(CHANGED)} && ${first}`, "the Changes tab with its list and its first file drawn", 60_000);
  await app.evaluate(`(async () => {
    const changes = document.getElementById("changes");
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
    while (changes.scrollTop + changes.clientHeight < changes.scrollHeight - 1) { changes.scrollTop += changes.clientHeight; await frame(); await frame(); }
    while (changes.scrollTop > 0) { changes.scrollTop -= changes.clientHeight; await frame(); await frame(); }
  })()`);
  await app.until(first, "the first file drawn again at the top");
  await app.evaluate(`(() => { for (const entry of window.owleryLongTasks.takeRecords()) window.owleryChanges.longestTask = Math.max(window.owleryChanges.longestTask, entry.duration); window.owleryLongTasks.disconnect(); })()`);
}

/** Presses the row of `path` in the view's changed files with the pane in front, and answers the ms from the press to the frame in which the file's first lines stand in the Changes tab. */
async function pressed(app: BuiltApp, path: string): Promise<number> {
  await app.evaluate(`(() => {
    const row = ${JSON.stringify(fileRow(path))};
    const lines = ${JSON.stringify(`#changes [data-path="${path}"] .cm-line`)};
    window.owleryOpen = { began: null, drawn: null };
    const press = (event) => { if (event.target.closest(row)) { window.owleryOpen.began = performance.now(); document.removeEventListener("click", press, true); requestAnimationFrame(look); } };
    const look = () => { if (document.querySelector(lines)) window.owleryOpen.drawn = performance.now(); else requestAnimationFrame(look); };
    document.addEventListener("click", press, true);
  })()`);
  await app.click(fileRow(path));
  // Longer than `STATE_MS`: a pressed file holds as many lines as `OPENED` gives it, which the daemon reads and the tab draws. Only `pnpm run measure:memory` runs it: its Changes scenarios took 36 to 58 s a case on the owner's Mac on 2026-12-07, launch and samples among them, and no run has timed the wait alone.
  await app.until(`window.owleryOpen.drawn !== null`, `the first lines of ${path} in the Changes tab`, 60_000);
  return app.evaluate<number>(`window.owleryOpen.drawn - window.owleryOpen.began`);
}

/** Read in the page at a run's last sample of a scenario of the Changes tab: what the tab holds, and what its steps noted. */
const CHANGES_READ = `(() => {
  const changes = document.getElementById("changes");
  const noted = window.owleryChanges ?? { longestTask: null, opened: [] };
  return { files: changes.querySelectorAll(".file-head").length, drawings: changes.querySelectorAll(".cm-editor").length, lines: changes.querySelectorAll(".cm-line").length, longestTask: noted.longestTask, opened: noted.opened };
})()`;

/** What a launch came to: the run, and the processes that were still there after the app was stopped, which were then killed. */
export interface Measured extends Run {
  left: number[];
}

/**
 * One launch of the built app for one scenario: it starts the app with a user
 * data folder, a repository and a worktrees folder of its own, takes the
 * scenario's steps through the window's controls, samples, stops the app and
 * the daemon, and removes the folders. The run's app (`run-app.ts`) is built by the caller.
 */
export async function measure(scenario: Scenario, run: number, start: Start): Promise<Measured> {
  const changesRead = async (app: BuiltApp): Promise<ChangesRead | undefined> => (scenario.startsWith("changes-") ? app.evaluate<ChangesRead>(CHANGES_READ) : undefined);
  const { samples, layout, left, read } = await launch(STEPS[scenario], start, changesRead);
  return { scenario, run, start, samples, layout, left, ...(read === undefined ? {} : { changes: read }) };
}

/** What one launch read: its samples and its layout, what its caller read after the last sample, and the processes that were still there after the app was stopped, which were then killed. */
export interface Launched<T> {
  samples: Sample[];
  layout: Layout;
  read: T | undefined;
  left: number[];
}

/**
 * One launch of the built app with `steps`, as `measure` makes one for a
 * scenario of its own and the editors' measurement for each of its
 * scenarios: the start, the steps, the samples at the seconds `at` names,
 * `SAMPLE_SECONDS` unless the caller names others, the layout, then `after`,
 * given the app and its daemon's process id, then the stop, with the app, its
 * daemon and the panes' processes ended and the launch's folders removed
 * where a person stops the run with Ctrl-C. The editors' Korean replay and
 * typed run name no second, and take no sample, and neither does the
 * measurement of a daemon that stays (`memory-stay.ts`), which has `after` quit
 * the app and reads the daemon there. `given` gives the further options of the
 * app's start, from the launch's repository.
 */
export async function launch<T>(steps: Step, start: Start, after: (app: BuiltApp, daemon: number) => Promise<T | undefined>, at: readonly number[] = SAMPLE_SECONDS, given: (repository: Repository) => Parameters<typeof BuiltApp.start>[1] = () => ({})): Promise<Launched<T>> {
  const repository = temporaryRepository("memory");
  let panes: number[] = [];
  let app: BuiltApp | undefined;
  let daemon: number | undefined;
  // A person stops the run with Ctrl-C, which no `finally` outlives. The daemon is no child of the run, so it is ended here.
  const end = (): void => {
    app?.stopNow();
    endNow(panes, 2_000);
    repository.remove();
  };
  const interrupted = (): void => {
    end();
    process.exit(130);
  };
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(signal, interrupted);
  process.once("exit", end);
  const samples: Sample[] = [];
  let layout: Layout = { window: [0, 0], stage: [0, 0], terminals: [], size: "", scale: 0 };
  let left: number[] = [];
  let read: T | undefined;
  try {
    app = await BuiltApp.start({ SHELL: PRINTER, OWLERY_WORKTREES: repository.root }, { keepBackground: start === "person", ...given(repository) });
    const started = app;
    // An agent's start has no focus of the system's, and its page may be hidden and draw nothing until it is told that it has the focus.
    if (start === "agent") await started.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await started.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    const serving = started.daemonPid();
    if (serving === undefined) throw new Error("the daemon wrote no process id");
    daemon = serving;
    const count = await steps(started, repository, (running) => untilPrinters(started.pid, serving, running));
    const began = Date.now();
    for (const second of at) {
      // A wait that measures time on purpose: each sample is read at its second after the scenario's panes all ran.
      await pause(Math.max(0, began + second * 1000 - Date.now()), "the second of the sample after the panes ran");
      // The page counts its frames over the second in which the processes are read.
      const page = started.evaluate<PageRead>(PAGE_READ);
      const split = splitProcesses(listed(), started.pid, serving);
      panes = split.panes;
      const bytes = footprintsOf([...split.app.map((process) => process.pid), ...split.panes]);
      const missing = unread(split, bytes);
      if (missing !== null) throw new Error(missing);
      samples.push({ at: second, load: loadavg()[0] ?? 0, ...sums(split, bytes), ...(await page) });
    }
    layout = await started.evaluate<Layout>(LAYOUT_READ);
    read = await after(started, serving);
    const running = printers(started.pid, serving).length;
    if (running !== count) throw new Error(`${running} of the scenario's ${count} panes still printed at the last sample`);
  } finally {
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.off(signal, interrupted);
    process.off("exit", end);
    // The panes' processes as they are now, so a run that failed before its first sample leaves none either.
    if (app && daemon !== undefined) panes = splitProcesses(listed(), app.pid, daemon).panes;
    // A bound shorter than `STATE_MS` whose fact is the wait running out: the panes' processes left after 5 s are killed below.
    left = [...((await app?.stop()) ?? []), ...(await untilGone(panes, 5_000))];
    endNow(left, 2_000);
    repository.remove();
  }
  return { samples, layout, read, left };
}
