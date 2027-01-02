// The page's connection to the daemon. The page asks the main process for the
// daemon once, at its load, which finds one or starts it. Where that failed,
// the status line says why, and the page looks for a daemon until one answers:
// it asks the main process again and again, which stops nothing and starts
// nothing for it (src/main/daemon-look.ts), and opens one connection at the
// address it is given. A daemon that is held answers that connection once it
// is free, and is sent the page's `hello` then and no sooner, once, since each
// `hello` has it read git and GitHub again. The sentence of the failed start
// stands until a daemon's `ready`. What the connection does in the window is
// passed in, and the module touches no page when it is imported, so a test
// file of the layer `logic` imports it.
import type { DaemonConnection, DaemonFailure } from "../shared/ipc";
import type { ClientMessage, ServerMessage } from "../shared/protocol";

/** How long the page waits between two looks. */
export const LOOK_MS = 1000;
/**
 * How long after the page tried an address it tries it again, where nothing
 * there took the connection. A daemon listens before the run folder names its
 * address, so one that refuses is no daemon's any more, and Chromium holds
 * back the connections of a page whose earlier ones failed, for seconds once
 * enough of them did, which would hold back the one to the next daemon too.
 * One that closed after it was open is tried again at the next look: a daemon
 * whose thread stood still as the `hello` arrived closes it so.
 */
export const SAME_ADDRESS_MS = 30_000;
/** How long after its connection closed the page loads again. */
export const LOAD_AGAIN_MS = 1000;

/** What the connection does in the window around it. */
export interface ConnectWorld {
  /** Has the main process find the daemon or start it (src/shared/ipc.ts, `OwleryApi.daemon`). */
  daemon(): Promise<DaemonConnection | DaemonFailure>;
  /** Has the main process look for a daemon and start none (`OwleryApi.daemonAgain`). */
  daemonAgain(): Promise<DaemonConnection | DaemonFailure | null>;
  open(url: string): WebSocket;
  /** Runs `run` after `ms`. */
  after(ms: number, run: () => void): void;
  /** The time, in milliseconds, of a clock that never goes back. */
  now(): number;
  /** Says a sentence in the status line, or takes the last one back where it is empty. */
  tell(text: string): void;
  /** Takes the connection the window sends its requests over from now on, and whether its daemon is of another build. */
  reached(socket: WebSocket, otherBuild: boolean): void;
  /** Takes a message of the daemon. */
  take(message: ServerMessage): void;
  /** Hears that the daemon went away, before the page loads again. */
  closed(): void;
  /** Loads the page again. */
  load(): void;
}

/** Connects the page to its daemon: the one its load finds or starts, or, where that failed, the first that answers. */
export async function connect(world: ConnectWorld): Promise<void> {
  const answer = await world.daemon();
  if ("error" in answer) {
    world.tell(answer.error);
    look(world);
    return;
  }
  const socket = world.open(answer.url);
  world.reached(socket, answer.otherBuild);
  socket.addEventListener("open", () => {
    world.tell("");
    hello(socket, answer.token);
  });
  socket.addEventListener("message", (event) => world.take(JSON.parse(String(event.data)) as ServerMessage));
  loadsAtClose(world, socket);
}

function hello(socket: WebSocket, token: string): void {
  socket.send(JSON.stringify({ type: "hello", token } satisfies ClientMessage));
}

/** Has the page load again once the daemon went away: the load finds the daemon or starts it, and opens as any load does. */
function loadsAtClose(world: ConnectWorld, socket: WebSocket): void {
  socket.addEventListener("close", () => {
    world.tell("Reconnecting to the daemon…");
    world.closed();
    world.after(LOAD_AGAIN_MS, () => world.load());
  });
}

/** What the connection said, where it is a daemon's `ready`, and nothing for anything else, which no daemon says first. */
function readyIn(data: unknown): ServerMessage | undefined {
  try {
    const message = JSON.parse(String(data)) as ServerMessage | null;
    return message?.type === "ready" ? message : undefined;
  } catch {
    return undefined;
  }
}

/** Looks for a daemon until one answers, and then has the window take it as its own. */
function look(world: ConnectWorld): void {
  let found = false;
  /** The last connection the look opened. */
  let last: { answer: DaemonConnection; at: number; socket: WebSocket; opened: boolean; closed: boolean } | undefined;

  const open = (answer: DaemonConnection): void => {
    const socket = world.open(answer.url);
    const mine = { answer, at: world.now(), socket, opened: false, closed: false };
    last = mine;
    socket.addEventListener("open", () => {
      mine.opened = true;
      hello(socket, answer.token);
    });
    socket.addEventListener("message", (event) => {
      if (found) {
        world.take(JSON.parse(String(event.data)) as ServerMessage);
        return;
      }
      const ready = readyIn(event.data);
      if (ready === undefined) {
        socket.close();
        return;
      }
      found = true;
      world.reached(socket, answer.otherBuild);
      world.tell("");
      loadsAtClose(world, socket);
      world.take(ready);
    });
    socket.addEventListener("close", () => {
      mine.closed = true;
    });
  };

  const again = async (): Promise<void> => {
    if (found) return;
    const answer = await world.daemonAgain();
    // The connection opened at an earlier look can have found its daemon meanwhile.
    if (found) return;
    if (answer !== null) {
      if ("error" in answer) world.tell(answer.error);
      else if (last?.answer.url !== answer.url || last.answer.token !== answer.token) {
        // One that was closed takes no message any more, so a daemon it still reaches is not taken.
        last?.socket.close();
        open(answer);
      } else if (last.closed && (last.opened || world.now() - last.at >= SAME_ADDRESS_MS)) open(answer);
    }
    world.after(LOOK_MS, () => void again());
  };
  void again();
}
