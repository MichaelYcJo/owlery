// layer: logic
// The time limit of a check's command (`src/daemon/gate-limit.ts`): which
// time the lines of a run's file `waits` cover, and when a limit stops the
// command, over the text a case gives and the case's own clock. The gate of
// the daemon's chain under a limit it waited past stands in
// `chain-gate.test.ts`, and the chain command's, whose command is the suite's
// own launcher, in `chain-command-gate-waits.test.ts`.
import { afterEach, describe, expect, it, vi } from "vitest";
import { GATE_LIMIT_MS, gateLimit, waitedMs } from "../src/daemon/gate-limit";

const MINUTE = 60_000;

describe("the time a command's lines say it waited", () => {
  it("counts each moment once, whatever the order of the lines, and none outside the run (S15 of #2224)", () => {
    expect(waitedMs("1000 3000\n5000 6000\n", 0, 9_000)).toBe(3_000);
    // Two programs that wait at once, a line inside another, and a line written twice.
    expect(waitedMs("5000 6000\n2000 4000\n1000 3000\n2500 2600\n5000 6000\n", 0, 9_000)).toBe(4_000);
    expect(waitedMs("500 3000\n100 200\n8000 12000\n20000 21000\n", 1_000, 9_000)).toBe(3_000);
  });

  it("counts nothing of a line that does not read, ends before it begins or as it does, or spans more than 30 seconds, and the lines beside it all the same (S15 of #2224)", () => {
    expect(waitedMs("1000 31000\n", 0, MINUTE)).toBe(30_000);
    for (const line of ["1000 31001", "3000 2000", "2000 2000", "1000  2000", "1000 2000 ", "1000 2000 3000", "1e3 2e3", "-1 2000", "1000", "", `1000 ${"9".repeat(400)}`]) expect([line, waitedMs(`${line}\n40000 40500\n`, 0, MINUTE)]).toEqual([line, 500]);
    // A line that is not ended yet can lack its last digits.
    expect(waitedMs("1000 2000\n2000 2500", 0, MINUTE)).toBe(1_000);
  });
});

describe("the time limit of a check's command", () => {
  afterEach(() => void vi.useRealTimers());

  /** A command started now under `limitMs`, which waits through each minute of `waits`, counted from its start, and tells so every 10 s; `stoppedAt` gives the minutes after its start it was stopped at, or null. */
  function command(waits: (minute: number) => boolean, limitMs?: number): { end: () => void; stoppedAt: () => number | null } {
    vi.useFakeTimers();
    const from = Date.now();
    let text = "";
    let stopped: number | null = null;
    const lines = setInterval(() => {
      if (waits(Math.floor((Date.now() - 1 - from) / MINUTE))) text += `${String(Date.now() - 10_000)} ${String(Date.now())}\n`;
    }, 10_000);
    const limit = gateLimit(
      () => text,
      () => {
        stopped = (Date.now() - from) / MINUTE;
        clearInterval(lines);
      },
      limitMs,
    );
    return { end: limit.end, stoppedAt: () => stopped };
  }

  it("is 60 minutes, and a command that tells of no wait is stopped there (S13 of #2224)", () => {
    const { stoppedAt } = command(() => false);
    vi.advanceTimersByTime(3 * GATE_LIMIT_MS);
    expect([GATE_LIMIT_MS, stoppedAt()]).toEqual([60 * MINUTE, 60]);
  });

  it("goes on for as long as the command waited, also where it waits again past the limit, and stops it once it ran its time beside the waits (S12 of #2224)", () => {
    // It waits for the first 50 minutes and for 20 more from minute 70 on, so it works its 60 minutes by minute 130.
    const { stoppedAt } = command((minute) => minute < 50 || (minute >= 70 && minute < 90));
    vi.advanceTimersByTime(3 * GATE_LIMIT_MS);
    expect(stoppedAt()).toBe(130);
  });

  it("counts the time after the last line of a command that writes no more, so one that was suspended while it waited is stopped (S14 of #2224)", () => {
    const { stoppedAt } = command((minute) => minute < 5, 10 * MINUTE);
    vi.advanceTimersByTime(3 * GATE_LIMIT_MS);
    expect(stoppedAt()).toBe(15);
  });

  it("stops nothing once the command has ended", () => {
    const { end, stoppedAt } = command((minute) => minute < 5, 10 * MINUTE);
    // The first time the limit comes due it goes on, and the end ends that wait too.
    vi.advanceTimersByTime(12 * MINUTE);
    end();
    vi.advanceTimersByTime(3 * GATE_LIMIT_MS);
    expect(stoppedAt()).toBeNull();
  });
});
