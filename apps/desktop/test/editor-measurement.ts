// The measurement of a file opened in the window's editor, for each
// candidate of `editor-candidates.ts` (#1082): its scenarios, the plan the
// environment names, the steps that draw a file in the built app's page,
// the readings of each launch, and the tables it prints. A launch, its
// samples and its reading of the memory are `memory.ts`'s, which this module
// calls and copies none of. `editor-measurement-plan.test.ts` holds the cases
// of the functions, and `editor-measurement.test.ts`, under its variable,
// the measurement.
import type { BuiltApp } from "./built-app";
import { type BundledFile, bundleName, CANDIDATES, type Candidate, type CandidateName, type Setup } from "./editor-candidates";
import { footprintsOf, launch, listed, type Sample, type Start, STEPS, type Step, splitProcesses, sums, thrownAway, unread } from "./memory";
import { pause } from "./waits";

/**
 * The scenarios a component is measured in, each a launch on one work item
 * with one shell pane, its file drawn in the place of the Changes tab.
 * `loaded`: the component's files loaded in the page and no file drawn.
 * `open`: a file of 1,000 lines drawn at its first line, then a second one.
 * `open-long`: a file of 10,000 lines drawn at line 5,000 with that line
 * marked, then a second one. `editable`: `open`, with typing, undo and the
 * component's own keys on. `coloured`: `open` on a TypeScript file with its
 * syntax coloured. `after`: `open`, then the drawing let go.
 */
export const COMPONENT_SCENARIOS = ["loaded", "open", "open-long", "editable", "coloured", "after"] as const;
export type ComponentScenario = (typeof COMPONENT_SCENARIOS)[number];

/** Every scenario: `before`, the place of the Changes tab given to the harness and no component loaded, and `four`, the reference scene of `memory.ts`, which load no component, and the component's own. */
export const EDITOR_SCENARIOS = ["before", "four", ...COMPONENT_SCENARIOS] as const;
export type EditorScenario = (typeof EDITOR_SCENARIOS)[number];

/** The bundle each component scenario loads. */
const SETUP: Record<ComponentScenario, Setup> = { loaded: "plain", open: "plain", "open-long": "plain", editable: "editable", coloured: "coloured", after: "plain" };

/** Whether the run measures: `pnpm run measure:editors` sets the variable. Without it the measurement's file starts no app and fetches no package. */
export function measuring(env: NodeJS.ProcessEnv): boolean {
  return env.OWLERY_MEASURE_EDITORS === "1";
}

/** The name `OWLERY_EDITOR_SCENARIOS` takes for the Korean replay of `editor-korean.ts`, which is no scenario of the memory: one launch for each component, which takes no sample and which `OWLERY_EDITOR_RUNS` does not repeat. */
export const KOREAN = "korean";

/**
 * The scenarios to measure and the launches each gets, as the environment
 * names them: `OWLERY_EDITOR_SCENARIOS`, the scenarios' names with commas
 * between, and `OWLERY_EDITOR_RUNS`. Absent, every scenario gets three. A
 * component scenario gets that many launches for each component. `korean`
 * says whether the Korean replay runs: where the variable is absent or names
 * `KOREAN`.
 */
export function planOf(env: NodeJS.ProcessEnv): { scenarios: EditorScenario[]; runs: number; korean: boolean } {
  const names = env.OWLERY_EDITOR_SCENARIOS === undefined ? [...EDITOR_SCENARIOS, KOREAN] : env.OWLERY_EDITOR_SCENARIOS.split(",").map((name) => name.trim());
  const unknown = names.find((name) => name !== KOREAN && !EDITOR_SCENARIOS.includes(name as EditorScenario));
  if (unknown !== undefined) throw new Error(`OWLERY_EDITOR_SCENARIOS names "${unknown}". The scenarios are ${EDITOR_SCENARIOS.join(", ")}, and ${KOREAN} names the Korean replay.`);
  const runs = env.OWLERY_EDITOR_RUNS ?? "3";
  if (!/^[1-9]\d*$/.test(runs)) throw new Error(`OWLERY_EDITOR_RUNS is "${runs}". It is a whole number above zero.`);
  return { scenarios: names.filter((name): name is EditorScenario => name !== KOREAN), runs: Number(runs), korean: names.includes(KOREAN) };
}

/** One launch to make: its scenario, its component, none for a scenario that loads none, and its run. */
export interface Launch {
  scenario: EditorScenario;
  candidate: CandidateName | null;
  run: number;
}

const isComponent = (scenario: EditorScenario): scenario is ComponentScenario => (COMPONENT_SCENARIOS as readonly string[]).includes(scenario);

/** The launches of a run, none where the run does not measure: each scenario in turn, and inside it each run with both components one after the other, so the machine's drift over a scenario falls on both alike. */
export function launchesOf(env: NodeJS.ProcessEnv): Launch[] {
  if (!measuring(env)) return [];
  const { scenarios, runs } = planOf(env);
  return scenarios.flatMap((scenario) =>
    Array.from({ length: runs }, (_, index) => index + 1).flatMap((run): Launch[] => (isComponent(scenario) ? CANDIDATES.map((candidate) => ({ scenario, candidate: candidate.name, run })) : [{ scenario, candidate: null, run }])),
  );
}

/** A file handed to a component: its text, the line shown, whether that line is marked, and the text of that line, by which the harness sees it drawn. */
export interface OpenedFile {
  text: string;
  line: number;
  mark: boolean;
  expected: string;
}

/** A file of `lines` lines whose every line names its number and which of the launch's files it is, so that the line shown is the one line with its text. `typescript` writes a TypeScript module, five lines to each interface and function. */
export function fileOf(lines: number, which: "first" | "second", line: number, mark: boolean, typescript: boolean): OpenedFile {
  const plain = (n: number): string => `line ${n} of the ${which} file the editors' measurement draws`;
  const module = (n: number): string => {
    const row = Math.floor((n - 1) / 5) + 1;
    return [
      `// Line ${n}: the ${which} file's row ${row} of a module the editors' measurement colours.`,
      `export interface Row${row} { id: number; title: string; done: boolean }`,
      `export function rowOf${row}(id: number, title = "row ${row}"): Row${row} {`,
      `  return { id: id + ${row}, title: \`\${title} at line ${n}\`, done: id % 2 === 0 };`,
      `} // line ${n}`,
    ][(n - 1) % 5] as string;
  };
  const texts = Array.from({ length: lines }, (_, index) => (typescript ? module(index + 1) : plain(index + 1)));
  return { text: texts.join("\n"), line, mark, expected: texts[line - 1] as string };
}

/** The two files a component scenario opens, none for `loaded`. */
export function filesOf(scenario: ComponentScenario): [OpenedFile, OpenedFile] | [] {
  if (scenario === "loaded") return [];
  if (scenario === "open-long") return [fileOf(10_000, "first", 5_000, true, false), fileOf(10_000, "second", 5_000, true, false)];
  const typescript = scenario === "coloured";
  return [fileOf(1_000, "first", 1, false, typescript), fileOf(1_000, "second", 1, false, typescript)];
}

/** What one launch read besides `memory.ts`'s samples. */
export interface EditorRead {
  /** The renderer's footprint, in bytes, after the browser's collection was asked for. */
  collected: number;
  /** The ms the component's files took to load, and from the call that handed it each file to the frame in which that file's line stood in the page; null where the scenario did not. */
  loaded: number | null;
  first: number | null;
  second: number | null;
}

/** One launch and what it read. */
export interface EditorRun extends Launch, EditorRead {
  start: Start;
  samples: Sample[];
}

/** What a launch came to: the run, and the processes that were still there after the app was stopped, which were then killed. */
export interface EditorMeasured extends EditorRun {
  left: number[];
}

/**
 * Gives the place of the Changes tab to the harness: the stage gives way, as
 * it does when that tab comes in front, and an element of the harness's own
 * stands in that place, which no drawing of the view replaces. It notes each
 * load the page's policy refused, and each error the page did not catch.
 * The Korean replay and the typed run of `editor-korean.ts` take it too.
 */
export const PLACE = `(() => {
  window.owleryFailed = [];
  document.addEventListener("securitypolicyviolation", (event) => window.owleryFailed.push("the page's policy refused " + event.blockedURI + " by " + event.violatedDirective));
  window.addEventListener("error", (event) => window.owleryFailed.push("the page did not catch: " + event.message));
  window.addEventListener("unhandledrejection", (event) => window.owleryFailed.push("the page did not catch: " + String(event.reason)));
  const style = document.createElement("style");
  style.textContent = "#editor-candidate { flex: 1; min-width: 0; min-height: 0; position: relative; overflow: hidden; } .owlery-marked { background: var(--focus); }";
  document.head.append(style);
  document.getElementById("stage").style.display = "none";
  const host = document.createElement("section");
  host.id = "editor-candidate";
  document.getElementById("pane-area").insertBefore(host, document.getElementById("view-strip"));
})()`;

/** Loads a bundle's style sheet, where it has one, and its script, and answers the ms from the first load's start to the end of the last. */
export function loadOf(bundle: string, styled: boolean): string {
  return `(async () => {
  const began = performance.now();
  const load = (element) => new Promise((done, failed) => {
    element.addEventListener("load", done);
    element.addEventListener("error", () => failed(new Error("the page could not load " + (element.src || element.href))));
    document.head.append(element);
  });
  const loads = [];
  if (${String(styled)}) { const sheet = document.createElement("link"); sheet.rel = "stylesheet"; sheet.href = "candidates/${bundle}.css"; loads.push(load(sheet)); }
  const script = document.createElement("script");
  script.src = "candidates/${bundle}.js";
  loads.push(load(script));
  await Promise.all(loads);
  return performance.now() - began;
})()`;
}

/** Hands the component the file `window.owleryFile`, in its first drawing or as a second file, and answers the ms from the call to the frame in which the file's line stands in the page. */
function openOf(how: "open" | "swap", lines: string): string {
  return `new Promise((done, failed) => {
  const file = window.owleryFile;
  const host = document.getElementById("editor-candidate");
  const shown = () => [...host.querySelectorAll(${JSON.stringify(lines)})].some((line) => line.textContent.replace(/\\u00a0/g, " ") === file.expected);
  const began = performance.now();
  ${how === "open" ? "window.owleryCandidate.open(host, file);" : "window.owleryCandidate.swap(file);"}
  const look = () => {
    if (shown()) done(performance.now() - began);
    else if (performance.now() - began > 60000) failed(new Error("line " + file.line + " did not stand in the page within 60 s"));
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})`;
}

/** The steps of a scenario that loads no component, or of a component's, on one work item with one shell pane; `noted` keeps the times they read. */
export function stepsOf(scenario: EditorScenario, candidate: Candidate | null, styled: boolean, noted: Omit<EditorRead, "collected">): Step {
  if (scenario === "four") return STEPS.four;
  return async (app, repository, started) => {
    const panes = await STEPS.one(app, repository, started);
    await app.evaluate(PLACE);
    if (scenario === "before" || candidate === null) return panes;
    const name = bundleName(candidate.name, SETUP[scenario as ComponentScenario]);
    noted.loaded = await app.evaluate<number>(loadOf(name, styled));
    const files = filesOf(scenario as ComponentScenario);
    for (const [index, file] of files.entries()) {
      // The text is handed over before the time starts, so the time is the component's and not the debugging port's.
      await app.evaluate(`window.owleryFile = ${JSON.stringify(file)}; true`);
      const ms = await app.evaluate<number>(openOf(index === 0 ? "open" : "swap", candidate.lines));
      if (index === 0) noted.first = ms;
      else noted.second = ms;
    }
    if (scenario === "after") {
      await app.evaluate(`window.owleryCandidate.close()`);
      await app.until(`document.getElementById("editor-candidate").childElementCount === 0`, "the place of the drawing let go, empty");
    }
    const failed = await app.evaluate<string[]>(`window.owleryFailed`);
    if (failed.length > 0) throw new Error(`${candidate.title} in ${scenario}: ${failed.join("; ")}`);
    return panes;
  };
}

/** The ms the renderer is given after the collection is asked for before its memory is read again: `apps/desktop/measurements/diff-view.md` read the footprint 3 s after a collection. */
const COLLECTED_MS = 3_000;

/** Asks the browser to collect the page's memory through the debugging port, and reads the renderer's footprint 3 s later. */
async function collectedOf(app: BuiltApp, daemon: number): Promise<number> {
  await app.cdp("HeapProfiler.collectGarbage");
  // A wait that measures time on purpose: the set time after the collection is the measure's own.
  await pause(COLLECTED_MS, "the renderer's memory read a set time after the collection, as diff-view.md read it");
  const split = splitProcesses(listed(), app.pid, daemon);
  const bytes = footprintsOf(split.app.map((process) => process.pid));
  const missing = unread(split, bytes);
  if (missing !== null) throw new Error(missing);
  return sums(split, bytes).byKind.renderer;
}

/** One launch of the built app for `launched`: the steps of its scenario, `memory.ts`'s samples, then the renderer read after the collection. The run's app folder (`run-app.ts`), its `dist/candidates/` among it, is made by the caller, and `files` are the bundles' files. */
export async function measureEditor(launched: Launch, start: Start, files: readonly BundledFile[]): Promise<EditorMeasured> {
  const candidate = CANDIDATES.find((each) => each.name === launched.candidate) ?? null;
  const bundle = candidate === null || !isComponent(launched.scenario) ? null : bundleName(candidate.name, SETUP[launched.scenario]);
  const styled = files.some((file) => file.bundle === bundle && file.kind === "style");
  const noted: Omit<EditorRead, "collected"> = { loaded: null, first: null, second: null };
  const { samples, read, left } = await launch(stepsOf(launched.scenario, candidate, styled, noted), start, collectedOf);
  return { ...launched, start, samples, collected: read ?? 0, ...noted, left };
}

/** 1 MB, as Activity Monitor counts it. */
const MB = 1_048_576;

/** The line over the tables: the day, the versions, the commit of the tree the app was built from, and each candidate's packages. */
export function editorHeading(day: { date: string; macos: string; electron: string }, tree: { commit: string; changed: boolean }): string {
  const packages = CANDIDATES.map((candidate) => `${candidate.title}: ${candidate.packages.map((each) => `${each.name} ${each.version}`).join(", ")}.`);
  return [`Measured ${day.date} on macOS ${day.macos}, Electron ${day.electron}, at commit ${tree.commit}${tree.changed ? " with changes under apps/desktop that are not committed" : ""}.`, ...packages].join(" ");
}

/** The component of a run as the tables name it. */
const titleOf = (candidate: CandidateName | null): string => CANDIDATES.find((each) => each.name === candidate)?.title ?? "none";

/**
 * What the measurement prints: one row per launch with its samples, the
 * renderer's memory at each and after the collection, and the machine's load
 * average at each; one row per launch of a component with its times; for each
 * scenario and component, the lowest and the highest of each reading over its
 * launches; each file the bundles wrote, by package; and what the words of
 * the tables mean. A launch that is thrown away has one row, which says why
 * and holds no number, and stands in no range.
 */
export function editorTables(runs: readonly EditorRun[], files: readonly BundledFile[]): string {
  const mb = (bytes: number): string => (bytes / MB).toFixed(1);
  const ms = (value: number | null): string => (value === null ? "" : value.toFixed(0));
  const each = (samples: readonly Sample[], cell: (sample: Sample) => string): string => samples.map(cell).join(" / ");
  const row = (cells: readonly (string | number)[]): string => `| ${cells.join(" | ")} |`;
  const kept = runs.filter((run) => thrownAway(run.samples, run.start) === null);
  const span = (values: readonly number[], cell: (value: number) => string): string => (values.length === 0 ? "" : `${cell(Math.min(...values))} to ${cell(Math.max(...values))}`);
  const groups = [...new Map(kept.map((run) => [`${run.scenario} ${run.candidate ?? ""}`, run])).values()].map(({ scenario, candidate }) => ({
    scenario,
    candidate,
    runs: kept.filter((run) => run.scenario === scenario && run.candidate === candidate),
  }));
  const timed = (runs: readonly EditorRun[], read: (run: EditorRun) => number | null): number[] => runs.flatMap((run) => (read(run) === null ? [] : [read(run) as number]));
  return [
    row(["Scenario", "Component", "Run", "Start", "App itself, MB, at 20 s / 25 s / 30 s", "Renderer, MB, at 20 s / 25 s / 30 s", "Renderer after the collection, MB", "Load average, 1 min"]),
    "|---|---|---|---|---|---|---|---|",
    ...runs.map((run) => {
      const why = thrownAway(run.samples, run.start);
      if (why !== null) return `| ${run.scenario} | ${titleOf(run.candidate)} | ${run.run} | ${run.start} | thrown away: ${why} | | | |`;
      return row([run.scenario, titleOf(run.candidate), run.run, run.start, each(run.samples, (sample) => mb(sample.app)), each(run.samples, (sample) => mb(sample.byKind.renderer)), mb(run.collected), each(run.samples, (sample) => sample.load.toFixed(2))]);
    }),
    "",
    row(["Scenario", "Component", "Run", "Files loaded, ms", "First file to its line, ms", "Second file to its line, ms"]),
    "|---|---|---|---|---|---|",
    ...kept.filter((run) => run.candidate !== null).map((run) => row([run.scenario, titleOf(run.candidate), run.run, ms(run.loaded), ms(run.first), ms(run.second)])),
    "",
    row(["Scenario", "Component", "Launches", "Renderer after the collection, MB", "Files loaded, ms", "First file to its line, ms", "Second file to its line, ms"]),
    "|---|---|---|---|---|---|---|",
    ...groups.map(({ scenario, candidate, runs: group }) =>
      row([scenario, titleOf(candidate), group.length, span(group.map((run) => run.collected), mb), span(timed(group, (run) => run.loaded), ms), span(timed(group, (run) => run.first), ms), span(timed(group, (run) => run.second), ms)]),
    ),
    "",
    row(["Component", "Bundle", "File", "Kind", "Bytes", "Bytes by package"]),
    "|---|---|---|---|---|---|",
    ...files.map((file) => row([titleOf(file.candidate), file.bundle, file.file, file.kind, file.bytes.toLocaleString("en-US"), file.byPackage.map(({ from, bytes }) => `${from} ${bytes.toLocaleString("en-US")}`).join(", ")])),
    "",
    "A start `agent` is made under `OWLERY_BACKGROUND=1`, with the page told that it has the focus. A start `person` is the app as it ships, with the system's focus.",
    "1 MB is 1,048,576 bytes. The app itself is the main process, every process below it and the daemon. The renderer is the window's page. The collection is the browser's garbage collection, asked for through the debugging port after the last sample, and the renderer is read 3 s after it.",
    "A file's time runs from the call that hands the component its text to the frame in which the line it shows stands in the page. The files load from the first file's load to the end of the last one's, the component's code run among it. A range runs from the lowest launch to the highest.",
    "A bundle's bytes are unminified, as the app's own renderer is built, and each package's bytes are those it put into that file.",
  ].join("\n");
}
