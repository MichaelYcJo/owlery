// layer: app
// The menu's two entries that end the daemon, the status line's sentence
// for a daemon of another build, and the load's replacement of one that
// runs nothing, in the built app. The app is started
// twice, in the background and with the main process's inspector, where the
// built menu and its entries' clicks are: once for the sentence, the restart
// that takes it away, the replacement and the plain quit after it, and once for a complete
// quit, since each quit ends the app. A third start attaches to a stand-in
// for a daemon of an earlier build, which answers no request, for the wait
// that ends a request it leaves open. Each pane's process is the receiver of ./fixtures, so no
// shell of the person's and no agent starts. The cases signal only what
// they started: the bystander daemon by the id its start gave, and the
// app's own daemon through `BuiltApp.stop`. The lines the daemon's log
// holds of how a daemon ended are read from the built daemon's script,
// started by the case on a run folder of its own, once with the preload
// ./fixtures/signal-at-discovery.cjs, which signals the daemon as its
// daemon.json lands. The inspection a work item's head
// holds is read again by a daemon that starts on the same run folder, which
// the describe of the inspection shows with two daemons of the suite's own
// process and no built app, and so does the last describe, which closes a
// daemon while the person's change of a work item's route waits for its
// commit.
import { type ChildProcess, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { alive, APP_END_MS, BuiltApp, freePort, STOP_MS, untilGone } from "./built-app";
import { pause, STATE_MS, until } from "./waits";
import { ANSWER_WAIT_MS } from "../src/renderer/view/connection";
import { openReceiverPane, Received, RECEIVER } from "./korean-pane";
import { clean, commitInspection, roles } from "./chain-roles";
import { client, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, head, write } from "./chain-work-item";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { routingText } from "../src/daemon/chain/routing";
import { standIn } from "./stand-ins";
import { branchOf, git, temporaryRepository } from "./repositories";
import { leastSpan } from "./timer-bounds";

/** The title `openReceiverPane` gives the work item it creates. */
const TITLE = "Korean input";

/** The process id a run folder's `daemon.json` names, or nothing where the folder holds none. */
function named(runDir: string): number | undefined {
  try {
    return (JSON.parse(readFileSync(join(runDir, "daemon.json"), "utf8")) as { pid: number }).pid;
  } catch {
    return undefined;
  }
}

/** What a run folder's `daemon.json` holds. */
function discovery(runDir: string): { port: number; token: string; pid: number; build?: string } {
  return JSON.parse(readFileSync(join(runDir, "daemon.json"), "utf8")) as { port: number; token: string; pid: number; build?: string };
}

/** Starts the app on a new repository, and opens a work item with one live pane, whose process is the receiver. */
async function startWithPane(): Promise<{ app: BuiltApp; repository: ReturnType<typeof temporaryRepository>; received: string }> {
  const repository = temporaryRepository();
  const received = join(repository.base, "received");
  const app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: received }, { inspectMain: true });
  // The app starts in the background, and the page of a window without the system's focus reports none.
  await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  await openReceiverPane(app, repository.repo, received);
  return { app, repository, received };
}

/** Calls the click of the application menu's entry with this id, in the main process, as a person's choice of the entry does. */
function choose(app: BuiltApp, id: string): Promise<boolean> {
  return app.evaluateMain<boolean>(`(() => { const entry = electron.Menu.getApplicationMenu()?.getMenuItemById(${JSON.stringify(id)}); if (!entry) return false; entry.click(); return true; })()`);
}

/** The sentence of a daemon of another build. */
const OTHER_BUILD = `Owlery's background process is from another build. Choose "Restart Daemon…" from the menu to replace it.`;
/** The sentence that ends a request a daemon of an earlier build has not answered. */
const NOT_ANSWERED = `Owlery's background process is from another build and has not answered. Choose "Restart Daemon…" from the menu to replace it.`;
/** The sentence the window shows where the daemon refused a request as one it does not know. */
const UNKNOWN_REQUEST = `Owlery's background process is from another build and does not know this request. Choose "Restart Daemon…" from the menu to replace it.`;
/** What the status line says, and whether it is drawn as a notice. */
const STATUS = `({ text: document.getElementById("status").textContent, notice: document.getElementById("status").classList.contains("notice") })`;

const DIALOG_OPEN = `document.getElementById("daemon-dialog")?.open === true`;
/** What the dialog shows: its head, the sessions it names, its button's words, and the id of the element the keyboard is on. */
const DIALOG = `({ head: document.getElementById("daemon-head").textContent, sessions: document.getElementById("daemon-sessions").hidden ? [] : [...document.querySelectorAll("#daemon-sessions li")].map((line) => line.textContent), button: document.getElementById("daemon-submit").textContent, keyboard: document.activeElement?.id })`;

describe("a restart of the daemon in the built app", () => {
  let app: BuiltApp;
  let repository: ReturnType<typeof temporaryRepository>;
  let received: string;
  /** A daemon of a run folder of its own, which the case started and the app never stops. */
  let bystander: ChildProcess;
  let bystanderDir: string;

  beforeAll(async () => {
    bystanderDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-bystander-")));
    // The daemon's own script, on the suite's binary as Node. `SHELL` is the receiver, so nothing of the person's starts where this daemon looks for a shell.
    bystander = spawn(process.execPath, [join(__dirname, "..", "dist", "daemon.js")], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: bystanderDir, SHELL: RECEIVER }, stdio: "ignore" });
    await until(() => named(bystanderDir), "the bystander daemon's daemon.json");
    ({ app, repository, received } = await startWithPane());
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    if (bystander?.pid !== undefined) {
      bystander.kill("SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
      for (const pid of await untilGone([bystander.pid], 10_000)) process.kill(pid, "SIGKILL");
    }
    if (bystanderDir) rmSync(bystanderDir, { recursive: true, force: true });
    repository?.remove();
  }, 60_000);

  it('says in the status line that a daemon whose daemon.json holds no build is from another build, asks before "Restart Daemon…" ends anything, ends nothing at Cancel, and at Restart ends the daemon of its own run folder with its pane and starts another, of this build, which the window attaches to', async () => {
    const runDir = join(app.userData, "run");
    const first = await until(() => app.daemonPid(), "the app's daemon.json");
    const pane = new Received(received).pid();
    expect([first, pane].map(alive)).toEqual([true, true]);

    // The daemon the app started is of the app's own build: it wrote the SHA-256 of the script it runs, and the status line says nothing of it.
    const build = createHash("sha256").update(readFileSync(join(__dirname, "..", "dist", "daemon.js"))).digest("hex");
    const written = discovery(runDir);
    expect(written.build).toBe(build);
    expect(await app.evaluate(STATUS)).toEqual({ text: "Daemon running, no agent", notice: false });
    // A daemon of an earlier build leaves a daemon.json without `build`. The file keeps the daemon's process, port and token, so the app attaches to the same daemon and the harness still ends it.
    writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port: written.port, token: written.token, pid: written.pid }));
    await app.cdp("Page.reload");
    await app.until(`document.getElementById("status")?.textContent === ${JSON.stringify(OTHER_BUILD)}`, "the status line's sentence for a daemon of another build");
    expect(await app.evaluate(STATUS)).toEqual({ text: OTHER_BUILD, notice: true });
    expect([first, pane].map(alive)).toEqual([true, true]);
    // The page is a new one, and without the system's focus it reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    // The status line's sentence comes from the connection, before the daemon's lists: the dialog names the sessions from those lists.
    await app.until(`document.querySelector("#repositories [data-work-item]") !== null`, "the reloaded window's lists");

    expect(await choose(app, "restart-daemon"), "the menu holds the entry restart-daemon").toBe(true);
    await app.until(DIALOG_OPEN, "the dialog before a restart");
    expect(await app.evaluate(DIALOG)).toEqual({ head: "Restart the daemon", sessions: [`Shell in ${TITLE}`], button: "Restart", keyboard: "daemon-cancel" });

    await app.click("#daemon-cancel");
    await app.until(`!(${DIALOG_OPEN})`, "the dialog closed");
    // A wait that measures time on purpose: a stop that Cancel began has ended the daemon by now: it took 7 ms where it was measured.
    await pause(500, "a stop that Cancel would have begun");
    expect(named(runDir)).toBe(first);
    expect([first, pane].map(alive)).toEqual([true, true]);

    expect(await choose(app, "restart-daemon")).toBe(true);
    await app.until(DIALOG_OPEN, "the dialog before a restart, a second time");
    await app.click("#daemon-submit");
    expect(await untilGone([first, pane], STATE_MS), "the earlier daemon and its pane's process, still there").toEqual([]);
    const second = await until(() => {
      const pid = app.daemonPid();
      return pid === first ? undefined : pid;
    }, "the daemon.json of a second daemon");
    expect(alive(second)).toBe(true);
    // The window reloaded, and its load attached to the daemon it had started.
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the status line of a window attached to the new daemon");
    expect(await app.evaluate(STATUS)).toEqual({ text: "Daemon running, no agent", notice: false });
    // The new daemon is of this build, and says so.
    expect(discovery(runDir)).toMatchObject({ pid: second, build });
    expect(await app.evaluate(DIALOG_OPEN)).toBe(false);
    // The app stopped the daemon of its own run folder alone.
    expect(alive(bystander.pid as number)).toBe(true);
    expect(named(bystanderDir)).toBe(bystander.pid);
  });

  it("replaces at the window's load, without a question, a daemon whose daemon.json holds no build and that runs nothing: the earlier daemon is gone, the new one is of this build, the status line says nothing of another build, and the bystander daemon still runs", async () => {
    const runDir = join(app.userData, "run");
    const build = createHash("sha256").update(readFileSync(join(__dirname, "..", "dist", "daemon.js"))).digest("hex");
    // The daemon the restart above started holds no live pane, no headless session and no running chain: the pane ended with the daemon before it.
    const earlier = discovery(runDir);
    writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port: earlier.port, token: earlier.token, pid: earlier.pid }));
    await app.cdp("Page.reload");
    expect(await untilGone([earlier.pid], STATE_MS), "the earlier daemon, still there").toEqual([]);
    const next = await until(() => {
      const pid = app.daemonPid();
      return pid === earlier.pid ? undefined : pid;
    }, "the daemon.json of the daemon the load started");
    expect(discovery(runDir)).toMatchObject({ pid: next, build });
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the status line of a window attached to the daemon the load started");
    expect(await app.evaluate(STATUS)).toEqual({ text: "Daemon running, no agent", notice: false });
    expect(await app.evaluate(DIALOG_OPEN)).toBe(false);
    expect(alive(bystander.pid as number)).toBe(true);
    expect(named(bystanderDir)).toBe(bystander.pid);
  });

  // The app's own quit, the harness's stop and the waits around them: the limit is the sum of the bounds of the waits that
  // can each pass near their bound, `APP_END_MS` and `STOP_MS`, and a margin. Alone and slowed the case took 2 s on 2026-12-07 (issue #977).
  it("leaves the daemon and its sessions running at a plain Quit, and the harness then ends the daemon the run folder names", { timeout: APP_END_MS + STOP_MS + 30_000 }, async () => {
    const daemon = app.daemonPid() as number;
    // A pane of the new daemon: the receiver writes its process id anew.
    rmSync(`${received}.pid`, { force: true });
    // The status line of the new daemon can come before its lists are drawn.
    await app.until(`document.querySelector("#repositories [data-work-item]") !== null`, "the work item's line from the new daemon's lists");
    await app.click("#repositories [data-work-item]");
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelectorAll("#pane-buttons button").length > 0`, "the work item's view with its pane buttons");
    await app.evaluate(`[...document.querySelectorAll("#pane-buttons button")].find((button) => button.textContent === "+ Shell").click()`);
    const pane = await until(() => (existsSync(`${received}.pid`) && readFileSync(`${received}.pid`, "utf8").trim() !== "" ? new Received(received).pid() : undefined), "the receiver of a pane of the new daemon");
    expect([daemon, pane].map(alive)).toEqual([true, true]);

    // What the quit entry's role runs, called once the inspector's session is closed: a main process whose inspector holds a session waits for it at its end.
    await app.evaluateMain("(setTimeout(() => electron.app.quit(), 200), true)");
    app.leaveMain();
    expect(await untilGone([app.pid], APP_END_MS), "the app's process, still there").toEqual([]);
    // A wait that measures time on purpose: a quit that stopped the daemon has ended it by now.
    await pause(1000, "a stop that the quit would have begun");
    expect([daemon, pane].map(alive)).toEqual([true, true]);
    expect(app.daemonPid()).toBe(daemon);

    expect(await app.stop()).toEqual([]);
    expect(await untilGone([daemon, pane], STATE_MS), "processes of the case, still there after the harness stopped").toEqual([]);
  });
});

describe("a complete quit in the built app", () => {
  let app: BuiltApp;
  let repository: ReturnType<typeof temporaryRepository>;
  let received: string;

  beforeAll(async () => {
    ({ app, repository, received } = await startWithPane());
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    repository?.remove();
  }, 60_000);

  it('asks before "Quit Owlery Completely…" ends anything, and at Quit ends the daemon with its pane, quits the app, and leaves no daemon behind', async () => {
    const runDir = join(app.userData, "run");
    const daemon = await until(() => app.daemonPid(), "the app's daemon.json");
    const pane = new Received(received).pid();

    expect(await choose(app, "quit-completely"), "the menu holds the entry quit-completely").toBe(true);
    await app.until(DIALOG_OPEN, "the dialog before a complete quit");
    expect(await app.evaluate(DIALOG)).toEqual({ head: "Quit Owlery completely", sessions: [`Shell in ${TITLE}`], button: "Quit", keyboard: "daemon-cancel" });
    // A main process whose inspector holds a session waits for it at its end.
    app.leaveMain();
    await app.click("#daemon-submit");
    expect(await untilGone([app.pid, daemon, pane], APP_END_MS), "the app, its daemon and the pane's process, still there").toEqual([]);
    // A wait that measures time on purpose: a window that lost its daemon reloads a second later, and a load asks for the daemon.
    await pause(2000, "a reload that would start a daemon");
    expect(existsSync(join(runDir, "daemon.json"))).toBe(false);
  });
});

describe("a request a daemon of an earlier build leaves unanswered, in the built app", () => {
  let app: BuiltApp | undefined;
  /** The stand-in for a daemon of an earlier build, which the case started. */
  let standIn: ChildProcess | undefined;
  let standInDir: string | undefined;

  afterAll(async () => {
    await app?.stop();
    if (standIn?.pid !== undefined && alive(standIn.pid)) {
      standIn.kill("SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
      for (const pid of await untilGone([standIn.pid], 10_000)) process.kill(pid, "SIGKILL");
    }
    if (standInDir) rmSync(standInDir, { recursive: true, force: true });
  }, 60_000);

  it('ends within 15 seconds a press of the refresh button that a daemon without `answersUnknown` does not answer, with the sentence that names "Restart Daemon…" in the status line, and keeps that daemon, whose lists show a live pane; and a refusal that says the daemon does not know the request ends the wait of the press it answers, and shows the window\'s sentence for it', async () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-earlier-daemon-")));
    standInDir = dir;
    // What a daemon of a build before `answersUnknown` sends at a hello: lists with one live pane, so the load keeps it. It answers the first `readLists` with nothing, refuses the second at once as a request it does not know, as a daemon of a later build would, and notes each message it receives in `received`.
    const ready = { type: "ready", sessions: [{ id: 1, kind: "shell", alive: true, workItemId: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null }], repositories: [], workItems: [], archived: [], paneKinds: [{ kind: "shell", label: "Shell", reportsState: false, continues: false }], headless: [], lastLook: null, agentNotice: null };
    const script = join(dir, "daemon.cjs");
    writeFileSync(
      script,
      `const { WebSocketServer } = require(${JSON.stringify(createRequire(import.meta.url).resolve("ws"))});
       const { appendFileSync, renameSync, writeFileSync } = require("node:fs");
       const { join } = require("node:path");
       const dir = ${JSON.stringify(dir)};
       let reads = 0;
       const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
         writeFileSync(join(dir, "port.tmp"), String(server.address().port));
         renameSync(join(dir, "port.tmp"), join(dir, "port"));
       });
       server.on("connection", (socket) => socket.on("message", (raw) => {
         appendFileSync(join(dir, "received"), String(raw) + "\\n");
         const message = JSON.parse(String(raw));
         if (message.type === "hello") socket.send(${JSON.stringify(JSON.stringify(ready))});
         if (message.type === "readLists" && ++reads === 2) socket.send(JSON.stringify({ type: "error", requestId: message.requestId, unknown: true, message: 'This daemon does not know the request "readLists".' }));
       }));`,
    );
    standIn = spawn(process.execPath, [script], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
    const pid = standIn.pid as number;
    const port = await until(() => (existsSync(join(dir, "port")) ? Number(readFileSync(join(dir, "port"), "utf8")) : undefined), "the stand-in's port");
    // Its daemon.json holds no build, as a daemon of an earlier build leaves it.
    app = await BuiltApp.start({}, { writeRun: (runDir) => writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port, token: "t", pid })) });
    await app.until(`document.getElementById("status")?.textContent === ${JSON.stringify(OTHER_BUILD)}`, "the status line's sentence for a daemon of another build");

    const pressed = Date.now();
    await app.click("#refresh-lists");
    await app.until(`document.getElementById("refresh-lists").getAttribute("aria-busy") === "true"`, "the refresh button at work");
    // A wait that measures time on purpose: its bound is the refresh's own wait, `REFRESH_ANSWER_MS` of src/renderer/refresh.ts, so the sentence it waits for is the window's, which comes before the refresh's own would.
    await app.until(`document.getElementById("status")?.textContent === ${JSON.stringify(NOT_ANSWERED)}`, "the status line's sentence for a request the daemon has not answered", 15_000);
    // The window's wait ended the request, not the refresh's own longer one: the one timer of the page's wait.
    expect(Date.now() - pressed).toBeGreaterThanOrEqual(leastSpan(10_000));
    expect(await app.evaluate(STATUS)).toEqual({ text: NOT_ANSWERED, notice: true });
    expect(await app.evaluate(`document.getElementById("refresh-lists").hasAttribute("aria-busy")`)).toBe(false);
    // The stand-in received the press's request, answered nothing, and was kept.
    const received = readFileSync(join(dir, "received"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { type: string });
    expect(received.filter(({ type }) => type === "readLists")).toHaveLength(1);
    expect(alive(pid)).toBe(true);
    expect(app.daemonPid()).toBe(pid);

    // A second press is refused at once: the window says its own sentence, and the refusal ended that request's wait, so the wait's sentence does not follow it.
    await app.click("#refresh-lists");
    await app.until(`document.getElementById("status")?.textContent === ${JSON.stringify(UNKNOWN_REQUEST)}`, "the status line's sentence for a request the daemon does not know");
    // A wait that measures time on purpose, on the page's own clock, so a slowed page has run its timer: past the window's wait for an answer, `ANSWER_WAIT_MS`, whose sentence the refusal kept from following.
    await app.evaluate(`new Promise((done) => setTimeout(() => requestAnimationFrame(() => done(true)), ${String(ANSWER_WAIT_MS + 500)}))`);
    expect(await app.evaluate(STATUS)).toEqual({ text: UNKNOWN_REQUEST, notice: true });
  });
});

describe("the daemon's log of how a daemon ended", () => {
  /** The time `Date#toISOString` writes. */
  const TIME = String.raw`(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)`;
  const started: number[] = [];
  const folders: string[] = [];

  afterEach(async () => {
    const pids = started.splice(0);
    for (const pid of pids) if (alive(pid)) process.kill(pid, "SIGTERM");
    // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
    for (const pid of await untilGone(pids, 10_000)) process.kill(pid, "SIGKILL");
    for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
  });

  /** A run folder of the case's own, made new and empty. */
  function runFolder(): string {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-ended-")));
    folders.push(folder);
    return folder;
  }

  /** Starts the built daemon's script on the run folder, with `env` over the case's environment, its output appended to the folder's `daemon.log` as the app opens it. */
  function spawnDaemon(runDir: string, env: NodeJS.ProcessEnv = {}): ChildProcess {
    const log = openSync(join(runDir, "daemon.log"), "a", 0o600);
    const child = spawn(process.execPath, [join(__dirname, "..", "dist", "daemon.js")], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, SHELL: RECEIVER, ...env }, stdio: ["ignore", log, log] });
    closeSync(log);
    started.push(child.pid as number);
    return child;
  }

  /** Starts the built daemon's script on the run folder, as `spawnDaemon` does, and waits until it wrote its `daemon.json`. */
  async function startDaemon(runDir: string): Promise<number> {
    const pid = spawnDaemon(runDir).pid as number;
    await until(() => (named(runDir) === pid ? true : undefined), "the started daemon's daemon.json");
    return pid;
  }

  /** The lines of the run folder's log that hold the words. */
  const logLines = (runDir: string, words: string): string[] => readFileSync(join(runDir, "daemon.log"), "utf8").split("\n").filter((line) => line.includes(words));

  it.each(["SIGTERM", "SIGINT"] as const)("holds one line of a daemon that %s stopped, with its process id, the time, the signal, and no pane alive and no agent working", async (signal) => {
    const runDir = runFolder();
    const from = Date.now();
    const pid = await startDaemon(runDir);
    process.kill(pid, signal);
    expect(await untilGone([pid], STATE_MS), "the daemon, still there").toEqual([]);
    const lines = logLines(runDir, " stopped at ");
    expect(lines).toHaveLength(1);
    const [, at] = new RegExp(`^owlery daemon ${String(pid)} stopped at ${TIME}: signal ${signal}, panes alive 0, agents working 0$`).exec(lines[0] ?? "") ?? [];
    expect(at, lines[0]).toBeDefined();
    expect(Date.parse(at as string)).toBeGreaterThanOrEqual(from);
    expect(Date.parse(at as string)).toBeLessThanOrEqual(Date.now());
  });

  it("holds one line, written by the daemon that starts on the daemon.json of one that no longer answers, which names that one's process id as ended without stopping", async () => {
    const runDir = runFolder();
    // A daemon that was killed leaves its daemon.json, and nothing listens at its port. No process of macOS has the id, which is above the highest the system gives.
    writeFileSync(join(runDir, "daemon.json"), JSON.stringify({ port: await freePort(), token: "gone", pid: 4_000_001 }), { mode: 0o600 });
    const from = Date.now();
    const pid = await startDaemon(runDir);
    const lines = logLines(runDir, " ended without stopping");
    expect(lines).toHaveLength(1);
    const [, at] = new RegExp(`^owlery daemon ${String(pid)} started at ${TIME} after daemon 4000001 ended without stopping$`).exec(lines[0] ?? "") ?? [];
    expect(at, lines[0]).toBeDefined();
    expect(Date.parse(at as string)).toBeGreaterThanOrEqual(from);
    expect(Date.parse(at as string)).toBeLessThanOrEqual(Date.now());
  });

  it("holds no such line where the daemon starts on a run folder without a daemon.json, or on one whose daemon.json names a daemon that still answers", async () => {
    const runDir = runFolder();
    const first = await startDaemon(runDir);
    // The second start finds the first daemon's file, and the first daemon answers at its address.
    const second = await startDaemon(runDir);
    // A daemon logs `listening on` after it wrote its daemon.json, so the case waits for the second daemon's line. A start's line of a daemon that ended without stopping comes before the file.
    const listening = await until(() => {
      const lines = logLines(runDir, " listening on 127.0.0.1:");
      return lines.some((line) => line.startsWith(`owlery daemon ${String(second)} listening on `)) ? lines : undefined;
    }, "the second daemon's `listening on` line");
    expect(listening.map((line) => Number(line.split(" ")[2])).sort((a, b) => a - b)).toEqual([first, second].sort((a, b) => a - b));
    expect(logLines(runDir, " ended without stopping")).toEqual([]);
  });

  it("holds one line of a daemon that SIGTERM reached as its daemon.json landed, and the daemon exits 0 and removes the file", async () => {
    const runDir = runFolder();
    const preload = join(__dirname, "fixtures", "signal-at-discovery.cjs");
    const child = spawnDaemon(runDir, { NODE_OPTIONS: [process.env.NODE_OPTIONS, `--require "${preload}"`].filter(Boolean).join(" ") });
    let end: { code: number | null; signal: NodeJS.Signals | null } | undefined;
    child.on("exit", (code, signal) => (end = { code, signal }));
    // A daemon whose handlers were set after it wrote the file meets the signal's default action, which ends it by the signal with no stop line.
    expect(await until(() => end, "the daemon's exit")).toEqual({ code: 0, signal: null });
    const lines = logLines(runDir, " stopped at ");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(new RegExp(`^owlery daemon ${String(child.pid)} stopped at ${TIME}: signal SIGTERM, panes alive 0, agents working 0$`));
    expect(existsSync(join(runDir, "daemon.json"))).toBe(false);
  });
});

describe("the inspection after a restart of the daemon", () => {
  const cleanups: Cleanups = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("sends, from a second daemon started on the same run folder, the inspection of a cleared work item and of a lapsed one as the first daemon read them: the same states, the same commits and the same sentence, and no file of the run folder names either state", async () => {
    // The titles name neither state, since a work item's title, branch and folder stand in the run folder.
    const stood = await standing(cleanups, ["First work", "Second work"], { commitPollMs: 50, roleAdapter: roles({ proofer: clean }), readyMs: STATE_MS });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    // The first is cleared by its chain, whose routing sends the work to a pull request, so the chain the store keeps rests with the pull request's sentence.
    expect(await stood.c.startChain(a.id, STATE_MS)).toBe("done");
    // The wait reads no state of the chain, so the read of the run folder below is what tells a state the store keeps.
    const rests = await stood.c.until(() => {
      const chain = stood.c.workItem(a.id)?.chain;
      return chain !== null && chain !== undefined && chain.state !== "running" && chain.stages.length === 4 ? chain : undefined;
    }, STATE_MS);
    expect(rests.says).toBe("Pull request #1 is open.");
    const clearedAt = git(a.worktree, "rev-parse", "HEAD~2").trim();
    const lapsedClearedAt = commitInspection(b.worktree, { workItem: "1795396352-second-work", branch: branchOf(b), base: b.baseCommit });
    writeFileSync(join(b.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(b.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    const inspections = (c: typeof stood.c) => () => {
      const [one, two] = [c.workItem(a.id)?.inspection, c.workItem(b.id)?.inspection];
      return one?.state === "cleared" && two?.state === "lapsed" ? [one, two] : undefined;
    };
    const before = await stood.c.until(inspections(stood.c), STATE_MS);
    expect(before).toEqual([
      { state: "cleared", commit: clearedAt, why: null },
      { state: "lapsed", commit: lapsedClearedAt, why: `\`feature.txt\` changed after the cleared commit \`${lapsedClearedAt.slice(0, 7)}\`.` },
    ]);
    await stood.d.close();
    // The daemon stores neither state: what the second daemon sends, it read again from the repository.
    const files = (readdirSync(stood.runDir, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[]).filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
    expect(files.map((file) => relative(stood.runDir, file))).toContain("repositories.json");
    expect(files.flatMap((file) => (/\b(?:cleared|lapsed)\b/iu.test(readFileSync(file, "utf8")) ? [relative(stood.runDir, file)] : []))).toEqual([]);

    const c = await client(await stood.start(), cleanups);
    await c.message("ready", () => true, STATE_MS);
    expect(await c.until(inspections(c), STATE_MS)).toEqual(before);
  });
});

describe("the person's change of the route across a close of the daemon", () => {
  const cleanups: Cleanups = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });
  const CHANGED = "chore: record the person's change of the work item's route";
  const subject = (worktree: string): string => git(worktree, "log", "-1", "--format=%s").trim();

  it("keeps the change a working session held at the close, and the next daemon on the same run folder commits it once nothing works; a commit of the change that the close ended leaves `routing.md` as it stood and nothing staged, and the next daemon commits the change (#393 scenario 23)", async () => {
    const stood = await standing(cleanups, ["Waiting work"], { roleAdapter: fakeAdapter({ delayMs: 3000 }), wordPassMs: 50, wordRetryMs: 200, commitCloseWaitMs: 300, readyMs: STATE_MS });
    const a = stood.workItems[0]!;
    mkdirSync(join(stood.made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(stood.made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const routing = join(a.worktree, DIRECTORY, "routing.md");
    await stood.d.startRoleSession(a.id, "Quick?", { role: "proofer", stage: "round" });
    expect(await stood.c.asked({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." }, STATE_MS)).toEqual({ type: "done", requestId: 1 });
    await stood.c.until(() => (stood.c.workItem(a.id)?.routeOwed?.waits === "session" ? true : undefined), STATE_MS);
    const at = head(a.worktree);
    await stood.d.close();
    const owed = (): unknown => (JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { routeChange: unknown }[] }[] }).repositories[0]?.workItems[0]?.routeChange;
    expect(owed()).toMatchObject({ grounds: "One file of copy." });
    expect(head(a.worktree)).toBe(at);
    const second = await stood.start({ roleAdapter: fakeAdapter() });
    const c = await client(second, cleanups);
    await c.message("ready", () => true, STATE_MS);
    await c.until(() => (head(a.worktree) !== at ? true : undefined), STATE_MS);
    expect(subject(a.worktree)).toBe(CHANGED);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Review | straight to the PR |\n");
    // The store clears the change once its commit has ended, after git made it; a change sent before that would carry the same time on the cases' clock, and the clearing would take it too.
    await c.until(() => (owed() === null ? true : undefined), STATE_MS);

    // The next change's commit waits in a hook that does not end until the case says so, and the daemon closes meanwhile.
    const arrived = join(stood.made.base, "arrived");
    const ends = join(stood.made.base, "ends");
    const hook = join(stood.made.repo, ".git", "hooks", "pre-commit");
    standIn(hook, `touch '${arrived}'\nwhile [ ! -e '${ends}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    cleanups.push(() => writeFileSync(ends, ""));
    const text = readFileSync(routing, "utf8");
    const moved = head(a.worktree);
    expect(await c.asked({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "review", destination: "stop" }, grounds: "A review is enough." }, STATE_MS)).toEqual({ type: "done", requestId: 2 });
    await c.until(() => (existsSync(arrived) ? true : undefined), STATE_MS);
    await second.d.close();
    expect([readFileSync(routing, "utf8"), head(a.worktree), git(a.worktree, "status", "--porcelain").trim()]).toEqual([text, moved, ""]);
    writeFileSync(ends, "");
    rmSync(hook);
    const third = await stood.start({ roleAdapter: fakeAdapter() });
    const later = await client(third, cleanups);
    await later.message("ready", () => true, STATE_MS);
    await later.until(() => (head(a.worktree) !== moved ? true : undefined), STATE_MS);
    expect(subject(a.worktree)).toBe(CHANGED);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Destination | stop before the pull request |\n");
  });
});
