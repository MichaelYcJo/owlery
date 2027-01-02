// What the main process answers a page whose start of the daemon failed, and
// which looks for one until it has its connection (src/renderer/connect.ts).
// The page's load can stop a daemon of another build and starts one where none
// answers (./daemon-control). A look does neither: it reads which daemon the
// run folder names and whether that process exists, and sends it nothing, so
// it is asked again and again beside a daemon that is slow or held. The module
// imports nothing of Electron, so the cases run without the app.
import { type Discovery, readDiscovery } from "../daemon/discovery";
import { holderOf } from "../daemon/run-folder-hold";
import { silentBehindDialog } from "../shared/daemon-held";
import type { DaemonConnection, DaemonFailure } from "../shared/ipc";
import { type DaemonControl, Quitting } from "./daemon-control";
import { DaemonHeld, DaemonStands, endedAlone, exists as processExists } from "./held-daemon";

/** What a look reads. */
export interface DaemonLookOptions {
  /** The run folder, whose `daemon.json` names the daemon to reach. */
  runDir: string;
  /** How the ends of the daemon stand that a person asked for. */
  control: Pick<DaemonControl<unknown>, "ending" | "unquit">;
  /** How the page reaches a daemon. */
  reach(named: Discovery): DaemonConnection;
  /** Whether a process with this id exists, which a case stands in for. */
  exists?(pid: number): boolean;
}

/** The two calls of the main process's channels. */
export interface DaemonLook {
  /** Hears that a page asks for the daemon at its load, and gives what takes why it got none, which gives what that page is told. */
  load(): (error: unknown) => DaemonFailure;
  /** Answers a page's look: a daemon to reach, whose process exists and may not answer; what is new of what the page was told last; or null. */
  again(): DaemonConnection | DaemonFailure | null;
}

/** What the window says where the process its sentence named has ended and no other took its place. One that ended `alone`, without what it had started, can have left an agent at work, which the sentence before it told of and this one must not take back. */
const endedSays = (pid: number, alone: boolean): string =>
  `Owlery's background process, process ${String(pid)}, has ended${alone ? ", but the Mac gave no list of the programs it had started. An agent among them can go on working with no window that shows it. A restart of the Mac ends them all. Quit Owlery and open it again to start a new background process." : ". Quit Owlery and open it again to start a new one."}`;

export function daemonLook({ runDir, control, reach, exists = processExists }: DaemonLookOptions): DaemonLook {
  // The page was refused by a complete quit, and waits to hear how that ended.
  let refused = false;
  // The process the last sentence named.
  let told: number | undefined;
  // How many loads asked. A page loaded again leaves its request under way, and a failure of that one says nothing of the page that looks.
  let loads = 0;
  const pidOf = (error: unknown): number | undefined => (error instanceof DaemonStands ? error.pid : undefined);
  return {
    load() {
      const mine = (loads += 1);
      return (error) => {
        if (mine === loads) [refused, told] = [error instanceof Quitting, pidOf(error)];
        return { error: error instanceof Error ? error.message : String(error) };
      };
    },
    again() {
      // A quit that ends well ends the page with the app. After a restart the page that asked for it loads again.
      if (control.ending()) return null;
      const unquit = refused ? control.unquit() : undefined;
      if (unquit !== undefined) {
        [refused, told] = [false, pidOf(unquit)];
        return { error: unquit instanceof DaemonHeld ? silentBehindDialog("quit", unquit.pid) : unquit.message };
      }
      const named = readDiscovery(runDir);
      if (named !== undefined && exists(named.pid)) return reach(named);
      if (told === undefined || exists(told)) return null;
      const ended = told;
      // A daemon that took the folder since names itself in `daemon.lock` at once, and in `daemon.json` once it listens.
      const next = holderOf(runDir);
      told = next !== undefined && exists(next) ? next : undefined;
      return told === undefined ? { error: endedSays(ended, endedAlone(runDir, ended)) } : null;
    },
  };
}
