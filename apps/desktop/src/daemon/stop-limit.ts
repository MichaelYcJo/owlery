// How long a stop of the daemon may take, and what is done at its end. A stop
// is what the process does from the moment something asks it to end until it
// is gone, whatever asked: the app, a signal, the idle exit or the end of its
// waits. `main.ts` runs each through `stopWithin`. The daemon's close first
// gives the acts that write 3 seconds (`daemon-word.ts#COMMIT_CLOSE_WAIT_MS`),
// and `READS_WAIT_MS` later ends the reads that still run
// (`under-way.ts#endReads`), so each act ends as one whose git failed.
// `STOP_LIMIT_MS` after the stop began the process ends whatever it still
// waits for, and the next daemon goes on from what stands, as after a crash. A
// git that deletes a worktree's files puts that off, within its own limit. A
// process whose stop ends by itself first kills each git and `gh` it can name
// that nothing of the stop waited for, such as one of a settle's plan.
//
// Each of these times is counted by the timers of the process's own thread,
// which do not run while a call holds that thread, as a look at a folder the
// system does not answer for. A second thread, which the stop starts before
// its first step, ends the process then (`held-stop.ts`).
import { stopLimitLine } from "./stop-record";
import { killUnderWay, namesUnderWay, sinceDeletion, stoppedNames } from "./under-way";

/** How long, in milliseconds, after the acts that write were given their time the reads that still run are ended. */
export const READS_WAIT_MS = 2000;

/** How long, in milliseconds, after it began a stop ends the process at the latest, where no git deletes a worktree's files. Where a call holds the process's thread then, the stop's second thread ends it later (`held-stop.ts#HELD_TIMES`). The app waits longer for the process to be gone (`src/main/daemon-client.ts#STOP_WAIT_MS`). */
export const STOP_LIMIT_MS = 10_000;

/** How long, in milliseconds, after a git that deletes has ended its act has to store what became of it. */
export const DELETED_WAIT_MS = 2000;

/** How long, in milliseconds, a file request that nothing of the stop waited for may still take before the process is killed over it. */
export const FILES_WAIT_MS = 1000;

/** How often, in milliseconds, a stop that waits for a file request looks again. */
const LOOK_MS = 50;

/** The requests that a thread of the process carries out. `process.exit` waits for each to end, so where one never does, as a read of a named pipe nobody writes to, it does not end the process. */
const THREAD_REQUEST = /^(FSReq|GetAddrInfoReq|GetNameInfoReq)/u;

/** Whether a thread of the process still carries out a request. */
const threadsAtWork = (): boolean => process.getActiveResourcesInfo().some((name) => THREAD_REQUEST.test(name));

/** What `stopWithin` ends the process with, and what a case gives in place of the process's own. */
export interface StopUses {
  /** Writes a line to the daemon's log before it returns. */
  log: (line: string) => void;
  /** Ends the process with a code, which waits for each file request under way. */
  exit?: (code: number) => void;
  /** Ends the process at once, whatever a thread of it waits for. */
  kill?: () => void;
  /** Whether a file request is under way that `exit` would wait for. */
  filesAtWork?: () => boolean;
  /** Starts the thread that ends the process where a call holds this one (`held-stop.ts#startHeldStop`), before the first step, and gives what is called right before this thread ends the process, which leaves the end to that thread where it has begun it. Without it nothing does. */
  held?: () => () => void;
  limitMs?: number;
  deletedWaitMs?: number;
}

/**
 * Runs a stop's steps and ends the process: by `exit` with `code` once they
 * have ended, or by `kill` where `limitMs`, `STOP_LIMIT_MS` where none is
 * given, passed first. By either end each git and `gh` the process can name
 * is killed right before it, but for a git that deletes, so none of them
 * outlives the process. While a git that deletes a worktree's files runs, and for
 * `DELETED_WAIT_MS` after it, the limit waits. Steps that ended while a file
 * request is still under way have `FILES_WAIT_MS` for it, within the limit,
 * and then `kill` ends the process, since `exit` would wait for the request. Steps that throw
 * end the process with 1, with the error in the log. A stop that ended
 * something or came to its limit says so in one line of the log
 * (`stop-record.ts#stopLimitLine`).
 */
export async function stopWithin(steps: () => Promise<void>, code: number, uses: StopUses): Promise<void> {
  const { log, exit = (with_) => process.exit(with_), kill = () => process.kill(process.pid, "SIGKILL"), filesAtWork = threadsAtWork, limitMs = STOP_LIMIT_MS, deletedWaitMs = DELETED_WAIT_MS } = uses;
  const began = performance.now();
  const unlessTaken = uses.held?.();
  const tells = (cutAfterMs: number | null): void => {
    const stopped = stoppedNames();
    if (stopped.length > 0 || cutAfterMs !== null) log(stopLimitLine(process.pid, new Date(), { stopped, cut: cutAfterMs === null ? null : { afterMs: cutAfterMs, still: namesUnderWay() } }));
  };
  let timer: NodeJS.Timeout | undefined;
  const look = (): void => {
    const deleted = sinceDeletion();
    const waits = Math.max(began + limitMs - performance.now(), deleted === null ? 0 : deletedWaitMs - deleted);
    // A git that deletes can start before the wait is over or run on past it, so the look is taken again then.
    if (waits > 0) timer = setTimeout(look, waits);
    else {
      unlessTaken?.();
      tells(performance.now() - began);
      killUnderWay();
      kill();
    }
  };
  look();
  let ends = code;
  try {
    await steps();
  } catch (error) {
    log(error instanceof Error ? (error.stack ?? error.message) : String(error));
    ends = 1;
  }
  clearTimeout(timer);
  const until = Math.min(performance.now() + FILES_WAIT_MS, began + limitMs);
  while (filesAtWork() && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, LOOK_MS));
  unlessTaken?.();
  // Last, in the turn the process ends in: what starts during the wait above is killed too, and nothing starts after.
  killUnderWay();
  tells(null);
  if (filesAtWork()) kill();
  else exit(ends);
}
