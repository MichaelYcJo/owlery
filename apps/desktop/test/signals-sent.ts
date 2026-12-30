// What the end of a git asks for, read where the daemon's code asks for it
// and not from a clock: the signals it sends to the git's process group, and
// how long it waits before the kill (`src/daemon/bounded-git.ts`). An act
// whose git is ended settles once the processes went, which takes a loaded
// machine as long as it takes. So a case that says that no kill was waited
// for reads that none was sent, and one that says that the kill came with the
// grace reads the longest wait asked for after the first signal.
import { vi } from "vitest";

/**
 * Notes, from this call until the cleanup given to `cleanups` runs, each
 * signal this process sends to a process group, in order, and each timer it
 * sets after the first of them. `longestWait` gives the longest of those
 * timers in milliseconds, 0 where there is none. The polls of `waits.ts` are
 * among them, and are far shorter than a grace.
 */
export function signalsSent(cleanups: (() => unknown)[]): { signals: () => (string | number)[]; longestWait: () => number } {
  const kill = vi.spyOn(process, "kill");
  const timer = vi.spyOn(globalThis, "setTimeout");
  cleanups.push(() => (kill.mockRestore(), timer.mockRestore()));
  /** The signals sent to a group, each with where its call stands among all calls of the two. A signal of 0 asks whether a process runs. */
  const sent = () => kill.mock.calls.flatMap(([pid, name], at) => (pid < 0 && name !== undefined && name !== 0 ? [{ name, order: kill.mock.invocationCallOrder[at] ?? 0 }] : []));
  return {
    signals: () => sent().map(({ name }) => name),
    longestWait: () => {
      const first = sent()[0]?.order ?? Infinity;
      return Math.max(0, ...timer.mock.calls.flatMap(([, ms], at) => ((timer.mock.invocationCallOrder[at] ?? 0) > first ? [ms ?? 0] : [])));
    },
  };
}
