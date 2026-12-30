// layer: app
// The order in which the harness stops the built app (`built-app.ts#endApp`,
// issue #1318): a stop right after the start, whose daemon has written no
// `daemon.json`, a stop of an app that is slow to end, which starts a daemon
// in place of one that ended while it runs, and a start that fails once the
// app was spawned. After each of these, no program of the app runs on its folder and
// the folder is gone, removed once. The stop of a run that a signal ends
// stands in `built-app-user-data.test.ts`, and the order with plain
// processes in `built-app.test.ts`. One case holds what a call of the harness
// says where the app ended before it answered (#1636).
import { existsSync } from "node:fs";
import { dirname } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { holdDaemonsStart, killProgramsOn, programsOn, untilDaemonRuns } from "./app-programs";
import { BuiltApp, STOP_MS } from "./built-app";
import { removeFolder } from "./remove-folder";
import { STATE_MS } from "./waits";

/** What the start does in place of slowing the page, where a case has it fail. */
const slowing = vi.hoisted(() => ({ fails: undefined as (() => Promise<never>) | undefined }));
vi.mock("./slowed-page", async (original) => {
  const real = await original<typeof import("./slowed-page")>();
  return { ...real, slowingOf: () => (slowing.fails === undefined ? real.slowingOf() : real.SLOWED), slowPage: (...given: Parameters<typeof real.slowPage>) => slowing.fails?.() ?? real.slowPage(...given) };
});
vi.mock("./remove-folder", async (original) => {
  const real = await original<typeof import("./remove-folder")>();
  return { ...real, removeFolder: vi.fn(real.removeFolder) };
});

// Each case encloses a start, a wait for its daemon and a stop.
describe("the harness's stop of the built app", { timeout: 3 * STATE_MS + STOP_MS }, () => {
  let app: BuiltApp | undefined;
  /** The user data folder of the case's app. */
  let userData = "";
  beforeEach(() => {
    vi.mocked(removeFolder).mockClear();
  });
  afterEach(async () => {
    slowing.fails = undefined;
    try {
      await app?.stop();
    } finally {
      if (userData !== "") killProgramsOn(userData);
      app = undefined;
      userData = "";
    }
  }, STOP_MS);

  /** Reads that nothing of the app is left on its folder, and that the harness removed the folder with one call of the suite's removal. */
  function nothingLeft(): void {
    expect(programsOn(userData)).toEqual([]);
    expect(existsSync(userData)).toBe(false);
    expect(vi.mocked(removeFolder).mock.calls.filter(([folder]) => folder === userData)).toHaveLength(1);
  }

  it("ends a daemon that has written no daemon.json yet as soon as it is asked, and kills nothing (S1)", async () => {
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { writeRun: holdDaemonsStart });
    userData = app.userData;
    await untilDaemonRuns(userData);
    expect(app.daemonPid()).toBeUndefined();
    expect(await app.stop()).toEqual([]);
    nothingLeft();
  });

  it("keeps the daemon until an app that is slow to end has ended, so the app starts none in its place (S2)", async () => {
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { inspectMain: true });
    userData = app.userData;
    await app.until(`document.getElementById("status").textContent.startsWith("Daemon running")`, "the daemon the window is connected to");
    // The app's first quit is held back for 3 s, which is longer than a window that lost its daemon waits before it loads again and asks for one.
    await app.evaluateMain("(electron.app.once('before-quit', (event) => { event.preventDefault(); setTimeout(() => electron.app.quit(), 3000); }), true)");
    expect(await app.stop()).toEqual([]);
    nothingLeft();
  });

  it("fails a call the window had not answered as the app ended, and each call after it, and names the call (#1636)", async () => {
    app = await BuiltApp.start({ SHELL: "/usr/bin/true" });
    userData = app.userData;
    const closed = /^Runtime\.evaluate of ".+": the connection to the debugging port has closed/;
    const unanswered = expect(app.evaluate("new Promise(() => {})")).rejects.toThrow(closed);
    process.kill(app.pid, "SIGKILL");
    await unanswered;
    await expect(app.evaluate("1 + 1")).rejects.toThrow(closed);
  });

  it("ends the app and its daemon where the start fails once the app was spawned, and the start fails with its own error (S6)", async () => {
    slowing.fails = async () => {
      await untilDaemonRuns(userData);
      throw new Error("the page could not be slowed");
    };
    const failed = await BuiltApp.start(
      { SHELL: "/usr/bin/true" },
      {
        writeRun: (runDir) => {
          userData = dirname(runDir);
          holdDaemonsStart(runDir);
        },
      },
    ).catch((error: unknown) => error);
    expect((failed as Error).message).toBe("the page could not be slowed");
    nothingLeft();
  });
});
