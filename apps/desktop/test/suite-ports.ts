// What the cases of the launcher's turn, slots and line share: ports of the
// loopback address of a case's own, a program of the case's own that listens
// on one, the line whoever holds a port gives, and the sentences a run that
// waits says. The cases stand in `test/suite-turn.test.ts`,
// `test/suite-turn-slots.test.ts`, `test/suite-line.test.ts` and
// `test/suite-spare.test.ts`.
import { realpathSync } from "node:fs";
import { createConnection, createServer, type Server, Socket } from "node:net";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { PLACES } from "../scripts/suite-line.mjs";
import { connectTo } from "../scripts/suite-port.mjs";
import { described, until as untilState } from "./waits";

/** The folder a run of the cases is started in, which its line and its sentences name. */
export const APP_DIR = realpathSync(join(__dirname, ".."));

/** The machine's slots, one for each core, which a launcher the case starts counts. */
export const CORES = availableParallelism();

/** What a case undoes at its end, in the reverse order, which each file that imports this module does after each case. */
export const cleanups: (() => void | Promise<void>)[] = [];

/** Gives `find`'s answer once it gives one, and names the find's source where it never does. */
export const until = <T>(find: () => T | undefined | Promise<T | undefined>): Promise<T> => untilState(find, described(find));

/** The ports the cases' worlds stand on: 100 blocks of 40, above the machine's own places and under the range a system hands out for outgoing connections. */
const WORLDS = { first: 28_000, block: 40, blocks: 100 };

/** The first of the 100 ports that say which block a case has, one for each. They stand between the machine's own places and the worlds. */
const FIRST_MARK = 27_700;

/** A server that listens on `port` of the loopback address alone, or null where another holds the port. */
async function listening(port: number): Promise<Server | null> {
  const server = createServer();
  const bound = await new Promise<boolean>((resolve) => {
    server.once("error", () => resolve(false));
    server.listen({ port, host: "127.0.0.1", exclusive: true }, () => resolve(true));
  });
  return bound ? server : null;
}

const closeAll = async (servers: Server[]): Promise<void> => {
  await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
};

/**
 * The first of as many ports of the loopback address in a row as the turn,
 * `slots` slots and the places of the line take, on none of which a program
 * listens, for the case's own turn. No other case gets one of them before
 * this one ends, in this run of the suite or in another: a run of the line
 * asks every port of its line, also the ones nobody holds, so a world that
 * overlapped another's would be asked by that other's runs. A case holds a
 * block of the worlds by listening on the block's mark.
 */
export async function freePorts(slots: number): Promise<number> {
  const count = 1 + slots + PLACES;
  const blocks = Math.ceil(count / WORLDS.block);
  const from = Math.floor(Math.random() * WORLDS.blocks);
  for (let attempt = 0; attempt < WORLDS.blocks; attempt++) {
    const block = (from + attempt) % (WORLDS.blocks - blocks + 1);
    const marks: Server[] = [];
    const servers: Server[] = [];
    const bindAll = async (into: Server[], first: number, many: number): Promise<boolean> => {
      for (let port = first; port < first + many; port++) {
        const server = await listening(port);
        if (server === null) return false;
        into.push(server);
      }
      return true;
    };
    const first = WORLDS.first + block * WORLDS.block;
    const free = (await bindAll(marks, FIRST_MARK + block, blocks)) && (await bindAll(servers, first, count));
    await closeAll(servers);
    if (free) {
      cleanups.push(() => closeAll(marks));
      return first;
    }
    await closeAll(marks);
  }
  throw new Error(`No ${count} ports in a row were free in ${WORLDS.blocks} attempts.`);
}

/** Listens on `port` of the loopback address, hands each connection to `answer`, and counts the connections; `close` lets the port go. */
export async function occupy(port: number, answer: (socket: Socket) => void = () => {}): Promise<{ connections: () => number; close: () => Promise<void> }> {
  let connections = 0;
  const sockets = new Set<Socket>();
  const server = createServer((socket) => {
    connections++;
    sockets.add(socket);
    socket.on("error", () => {});
    answer(socket);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen({ port, host: "127.0.0.1" }, resolve);
  });
  let closed: Promise<void> | undefined;
  const close = (): Promise<void> => {
    closed ??= new Promise<void>((resolve) => {
      for (const socket of sockets) socket.destroy();
      server.close(() => resolve());
    });
    return closed;
  };
  cleanups.push(close);
  return { connections: () => connections, close };
}

/** A `connect` for a run of a case, whose connection to each port `fails` gives a code for ends with that error as the system's would, and `tries`, how often the run asked a port. */
export function connecting(fails: (port: number) => string | undefined): { connect: (port: number) => Socket; tries: (port: number) => number } {
  const asked: number[] = [];
  return {
    tries: (port) => asked.filter((other) => other === port).length,
    connect: (port) => {
      asked.push(port);
      const code = fails(port);
      if (code === undefined) return connectTo(port);
      const socket = new Socket();
      process.nextTick(() => socket.destroy(Object.assign(new Error(`connect ${code}`), { code })));
      return socket;
    },
  };
}

/** Resolves once nothing listens on any of `ports`, each of which the case then binds and lets go. */
export async function free(...ports: number[]): Promise<void> {
  for (const port of ports) await (await occupy(port)).close();
}

/** The first line whoever listens on `port` writes to a connection, read as JSON. */
export function lineOn(port: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ port, host: "127.0.0.1" });
    let text = "";
    socket.setEncoding("utf8");
    socket.on("error", reject);
    socket.on("data", (chunk: string) => {
      text += chunk;
      if (!text.includes("\n")) return;
      socket.destroy();
      resolve(JSON.parse(text.slice(0, text.indexOf("\n"))));
    });
  });
}

/** The pattern of a whole line that holds `before`, a time of the clock, and `after`. */
function withClock(before: string, after: string): RegExp {
  const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return new RegExp(`^${escape(before)}\\d{2}:\\d{2}:\\d{2}${escape(after)}$`, "u");
}

/** The sentence a run of `what` says that waits behind `count` runs while the run of `holder` holds the turn. */
export const waits = (what: string, holder: string, count = 1): RegExp => withClock(`${what} waits for the machine behind ${count} ${count === 1 ? "run" : "runs"}: ${holder} in ${APP_DIR} holds the turn since `, ".");

/** The sentence a run of `what` says that waits behind `count` runs of the line, of which the run of `next` is the first, while no holder of the turn gives its line. */
export const waitsForNext = (what: string, next: string, count = 1): RegExp => withClock(`${what} waits for the machine behind ${count} ${count === 1 ? "run" : "runs"}: ${next} in ${APP_DIR} is the next in the line, and waits since `, ".");

/** The sentence a run of `what` that asks `asked` of `slots` slots says when the run of `holder` holds `count` of them. */
export const waitsForSlots = (what: string, asked: number, holder: string, count: number, slots = CORES): RegExp => withClock(`${what} waits for ${asked} of the machine's ${slots} slots: ${holder} in ${APP_DIR} holds ${count} of them since `, ".");

/** The sentence a run of `what` says once that cannot ask who holds `port`, for the error `code`, where it asks again every `againMs` and gives up after `unaskedMs`. */
export const cannotAsk = (what: string, port: number, code: string, againMs: number, unaskedMs: number): string => `${what} cannot ask who holds port ${port}, one of the machine's turn, slots and line (${code}): this machine's ports for connections may be used up. It asks again every ${againMs / 1000} s, and takes the holder of a port it could not ask for ${unaskedMs / 1000} s for a suspended run.`;

/** The sentence a run of `what` says that starts on `asked` of `slots` slots which the run of `holder`, which holds the turn, does not need. */
export const takesSpare = (what: string, asked: number, holder: string, slots = CORES): string => `${what} takes ${asked} of the machine's ${slots} slots, which ${holder} in ${APP_DIR} does not need while it waits for its own.`;

/** The sentence a run of `what` says when it starts after a wait. */
export const starts = (what: string): RegExp => new RegExp(`^${what.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} starts after \\d+ s of waiting for the machine\\.$`, "u");
