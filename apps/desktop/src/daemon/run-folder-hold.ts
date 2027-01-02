// The hold a daemon takes on its run folder, so that one daemon runs there at
// a time. Two daemons on one folder wrote over each other's sockets,
// launchers and `daemon.json`, and the end of either removed the other's. The
// hold is a lock of macOS's on the open file `daemon.lock`, which the system
// frees however the process ends, a kill among them, so nothing a daemon
// leaves behind keeps the next one out, the file itself among it. The app
// reads a refused daemon by its exit code (src/main/daemon-client.ts,
// `ensureDaemon`).
import { closeSync, constants, fstatSync, ftruncateSync, openSync, readFileSync, writeSync } from "node:fs";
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
export const O_EXLOCK = 0x20;
/** `O_SHLOCK` of the same file: a lock that others of its kind share, and that a daemon's keeps out. */
const O_SHLOCK = 0x10;

/** What `holdRunFolder` gives: the hold, with the descriptor that keeps it where one does, or the refusal, with the holder's process id where its file gives one. */
export type Hold = { held: true; descriptor?: number } | { held: false; holder: number | undefined };

/** The process id a hold's file holds, or nothing where its text gives none. */
function idIn(text: string): number | undefined {
  const written = /^([1-9][0-9]*)\n$/u.exec(text);
  return written === null ? undefined : Number(written[1]);
}

/**
 * The process id the hold's file gives, or nothing where it gives none, for a
 * line a person reads. A holder writes its id a moment after it took the hold,
 * and until then the file gives what an earlier holder left, so nothing
 * signals a process by this read: the app signals one only after two looks of
 * `lookAtHold` a second apart gave the same (src/main/held-daemon.ts).
 */
export function holderOf(runDir: string): number | undefined {
  try {
    return idIn(readFileSync(join(runDir, HOLD_FILE), "utf8"));
  } catch {
    return undefined;
  }
}

/** What a look at a hold found while a process had it: the process id its file names, or none, and when the file was last written, in milliseconds since the epoch. */
export interface HoldLook {
  pid: number | undefined;
  wroteAt: number;
}

/**
 * Looks whether a process has the hold on a run folder now, and gives what the
 * hold's file says then, or nothing where no process has it. It asks for a
 * lock itself and lets one it got go at once: a shared one, so that two apps
 * that look at one moment do not take each other for a daemon. A daemon that
 * starts at that moment is refused, and the app starts it again
 * (src/main/daemon-client.ts, `ensureDaemon`). It makes no file. Where the
 * lock cannot be asked for, for another reason than a holder, no daemon could
 * take it either, and nobody has it.
 */
export function lookAtHold(runDir: string): HoldLook | undefined {
  if (process.platform !== "darwin") return undefined;
  const file = join(runDir, HOLD_FILE);
  try {
    closeSync(openSync(file, constants.O_RDONLY | constants.O_NONBLOCK | O_SHLOCK));
    return undefined;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EAGAIN") return undefined;
  }
  let descriptor: number | undefined;
  try {
    descriptor = openSync(file, constants.O_RDONLY | constants.O_NONBLOCK);
    return { pid: idIn(readFileSync(descriptor, "utf8")), wroteAt: fstatSync(descriptor).mtimeMs };
  } catch {
    // The file went between the two opens, so what a process holds is no file of this folder.
    return undefined;
  } finally {
    if (descriptor !== undefined) closeSync(descriptor);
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
