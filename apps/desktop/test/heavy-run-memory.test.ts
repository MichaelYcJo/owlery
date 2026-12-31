// layer: logic
// When a heavy command's memory is read (`src/daemon/heavy-runs.ts#watchMemory`):
// a few times in the first seconds of its run, and once every five seconds
// as long as it goes on. A stand-in takes the place of `ps`, and each reading
// waits until the case answers it, so no case starts a process and none waits
// on the clock. The reading over the machine's own `ps` stands in
// `ready-setup-run-pty.test.ts` and `heavy-run.test.ts` (issue #1670).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchMemory } from "../src/daemon/heavy-runs";
import { LOAD_EVERY_MS } from "../src/daemon/machine-turns";
import type { PsRun } from "../src/daemon/process-list";

/** The answers the readings under way wait for, in the order the readings started, and how many started in all. */
const ps = vi.hoisted(() => ({ waiting: [] as ((run: PsRun) => void)[], started: 0 }));
vi.mock("../src/daemon/process-list", () => ({
  runPs: () => {
    ps.started += 1;
    return new Promise<PsRun>((answer) => ps.waiting.push(answer));
  },
}));

const PID = 4_242;
/** What `ps` lists while the process holds `kib` KiB. */
const holding = (kib: number): string => `    1     0  9000\n ${String(PID)}     1  ${String(kib)}\n`;
/** What `ps` lists while the process is not there. */
const WITHOUT = "    1     0  9000\n";

/** Answers the reading that has waited longest, a failed one with what `ps` printed before it failed, and returns once the watch has taken the answer. */
const answer = async (listed: string | Error): Promise<void> => {
  const next = ps.waiting.shift();
  if (next === undefined) throw new Error("no reading waits for an answer");
  next(listed instanceof Error ? { own: 1, printed: holding(9_000), error: listed } : { own: 1, printed: listed, error: null });
  await Promise.resolve();
};

/** Lets `ms` pass and answers with `listed` each reading that starts meanwhile, as it starts. */
const pass = async (ms: number, listed: string): Promise<void> => {
  for (let at = 0; at < ms; at += 50) {
    vi.advanceTimersByTime(50);
    while (ps.waiting.length > 0) await answer(listed);
  }
};

beforeEach(() => {
  ps.waiting.splice(0);
  ps.started = 0;
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
});
afterEach(() => void vi.useRealTimers());

describe("the readings of a heavy command's memory", () => {
  it("go on within the first five seconds while none has found the process, whether it was missing, held no memory yet or `ps` failed, and the run is kept with what a later one found (S6)", async () => {
    const read: number[] = [];
    const memory = watchMemory(PID, undefined, (bytes) => read.push(bytes));
    for (const nothing of [WITHOUT, holding(0), new Error("ps failed")]) {
      await answer(nothing);
      expect(read).toEqual([]);
      vi.advanceTimersByTime(1_000);
      expect(ps.waiting).toHaveLength(1);
    }
    await answer(holding(2_048));
    expect([read, memory.stop()]).toEqual([[2_048 * 1024], 2_048 * 1024]);
  });

  it("go on within the first five seconds after one has found the process too, so a short command is kept with the most it held and not with what its shell held as it started", async () => {
    const memory = watchMemory(PID);
    for (const held of [700, 300_000, 9_000]) {
      await answer(holding(held));
      vi.advanceTimersByTime(500);
    }
    expect(memory.stop()).toBe(300_000 * 1024);
  });

  it("come six times more in the first seconds of a run, and once every five seconds as long as it goes on, whether they find the process or not (S7)", async () => {
    for (const [listed, kept] of [[holding(4_096), 4_096 * 1024], [WITHOUT, null]] as const) {
      ps.started = 0;
      const memory = watchMemory(PID);
      await answer(listed);
      const at = [0];
      for (let ms = 50; ms <= 10_000; ms += 50) {
        const before = ps.started;
        await pass(50, listed);
        if (ps.started > before) at.push(ms);
      }
      expect(at).toEqual([0, 100, 300, 700, 1_500, 3_100, 5_000, 6_300, 10_000]);
      const hour = 60 * 60_000;
      await pass(hour - 10_000, listed);
      expect(ps.started).toBe(1 + hour / LOAD_EVERY_MS + 6);
      expect(memory.stop()).toBe(kept);
    }
  });

  it("end with the run: none starts after `stop`, whether one was under way or the next was due (S7)", async () => {
    const underWay = watchMemory(PID);
    expect(underWay.stop()).toBeNull();
    await answer(WITHOUT);
    const due = watchMemory(PID);
    await answer(WITHOUT);
    expect(due.stop()).toBeNull();
    await pass(2 * LOAD_EVERY_MS, WITHOUT);
    expect(ps.started).toBe(2);
  });

  it("are none for a command that started no process, which is kept with no memory", async () => {
    const memory = watchMemory(undefined);
    await pass(2 * LOAD_EVERY_MS, WITHOUT);
    expect([ps.started, memory.stop()]).toEqual([0, null]);
  });
});
