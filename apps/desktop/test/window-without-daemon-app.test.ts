// layer: app
// What a window does whose load found no daemon (`src/renderer/connect.ts` and
// `src/main/daemon-look.ts`), in the built app, started in the background: it
// connects by itself once the daemon it waits for goes on, and says so once
// that one has ended. Where a complete quit did not come, it says so, and the
// dialog that offers the end by force (`src/renderer/removal.ts`) says who
// starts a new daemon. The daemon is the app's own, stopped by a signal: at its
// start by itself (`fixtures/stopped-at-start.cjs`), and later by the case,
// which lets it go.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lookAtHold } from "../src/daemon/run-folder-hold";
import { LOOK_MS } from "../src/renderer/connect";
import { daemonWaits, silentBehindDialog } from "../src/renderer/view/removal";
import { BuiltApp } from "./built-app";
import { recordReading } from "./recorded-times";
import { CASE_MS, pause, until } from "./waits";

const cleanups: (() => unknown)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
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
const STATUS = `document.getElementById("status")?.textContent`;
const SAYS_SILENT = `(${STATUS} ?? "").startsWith("Owlery's background process does not answer")`;
const OPEN = `document.getElementById("daemon-dialog")?.open === true`;

/** Chooses "Quit Owlery Completely…" in the application menu, presses "Quit" in its dialog, and waits until the dialog says that Owlery waits. The page has sent the press to the main process by then. */
async function quits(app: BuiltApp): Promise<void> {
  expect(await app.evaluateMain(`(electron.Menu.getApplicationMenu().getMenuItemById("quit-completely").click(), true)`)).toBe(true);
  await app.until(OPEN, "the dialog before a complete quit");
  await app.click("#daemon-submit");
  await app.until(`document.getElementById("daemon-waits").textContent === ${JSON.stringify(daemonWaits(false))}`, "the words of the wait");
}

/** What the dialog says to a person who rather presses "Cancel", at a complete quit a daemon that stands still does not hear. It is closed with "Cancel". */
async function offered(app: BuiltApp): Promise<string> {
  await quits(app);
  await app.until(`document.getElementById("daemon-submit").textContent === "End It and Quit"`, "the offer of the end by force");
  const says = await app.evaluate<string>(`document.getElementById("daemon-says").textContent`);
  await app.click("#daemon-cancel");
  await app.until(`!(${OPEN})`, "the dialog closed");
  return says;
}

describe("a window that found no daemon", () => {
  it("connects by itself once the daemon goes on, at its start and later, with one hello, and until then keeps the sentence, loads nothing again, starts no program and sends no signal; it is told how a complete quit ended, also where the load before its own fails after it was refused; the offer of an end by force says who starts a new daemon; and it says so once the daemon it waits for has ended (S7, S8, S9, S10, S11)", async () => {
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

    process.kill(pid, "SIGSTOP");
    await standsStill(pid);
    // The window is connected still, and would load again at the daemon's end.
    expect(await offered(app)).toMatch(/, and Owlery starts a new one\.$/u);
    // The load of the next page waits for its start as the person quits and loads the page once more, and it fails after the newest page was refused.
    await app.reload(`${STATUS} === ""`, "the page whose start of the daemon waits");
    await quits(app);
    await app.reload(`${STATUS} === "Owlery is quitting."`, "the refusal of a page loaded under a complete quit");
    await app.until(`${STATUS} === ${JSON.stringify(silentBehindDialog("quit", pid))}`, "how the complete quit ended");
    expect(await offered(app)).toMatch(/\. If your work items do not appear then, quit Owlery and open it again to start a new one\.$/u);
    // A daemon the load started right before it gave up takes the folder of the ended one, and is ended as it is.
    await until(async () => {
      const holder = lookAtHold(runDir)?.pid;
      if (holder !== undefined) process.kill(holder, "SIGKILL");
      return /^Owlery's background process, process \d+, has ended\. Quit Owlery and open it again to start a new one\.$/u.test(await app.evaluate<string>(STATUS)) ? true : undefined;
    }, "the sentence for a daemon that has ended");
  }, 3 * CASE_MS);
});
