// layer: app
// The menu's two entries that end the daemon, the status line's sentence
// for a daemon of another build, the load's replacement of one that
// runs nothing, and the script an app started from a checkout starts its
// daemon from, in the built app. The app is started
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
// daemon.json lands. The inspection a daemon started on the same run folder
// reads again stands in `daemon-reads-records.test.ts`, and the person's
// change of a work item's route across a close of the daemon in
// `daemon-route-commit.test.ts`, each with two daemons of the suite's own
// process and no built app.
import { type ChildProcess, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, mkdtempSync, openSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { alive, APP_END_MS, atRestAfterFailure, BuiltApp, freePort, START_STOP_MS, STOP_MS, untilGone } from "./built-app";
import { CASE_MS, pause, STATE_MS, until } from "./waits";
import { ANSWER_WAIT_MS } from "../src/renderer/view/connection";
import { openReceiverPane, Received, RECEIVER } from "./korean-pane";
import { temporaryRepository } from "./repositories";
import { runAppDist } from "./run-app";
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
function discovery(runDir: string): { port: number; token: string; pid: number; build?: string; script?: string } {
  return JSON.parse(readFileSync(join(runDir, "daemon.json"), "utf8")) as { port: number; token: string; pid: number; build?: string; script?: string };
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
    bystander = spawn(process.execPath, [join(runAppDist(), "daemon.js")], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: bystanderDir, SHELL: RECEIVER }, stdio: "ignore" });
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
  afterEach(...atRestAfterFailure(() => app));

  it("starts the daemon of an app started from a checkout from the app's own dist/daemon.js, which daemon.json names as its script, and writes nothing under builds/ of the run folder", async () => {
    const runDir = join(app.userData, "run");
    await until(() => app.daemonPid(), "the app's daemon.json");
    expect(discovery(runDir).script).toBe(join(runAppDist(), "daemon.js"));
    expect(existsSync(join(runDir, "builds"))).toBe(false);
  });

  it('says in the status line that a daemon whose daemon.json holds no build is from another build, asks before "Restart Daemon…" ends anything, ends nothing at Cancel, and at Restart ends the daemon of its own run folder with its pane and starts another, of this build, which the window attaches to', async () => {
    const runDir = join(app.userData, "run");
    const first = await until(() => app.daemonPid(), "the app's daemon.json");
    const pane = new Received(received).pid();
    expect([first, pane].map(alive)).toEqual([true, true]);

    // The daemon the app started is of the app's own build: it wrote the SHA-256 of the script it runs, and the status line says nothing of it.
    const build = createHash("sha256").update(readFileSync(join(runAppDist(), "daemon.js"))).digest("hex");
    const written = discovery(runDir);
    expect(written.build).toBe(build);
    expect(await app.evaluate(STATUS)).toEqual({ text: "Daemon running, no agent", notice: false });
    // A daemon of an earlier build leaves a daemon.json without `build`. The file keeps the daemon's process, port and token, so the app attaches to the same daemon.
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
    const build = createHash("sha256").update(readFileSync(join(runAppDist(), "daemon.js"))).digest("hex");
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

// The case starts an app of its own.
describe("a request a daemon of an earlier build leaves unanswered, in the built app", { timeout: CASE_MS + START_STOP_MS }, () => {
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
    const child = spawn(process.execPath, [join(runAppDist(), "daemon.js")], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, SHELL: RECEIVER, ...env }, stdio: ["ignore", log, log] });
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
    const without = runFolder();
    await startDaemon(without);
    const beside = runFolder();
    // A stand-in for a daemon of a build before the hold on the run folder, which takes none, so this build's daemon starts beside it: it answers a hello at the address the file names.
    const earlier = join(beside, "earlier.cjs");
    writeFileSync(
      earlier,
      `const { WebSocketServer } = require(${JSON.stringify(createRequire(import.meta.url).resolve("ws"))});
       const { writeFileSync } = require("node:fs");
       const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => writeFileSync(${JSON.stringify(join(beside, "daemon.json"))}, JSON.stringify({ port: server.address().port, token: "earlier", pid: process.pid })));
       server.on("connection", (socket) => socket.on("message", () => { writeFileSync(${JSON.stringify(join(beside, "asked"))}, ""); socket.send(JSON.stringify({ type: "ready" })); }));`,
    );
    const pid = spawn(process.execPath, [earlier], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" }).pid as number;
    started.push(pid);
    await until(() => (named(beside) === pid ? true : undefined), "the stand-in's daemon.json");
    await startDaemon(beside);
    // The daemon asked the stand-in before it wrote its own file, and a start's line of a daemon that ended without stopping comes before that file.
    expect(existsSync(join(beside, "asked"))).toBe(true);
    for (const runDir of [without, beside]) expect(logLines(runDir, " ended without stopping")).toEqual([]);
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
