// layer: app
// What a person has who restarts Owlery's daemon or quits Owlery completely
// while the daemon does not answer (`src/main/held-daemon.ts`, and the dialog
// of `src/renderer/removal.ts`), in the built app, started in the background:
// the dialog that names the process and offers its end, Cancel, which ends
// nothing, and the end with the pane's process, after a restart and before a
// quit; what an app says that finds a daemon held at its start; how its window
// connects by itself once a daemon it could not reach goes on; and where the
// answer to a press stands once its dialog was closed, with the main process's
// answer stood in for. The held daemon is the app's own, held by a named pipe:
// `fixtures/held-at-pipe.cjs` opens one on its thread once its window stands,
// and at a start its own read of an archive's `manifest.json` does. The one the
// window waits for is stopped by a signal, at its start by itself
// (`fixtures/stopped-at-start.cjs`) and later by the case, and let go by the
// case. Each
// pane's process is the receiver of ./fixtures, so no shell of the person's
// starts.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lookAtHold } from "../src/daemon/run-folder-hold";
import { LOOK_MS } from "../src/renderer/connect";
import { daemonWaits, silentBehindDialog } from "../src/renderer/view/removal";
import { Channel } from "../src/shared/ipc";
import { alive, APP_END_MS, BuiltApp, untilGone } from "./built-app";
import { openReceiverPane, Received, RECEIVER } from "./korean-pane";
import { recordReading } from "./recorded-times";
import { temporaryRepository } from "./repositories";
import { CASE_MS, pause, STATE_MS, until } from "./waits";

const cleanups: (() => unknown)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Calls the click of the application menu's entry with this id, in the main process, as a person's choice of the entry does. */
const choose = (app: BuiltApp, id: string): Promise<boolean> =>
  app.evaluateMain<boolean>(`(() => { const entry = electron.Menu.getApplicationMenu()?.getMenuItemById(${JSON.stringify(id)}); if (!entry) return false; entry.click(); return true; })()`);

const OPEN = `document.getElementById("daemon-dialog")?.open === true`;
const HEAD = `document.getElementById("daemon-head").textContent`;
const SILENT = "Owlery's background process does not answer";
/** What the dialog shows: its head, its two paragraphs, the sessions it names, its refusal, its button's words and whether it takes no press, and the id of the element the keyboard is on. */
const DIALOG = `(() => { const text = (id) => document.getElementById(id).textContent; const button = document.getElementById("daemon-submit"); return { head: text("daemon-head"), says: text("daemon-says"), loses: document.getElementById("daemon-loses").hidden ? null : text("daemon-loses"), sessions: [...document.querySelectorAll("#daemon-sessions li")].map((line) => line.textContent), error: text("daemon-error"), button: button.textContent, off: button.disabled, keyboard: document.activeElement?.id }; })()`;

/** The dialog that offers the end of the process `pid`. */
const offered = (pid: number, button: string) => ({
  head: SILENT,
  says: expect.stringContaining(`process ${String(pid)}, to stop, and got no answer.`) as string,
  loses: expect.stringContaining("That cuts the running sessions") as string,
  sessions: ["Shell in Korean input"],
  error: "",
  button,
  off: false,
  keyboard: "daemon-cancel",
});

/** Holds the thread of the daemon that runs on the folder, and gives its process id and what takes the pipe away again, for the daemon after it. */
async function hold(runDir: string): Promise<{ pid: number; over: () => void }> {
  const [pipe, holding] = [join(runDir, "hold-here"), join(runDir, "holding")];
  rmSync(holding, { force: true });
  execFileSync("mkfifo", [pipe]);
  const pid = await until(() => (existsSync(holding) ? Number(readFileSync(holding, "utf8")) || undefined : undefined), "the daemon at the pipe");
  // A held daemon hears no signal of the harness's stop of the app, so a case that fails here ends it: the process the case's own app started, while it holds the case's own folder.
  cleanups.push(() => {
    if (lookAtHold(runDir)?.pid === pid) process.kill(pid, "SIGKILL");
  });
  return { pid, over: () => rmSync(pipe) };
}

const STATUS = `document.getElementById("status")?.textContent`;

/** Chooses the menu's entry, presses the button of the dialog it opens, and waits until the dialog says that Owlery waits. */
async function pressed(app: BuiltApp, entry: string): Promise<void> {
  expect(await choose(app, entry)).toBe(true);
  await app.until(OPEN, "the dialog that asks before the daemon ends");
  await app.click("#daemon-submit");
  await app.until(`document.getElementById("daemon-waits").textContent === ${JSON.stringify(daemonWaits(false))}`, "the words of the wait");
}

/** Presses "Cancel" and waits until the dialog is closed. */
async function cancelled(app: BuiltApp): Promise<void> {
  await app.click("#daemon-cancel");
  await app.until(`!(${OPEN})`, "the dialog closed");
}

/** Chooses the menu's entry, presses the button of the dialog it opens, and waits until the dialog offers the end of a daemon that does not answer. */
async function asked(app: BuiltApp, entry: string): Promise<void> {
  expect(await choose(app, entry)).toBe(true);
  await app.until(`${OPEN} && ${HEAD} !== ${JSON.stringify(SILENT)}`, "the dialog that asks before the daemon ends");
  const from = performance.now();
  await app.click("#daemon-submit");
  await app.until(`${HEAD} === ${JSON.stringify(SILENT)}`, "the dialog's words on a daemon that does not answer");
  recordReading("the milliseconds until the window named a daemon that does not answer", performance.now() - from);
}

describe("a daemon of the built app that does not answer", () => {
  it('is named at "Restart Daemon…" and at "Quit Owlery Completely…" with the end the person can choose, which ends it with its pane; Cancel ends nothing, and while the app waits it has the status line name the process, and the next press gets the same offer; and the window attaches to the next daemon, or the app quits (S26, S27, S28)', async () => {
    const repository = temporaryRepository();
    cleanups.push(() => repository.remove());
    const received = join(repository.base, "received");
    const preload = join(__dirname, "fixtures", "held-at-pipe.cjs");
    const app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: received, NODE_OPTIONS: [process.env.NODE_OPTIONS, `--require "${preload}"`].filter(Boolean).join(" ") }, { inspectMain: true });
    cleanups.push(() => app.stop());
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await openReceiverPane(app, repository.repo, received);
    const runDir = join(app.userData, "run");
    const pane = new Received(received).pid();

    const first = await hold(runDir);
    expect(first.pid).toBe(app.daemonPid());
    await asked(app, "restart-daemon");
    expect(await app.evaluate(DIALOG)).toEqual(offered(first.pid, "End It and Restart"));

    await cancelled(app);
    // A wait that measures time on purpose: an end that Cancel began has ended the process by now.
    await pause(500, "an end that Cancel would have begun");
    expect([first.pid, pane].map(alive)).toEqual([true, true]);

    await asked(app, "restart-daemon");
    first.over();
    await app.click("#daemon-submit");
    expect(await untilGone([first.pid], STATE_MS), "the held daemon, still there").toEqual([]);
    expect(await untilGone([pane], STATE_MS), "its pane's process, still there").toEqual([]);
    const next = await until(() => {
      const pid = app.daemonPid();
      return pid === first.pid ? undefined : pid;
    }, "the daemon.json of the next daemon");
    await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent" && document.querySelector("#repositories [data-work-item]") !== null`, "the window attached to the next daemon, with its work item");
    expect(await app.evaluate(OPEN)).toBe(false);

    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    expect((await hold(runDir)).pid).toBe(next);
    // A person who closes the dialog under the wait goes on, sure that Owlery quits.
    await pressed(app, "quit-completely");
    await cancelled(app);
    await app.until(`${STATUS} === ${JSON.stringify(silentBehindDialog("quit", next))}`, "the status line's words on a quit whose dialog was closed");
    await asked(app, "quit-completely");
    expect(await app.evaluate(`document.getElementById("daemon-waits").textContent`)).toBe("");
    expect(await app.evaluate(DIALOG)).toEqual({ ...offered(next, "End It and Quit"), sessions: [] });
    // A main process whose inspector holds a session waits for it at its end.
    app.leaveMain();
    await app.click("#daemon-submit");
    expect(await untilGone([next], STATE_MS), "the held daemon, still there").toEqual([]);
    expect(await untilGone([app.pid], APP_END_MS), "the app after its daemon, still there").toEqual([]);
  }, 3 * CASE_MS);

  it('is named by the window of an app whose daemon is held as it starts, and "Quit Owlery Completely…" ends it and quits the app (S33)', async () => {
    let runDir = "";
    const app = await BuiltApp.start({}, {
      inspectMain: true,
      writeRun: (dir) => {
        runDir = dir;
        mkdirSync(join(dir, "archives", "1"), { recursive: true });
        execFileSync("mkfifo", [join(dir, "archives", "1", "manifest.json")]);
      },
    });
    cleanups.push(() => app.stop());
    // The daemon the app started on the case's own folder, while it holds that folder. It wrote no daemon.json, so the harness's stop of the app does not find it.
    const holding = (): number | undefined => lookAtHold(runDir)?.pid;
    cleanups.push(() => {
      const left = holding();
      if (left !== undefined) process.kill(left, "SIGKILL");
    });
    await app.until(`(${STATUS} ?? "").startsWith(${JSON.stringify(SILENT)})`, "the status line's sentence for a daemon that does not answer");
    const holder = await until(holding, "the held daemon's id");
    expect(await app.evaluate(STATUS)).toBe(`Owlery's background process does not answer. It is process ${String(holder)}. A disk or a network folder that does not answer can hold it up. Eject or disconnect that one. Owlery connects by itself once the process answers. If it still does not answer, choose "Quit Owlery Completely…" in the Owlery menu, which can end the process, and open Owlery again. See ${join(runDir, "daemon.log")}`);

    expect(await choose(app, "quit-completely")).toBe(true);
    await app.until(OPEN, "the dialog before a complete quit");
    app.leaveMain();
    await app.click("#daemon-submit");
    expect(await untilGone([holder], STATE_MS), "the held daemon, still there").toEqual([]);
    expect(await untilGone([app.pid], APP_END_MS), "the app after its daemon, still there").toEqual([]);
  }, 2 * CASE_MS);
});

/** Notes in the main process, from now on, each program it starts and each signal it sends but the 0 that asks whether a process exists. */
const NOTES_ACTS = `(() => {
  const programs = (typeof require === "function" ? require : process.mainModule.require)("node:child_process");
  globalThis.acts = [];
  for (const name of ["spawn", "execFile"]) {
    const run = programs[name];
    programs[name] = (...args) => (globalThis.acts.push([name, args[0]]), run(...args));
  }
  const kill = process.kill.bind(process);
  process.kill = (pid, signal) => (signal === 0 || globalThis.acts.push(["kill", pid, signal]), kill(pid, signal));
  return true;
})()`;
/** Notes in the page, from now on, the kind of each message it sends its daemon. */
const NOTES_SENT = `(() => { window.sent = []; const { send } = WebSocket.prototype; WebSocket.prototype.send = function (text) { window.sent.push(JSON.parse(text).type); return send.call(this, text); }; return true; })()`;
/** Waits until a process stands still at a signal, as `ps` says it: one that has not come to its own SIGSTOP yet would lose the SIGCONT sent before it. */
const standsStill = (pid: number) => until(() => (execFileSync("/bin/ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" }).startsWith("T") ? true : undefined), "the daemon stopped by the signal");
const SAYS_SILENT = `(${STATUS} ?? "").startsWith(${JSON.stringify(SILENT)})`;

describe("a window that found no daemon", () => {
  it("connects by itself once the daemon goes on, at its start and later, with one hello, and until then keeps the sentence, loads nothing again, starts no program and sends no signal (S7, S8, S9)", async () => {
    const preload = join(__dirname, "fixtures", "stopped-at-start.cjs");
    const app = await BuiltApp.start({ NODE_OPTIONS: [process.env.NODE_OPTIONS, `--require "${preload}"`].filter(Boolean).join(" ") }, { inspectMain: true });
    cleanups.push(() => app.stop());
    const runDir = join(app.userData, "run");
    // A case that fails while the daemon stands still lets it go, so the harness's stop of the app ends it: the process the case's own app started, while it holds the case's own folder.
    cleanups.push(() => {
      const pid = lookAtHold(runDir)?.pid;
      if (pid !== undefined) process.kill(pid, "SIGCONT");
    });

    /** Reads that the window waits on the stopped daemon `pid` and does nothing else, lets the daemon go, and reads that the window connects to it. */
    const connects = async (pid: number, how: string): Promise<void> => {
      await app.evaluateMain(NOTES_ACTS);
      await app.evaluate(NOTES_SENT);
      const says = await app.evaluate<string>(STATUS);
      expect(says).toContain(`It is process ${String(pid)}.`);
      // A wait that measures time on purpose: a few looks, each of which finds a daemon that stands still.
      await pause(3 * LOOK_MS, "the looks beside a daemon that stands still");
      expect([await app.evaluate(STATUS), await app.evaluate("window.sent")]).toEqual([says, []]);
      const from = performance.now();
      process.kill(pid, "SIGCONT");
      await app.until(`${STATUS} === "Daemon running, no agent" && document.querySelector(".screen:not([hidden])") !== null`, "the window connected to the daemon that goes on, with its lists");
      recordReading(`the milliseconds until the window connected to a daemon stopped ${how}`, performance.now() - from);
      // Neither note stands in a page loaded since.
      expect((await app.evaluate<string[]>("window.sent")).filter((type) => type === "hello")).toEqual(["hello"]);
      expect(await app.evaluateMain("globalThis.acts")).toEqual([]);
      expect(await app.loadedAnew()).toBe(false);
      expect(app.daemonPid()).toBe(pid);
    };

    await app.until(SAYS_SILENT, "the sentence for a daemon that does not answer");
    const pid = await until(() => lookAtHold(runDir)?.pid, "the stopped daemon's id");
    await standsStill(pid);
    // It names no address yet, so the window has none to wait at.
    expect(existsSync(join(runDir, "daemon.json"))).toBe(false);
    await connects(pid, "at its start");

    // The same daemon named its address by now, and the window waits there.
    process.kill(pid, "SIGSTOP");
    await standsStill(pid);
    await app.reload(SAYS_SILENT, "the sentence for a daemon that does not answer");
    await connects(pid, "after its start");
  }, 3 * CASE_MS);
});

describe("the answer to a press of the dialog before the daemon ends", () => {
  it("stands in the status line where the person opened the dialog again or closed it meanwhile, and leaves the dialog opened since as it is; and stands in the dialog that is still open", async () => {
    const app = await BuiltApp.start({}, { inspectMain: true });
    cleanups.push(() => app.stop());
    // The window takes its own notice back as it attaches to the daemon, so the case acts once it has.
    await app.until(`${STATUS} === "Daemon running, no agent"`, "the window attached to the daemon");
    // The main process's answer is stood in for, and comes when the case gives it, so no daemon is asked to stop.
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.endDaemon)}), electron.ipcMain.handle(${JSON.stringify(Channel.endDaemon)}, () => new Promise((answer) => { globalThis.answerTheEnd = answer; })), true)`);
    /** Gives the answer to the press that waits, once its request reached the main process. */
    const answers = async (answer: unknown): Promise<void> => {
      await until(async () => ((await app.evaluateMain<boolean>("globalThis.answerTheEnd !== undefined")) ? true : undefined), "the press's request in the main process");
      await app.evaluateMain(`(globalThis.answerTheEnd(${JSON.stringify(answer)}), delete globalThis.answerTheEnd)`);
    };
    const words = `(() => { const text = (id) => document.getElementById(id).textContent; return [${HEAD}, text("daemon-waits"), text("daemon-error"), document.getElementById("daemon-submit").disabled]; })()`;

    await pressed(app, "restart-daemon");
    await cancelled(app);
    expect(await choose(app, "quit-completely")).toBe(true);
    await app.until(OPEN, "the dialog opened again");
    await answers("The first did not stop.");
    await app.until(`${STATUS} === "The first did not stop."`, "the refusal in the status line, behind the dialog opened since");
    expect(await app.evaluate(words)).toEqual(["Quit Owlery completely", "", "", false]);

    await cancelled(app);
    await pressed(app, "restart-daemon");
    await cancelled(app);
    await answers({ held: 4242 });
    await app.until(`${STATUS} === ${JSON.stringify(silentBehindDialog("restart", 4242))}`, "the process in the status line, once the dialog was closed");

    await pressed(app, "quit-completely");
    await answers("The third did not stop.");
    await app.until(`document.getElementById("daemon-error").textContent === "The third did not stop."`, "the refusal in the dialog");
    expect(await app.evaluate(words)).toEqual(["Quit Owlery completely", "", "The third did not stop.", false]);
    expect(await app.evaluate(STATUS)).toBe(silentBehindDialog("restart", 4242));
  }, CASE_MS);
});
