// The end of a daemon that does not answer the app: a call holds its thread,
// as a look at a folder on a disk that no longer answers does. Which process
// it is comes from the lock on the run folder alone
// (`../daemon/run-folder-hold.ts`), and never from `daemon.json`, whose
// process can be long gone. The app asks that process to stop, and where the
// process does not hear it the person decides: nothing here ends a process by
// force but `endHeldDaemon`, which a person's press calls. The stop of a
// daemon that answers is `./daemon-client.ts#stopDaemon`'s.
import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import { join } from "node:path";
import { type DaemonChild, childrenOf, endChildren } from "../daemon/daemon-children";
import { readDiscovery } from "../daemon/discovery";
import { PS_LIMIT_MS, runPs } from "../daemon/process-list";
import { type HoldLook, lookAtHold } from "../daemon/run-folder-hold";
import { cutUnread, stoppedSince } from "../daemon/stop-record";

/** How long, in milliseconds, two looks at the hold stand apart at the least before a process is signalled: a daemon writes its id right after it took the hold, and until then the file names an earlier one. */
export const LOOKS_APART_MS = 1000;
/** How long, in milliseconds, a daemon has to hear the app's SIGTERM before the person is offered its end. */
export const HEARD_MS = 5000;
/** How long, in milliseconds, the app waits after a SIGKILL for the process to be gone. */
export const KILLED_MS = 5000;
/** How long, in milliseconds, `/bin/ps` may take to say whose a process is and when it began, but for the press that ends a process by force, which waits `PS_LIMIT_MS`. */
const IDENTITY_MS = 2000;
/** How much of the end of the daemon's log is read for the line of a stop, in bytes. */
const LOG_TAIL_BYTES = 64 * 1024;

/** The process that holds a run folder: its id, and when it wrote that id into the hold's file, in milliseconds since the epoch. */
export interface Holder {
  pid: number;
  wroteAt: number;
}

/** What two looks at a run folder's hold gave: nobody holds it, another process took it or wrote its id between the two, or one process holds it, named where its id is known to be its own. `unread` is the one the file names where `/bin/ps` said nothing of it, so nothing may signal it. */
export type HeldBy = { by: "nobody" } | { by: "changed" } | { by: "one"; holder: Holder | undefined; unread?: Holder };

/** A rejection whose sentence says that a process of Owlery's stands, and names it where its id is known. The look after a failed start tells the window once that process has ended (./daemon-look). */
export class DaemonStands extends Error {
  constructor(
    message: string,
    readonly pid: number | undefined,
  ) {
    super(message);
  }
}

/** The rejection of a stop whose daemon did not hear it, which the person can answer with its end. The message is what the window shows where no dialog asks. */
export class DaemonHeld extends DaemonStands {
  constructor(override readonly pid: number) {
    super(silentSays(pid), pid);
  }
}

/**
 * What the window shows where a daemon holds the run folder and does not
 * answer: the process, what can hold it up, that the window connects by
 * itself once it answers (`src/renderer/connect.ts`), and the way out where
 * it does not. Where the process is not known, the menu's entry cannot end
 * it, and a restart of the Mac stands in its place.
 */
export function silentSays(pid: number | undefined): string {
  const which = pid === undefined ? "" : ` It is process ${String(pid)}.`;
  const end = pid === undefined ? "restart the Mac" : 'choose "Quit Owlery Completely…" in the Owlery menu, which can end the process, and open Owlery again';
  return `Owlery's background process does not answer.${which} A disk or a network folder that does not answer can hold it up. Eject or disconnect that one. Owlery connects by itself once the process answers. If it still does not answer, ${end}.`;
}

/** The rejection of a stop, or of an end by force, where a process holds the run folder and which one it is cannot be told, so nobody is signalled. */
export const unknownHolder = (): Error => new Error("Owlery's background process does not answer, and Owlery cannot tell which process it is, so it ended nothing. A disk or a network folder that does not answer can hold it up. Eject or disconnect that one, and try again. If the process still does not answer, restart the Mac.");

/** What the window shows where a process still stands after its SIGKILL. */
const standsSays = (pid: number): string => `Owlery ended its background process, process ${String(pid)}, but macOS still holds it. That comes of a disk or a network folder that does not answer. Eject or disconnect that one, or restart the Mac, and the process is gone.`;

/** What the window shows where a person ends the process by force and macOS does not list what it had started, so nothing was ended. The words hold in the dialog and in the status line alike. */
export const unlistedSays = (pid: number): string => `Owlery ended nothing. The Mac gave it no list of the programs its background process, process ${String(pid)}, had started, and an agent among them could have gone on working with no window that shows it. Try again once the Mac is less busy, or restart the Mac, which ends them all.`;

const passed = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** True while a process with this id exists. One of another user is there, and answers EPERM. */
export function exists(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** Waits until `done` gives true, looking every 50 ms, and gives whether it did before `deadline`, a time of the machine's clock. */
export async function doneBy(done: () => boolean, deadline: number): Promise<boolean> {
  while (!done()) {
    if (Date.now() >= deadline) return false;
    await passed(50);
  }
  return true;
}

/**
 * Whether a process's whole command line is that of a daemon of Owlery's: its
 * last argument is the script `daemon.js` in the folder a daemon is started
 * from, which is `builds/<build>/` of a run folder for the packaged app, and
 * the `dist/` of the app for one started from a checkout and for a packaged
 * app of a build before the copies (./daemon-files, `wholeCopy`).
 */
export const runsDaemon = (command: string): boolean => /\/(?:dist|builds\/[0-9a-f]{64})\/daemon\.js$/u.test(command);

/**
 * Whether the process `pid` can be the one that wrote its id into the hold's
 * file at `wroteAt`: it is this user's, it began no later than that, and it
 * runs Owlery's daemon (`runsDaemon`). The system gives the id of a process
 * that ended to a later one, and that one began after the write. A file on a
 * folder two Macs share can name a process of the other Mac, whose id any
 * process of this one can have. False where `/bin/ps` gives no such process,
 * and undefined where it could not be started or did not end by itself in the
 * time, so it said nothing. It signals nothing.
 */
export async function couldHaveWritten(pid: number, wroteAt: number, uid = process.getuid?.(), limitMs = IDENTITY_MS): Promise<boolean | undefined> {
  const { error, printed } = await runPs(["-ww", "-o", "uid=,lstart=,command=", "-p", String(pid)], { limitMs, env: { LC_ALL: "C", TZ: "UTC" } });
  // `ps` ends with 1, a number, where no such process runs.
  if (error !== null && typeof error.code !== "number") return undefined;
  const [, owner = "", began = "", command = ""] = error === null ? (/^\s*(\d+)\s+(\S+ +\S+ +\d+ +[\d:]+ +\d{4}) +(.*)\n$/su.exec(printed) ?? []) : [];
  const at = Date.parse(`${began} UTC`);
  return owner !== "" && Number(owner) === uid && at <= wroteAt && runsDaemon(command);
}

/** Whether two looks gave the same process, by the id the file names and when it was written. */
const same = (one: HoldLook, other: HoldLook): boolean => one.pid === other.pid && one.wroteAt === other.wroteAt;

/** The holder a look names: none where the file names none or the process it names cannot have written it, and one unread where `/bin/ps` said nothing of it within `limitMs`. */
async function named({ pid, wroteAt }: HoldLook, limitMs?: number): Promise<{ holder: Holder | undefined; unread?: Holder }> {
  if (pid === undefined) return { holder: undefined };
  const wrote = await couldHaveWritten(pid, wroteAt, undefined, limitMs);
  if (wrote === undefined) return { holder: undefined, unread: { pid, wroteAt } };
  return { holder: wrote ? { pid, wroteAt } : undefined };
}

/** Which process holds the run folder, by one look, for a sentence that names it and signals nothing: nobody, or one, named where its id is known. */
export async function heldNow(runDir: string): Promise<Exclude<HeldBy, { by: "changed" }>> {
  const look = lookAtHold(runDir);
  return look === undefined ? { by: "nobody" } : { by: "one", ...(await named(look)) };
}

/** Which process holds the run folder, by two looks at least `LOOKS_APART_MS` apart, the first of which the caller can have taken. `limitMs` is how long `/bin/ps` may take, `IDENTITY_MS` where none is given. */
export async function heldBy(runDir: string, first = lookAtHold(runDir), firstAt = performance.now(), limitMs?: number): Promise<HeldBy> {
  if (first === undefined) return { by: "nobody" };
  await passed(Math.max(0, firstAt + LOOKS_APART_MS - performance.now()));
  const second = lookAtHold(runDir);
  if (second === undefined) return { by: "nobody" };
  if (!same(first, second)) return { by: "changed" };
  return { by: "one", ...(await named(second, limitMs)) };
}

/** Whether the holder holds the run folder still, by one look. */
function holds(runDir: string, holder: Holder): boolean {
  const now = lookAtHold(runDir);
  return now !== undefined && same(now, holder);
}

/** Sends the holder a signal, and gives whether it did: it looks at the hold once more right before, with no turn of the event loop between, and sends none where the hold is another's by now or nobody's. */
function signals(runDir: string, holder: Holder, name: NodeJS.Signals): boolean {
  if (!holds(runDir, holder)) return false;
  try {
    process.kill(holder.pid, name);
  } catch {
    // It ended between the look and the signal.
  }
  return true;
}

/** The end of the run folder's log, or nothing where it cannot be read. */
function logTail(runDir: string): string {
  let log: number | undefined;
  try {
    log = openSync(join(runDir, "daemon.log"), "r");
    const { size } = fstatSync(log);
    const tail = Buffer.alloc(Math.min(size, LOG_TAIL_BYTES));
    const read = readSync(log, tail, 0, tail.length, size - tail.length);
    return tail.toString("utf8", 0, read);
  } catch {
    return "";
  } finally {
    if (log !== undefined) closeSync(log);
  }
}

/** Whether the run folder's log holds the line of a stop of this holder, which a daemon writes as its stop begins. */
const wroteItsStop = (runDir: string, { pid, wroteAt }: Holder): boolean => stoppedSince(logTail(runDir), pid, wroteAt);

/** Whether the run folder's log says that the last stop of the daemon `pid` ended the process without what it had started. */
export const endedAlone = (runDir: string, pid: number): boolean => cutUnread(logTail(runDir), pid);

/**
 * Asks the holder to stop, with SIGTERM, and waits until its process is gone.
 * It heard the signal where, within `HEARD_MS`, its process is gone, a
 * `daemon.json` that named it before names it no longer, or the log holds the
 * line of its stop, as one that is stopping already has written it. Then it
 * has until `stopMs` after the signal, as a daemon that answers has.
 *
 * Rejects with `DaemonHeld` where it did not hear, and sends nothing more
 * then: the signal waits in the process, which stops once its thread comes
 * free. Rejects with `outlived`'s sentence where it heard and still stands.
 */
export async function askHolder(runDir: string, holder: Holder, stopMs: number): Promise<void> {
  const wasNamed = readDiscovery(runDir)?.pid === holder.pid;
  const from = Date.now();
  if (!signals(runDir, holder, "SIGTERM")) return;
  const gone = (): boolean => !exists(holder.pid);
  const heard = (): boolean => gone() || (wasNamed && readDiscovery(runDir)?.pid !== holder.pid) || wroteItsStop(runDir, holder);
  if (!(await doneBy(heard, from + HEARD_MS))) throw new DaemonHeld(holder.pid);
  if (!(await doneBy(gone, from + stopMs))) throw outlived(holder.pid);
}

/** The rejection of a stop whose daemon heard it and still stands once the wait is over. A stop that a call holds can come to end the process without what it had started (`../daemon/held-stop.ts`), which no window could say at that moment, so the sentence says it before. */
export const outlived = (pid: number): DaemonStands =>
  new DaemonStands(`Owlery's background process did not stop. It is process ${String(pid)}. It can still stop by itself within eleven minutes, and you can try again then. If it does not stop, or the Mac gives no list of the programs it had started, an agent among them can go on working with no window that shows it. A restart of the Mac ends them all.`, pid);

/**
 * Ends by force the daemon `pid` that did not hear a stop, at the person's
 * press. It looks at the hold anew, and where that process no longer holds
 * the run folder it signals nobody and is done. One that wrote the line of its
 * stop since the offer hears again: it is given `stopMs` to end by itself, so
 * a git that deletes a worktree under it is not cut. Any other is sent
 * SIGKILL, and what it had started is ended with it but a git that deletes
 * (`../daemon/daemon-children.ts`). `/bin/ps` has `PS_LIMIT_MS` to say
 * whose the process is, and as long again to list what it had started.
 *
 * Rejects, with a sentence the window shows as it is, where the process
 * stands after `KILLED_MS`, since the system keeps a process whose call into a
 * disk does not return. And it rejects so with nobody signalled where which
 * process holds the run folder cannot be told, and where `/bin/ps` gave
 * nothing of the process or no list of what it had started, since an agent
 * could then go on with no window that shows it.
 */
export async function endHeldDaemon(runDir: string, pid: number, stopMs: number, childrenNow: (pid: number, limitMs: number) => Promise<DaemonChild[] | null> = childrenOf): Promise<void> {
  const now = await heldBy(runDir, lookAtHold(runDir), performance.now(), PS_LIMIT_MS);
  if (now.by !== "one") return;
  const holder = now.holder ?? (now.unread?.pid === pid ? now.unread : undefined);
  if (holder === undefined) throw unknownHolder();
  if (holder.pid !== pid) return;
  const gone = (): boolean => !exists(pid);
  const children = now.holder === undefined ? null : await childrenNow(pid, PS_LIMIT_MS);
  // Read after the list, which can take seconds, so nothing waits between this look and the signal.
  if (wroteItsStop(runDir, holder)) {
    if (!(await doneBy(gone, Date.now() + stopMs))) throw outlived(pid);
    return;
  }
  if (children === null) {
    if (!holds(runDir, holder)) return;
    throw new DaemonStands(unlistedSays(pid), pid);
  }
  if (!signals(runDir, holder, "SIGKILL")) return;
  const ended = await doneBy(gone, Date.now() + KILLED_MS);
  await endChildren(pid, children);
  if (!ended) throw new DaemonStands(standsSays(pid), pid);
}
