// What the cases of the launcher's turn, slots and line share: ports of the
// loopback address of a case's own, a program of the case's own that listens
// on one, the line whoever holds a port gives, and the sentences a run that
// waits says. The cases stand in `test/suite-turn.test.ts`,
// `test/suite-turn-slots.test.ts` and `test/suite-line.test.ts`.
import { realpathSync } from "node:fs";
import { createConnection, createServer, type Server, type Socket } from "node:net";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { PLACES } from "../scripts/suite-line.mjs";
import { described, until as untilState } from "./waits";

/** The folder a run of the cases is started in, which its line and its sentences name. */
export const APP_DIR = realpathSync(join(__dirname, ".."));

/** The machine's slots, one for each core, which a launcher the case starts counts. */
export const CORES = availableParallelism();

/** What a case undoes at its end, in the reverse order, which each file that imports this module does after each case. */
export const cleanups: (() => void | Promise<void>)[] = [];

/** Gives `find`'s answer once it gives one, and names the find's source where it never does. */
export const until = <T>(find: () => T | undefined | Promise<T | undefined>): Promise<T> => untilState(find, described(find));

/**
 * The first of as many ports of the loopback address in a row as the turn,
 * `slots` slots and the places of the line take, on none of which a program
 * listened a moment ago, for the case's own turn. They stand above the
 * machine's own places and under the range a system hands out for outgoing
 * connections, so no run of the suite and no client socket holds one by
 * chance.
 */
export async function freePorts(slots: number): Promise<number> {
  const count = 1 + slots + PLACES;
  for (let attempt = 0; attempt < 50; attempt++) {
    const first = 28_000 + Math.floor(Math.random() * (4_000 - count));
    const servers: Server[] = [];
    let free = true;
    for (let port = first; port < first + count && free; port++) {
      const server = createServer();
      free = await new Promise<boolean>((resolve) => {
        server.once("error", () => resolve(false));
        server.listen({ port, host: "127.0.0.1", exclusive: true }, () => resolve(true));
      });
      if (free) servers.push(server);
    }
    await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
    if (free) return first;
  }
  throw new Error(`No ${count} ports in a row were free in 50 attempts.`);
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

/** The sentence a run of `what` says when it starts after a wait. */
export const starts = (what: string): RegExp => new RegExp(`^${what.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")} starts after \\d+ s of waiting for the machine\\.$`, "u");
