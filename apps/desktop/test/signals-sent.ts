// What the end of a git asks for, read where the daemon's code asks for it
// and not from a clock: the signals it sends to the git's process group, and
// how long it waits before the kill (`src/daemon/bounded-git.ts`). An act
// whose git is ended settles once the processes went, which takes a loaded
// machine as long as it takes. So a case that says that no kill was waited
// for reads that none was sent, one that says how long the code let the git
// run reads the timer that ran out before the first signal, and one that says
// that the kill came with the grace reads the longest wait asked for between
// the two signals.
import { vi } from "vitest";

/** Whether a call of `process.kill` sends a signal to a process group. A signal of 0 asks whether a process runs, and a call that names none is no call of the daemon's. */
const toGroup = (pid: number, name: string | number | undefined): name is string | number => pid < 0 && name !== undefined && name !== 0;

/**
 * Notes, from this call until the cleanup given to `cleanups` runs, each
 * signal this process sends to a process group, in order, and each timer it
 * sets. `longestWait` gives the longest timer set between the first of the
 * signals and the last, in milliseconds, 0 where there is none. A git that
 * runs after the last signal has a limit of its own, which is no wait for the
 * signal. `waitedBefore` gives, for each of the signals, the time that the
 * timer which ran out last before it was set for, or null where none of those
 * set from this call on had: what the code waited on before it asked for the
 * end. A timer that was set and has not run out, such as the limit of another
 * git, is no such wait.
 */
export function signalsSent(cleanups: (() => unknown)[]): { signals: () => (string | number)[]; longestWait: () => number; waitedBefore: () => (number | null)[] } {
  /** What the timer that ran out last was set for. */
  let ranOut: number | null = null;
  const waited: (number | null)[] = [];
  const [sends, sets] = [process.kill.bind(process), globalThis.setTimeout];
  const kill = vi.spyOn(process, "kill").mockImplementation((pid, name) => {
    if (toGroup(pid, name)) waited.push(ranOut);
    return sends(pid, name);
  });
  const timer = vi.spyOn(globalThis, "setTimeout").mockImplementation(((runs: (...given: unknown[]) => void, ms?: number, ...given: unknown[]) =>
    sets(() => {
      ranOut = ms ?? 0;
      runs(...given);
    }, ms)) as typeof setTimeout);
  cleanups.push(() => (kill.mockRestore(), timer.mockRestore()));
  /** The signals sent to a group, each with where its call stands among all calls of the two. */
  const sent = () => kill.mock.calls.flatMap(([pid, name], at) => (toGroup(pid, name) ? [{ name, order: kill.mock.invocationCallOrder[at] ?? 0 }] : []));
  return {
    signals: () => sent().map(({ name }) => name),
    waitedBefore: () => [...waited],
    longestWait: () => {
      const orders = sent().map(({ order }) => order);
      const between = (order: number): boolean => order > Math.min(...orders) && order < Math.max(...orders);
      return Math.max(0, ...timer.mock.calls.flatMap(([, ms], at) => (between(timer.mock.invocationCallOrder[at] ?? 0) ? [ms ?? 0] : [])));
    },
  };
}
