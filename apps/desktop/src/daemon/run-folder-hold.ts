// The hold a daemon takes on its run folder, so that one daemon runs there at
// a time. Two daemons on one folder wrote over each other's sockets,
// launchers and `daemon.json`, and the end of either removed the other's. The
// hold is a lock of macOS's on the open file `daemon.lock`, which the system
// frees however the process ends, a kill among them, so nothing a daemon
// leaves behind keeps the next one out, the file itself among it. The app
// reads a refused daemon by its exit code (src/main/daemon-client.ts,
// `ensureDaemon`).
import { constants, ftruncateSync, openSync, readFileSync, writeSync } from "node:fs";
import { join } from "node:path";
import { makerGone } from "./run-makers";

/** The exit code of a daemon that found its run folder held, and of no other end of a daemon. The app reads the code and not the line beside it. */
export const HELD_EXIT = 75;

/**
 * The file the lock is taken on, in the run folder. No daemon removes it: a
 * daemon that opened it before a removal and one that made it anew after
 * would each hold a file of that name.
 */
export const HOLD_FILE = "daemon.lock";

/** `O_EXLOCK` of macOS's `fcntl.h`: the open takes the lock with the file, or fails. Node names no constant for it, and on Linux the bit means nothing of the kind. */
const O_EXLOCK = 0x20;

/** What `holdRunFolder` gives: the hold, with the descriptor that keeps it where one does, or the refusal, with the holder's process id where its file gives one. */
export type Hold = { held: true; descriptor?: number } | { held: false; holder: number | undefined };

/**
 * The process id the hold's file gives, or nothing where it gives none. A
 * person reads it, and the app tells by it whether the daemon it started last
 * is the holder. Nothing signals a process by it: a holder writes its id a
 * moment after it took the hold, and until then the file gives what an earlier
 * holder left.
 */
export function holderOf(runDir: string): number | undefined {
  try {
    const written = /^([1-9][0-9]*)\n$/u.exec(readFileSync(join(runDir, HOLD_FILE), "utf8"));
    return written === null ? undefined : Number(written[1]);
  } catch {
    return undefined;
  }
}

/**
 * Takes the hold on a run folder that stands, or gives that another process
 * has it. The hold lasts until the descriptor is closed, which a daemon never
 * does, so it lasts until its process ends: Node opens every file so that a
 * process it starts does not inherit it. What the file holds from an earlier
 * run decides nothing.
 *
 * Throws where the lock cannot be taken for any other reason, such as a disk
 * that takes no file lock, with one line that gives the system's reason and
 * what the person checks. A daemon that went on without the hold could run
 * beside another unseen.
 *
 * On a platform other than macOS it takes no hold and says it did, with no
 * descriptor. No desktop but macOS's ships.
 */
export function holdRunFolder(runDir: string): Hold {
  if (process.platform !== "darwin") return { held: true };
  let descriptor: number;
  try {
    descriptor = openSync(join(runDir, HOLD_FILE), constants.O_RDWR | constants.O_CREAT | constants.O_NONBLOCK | O_EXLOCK, 0o600);
  } catch (error) {
    // The one code the system answers where another open file has the lock.
    if ((error as NodeJS.ErrnoException).code === "EAGAIN") return { held: false, holder: holderOf(runDir) };
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Owlery's background process could not lock its folder: ${reason}. The folder has to stand on a disk that takes file locks, as the Mac's own does, and ${HOLD_FILE} in it has to be a file you can write`);
  }
  try {
    ftruncateSync(descriptor);
    writeSync(descriptor, `${process.pid}\n`, 0);
  } catch {
    // The lock is held whatever the file says, and a disk with no room for the id is no reason to refuse the start here.
  }
  return { held: true, descriptor };
}

/**
 * How a daemon that took `hold` tells whether every daemon that ran on the run
 * folder before it has ended, or nothing where it cannot tell: a hold with no
 * descriptor keeps no other daemon out. The lock says it of each daemon that
 * takes one. A build before the lock took none, so the process that
 * `daemon.json` named as this daemon started, `before`, has to have ended too.
 */
export function earlierEnded(hold: Extract<Hold, { held: true }>, before: number | undefined): (() => boolean) | undefined {
  if (hold.descriptor === undefined) return undefined;
  return () => before === undefined || before === process.pid || makerGone(before);
}

/** The line a refused daemon writes to its log. */
export function heldSays(runDir: string, holder: number | undefined): string {
  return `another daemon holds the run folder ${runDir}${holder === undefined ? "" : `: process ${holder}`}, so this one, process ${process.pid}, did not start`;
}
