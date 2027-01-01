// layer: process
// The end of what a stage that the daemon's end cut left running
// (`src/daemon/cut-stage-end.ts`): which groups are never asked for, what a
// group of another user's programs reads as, and what a group that stands is
// given and told. Each group a case has signalled is one it started. The
// calls of `kill` that a case answers itself reach no process. The chain that
// starts again, or does not, by it stands in `chain-handover-cut.test.ts`.
import { spawn } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { endCut, groupStands, macStart, stageGroupStands, stageProcess } from "../src/daemon/cut-stage-end";
import { REFUSED, psStandsIn } from "./ps-stand-in";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A shell that leads a group of its own and works until it is ended, with the time it was started by. */
function group(): { pid: number; startedAt: number } {
  const startedAt = Date.now();
  const { pid } = spawn("/bin/sh", ["-c", "sleep 600 & wait"], { detached: true, stdio: "ignore" });
  if (pid === undefined) throw new Error("the shell did not start");
  cleanups.push(() => {
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
      // The group ended.
    }
  });
  return { pid, startedAt };
}

/** Has `answers` take the place of every `kill`, and gives each call. */
function killStandsIn(answers: (signal: string | number | undefined) => void): [number, string | number | undefined][] {
  const calls: [number, string | number | undefined][] = [];
  const spy = vi.spyOn(process, "kill").mockImplementation((pid, signal) => (calls.push([pid, signal]), answers(signal), true));
  cleanups.push(() => spy.mockRestore());
  return calls;
}

const failing = (code: string) => (): never => {
  throw Object.assign(new Error(`kill ${code}`), { code });
};
const SOON = { waitMs: 200, closed: () => false };

describe("the process group of a cut stage", () => {
  it("is never asked for by an id at or below 1, which names this process's own group or every process, and is read and signalled for none", async () => {
    const calls = killStandsIn(() => undefined);
    const asked = psStandsIn(cleanups, () => REFUSED);
    for (const pid of [1, 0, -7]) expect([groupStands(pid), await endCut(pid, Date.now(), SOON)]).toEqual([false, { signalled: false, stands: null }]);
    expect([calls, asked()]).toEqual([[], 0]);
  });

  it("stands where the system refuses the signal, as for a program of another user, and is gone only where it finds none", () => {
    killStandsIn(failing("EPERM"));
    expect(groupStands(4_242)).toBe(true);
    cleanups.pop()?.();
    killStandsIn(failing("ESRCH"));
    expect(groupStands(4_242)).toBe(false);
  });

  it("is ended where `/bin/ps` shows it as the stage's own, and is told as standing where it outlives SIGKILL", async () => {
    const { pid, startedAt } = group();
    const calls = killStandsIn(() => undefined);
    expect(await endCut(pid, startedAt, SOON)).toEqual({ signalled: true, stands: "it outlived SIGKILL" });
    expect(calls.filter(([, signal]) => signal !== 0)).toEqual([[-pid, "SIGTERM"], [-pid, "SIGKILL"]]);
    cleanups.pop()?.();
    expect(await endCut(pid, startedAt, { ...SOON, waitMs: 60_000 })).toEqual({ signalled: true, stands: null });
    expect(groupStands(pid)).toBe(false);
  });

  it("is left alone and told as standing where `/bin/ps` prints a start in a form of its own or nothing, and has the wait to end by itself", async () => {
    const { pid, startedAt } = group();
    for (const answer of ["echo yesterday", ":"]) {
      psStandsIn(cleanups, () => answer);
      expect(await endCut(pid, startedAt, SOON), answer).toEqual({ signalled: false, stands: "`/bin/ps` did not read the process that leads it: it printed no start of it" });
      cleanups.pop()?.();
    }
    expect(groupStands(pid)).toBe(true);
    // The group ends while the wait goes on: the case ends it once the wait has found it standing more than once.
    psStandsIn(cleanups, () => ":");
    let waited = 0;
    const end = endCut(pid, startedAt, { waitMs: 60_000, closed: () => ((waited += 1), false) });
    await until(() => (waited > 1 ? true : undefined), "the wait for the group's end");
    process.kill(-pid, "SIGKILL");
    expect(await end).toEqual({ signalled: false, stands: null });
  });

  it("is another program's where the stage stored its id under an earlier start of the Mac, and is then neither read, signalled nor told", async () => {
    const { pid, startedAt } = group();
    const asked = psStandsIn(cleanups, () => REFUSED);
    expect([await endCut(pid, startedAt, { ...SOON, boot: "an earlier start" }), asked(), groupStands(pid)]).toEqual([{ signalled: false, stands: null }, 0, true]);
    // The same group under this start of the Mac is the stage's, which it stored as it does at its own start.
    const { boot } = stageProcess(pid);
    expect([boot, stageGroupStands(pid, boot), stageGroupStands(pid, "an earlier start")]).toEqual([macStart(), true, false]);
    expect(await endCut(pid, startedAt, { ...SOON, boot })).toMatchObject({ stands: expect.any(String) });
  });

  it("is taken for the stage's where the stage stored no mark of the Mac's start, or macOS gives none now", () => {
    const { pid } = group();
    expect([stageGroupStands(pid, undefined), stageGroupStands(pid, "a start", () => null)]).toEqual([true, true]);
    const refuses = (): never => {
      throw REFUSED;
    };
    expect([macStart(), macStart(refuses), macStart(() => "\n")]).toEqual([expect.stringMatching(/^[0-9A-F-]{36}$/u), null, null]);
  });

  it("is waited for no longer once the daemon closes", async () => {
    const { pid, startedAt } = group();
    psStandsIn(cleanups, () => REFUSED);
    expect(await endCut(pid, startedAt, { waitMs: 60_000, closed: () => true })).toEqual({ signalled: false, stands: "`/bin/ps` did not read the process that leads it: spawn EPERM" });
  });
});
