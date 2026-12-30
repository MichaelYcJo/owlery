// layer: app
// Which user data folder the harness of the built app removes (`built-app.ts#BuiltApp.start`): a folder of a random name the
// start made is removed at the app's stop and at a start that fails, and a folder the caller named with `userDataAt` is the
// caller's, which neither removes. The screenshot run names its app's folder under the folder its hold keeps, and the hold's
// release alone removes what stands there, nothing where the run lost its hold, since the next run's app may stand at that
// name by then (./screenshots-folder.ts, ./screenshots-app.ts).
import { chmodSync, existsSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { holdDaemonsStart, killProgramsOn, programsOn, untilDaemonRuns } from "./app-programs";
import { BuiltApp, START_STOP_MS, STOP_MS } from "./built-app";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { CASE_MS } from "./waits";

// Each case makes a start of the app, and stops the app where the start succeeds.
describe("the user data folder the built app's harness removes", { timeout: CASE_MS + START_STOP_MS }, () => {
  let app: BuiltApp | undefined;
  const cleanups: (() => void)[] = [];

  afterEach(async () => {
    await app?.stop();
    app = undefined;
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  }, STOP_MS);

  /** A folder of the case's own for the app's, removed at the case's end, and the repository the app's worktrees stand beside. The folder stands where the start makes one, at a name as long: under a folder of the case's own, one level deeper, the app's stop waited out its bound of `APP_END_MS` in a run of 2026-12-18, and here it took under a second. */
  function ownGround(): { named: string; worktrees: string } {
    const named = realpathSync(mkdtempSync(join(tmpdir(), "owlery-app-")));
    cleanups.push(() => removeFolder(named));
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return { named, worktrees: made.root };
  }

  /** Starts the app with a `writeRun` that throws, and gives the user data folder the start was writing in when it failed. */
  async function failedStart(options: { userDataAt?: string }): Promise<string> {
    let runDir = "";
    await expect(
      BuiltApp.start(
        {},
        {
          ...options,
          writeRun: (given) => {
            runDir = given;
            throw new Error("the run folder could not be written");
          },
        },
      ),
    ).rejects.toThrow("the run folder could not be written");
    return dirname(runDir);
  }

  it("removes the folder of a random name it made, where the start fails", async () => {
    const userData = await failedStart({});
    expect(userData).toMatch(/\/owlery-app-[^/]+$/u);
    expect(existsSync(userData)).toBe(false);
  });

  it("fails a start with its own error and says beside it why the folder it made was not removed", async () => {
    let userData = "";
    const start = BuiltApp.start(
      {},
      {
        writeRun: (runDir) => {
          userData = dirname(runDir);
          cleanups.push(() => {
            chmodSync(runDir, 0o700);
            removeFolder(userData);
          });
          chmodSync(runDir, 0o000);
          throw new Error("the run folder could not be written");
        },
      },
    );
    await expect(start).rejects.toThrow(/^the run folder could not be written; and the end of the failed start failed: EACCES/u);
    expect(existsSync(userData)).toBe(true);
  });

  it("leaves the folder the caller named, where the start fails", async () => {
    const { named } = ownGround();
    expect(await failedStart({ userDataAt: named })).toBe(named);
    expect(existsSync(named)).toBe(true);
  });

  it("removes the folder of a random name it made, at the app's stop", async () => {
    const { worktrees } = ownGround();
    app = await BuiltApp.start({ OWLERY_WORKTREES: worktrees });
    const userData = app.userData;
    await app.stop();
    expect(existsSync(userData)).toBe(false);
  });

  it("leaves the folder the caller named at the app's stop, with what the start wrote in it", async () => {
    const { named, worktrees } = ownGround();
    app = await BuiltApp.start({ OWLERY_WORKTREES: worktrees }, { userDataAt: named });
    expect(app.userData).toBe(named);
    await app.stop();
    // The stand-in for `gh` the start writes under the app's folder (`built-app.ts#ghFolderOf`).
    expect(existsSync(join(named, "suite-gh", "gh"))).toBe(true);
  });

  it("removes the folder of a random name it made at the stop of a run that a signal ends, once the app and a daemon that has written no daemon.json yet have ended", async () => {
    const { worktrees } = ownGround();
    const started = await BuiltApp.start({ OWLERY_WORKTREES: worktrees, SHELL: "/usr/bin/true" }, { writeRun: holdDaemonsStart });
    cleanups.push(() => killProgramsOn(started.userData));
    await untilDaemonRuns(started.userData);
    started.stopNow();
    // Read in the turn of the call's return, as the end of a run that a signal ends is.
    expect(programsOn(started.userData)).toEqual([]);
    expect(existsSync(started.userData)).toBe(false);
  });

  it("leaves the folder the caller named at the stop of a run that a signal ends", async () => {
    const { named, worktrees } = ownGround();
    const started = await BuiltApp.start({ OWLERY_WORKTREES: worktrees }, { userDataAt: named });
    started.stopNow();
    expect(existsSync(join(named, "suite-gh", "gh"))).toBe(true);
  });
});
