// The one place that orders the daemon's stop and its start. The window asks
// the main process for the daemon at every load, and a person asks it from
// the menu to end the daemon, for a restart or for a complete quit, and to
// end by force one that did not hear that. The functions that find or start a
// daemon, stop one, end one by force and quit the app are passed in, and the
// module imports nothing of Electron, so the cases run without the app.
import type { DaemonEndAnswer } from "../shared/ipc";
import { DaemonHeld } from "./held-daemon";

/** What the control is made of. */
export interface DaemonActs<Found> {
  /** Finds the running daemon, or starts one. */
  start: () => Promise<Found>;
  /** Stops the daemon. It rejects with `DaemonHeld` where the daemon did not hear it (./held-daemon), and otherwise with a sentence the window shows as it is. */
  stop: () => Promise<void>;
  /** Ends by force the daemon that runs as this process and did not hear a stop, where it still holds the run folder. It rejects with a sentence the window shows as it is. */
  force: (pid: number) => Promise<void>;
  /** Quits the app. */
  quit: () => void;
}

/** What the main process's two channels call. */
export interface DaemonControl<Found> {
  /** The window's request for the daemon. It rejects with `Owlery is quitting.` from the moment a complete quit begins. */
  daemon(): Promise<Found>;
  /** Ends the daemon, for `"restart"` or for `"quit"`, and answers null, or `held` with the process of a daemon that did not hear it, or why it did not, as a sentence the window shows as it is. With `held`, the process such an answer named and the person chose to end, it ends that one by force. */
  end(then: unknown, held?: unknown): Promise<DaemonEndAnswer>;
}

const QUITTING = "Owlery is quitting.";
const NEITHER = "Owlery was asked for neither a restart nor a quit.";
const NO_PROCESS = "Owlery was asked to end no process it had named.";

/**
 * Orders the stops and the starts: each runs once the one asked before it
 * has ended, so a window that asks for the daemon while a stop is under way
 * gets the daemon started after it, and a stop finds the daemon a start that
 * was under way brought up.
 *
 * A restart stops the daemon and starts none: the window's next load asks
 * for it. A complete quit stops the daemon and then quits the app. From the
 * moment it begins, a request for the daemon is refused and starts none, so
 * the load of a window whose daemon went away leaves no daemon behind the
 * app. Where its stop fails, or its daemon did not hear it, the app does not
 * quit, and requests are served again. A value that names neither stops
 * nothing, and one of `held` that names no process ends nothing.
 */
export function daemonControl<Found>(acts: DaemonActs<Found>): DaemonControl<Found> {
  let quitting = false;
  let last: Promise<unknown> = Promise.resolve();
  /** Runs `act` once everything asked before it has ended, however it ended. */
  const inTurn = <T>(act: () => Promise<T>): Promise<T> => {
    const mine = last.then(act, act);
    last = mine.catch(() => undefined);
    return mine;
  };
  return {
    daemon() {
      if (quitting) return Promise.reject(new Error(QUITTING));
      return inTurn(acts.start);
    },
    async end(then, held) {
      if (quitting) return QUITTING;
      if (then !== "restart" && then !== "quit") return NEITHER;
      if (held !== undefined && !(Number.isSafeInteger(held) && (held as number) > 0)) return NO_PROCESS;
      quitting = then === "quit";
      try {
        await inTurn(held === undefined ? acts.stop : () => acts.force(held as number));
      } catch (error) {
        quitting = false;
        if (error instanceof DaemonHeld) return { held: error.pid };
        return error instanceof Error ? error.message : String(error);
      }
      if (then === "quit") acts.quit();
      return null;
    },
  };
}
