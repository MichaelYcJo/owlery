// The case's own process slowed for a run of the layers `process`, `daemon`
// and `pty`. The configuration loads this module as a setup file of those
// three projects (`vitest.config.mts`), so it runs in the process of each of
// their test files before the file's first case. Where `OWLERY_TEST_SLOW` holds `1` in
// the environment of the suite's run, the process blocks its main thread for
// `SLOWED_PROCESS.blockMs` after each `SLOWED_PROCESS.runMs` it runs, from
// then to its end, by `Atomics.wait`, which uses no CPU. The daemon a case
// starts runs in that process, so its timers and its reading of what its
// children print come later, as on a slower machine, and no other process of
// the machine is loaded. Where the variable is absent or holds anything else,
// nothing is blocked. The layers `logic` and `app` do not load it: a `logic`
// case starts no process, so a block slows every act of it alike, and the
// built app's page is slowed by `slowed-page.ts`. A phase that adds or
// changes a case of those layers runs its file slowed with the variable once,
// by hand, and the broad gate sets it for no run. The cases stand in
// `apps/desktop/test/slowed-process.test.ts` (issue #977).
import { SLOW_VARIABLE } from "./slowed-page";

/**
 * The slowing a run asks for. On the owner's Mac on 2026-12-06 it ran
 * `daemon-machine-queue.test.ts` in 15.4 s against 7.96 s and failed #925's
 * case with the hosted runner's message in one run of two, and a block of
 * 20 ms after each 20 ms ran that file in 11.3 s and failed nothing. The
 * hosted runner took a file about 1.9 times as long as the Mac.
 */
export const SLOWED_PROCESS = { blockMs: 30, runMs: 10 } as const;

/** The key of the mark a slowed process holds on `globalThis`: the slowing, and the count of blocks so far. */
export const SLOWED_MARK = Symbol.for("owlery.slowedProcess");

/** The mark a slowed process holds under `SLOWED_MARK`. */
export type SlowedMark = { blockMs: number; runMs: number; blocks: number };

/** The slowing `env` asks for: `SLOWED_PROCESS` where `SLOW_VARIABLE` holds `1`, and null otherwise. */
export function slowedProcessOf(env: NodeJS.ProcessEnv = process.env): typeof SLOWED_PROCESS | null {
  return env[SLOW_VARIABLE] === "1" ? SLOWED_PROCESS : null;
}

/**
 * The real `setTimeout`, taken when the module loads, before the file's first
 * case. Vitest's fake timers replace the global one, so a slowing that
 * scheduled its blocks through it would block by the time a case advances the
 * fake clock: `blockMs` of real time for each `runMs` advanced.
 */
const realTimeout = globalThis.setTimeout;

/**
 * Blocks this process's main thread for `slowing.blockMs` after each
 * `slowing.runMs` it runs, from now to its end, and gives its mark. The blocks
 * go by real time alone, under a case's fake timers too. A process slows
 * once: where it holds a mark, as when a second test file runs in it, it
 * gives that mark and starts nothing. The timer keeps no process alive.
 */
export function slowProcess(slowing: typeof SLOWED_PROCESS): SlowedMark {
  const marks = globalThis as typeof globalThis & { [SLOWED_MARK]?: SlowedMark };
  const held = marks[SLOWED_MARK];
  if (held !== undefined) return held;
  const mark: SlowedMark = { blockMs: slowing.blockMs, runMs: slowing.runMs, blocks: 0 };
  marks[SLOWED_MARK] = mark;
  // Nothing notifies the cell, so each wait returns at its timeout.
  const cell = new Int32Array(new SharedArrayBuffer(4));
  const cycle = (): void => {
    Atomics.wait(cell, 0, 0, slowing.blockMs);
    mark.blocks += 1;
    realTimeout(cycle, slowing.runMs).unref();
  };
  realTimeout(cycle, slowing.runMs).unref();
  return mark;
}

const slowing = slowedProcessOf();
if (slowing !== null) slowProcess(slowing);
