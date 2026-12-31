// A port of the loopback address that a run of the launcher holds by
// listening on it, as the machine's turn and slots (`suite-turn.mjs`) and the
// places of the line before the turn (`suite-line.mjs`) are. Whoever holds
// one writes its line of JSON to each connection and keeps the connection
// open until it lets the port go, so a run that waits reads who holds a port
// and sees at once when it is free. The system frees a port with the process
// that holds it, however that process ended.
import { createConnection, createServer } from "node:net";

/** How long a run waits for the line of whoever holds a port before it reads the port as another program's, in milliseconds. */
export const LINE_WAIT_MS = 2_000;

/** How long a holder that gave a run its line has to give it again, in milliseconds. It is longer than the first wait, since a run asks one holder many times, and a late answer on a machine at work must not let it start beside that holder. */
export const LINE_AGAIN_MS = 10_000;

/** How long a run waits before it binds again where a port was held and nothing answered on it, in milliseconds. */
export const RETRY_MS = 20;

/** How long a run asks again about a held port it cannot connect to before it takes its holder for a suspended run, in milliseconds. It is four times the 30 s for which macOS keeps the port of a closed connection, so a shortage of ports has the time to pass, and an error that stays holds a run up no longer. A run waits as long in all where the system is too short to bind a port (`isShort`). */
export const UNASKED_MS = 120_000;

/** @typedef {{ pid: number; folder: string; words: string[] }} Holder */
/** @typedef {Holder & { is: "suite-turn"; since: number; turn?: number; asked?: number; spare?: number[] }} HolderLine a holder's line, with the port of the turn it waits for and how many slots it asks where the port is a place of the line, and with the slots it does not need where the port is the turn's (`suite-spare.mjs`) */

/** The holder's line `text` holds, or null where it is no line of a run of this suite. */
function holderOf(/** @type {string} */ text) {
  let line;
  try {
    line = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof line !== "object" || line === null || line.is !== "suite-turn") return null;
  const { pid, folder, words, since } = line;
  if (typeof pid !== "number" || typeof folder !== "string" || typeof since !== "number" || !Array.isArray(words) || !words.every((word) => typeof word === "string")) return null;
  return /** @type {HolderLine} */ (line);
}

/** Listens on `port` of the loopback address, the one bind of the turn, of each slot and of each place of the line. */
export function listenOn(/** @type {import("node:net").Server} */ server, /** @type {number} */ port) {
  server.listen({ port, host: "127.0.0.1", exclusive: true });
}

/** A server that holds a port for a run: it writes `line` to each connection and keeps the connection open until `release`. */
export function holding(/** @type {HolderLine} */ line) {
  /** @type {Set<import("node:net").Socket>} */
  const accepted = new Set();
  const server = createServer((socket) => {
    accepted.add(socket);
    socket.on("error", () => {});
    socket.on("close", () => accepted.delete(socket));
    socket.write(`${JSON.stringify(line)}\n`);
  });
  // An error of a listen is read by the bind that made it, and the server meets no other.
  server.on("error", () => {});
  return {
    server,
    release: () => {
      for (const socket of accepted) socket.destroy();
      server.close();
    },
  };
}

/** Binds `server` to `port` through `listen`, and gives null once it listens, or the code of the error that refused it. */
export function bind(/** @type {import("node:net").Server} */ server, /** @type {number} */ port, /** @type {(server: import("node:net").Server, port: number) => void} */ listen) {
  return new Promise(
    /** @param {(code: string | null) => void} give */ (give) => {
      const failed = (/** @type {NodeJS.ErrnoException} */ error) => {
        server.off("listening", listening);
        give(error.code ?? error.message);
      };
      const listening = () => {
        server.off("error", failed);
        give(null);
      };
      server.once("error", failed);
      server.once("listening", listening);
      try {
        listen(server, port);
      } catch (error) {
        server.off("error", failed);
        server.off("listening", listening);
        give(/** @type {NodeJS.ErrnoException} */ (error).code ?? /** @type {Error} */ (error).message);
      }
    },
  );
}

/** Whether the error `code` of a bind says that the whole system is short of memory or open files, which passes and says nothing about the port. */
export function isShort(/** @type {string} */ code) {
  return ["ENOBUFS", "ENOMEM", "ENFILE"].includes(code);
}

/**
 * Whether a program listens on `port`, where the port cannot be asked: a bind
 * through `listen` needs no connection. A port nobody holds is let go again
 * before the answer.
 */
export async function isHeld(/** @type {number} */ port, /** @type {(server: import("node:net").Server, port: number) => void} */ listen) {
  const server = createServer((socket) => socket.destroy());
  if ((await bind(server, port, listen)) !== null) return true;
  await new Promise((done) => server.close(done));
  return false;
}

/** @typedef {{ kind: "holder"; line: HolderLine; closed: Promise<void>; socket: import("node:net").Socket }} Held */
/** @typedef {{ kind: "silent"; late: Promise<void>; socket: import("node:net").Socket }} Silent */
/** @typedef {Held | Silent | { kind: "foreign" } | { kind: "gone"; refused: boolean } | { kind: "unasked"; code: string }} Answer */

/** The errors of a connection that say nobody listens on the port, or that whoever did is ending. */
const ABSENT = ["ECONNREFUSED", "ECONNRESET"];

/** Opens a connection to `port` of the loopback address, the one connect of every question. */
export function connectTo(/** @type {number} */ port) {
  return createConnection({ port, host: "127.0.0.1" });
}

/**
 * Asks whoever holds `port` for its line: a run of this suite, with a
 * promise that settles when its connection closes, which is when it lets the
 * port go; a program that gives another line, or refuses the connection once
 * the time `deadline` has passed, which is no run of this suite; one that
 * took the connection and has given no line by `deadline`, a suspended run
 * among them, with a promise that settles once it gives one on the same
 * connection or the connection closes; or nobody, where the connection was
 * refused or closed with no line before then, as a holder's that is ending
 * does, with whether it was refused, which alone says that nobody listens
 * there now. Where the connection fails with another error, as where the system has
 * no port left to connect from, the answer is "unasked" with the error's code
 * and says nothing about who holds the port. The caller closes the connection
 * of the first and the third. `connect` opens the connection, and a case gives
 * one that fails.
 */
export function ask(/** @type {number} */ port, /** @type {number} */ deadline, /** @type {(port: number) => import("node:net").Socket} */ connect = connectTo) {
  return new Promise(
    /** @param {(answer: Answer) => void} give */ (give) => {
      const socket = connect(port);
      let failed = /** @type {string | null} */ (null);
      let text = "";
      let ended = false;
      /** @type {() => void} */
      let close = () => {};
      /** @type {Promise<void>} */
      const closed = new Promise((done) => (close = done));
      /** @type {(() => void) | null} */
      let late = null;
      const end = (/** @type {Answer} */ answer) => {
        if (ended) return;
        ended = true;
        clearTimeout(timer);
        if (late === null) give(answer);
        else late();
      };
      const timer = setTimeout(
        () => {
          give({ kind: "silent", socket, late: new Promise((done) => (late = done)) });
        },
        Math.max(0, deadline - Date.now()),
      );
      socket.setEncoding("utf8");
      socket.on("error", (/** @type {NodeJS.ErrnoException} */ error) => (failed = error.code ?? error.message));
      socket.on("data", (/** @type {string} */ chunk) => {
        if (ended) return;
        text += chunk;
        const stop = text.indexOf("\n");
        if (stop === -1) return;
        const line = holderOf(text.slice(0, stop));
        if (line === null) {
          socket.destroy();
          end({ kind: "foreign" });
        } else end({ kind: "holder", line, closed, socket });
      });
      socket.on("close", () => {
        close();
        if (failed !== null && !ABSENT.includes(failed)) {
          end({ kind: "unasked", code: failed });
          return;
        }
        // A refused connection can close before the timer runs, so the time is read here as well.
        end(Date.now() >= deadline ? { kind: "foreign" } : { kind: "gone", refused: failed === "ECONNREFUSED" });
      });
    },
  );
}

/**
 * How long a run has tried each port with no answer, for a wait that is to
 * end. `since` gives when the tries of a port began, and counts one more. A
 * break of more than `breakMs` since the last one, in which the run waited for
 * another run or was suspended itself, begins them anew: a time in which
 * nobody asked says nothing about the port. `tried` says that a try ended just
 * now, where its question took time, and `end` forgets the port.
 */
export function triesOf(/** @type {number} */ breakMs) {
  /** @type {Map<number, { since: number; last: number }>} */
  const times = new Map();
  return {
    since: (/** @type {number} */ port) => {
      const now = Date.now();
      const time = times.get(port);
      const since = time === undefined || now - time.last > breakMs ? now : time.since;
      times.set(port, { since, last: now });
      return since;
    },
    tried: (/** @type {number} */ port) => {
      const time = times.get(port);
      if (time !== undefined) time.last = Date.now();
    },
    end: (/** @type {number} */ port) => void times.delete(port),
  };
}

/** Settles once `woken` does or `ms` milliseconds have passed, and leaves no timer behind. */
export async function within(/** @type {Promise<void>} */ woken, /** @type {number} */ ms) {
  /** @type {NodeJS.Timeout | undefined} */
  let timer;
  await Promise.race([woken, new Promise((done) => (timer = setTimeout(done, ms)))]);
  clearTimeout(timer);
}

/**
 * Watches the holder `held` of `port`, which gave its line: gives null once
 * it lets the port go, and the answer of a silent holder (`ask`) once it is
 * asked again and gives no line within `lineAgainMs`, as a suspended run does.
 * It is asked every `readAgainMs`, each time on a connection of its own, and
 * the one of `held` stays, on which a port let go between two questions is
 * heard at once. The first question comes after `firstMs`. A question that
 * cannot be asked changes nothing, since the connection of `held` stands. The
 * caller closes that connection, which ends the watch as a port let go does,
 * and the connection of a silent answer. `asks` asks the port, and is `ask`
 * where none is given. `heard` is handed the line of each answer while the
 * holder stands.
 */
export async function watch(/** @type {number} */ port, /** @type {Held} */ held, /** @type {number} */ readAgainMs, /** @type {number} */ lineAgainMs, firstMs = readAgainMs, /** @type {(port: number, deadline: number) => Promise<Answer>} */ asks = ask, /** @type {(line: HolderLine) => void} */ heard = () => {}) {
  let free = false;
  held.closed.then(() => (free = true));
  for (let ms = firstMs; ; ms = readAgainMs) {
    await within(held.closed, ms);
    if (free) return null;
    const again = await asks(port, Date.now() + lineAgainMs);
    if (again.kind === "silent" && !free) return again;
    if ("socket" in again) again.socket.destroy();
    if (free) return null;
    if (again.kind === "holder") heard(again.line);
  }
}

/** A promise that settles after `ms` milliseconds. */
export function pause(/** @type {number} */ ms) {
  return new Promise((done) => setTimeout(done, ms));
}
