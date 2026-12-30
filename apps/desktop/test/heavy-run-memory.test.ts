// layer: logic
// When a heavy command's memory is read (`src/daemon/heavy-runs.ts#watchMemory`):
// again within the run while no reading has found its process, and once every
// interval from then on. A stand-in takes the place of `ps`, and each reading
// waits until the case answers it, so no case starts a process and none waits
// on the clock. The reading over the machine's own `ps` stands in
// `ready-setup-run-pty.test.ts` and `heavy-run.test.ts` (issue #1670).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchMemory } from "../src/daemon/heavy-runs";
import { LOAD_EVERY_MS } from "../src/daemon/machine-turns";

/** The answers the readings under way wait for, in the order the readings started, and how many started in all. */
const ps = vi.hoisted(() => ({ waiting: [] as ((error: Error | null, listed: string) => void)[], started: 0 }));
vi.mock("node:child_process", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:child_process")>()),
  execFile: (_program: string, _args: string[], answer: (error: Error | null, listed: string) => void) => {
    ps.started += 1;
    ps.waiting.push(answer);
  },
}));

const PID = 4_242;
/** What `ps` lists while the process holds `kib` KiB. */
const holding = (kib: number): string => `    1     0  9000\n ${String(PID)}     1  ${String(kib)}\n`;
/** What `ps` lists while the process is not there. */
const WITHOUT = "    1     0  9000\n";

/** Answers the reading that has waited longest, a failed one with what `ps` printed before it failed. */
const answer = (listed: string | Error): void => {
  const next = ps.waiting.shift();
  if (next === undefined) throw new Error("no reading waits for an answer");
  if (listed instanceof Error) next(listed, holding(9_000));
  else next(null, listed);
};

/** Lets `ms` pass and answers with `listed` each reading that starts meanwhile, as it starts. */
const pass = (ms: number, listed: string): void => {
  for (let at = 0; at < ms; at += 50) {
    vi.advanceTimersByTime(50);
    while (ps.waiting.length > 0) answer(listed);
  }
};

beforeEach(() => {
  ps.waiting.splice(0);
  ps.started = 0;
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
});
afterEach(() => void vi.useRealTimers());

describe("the readings of a heavy command's memory", () => {
  it("go on within the first five seconds while none has found the process, whether it was missing, held no memory yet or `ps` failed, and the run is kept with what a later one found (S6)", () => {
    const read: number[] = [];
    const memory = watchMemory(PID, undefined, (bytes) => read.push(bytes));
    for (const nothing of [WITHOUT, holding(0), new Error("ps failed")]) {
      answer(nothing);
      expect(read).toEqual([]);
      vi.advanceTimersByTime(1_000);
      expect(ps.waiting).toHaveLength(1);
    }
    answer(holding(2_048));
    expect([read, memory.stop()]).toEqual([[2_048 * 1024], 2_048 * 1024]);
  });

  it("come once every five seconds after one has found the process, also where a later one does not find it, and the highest is kept (S7)", () => {
    const memory = watchMemory(PID);
    expect(ps.started).toBe(1);
    answer(holding(4_096));
    pass(LOAD_EVERY_MS - 50, holding(1));
    expect(ps.started).toBe(1);
    pass(50, WITHOUT);
    expect(ps.started).toBe(2);
    pass(10 * LOAD_EVERY_MS, WITHOUT);
    expect(ps.started).toBe(12);
    expect(memory.stop()).toBe(4_096 * 1024);
  });

  it("come six times more for a process no reading finds, and once every five seconds after that, and the run is kept with no memory (S7)", () => {
    const memory = watchMemory(PID);
    answer(WITHOUT);
    const hour = 60 * 60_000;
    pass(hour, WITHOUT);
    expect(ps.started).toBe(1 + hour / LOAD_EVERY_MS + 6);
    expect(memory.stop()).toBeNull();
  });

  it("end with the run: none starts after `stop`, whether one was under way or the next was due (S7)", () => {
    const underWay = watchMemory(PID);
    expect(underWay.stop()).toBeNull();
    answer(WITHOUT);
    const due = watchMemory(PID);
    answer(WITHOUT);
    expect(due.stop()).toBeNull();
    pass(2 * LOAD_EVERY_MS, WITHOUT);
    expect(ps.started).toBe(2);
  });

  it("are none for a command that started no process, which is kept with no memory", () => {
    const memory = watchMemory(undefined);
    pass(2 * LOAD_EVERY_MS, WITHOUT);
    expect([ps.started, memory.stop()]).toEqual([0, null]);
  });
});
