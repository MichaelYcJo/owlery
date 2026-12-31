// What the main process answers a page whose start of the daemon failed, and
// which looks for one until it has its connection (src/renderer/connect.ts).
// The page's load can stop a daemon of another build and starts one where none
// answers (./daemon-control). A look does neither: it reads which daemon the
// run folder names and whether that process exists, and sends it nothing, so
// it is asked again and again beside a daemon that is slow or held. The reads
// are passed in, and the module imports nothing of Electron, so the cases run
// without the app.
import { silentBehindDialog } from "../shared/daemon-held";
import type { DaemonConnection, DaemonFailure } from "../shared/ipc";
import { Quitting } from "./daemon-control";
import { DaemonHeld, DaemonStands } from "./held-daemon";

/** What a look reads. */
export interface DaemonLookReads<Named extends { pid: number }> {
  /** Whether an end of the daemon that a person asked for is under way (./daemon-control, `ending`). */
  ending(): boolean;
  /** Why the last complete quit did not quit the app (./daemon-control, `unquit`). */
  unquit(): Error | undefined;
  /** The daemon the run folder's `daemon.json` names, whether or not it runs. */
  named(): Named | undefined;
  /** The process the run folder's `daemon.lock` names, which a daemon writes at the begin of its start, long before its `daemon.json`. */
  holder(): number | undefined;
  /** Whether a process with this id exists. */
  exists(pid: number): boolean;
  /** How the page reaches a daemon. */
  reach(named: Named): DaemonConnection;
}

/** The two calls of the main process's channels. */
export interface DaemonLook {
  /** Takes why a load got no daemon, and gives what its page is told. */
  failed(error: unknown): DaemonFailure;
  /** Answers a page's look: a daemon to reach, whose process exists and may not answer; what is new of what the page was told last; or null. */
  again(): DaemonConnection | DaemonFailure | null;
}

/** What the window says where the process its sentence named has ended and no other took its place. */
const endedSays = (pid: number): string => `Owlery's background process, process ${String(pid)}, has ended. Quit Owlery and open it again to start a new one.`;

export function daemonLook<Named extends { pid: number }>(reads: DaemonLookReads<Named>): DaemonLook {
  // The page was refused by a complete quit, and waits to hear how that ended.
  let refused = false;
  // The process the last sentence named.
  let told: number | undefined;
  const pidOf = (error: unknown): number | undefined => (error instanceof DaemonStands ? error.pid : undefined);
  return {
    failed(error) {
      [refused, told] = [error instanceof Quitting, pidOf(error)];
      return { error: error instanceof Error ? error.message : String(error) };
    },
    again() {
      // A quit that ends well ends the page with the app. After a restart the page that asked for it loads again.
      if (reads.ending()) return null;
      const unquit = refused ? reads.unquit() : undefined;
      if (unquit !== undefined) {
        [refused, told] = [false, pidOf(unquit)];
        return { error: unquit instanceof DaemonHeld ? silentBehindDialog("quit", unquit.pid) : unquit.message };
      }
      const named = reads.named();
      if (named !== undefined && reads.exists(named.pid)) return reads.reach(named);
      if (told === undefined || reads.exists(told)) return null;
      const ended = told;
      const next = reads.holder();
      // A daemon that took the folder since writes `daemon.json` once it listens.
      told = next !== undefined && next !== ended && reads.exists(next) ? next : undefined;
      return told === undefined ? { error: endedSays(ended) } : null;
    },
  };
}
