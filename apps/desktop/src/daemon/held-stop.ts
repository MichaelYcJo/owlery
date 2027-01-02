// The second thread of a stop (`stop-limit.ts`), which ends the daemon's
// process where a call holds the thread its code runs on, such as a look at a
// folder the system does not answer for: no timer of that thread runs then,
// so the stop's own limit never comes. The thread starts as a stop begins and
// stands only while it runs, since one that always stood would cost each
// daemon some megabytes. It is told when the stop began and asks nothing of
// the first thread after that. A timer of the first thread notes in memory
// both read that it still runs (`BEAT_MS`). At `HELD_TIMES.endMs`, past the
// stop's own limit, the second looks at that note. A first thread that runs
// ends the process by itself, though it can put its limit off, as for a git
// that deletes a worktree's files and for the act of one that has just ended,
// so the second waits for as long as it does. Where the first has not run for
// `HELD_TIMES.stillMs`, a call holds it, and the second waits for a git that
// deletes alone. Neither wait goes past `HELD_TIMES.latestMs`, since a git
// that no signal ends would keep a first thread that runs waiting for good.
// The second then ends what the process had started, as the system lists it
// (`daemon-children.ts`), writes one line to the log and kills the process.
// Where the system gives no list, it reads again until one comes, up to
// `HELD_TIMES.latestMs`: a process killed without it can leave an agent at
// work that no window shows. A process that ends sooner ends the thread with it
// and keeps its exit code. The end of what held the first thread lets that one
// run again, so from the moment the second ends the first program, the first
// thread leaves the end of the process to it.
//
// The thread runs the build's `held-stop.js` (`held-stop-main.ts`), which
// stands beside the daemon's script.
import { writeSync } from "node:fs";
import { Worker } from "node:worker_threads";
import { GIT_LIMIT_MS } from "./bounded-git";
import { type DaemonChild, LIST_LIMIT_MS, childrenOf, endChildren } from "./daemon-children";
import { PS_LIMIT_MS } from "./process-list";
import { DELETED_WAIT_MS, STOP_LIMIT_MS } from "./stop-limit";
import { heldStopLine, heldUnstartedLine } from "./stop-record";

/** How long, in milliseconds, past each end the stop has by itself this one comes, so a process whose thread runs has ended by its own. */
const PAST_MS = 1000;

/** How often, in milliseconds, the first thread notes that it runs. */
export const BEAT_MS = 200;

/** The times of the thread's end, in milliseconds. */
export interface HeldTimes {
  /** How long after the stop began the process is ended, where no git deletes then. The app waits longer for the process to be gone, with the reading of what it started and that one's end (`src/main/daemon-client.ts#STOP_WAIT_MS`). */
  endMs: number;
  /** How long the first thread has not run where a call holds it. */
  stillMs: number;
  /** How long after a git that deletes was last seen the process is ended, where a call holds the first thread. */
  deletedWaitMs: number;
  /** How long after the stop began the process is ended whatever git deletes, whether or not its first thread runs, and also where the system gave no list of what it had started. */
  latestMs: number;
  /** How long after a reading what the process had started is read again, for a git that deletes or where the reading gave nothing. */
  lookMs: number;
}

/** The thread's own times. The latest one stands past the limit of a git that deletes (`bounded-git.ts#GIT_LIMIT_MS`) that started while the stop still ran, so such a git ends at its own limit where the first thread runs. */
export const HELD_TIMES: HeldTimes = { endMs: STOP_LIMIT_MS + PAST_MS, stillMs: PAST_MS, deletedWaitMs: DELETED_WAIT_MS + PAST_MS, latestMs: GIT_LIMIT_MS + 30_000, lookMs: 500 };

/** What the thread is told: when the stop began, on the clock every thread of the process shares (`now`), and its times. `shared` is memory both threads read: its first number is 1 once the second thread has begun the end, and its second how long after the stop began, in milliseconds, the first thread last noted that it runs. */
export interface HeldStop {
  beganMs: number;
  times: HeldTimes;
  shared: Int32Array<SharedArrayBuffer>;
}

/** The time, in milliseconds, on the one clock of the process: that of `performance` begins anew in each thread. */
const now = (): number => Number(process.hrtime.bigint() / 1_000n) / 1000;

/**
 * Starts the thread with the build's `held-stop.js`, for a stop that begins
 * now. Where it cannot start, the log says so in one line and the stop goes on
 * by its own limit alone. What it gives is called by the first thread right
 * before that one ends the process: it returns at once, and never where the
 * second thread has begun the end, so nothing the daemon would do then comes
 * before the process is killed. Until then the first thread notes that it
 * runs, by a timer that holds no process.
 */
export function startHeldStop(script: string, log: (line: string) => void, times: HeldTimes = HELD_TIMES): () => void {
  const told: HeldStop = { beganMs: now(), times, shared: new Int32Array(new SharedArrayBuffer(2 * Int32Array.BYTES_PER_ELEMENT)) };
  setInterval(() => void Atomics.store(told.shared, 1, Math.floor(now() - told.beganMs)), BEAT_MS).unref();
  const unstarted = (error: unknown): void => log(heldUnstartedLine(process.pid, new Date(), (error as NodeJS.ErrnoException).code ?? "an error with no code"));
  try {
    const thread = new Worker(script, { workerData: told });
    thread.on("error", unstarted);
  } catch (error) {
    unstarted(error);
  }
  return () => void Atomics.wait(told.shared, 0, 1);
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
 * The thread's work, as the head of this file states. The first thread is
 * looked at before each reading of what the process had started and after it,
 * so one that runs again by then ends the process by itself, up to
 * `latestMs`. A reading that gives nothing within its limit is taken again,
 * and the process alone is ended only where the one at `latestMs` gives nothing
 * either. The limit is `LIST_LIMIT_MS`, for which the app's wait for a stop has
 * room (`src/main/daemon-client.ts#STOP_WAIT_MS`), until a reading gave
 * nothing. That wait has no room for another then, so each later reading has as
 * long as the end by force that a person presses, `PS_LIMIT_MS`. The reading
 * that gave the list and the one a second after the end of what it names have
 * the limit of that reading together.
 */
export async function endHeld({ beganMs, times, shared }: HeldStop, uses: HeldUses = OF_PROCESS): Promise<void> {
  const since = (): number => now() - beganMs;
  const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
  /** How long until the first thread, where it does not run meanwhile, has not run for `stillMs`. */
  const still = (): number => Atomics.load(shared, 1) + times.stillMs - since();
  /** How long the process is left to a first thread that runs. */
  const runs = (): number => Math.min(still(), times.latestMs - since());
  const deletes = (children: readonly DaemonChild[] | null): boolean => children?.some((child) => child.deletes) === true;
  let [ended, held] = [null as string[] | null, true];
  try {
    await wait(times.endMs - since());
    let [asked, seen] = [0, null as number | null];
    let children: DaemonChild[] | null = null;
    let limitMs = LIST_LIMIT_MS;
    for (;;) {
      const left = runs();
      if (left > 0) {
        await wait(left);
        continue;
      }
      asked = since();
      children = await uses.children(limitMs);
      if (children === null) limitMs = PS_LIMIT_MS;
      if (runs() > 0) continue;
      // A reading that gave nothing says nothing of a git that one before it held.
      if (deletes(children) || (children === null && seen !== null)) seen = asked;
      if (since() >= times.latestMs) break;
      if (children !== null && (seen === null || since() - seen >= times.deletedWaitMs)) break;
      await wait(times.lookMs);
    }
    held = still() <= 0;
    Atomics.store(shared, 0, 1);
    if (children !== null) {
      const left = limitMs - (since() - asked);
      ended = await uses.end(children, () => uses.children(left));
    }
  } finally {
    try {
      uses.log(heldStopLine(process.pid, new Date(), { afterMs: since(), held, ended }));
    } finally {
      uses.kill();
    }
  }
}
