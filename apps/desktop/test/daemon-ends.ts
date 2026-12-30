// How a daemon of the built app's run folder ended since the app was spawned,
// for the message of a failed wait or call of `apps/desktop/test/built-app.ts`.
// A daemon that ends takes every pane with it and has the window load anew, so
// a failure that named the page alone hid what had ended: the hosted failure
// of issue #305 did, and its daemon's log was not kept. The daemons of one run
// folder append to one `daemon.log` (`src/main/daemon-client.ts#startOne`). A
// daemon that stops writes there why, and one that starts while `daemon.json`
// still names a daemon that no longer answers names that one there
// (`src/daemon/stop-record.ts`).
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** What the clause of a failure opens with, before the line that says how the daemon ended. It counts from the app's start, so in a file whose cases share one app the end can be one an earlier case asked for. */
export const DAEMON_ENDED = "; a daemon of the app has ended since the app's start: ";

/** The process id `daemon.json` of the run folder names at this call, or nothing where the folder holds no such file: before a daemon wrote it, and after a daemon that stopped removed it. */
export function daemonPidIn(runDir: string): number | undefined {
  try {
    const pid = (JSON.parse(readFileSync(join(runDir, "daemon.json"), "utf8")) as { pid?: unknown }).pid;
    if (typeof pid === "number") return pid;
  } catch {
    // The run folder holds no daemon's file.
  }
  return undefined;
}

/** The daemons of one run folder that ended since this was made, which the harness does before it spawns the app. */
export class DaemonEnds {
  /** How much of the log earlier daemons wrote, those of an app that ran on the folder before among them. */
  private readonly from: number;
  /** The daemon an earlier app left named in `daemon.json` that had ended by then, which the next daemon's line names all the same. */
  private readonly endedBefore: number | undefined;

  /**
   * @param runDir The daemon's run folder, which need not stand yet.
   * @param alive Whether a process with this id exists.
   */
  constructor(
    private readonly runDir: string,
    private readonly alive: (pid: number) => boolean,
  ) {
    this.from = this.log().length;
    const named = daemonPidIn(runDir);
    this.endedBefore = named === undefined || alive(named) ? undefined : named;
  }

  /** The log as it stands, or nothing where there is none. */
  private log(): Buffer {
    try {
      return readFileSync(join(this.runDir, "daemon.log"));
    } catch {
      return Buffer.alloc(0);
    }
  }

  /**
   * What a failure's message adds where a daemon of the folder has ended: the
   * last one that did, as its line of the log says it, its own stop's before
   * the next daemon's, since a stop gives its cause. It adds nothing while no
   * daemon has ended, and none for a daemon whose process still runs, as one
   * that wrote its stop and has not finished it. A daemon that was killed
   * leaves no line until the next one starts, and `daemon.json` still names
   * it, so the clause then gives its id and says that no line tells how. A
   * daemon killed before it wrote `daemon.json` left neither, and is not seen.
   */
  clause(): string {
    const lines = this.log().subarray(this.from).toString("utf8").split("\n");
    const ended = (pid: number): boolean => pid !== this.endedBefore && !this.alive(pid);
    const said = lines.flatMap((line) => {
      const [, stopped, left] = /^owlery daemon (?:(\d+) stopped at |\d+ started at .* after daemon (\d+) ended without stopping$)/u.exec(line) ?? [];
      const pid = Number(stopped ?? left);
      return (stopped ?? left) === undefined || !ended(pid) ? [] : [{ pid, line, own: stopped !== undefined }];
    });
    const named = daemonPidIn(this.runDir);
    const last = named !== undefined && ended(named) ? named : said.at(-1)?.pid;
    if (last === undefined) return "";
    const of = said.filter(({ pid }) => pid === last);
    const line = (of.find(({ own }) => own) ?? of.at(-1))?.line;
    return DAEMON_ENDED + (line ?? `process ${String(last)}, which daemon.json still names, runs no more, and no line of the log says how it ended yet`);
  }
}
