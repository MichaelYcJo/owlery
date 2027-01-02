import { spawn } from "node:child_process";
import { closeSync, fstatSync, openSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildOf, type Discovery, readDiscovery, readyOf } from "../daemon/discovery";
import { HELD_EXIT, lookAtHold } from "../daemon/run-folder-hold";
import { askHolder, DaemonStands, doneBy, exists, heldBy, heldNow, outlived, silentSays, unknownHolder } from "./held-daemon";

/** Whether a daemon answers at this address with this token. */
export async function answers(discovery: Discovery, timeoutMs = 1000): Promise<boolean> {
  return (await readyOf(discovery, timeoutMs)) !== undefined;
}

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null;

/**
 * Whether a daemon's `ready` shows that a stop of it cuts nothing: its
 * `sessions` hold no pane that is alive, its `headless` no session but one
 * that finished or failed, its `workItems` no chain that runs, and it does
 * not say that a change is under way (`changing`). It reads the three lists
 * of a `ready`, which a daemon of 0.0.2 already sends, and counts a queued
 * headless session as one that runs, since it starts without anyone asking.
 * Work a daemon is at (`src/daemon/daemon-clients.ts#ClientsSubject.busy`)
 * that a stop cuts is to be read here too, or a load replaces the daemon
 * under it. What a daemon only waits for (`src/daemon/stay.ts#Wait`), such as
 * a pull request whose checks run, is not read here: the daemon that starts
 * reads it again at once, so a daemon that only waits runs nothing. One that
 * finishes a creation, a commit or another act of a person's is kept, since
 * a stop ends it half way. A daemon of a build before `changing` says
 * nothing of an act, and is replaced under one.
 *
 * It is false where a list is missing or no list, and where an entry is
 * not of the shape it reads: a daemon whose lists it cannot read is kept.
 */
export function runsNothing(ready: Readonly<Record<string, unknown>>): boolean {
  const { sessions, headless, workItems } = ready;
  if (!Array.isArray(sessions) || !Array.isArray(headless) || !Array.isArray(workItems)) return false;
  return (
    ready.changing !== true &&
    sessions.every((session) => isObject(session) && session.alive === false) &&
    headless.every((session) => isObject(session) && (session.state === "finished" || session.state === "failed")) &&
    workItems.every((item) => isObject(item) && (item.chain === null || (isObject(item.chain) && typeof item.chain.state === "string" && item.chain.state !== "running")))
  );
}

/**
 * The daemon a load of the window attaches to. Where the daemon the run
 * folder's `daemon.json` names answers, is of another build than
 * `daemonScript` (`otherBuild`) and runs nothing (`runsNothing`), it stops
 * that daemon as "Restart Daemon…" does (`stopDaemon`), without a question.
 * Then it gives what `attach` gives: the daemon that answers, or one
 * `attach` starts where none does (./daemon-files, `findOrStart`), which
 * after a stop is a daemon of the app's own build.
 *
 * `replaced` holds the builds this run of the app has replaced a daemon of,
 * with no build standing for every daemon whose `daemon.json` holds none,
 * and the caller keeps it for as long as the app runs. A daemon of a build
 * it holds is kept: another app of that build runs on the same run folder,
 * and the two would otherwise replace each other's daemon at each load
 * without end. A build is added as its stop begins, so a daemon that
 * outlived its stop is not signalled again at the next load.
 *
 * Rejects with the stop's sentence where the stop fails, and calls no
 * `attach` then, and with `attach`'s where it rejects.
 */
export async function daemonForLoad(runDir: string, daemonScript: string, replaced: Set<string | undefined>, attach: () => Promise<Discovery>, { stopMs }: { stopMs?: number } = {}): Promise<Discovery> {
  const running = readDiscovery(runDir);
  // Only a daemon of another build that this run has not replaced is asked for its lists: a hello has the daemon read git again and hold its `ready` until that read ends, and `attach` says its own.
  if (running && otherBuild(running, daemonScript) && !replaced.has(running.build)) {
    const ready = await readyOf(running);
    if (ready && runsNothing(ready)) {
      replaced.add(running.build);
      await stopDaemon(runDir, stopMs);
    }
  }
  return attach();
}

/** The daemon the run folder's `daemon.json` names, where it answers at the file's address with the file's token, or nothing. */
export async function answeringDaemon(runDir: string): Promise<Discovery | undefined> {
  const named = readDiscovery(runDir);
  return named && (await answers(named)) ? named : undefined;
}

/** What `ensureDaemon` rejects with where the process it started ended before it answered, for another reason than another daemon's hold on the run folder, and no daemon answered. It tells such a start from one whose daemon lives and did not answer in time (./daemon-files, `findOrStart`). */
export class DaemonEnded extends Error {}

/** The last line that is not empty of what a start wrote to the log, which held `from` bytes before it. */
function lastLine(logFile: string, from: number): string | undefined {
  const written = readFileSync(logFile).subarray(from).toString("utf8");
  return written
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "")
    .pop();
}

/** A daemon's process the app started: its id, the bytes the log held before it, and how and when it ended, once it has. */
interface Started {
  pid: number | undefined;
  logged: number;
  end?: { code: number | null; signal: NodeJS.Signals | null; at: number };
}

/** Starts a daemon on the run folder, detached, on Electron's own Node, with its output appended to `logFile`, and with `notifier` as its `OWLERY_NOTIFIER`, or without the variable where none is given. */
function startOne(runDir: string, daemonScript: string, logFile: string, notifier: string | undefined): Started {
  const log = openSync(logFile, "a", 0o600);
  try {
    // The log is appended at every start; what this start writes begins here.
    const logged = fstatSync(log).size;
    const child = spawn(process.execPath, [daemonScript], {
      detached: true,
      stdio: ["ignore", log, log],
      env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, OWLERY_NOTIFIER: notifier },
    });
    const started: Started = { pid: child.pid, logged };
    child.once("exit", (code, signal) => {
      started.end = { code, signal, at: Date.now() };
    });
    child.unref();
    return started;
  } finally {
    closeSync(log);
  }
}

/** How long a wait for a daemon lets pass between two reads of `daemon.json`, in milliseconds. */
const LOOK_MS = 100;
/** How long the app waits after the end of a daemon that was refused before it starts another, in milliseconds. */
const AGAIN_MS = 500;

const passed = (ms: number): Promise<undefined> => new Promise((resolve) => setTimeout(() => resolve(undefined), ms));

/**
 * Finds the running daemon, or starts one. The daemon runs on Electron's own
 * Node, detached, so it keeps the sessions when the app quits.
 *
 * A daemon it started that another one's hold on the run folder refused
 * (../daemon/run-folder-hold, `HELD_EXIT`) is no failure. It then gives the
 * daemon `daemon.json` names once that one answers, whichever start it came
 * from, and gives it the rest of the wait to answer. Meanwhile it starts its
 * own again after each refusal, one at a time, so the end of a holder that
 * was stopping leaves the folder to the new one.
 *
 * Rejects as soon as a process it started has exited for another reason and
 * no daemon answers on the folder, with the last line that process logged, as
 * a `DaemonEnded`. Rejects after `timeoutMs`, and not as a `DaemonEnded`,
 * where nothing answered: where a process holds the folder then, another's
 * daemon or the one it started, with that process named, which it does not
 * signal (./held-daemon, `silentSays`), and otherwise with the log's path.
 * The window shows the rejection's message as it is.
 *
 * `notifier` is the text of `OWLERY_NOTIFIER` for a daemon it starts, which
 * names the program that shows a notification while no window is connected
 * (../daemon/notifier). A daemon started without one shows none.
 */
export async function ensureDaemon(runDir: string, daemonScript: string, timeoutMs = 10_000, notifier?: string): Promise<Discovery> {
  const running = await answeringDaemon(runDir);
  if (running) return running;

  const logFile = join(runDir, "daemon.log");
  const deadline = Date.now() + timeoutMs;
  let own = startOne(runDir, daemonScript, logFile, notifier);
  let refused = false;
  // The hello under way to the daemon `daemon.json` names. It waits beside the starts, for as long as the file names that daemon.
  let asked: { of: Discovery; answer: Promise<boolean> } | undefined;
  while (Date.now() < deadline) {
    const named = readDiscovery(runDir);
    if (named === undefined || (!refused && named.pid !== own.pid)) asked = undefined;
    else if (asked?.of.pid !== named.pid || asked.of.port !== named.port || asked.of.token !== named.token) asked = { of: named, answer: answers(named, deadline - Date.now()) };
    if (asked) {
      const answered = await Promise.race([asked.answer, passed(LOOK_MS)]);
      if (answered) return asked.of;
      if (answered === false) asked = undefined;
    }
    if (own.end?.code === HELD_EXIT) {
      refused = true;
      if (Date.now() - own.end.at >= AGAIN_MS) own = startOne(runDir, daemonScript, logFile, notifier);
    } else if (own.end) {
      const other = await answeringDaemon(runDir);
      if (other) return other;
      const line = lastLine(logFile, own.logged);
      throw new DaemonEnded(`the daemon did not start${line ? `: ${line}` : ""} (${own.end.code === null ? `signal ${own.end.signal}` : `exit code ${own.end.code}`}); see ${logFile}`);
    }
    if (!asked) await passed(LOOK_MS);
  }
  const now = await heldNow(runDir);
  throw now.by === "one" ? new DaemonStands(`${silentSays(now.holder?.pid)} See ${logFile}`, now.holder?.pid) : new Error(`the daemon did not start; see ${logFile}`);
}

/**
 * Whether the daemon the app found is of another build than the script the
 * app would start: its `daemon.json` holds no build, as a daemon of an
 * earlier build and one that could not read its script leave it, or one
 * that differs from that script's.
 */
export function otherBuild(found: Discovery, daemonScript: string): boolean {
  return found.build === undefined || found.build !== buildOf(daemonScript);
}

/** How long, in milliseconds, the app waits for a daemon it stopped to be gone: longer than a stop may take, with 5 seconds to spare for a loaded Mac past its limit (`../daemon/stop-limit.ts#STOP_LIMIT_MS`) and 1 past the end of one whose thread a call holds (`../daemon/held-stop.ts#HELD_TIMES`), so it reports no failure where there is none. A daemon whose git still deletes a worktree's files, and one that is held and whose programs the system does not list, can take longer, and the app then says that it did not stop. */
export const STOP_WAIT_MS = 15_000;

/** How often a stop begins anew where another daemon took the run folder between its two looks at who holds it. */
const STOP_TRIES = 3;

/**
 * Stops the daemon of this run folder, and no other process. Where a daemon
 * answers at the address of the folder's `daemon.json` with that file's token,
 * it sends SIGTERM to the process the file names, at which a daemon of any
 * build removes its file, ends its sessions and exits, and waits until that
 * process is gone. Where none answers, the file decides nothing: it asks the
 * process that holds the run folder's lock (./held-daemon, `heldBy` and
 * `askHolder`), and where nobody holds it, it signals nothing and is done.
 *
 * Rejects where the process is still there after `timeoutMs`, with a
 * sentence the window shows as it is. It signals nothing else then: no
 * daemon answers any more that could say the id is still the daemon's.
 * Rejects with `DaemonHeld` (./held-daemon) where a daemon that did not answer
 * did not hear the signal either, and with a sentence that names no process
 * where one holds the folder and which it is cannot be told, which it does not
 * signal.
 */
export async function stopDaemon(runDir: string, timeoutMs = STOP_WAIT_MS): Promise<void> {
  for (let tries = 0; tries < STOP_TRIES; tries += 1) {
    const [first, firstAt] = [lookAtHold(runDir), performance.now()];
    const named = await answeringDaemon(runDir);
    if (named) return stopAnswering(named.pid, timeoutMs);
    // A daemon that took the folder during the hello has not been asked.
    const now = first === undefined && lookAtHold(runDir) !== undefined ? { by: "changed" as const } : await heldBy(runDir, first, firstAt);
    if (now.by === "nobody") return;
    if (now.by === "one") {
      if (now.holder === undefined) break;
      return askHolder(runDir, now.holder, timeoutMs);
    }
  }
  throw unknownHolder();
}

/** Stops the daemon that answered as the process `pid`, and waits until it is gone. */
async function stopAnswering(pid: number, timeoutMs: number): Promise<void> {
  try {
    process.kill(pid, "SIGTERM");
  } catch {
    // It ended between its answer and the signal.
  }
  if (!(await doneBy(() => !exists(pid), Date.now() + timeoutMs))) throw outlived(pid);
}
