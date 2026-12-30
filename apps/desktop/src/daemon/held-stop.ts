// The second thread of a stop (`stop-limit.ts`), which ends the daemon's
// process where a call holds the thread its code runs on, such as a look at a
// folder the system does not answer for: no timer of that thread runs then,
// so the stop's own limit never comes. The thread starts as a stop begins and
// stands only while it runs, since one that always stood would cost each
// daemon some megabytes. It is told when the stop began and asks nothing of
// the first thread after that. At `HELD_TIMES.endMs`, past the stop's own
// limit, the process still stands only where the first thread did not run its
// timers or a git deletes a worktree's files. It waits for such a
// git, and otherwise ends what the process had started (`daemon-children.ts`),
// writes one line to the log and kills the process. A process that ends sooner
// ends the thread with it and keeps its exit code. The end of what held the
// first thread lets that one run again, so from the moment the second ends the
// first program, the first thread leaves the end of the process to it.
//
// The thread runs the build's `held-stop.js` (`held-stop-main.ts`), which
// stands beside the daemon's script.
import { writeSync } from "node:fs";
import { Worker } from "node:worker_threads";
import { GIT_LIMIT_MS } from "./bounded-git";
import { type DaemonChild, LIST_LIMIT_MS, childrenOf, endChildren } from "./daemon-children";
import { DELETED_WAIT_MS, STOP_LIMIT_MS } from "./stop-limit";
import { heldStopLine, heldUnstartedLine } from "./stop-record";

/** How long, in milliseconds, past each end the stop has by itself this one comes, so a process whose thread runs has ended by its own. */
const PAST_MS = 1000;

/** The times of the thread's end, in milliseconds. */
export interface HeldTimes {
  /** How long after the stop began the process is ended, where no git deletes then. The app waits longer for the process to be gone, with the reading of what it started and that one's end (`src/main/daemon-client.ts#STOP_WAIT_MS`). */
  endMs: number;
  /** How long after a git that deletes was last seen the process is ended. */
  deletedWaitMs: number;
  /** How long after the stop began the process is ended whatever git deletes. */
  latestMs: number;
  /** How often a git that deletes is looked for again. */
  lookMs: number;
}

/** The thread's own times. The latest one stands past the limit of a git that deletes (`bounded-git.ts#GIT_LIMIT_MS`) that started while the stop still ran, so such a git ends at its own limit where the first thread runs. */
export const HELD_TIMES: HeldTimes = { endMs: STOP_LIMIT_MS + PAST_MS, deletedWaitMs: DELETED_WAIT_MS + PAST_MS, latestMs: GIT_LIMIT_MS + 30_000, lookMs: 500 };

/** What the thread is told: when the stop began, on the clock every thread of the process shares (`now`), and its times. `taken` is memory both threads read, whose one number is 1 once the second thread has begun the end. */
export interface HeldStop {
  beganMs: number;
  times: HeldTimes;
  taken: Int32Array<SharedArrayBuffer>;
}

/** The time, in milliseconds, on the one clock of the process: that of `performance` begins anew in each thread. */
const now = (): number => Number(process.hrtime.bigint() / 1_000n) / 1000;

/**
 * Starts the thread with the build's `held-stop.js`, for a stop that begins
 * now. Where it cannot start, the log says so in one line and the stop goes on
 * by its own limit alone. What it gives is called by the first thread right
 * before that one ends the process: it returns at once, and never where the
 * second thread has begun the end, so nothing the daemon would do then comes
 * before the process is killed.
 */
export function startHeldStop(script: string, log: (line: string) => void, times: HeldTimes = HELD_TIMES): () => void {
  const told: HeldStop = { beganMs: now(), times, taken: new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT)) };
  const unstarted = (error: unknown): void => log(heldUnstartedLine(process.pid, new Date(), (error as NodeJS.ErrnoException).code ?? "an error with no code"));
  try {
    const thread = new Worker(script, { workerData: told });
    thread.on("error", unstarted);
  } catch (error) {
    unstarted(error);
  }
  return () => void Atomics.wait(told.taken, 0, 1);
}

/** What the thread's end does with the process, and what a case gives in its place. */
export interface HeldUses {
  children: (limitMs: number) => Promise<DaemonChild[] | null>;
  end: (children: readonly DaemonChild[], again: () => Promise<DaemonChild[] | null>) => Promise<string[]>;
  /** Writes a line to the process's own output, which is the daemon's log, with no turn of the first thread. */
  log: (line: string) => void;
  kill: () => void;
}

const OF_PROCESS: HeldUses = {
  children: (limitMs) => childrenOf(process.pid, limitMs),
  end: (children, again) => endChildren(process.pid, children, again),
  log: (line) => void writeSync(1, `${line}\n`),
  kill: () => process.kill(process.pid, "SIGKILL"),
};

/**
 * The thread's work, as the head of this file states. The two readings of what
 * the process had started, before its end and a second after, have
 * `LIST_LIMIT_MS` together. Where the first gives nothing in it, the process
 * alone is ended.
 */
export async function endHeld({ beganMs, times, taken }: HeldStop, uses: HeldUses = OF_PROCESS): Promise<void> {
  const since = (): number => now() - beganMs;
  const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
  const deletes = (children: readonly DaemonChild[] | null): boolean => children?.some((child) => child.deletes) === true;
  let ended: string[] | null = null;
  try {
    await wait(times.endMs - since());
    let asked = since();
    let children = await uses.children(LIST_LIMIT_MS);
    if (deletes(children)) {
      let seen = since();
      while (since() - seen < times.deletedWaitMs && since() < times.latestMs) {
        await wait(times.lookMs);
        asked = since();
        children = await uses.children(LIST_LIMIT_MS);
        // A reading that gave nothing says nothing of the git.
        if (children === null || deletes(children)) seen = asked;
      }
    }
    Atomics.store(taken, 0, 1);
    if (children !== null) {
      const left = LIST_LIMIT_MS - (since() - asked);
      ended = await uses.end(children, () => uses.children(left));
    }
  } finally {
    try {
      uses.log(heldStopLine(process.pid, new Date(), { afterMs: since(), ended }));
    } finally {
      uses.kill();
    }
  }
}
