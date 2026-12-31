// layer: logic
// When a heavy command's memory is read and which figure is kept
// (`src/daemon/command-memory.ts#watchMemory`). A stand-in takes the place of
// `footprint`, and each reading waits until the case answers it, so no case
// starts a process and none waits on the clock. The texts are what the
// program printed on macOS 26.6. The reading of real processes by the
// machine's own `footprint` stands in `command-memory.test.ts`, and its way
// into the runs' file in `heavy-run.test.ts` (issues #1670, #2226).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchMemory } from "../src/daemon/command-memory";
import { LOAD_EVERY_MS } from "../src/daemon/machine-turns";
import { REFUSED } from "./ps-stand-in";

/** The answers the readings under way wait for, in the order the readings started, with the arguments of each; how many started in all; how many were ended; and whether macOS refuses the next start. */
const footprint = vi.hoisted(() => ({ waiting: [] as ((error: Error | null, printed: string) => void)[], asked: [] as string[][], ended: 0, refuses: false }));
vi.mock("node:child_process", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:child_process")>()),
  execFile: (_program: string, args: string[], _options: object, answer: (error: Error | null, printed: string) => void) => {
    footprint.asked.push(args);
    if (footprint.refuses) throw REFUSED;
    footprint.waiting.push(answer);
    return { kill: () => (footprint.ended += 1), unref: () => undefined };
  },
}));

const PID = 25_697;
const MIB = 1024 * 1024;

/** What `footprint` prints for the processes, each an id with its bytes, or null for one that ended meanwhile, and the line of their sum where one is given. */
const printed = (each: [number, number | null][], sum?: string): string =>
  [
    ...each.flatMap(([pid, bytes]) => ["=".repeat(70), `perl [${String(pid)}]: 64-bit${bytes === null ? "" : `    Footprint: ${String(bytes)} B (16384 bytes per page)`}`, "=".repeat(70), "", "Auxiliary data:", "    phys_footprint: 868544 B", "    phys_footprint_peak: 999999999999 B", ""]),
    ...(sum === undefined ? [] : ["=".repeat(70), `Summary Footprint: ${sum}`, "=".repeat(70), ""]),
  ].join("\n");
/** What it prints for the command's process alone. */
const alone = (bytes: number): string => printed([[PID, bytes]]);

/** Answers the reading under way, a failed one with a whole answer it printed before it failed. */
const answer = (text: string | Error): void => {
  const next = footprint.waiting.shift();
  if (next === undefined) throw new Error("no reading waits for an answer");
  if (text instanceof Error) next(text, alone(9_000 * MIB));
  else next(null, text);
};

/** Lets `ms` pass and answers with `text` each reading that starts meanwhile, as it starts. */
const pass = (ms: number, text: string): void => {
  for (let at = 0; at < ms; at += 50) {
    vi.advanceTimersByTime(50);
    while (footprint.waiting.length > 0) answer(text);
  }
};

beforeEach(() => {
  footprint.waiting.splice(0);
  footprint.asked.splice(0);
  footprint.ended = 0;
  footprint.refuses = false;
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
});
afterEach(() => void vi.useRealTimers());

/** An answer of `footprint` that gives no figure of the command, by what it is. */
const NOTHING: [string, string | Error][] = [
  ["the program failed", new Error("Command failed: /usr/bin/footprint")],
  ["it printed nothing", ""],
  ["it took the id for a part of another process's name", printed([[26_252, 5 * MIB]])],
  ["it took the id for a part of the names of others", printed([[26_252, 5 * MIB], [26_253, 5 * MIB]], `${String(10 * MIB)} B`)],
  ["the command's process ended meanwhile", printed([[PID, null], [25_729, 5 * MIB]], `${String(5 * MIB)} B`)],
  ["it says itself that the sum can be wrong", printed([[PID, 5 * MIB], [25_729, 5 * MIB]], `${String(12 * MIB)} B (may be invalid due to errors)`)],
  ["it gave no sum for several processes", printed([[PID, 5 * MIB], [25_729, 5 * MIB]])],
  ["the process held nothing yet", alone(0)],
];

describe("the readings of a heavy command's memory", () => {
  it("ask for the command's process with what descends from it, in bytes", () => {
    watchMemory(PID).stop();
    expect(footprint.asked).toEqual([["-t", "--noCategories", "-f", "bytes", "-p", "25697"]]);
  });

  it.each(NOTHING)("count for nothing where %s, and go on, so the run is kept with what a later one found (S5)", (_, nothing) => {
    const read: number[] = [];
    const memory = watchMemory(PID, { onRead: (bytes) => read.push(bytes) });
    answer(nothing);
    expect(read).toEqual([]);
    vi.advanceTimersByTime(100);
    answer(alone(2 * MIB));
    expect([read, memory.stop()]).toEqual([[2 * MIB], 2 * MIB]);
  });

  it("leave a run with no figure where macOS refuses every start (S5)", () => {
    footprint.refuses = true;
    const memory = watchMemory(PID);
    pass(1_000, "");
    expect([footprint.asked.length, memory.stop()]).toEqual([4, null]);
  });

  it("keep the sum macOS gives for the command and what it started, which counts what they share once, and not the sum of the lines (S4)", () => {
    const memory = watchMemory(PID);
    answer(printed([[PID, 70 * MIB], [25_729, 66 * MIB], [25_730, null], [25_731, 66 * MIB]], `${String(76 * MIB)} B`));
    expect(memory.stop()).toBe(76 * MIB);
  });

  it("go on after one has found the process too, so a short command is kept with the most it held and not with what its shell held as it started", () => {
    const memory = watchMemory(PID);
    for (const [held, next] of [[1, 100], [300, 200], [9, 400]] as const) {
      answer(alone(held * MIB));
      vi.advanceTimersByTime(next);
    }
    expect(memory.stop()).toBe(300 * MIB);
  });

  it("come a few times in the first seconds of a run, and once every five seconds as long as it goes on, whether they find the process or not (S7 of #1670)", () => {
    for (const [text, kept] of [[alone(4 * MIB), 4 * MIB], ["", null]] as const) {
      footprint.asked.splice(0);
      const memory = watchMemory(PID);
      answer(text);
      const at = [0];
      for (let ms = 50; ms <= 20_000; ms += 50) {
        const before = footprint.asked.length;
        pass(50, text);
        if (footprint.asked.length > before) at.push(ms);
      }
      expect(at).toEqual([0, 100, 300, 700, 1_500, 3_100, 6_300, 11_300, 16_300]);
      pass(60 * 60_000, text);
      expect(footprint.asked.length).toBe(9 + (60 * 60_000) / LOAD_EVERY_MS);
      expect(memory.stop()).toBe(kept);
    }
  });

  it("come one at a time, each no sooner after the last than twenty times what that one took, and than twenty times the limit where the Mac slept during it (H1's rule of a twentieth)", () => {
    const memory = watchMemory(PID, { limitMs: 1_000 });
    for (const [took, waits] of [[400, 8_000], [50, 1_000], [3_600_000, 20_000]] as const) {
      const before = footprint.asked.length;
      vi.advanceTimersByTime(took);
      expect(footprint.asked.length).toBe(before);
      answer(alone(MIB));
      vi.advanceTimersByTime(waits - 1);
      expect(footprint.asked.length).toBe(before);
      vi.advanceTimersByTime(1);
      expect(footprint.asked.length).toBe(before + 1);
    }
    memory.stop();
  });

  it("end with the run: `stop` ends the one under way, whose answer is no longer kept, and none starts after it, nor where the next was due (S7 of #1670)", () => {
    const read: number[] = [];
    const underWay = watchMemory(PID, { onRead: (bytes) => read.push(bytes) });
    expect([underWay.stop(), footprint.ended]).toEqual([null, 1]);
    answer(alone(MIB));
    const due = watchMemory(PID);
    answer("");
    expect(due.stop()).toBeNull();
    pass(2 * LOAD_EVERY_MS, "");
    expect([read, footprint.asked.length]).toEqual([[], 2]);
  });

  it("are none for a command that started no process, which is kept with no memory", () => {
    const memory = watchMemory(undefined);
    pass(2 * LOAD_EVERY_MS, "");
    expect([footprint.asked.length, memory.stop()]).toEqual([0, null]);
  });
});
