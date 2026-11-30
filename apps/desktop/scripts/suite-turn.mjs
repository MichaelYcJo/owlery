// The machine's turn a run of the launcher (`test-in-electron.mjs`) takes
// before it starts vitest, where the run can hold a file of the layer `pty`
// or `app` (`layers.mjs`). The turn is one port on the loopback address: the
// launcher that listens on it holds the turn, and the system frees the port
// when that process ends, however it ended. A run that finds the port held
// reads who holds it, says so on its error output, and listens again when
// the holder's connection closes. The rule stands in docs/testing.md *The
// runs of a work item*, and the cases in `test/suite-turn.test.ts`.
import { createConnection, createServer } from "node:net";
import { isAbsolute, join, relative, resolve } from "node:path";
import { filesByLayer, LAYERS } from "./layers.mjs";

/** The port of the machine's turn. It is under the range a system hands out for outgoing connections, so no client socket of a run holds it by chance. */
export const TURN_PORT = 27474;

/** The variable that names another port, for a case. */
const PORT_VARIABLE = "OWLERY_TEST_TURN_PORT";

/** The mark the launcher gives vitest, so a launcher a case of the run starts takes no turn and never waits for the run it is part of. */
export const TURN_HELD = /** @type {const} */ ({ OWLERY_TEST_TURN: "held" });

/** How long a run that waits waits for the holder's line before it reads the port as another program's, in milliseconds. */
const LINE_WAIT_MS = 2_000;

/** How long a run waits before it listens again where the port was held and nothing answered on it, in milliseconds. */
const RETRY_MS = 20;

/** The layers whose files need the machine to themselves. */
const HEAVY_LAYERS = ["pty", "app"];

/** The port `env` names: `OWLERY_TEST_TURN_PORT` where it holds a port number, `TURN_PORT` where it is absent, and null where it holds anything else. */
export function turnPort(/** @type {NodeJS.ProcessEnv} */ env) {
  const named = env[PORT_VARIABLE];
  if (named === undefined) return TURN_PORT;
  if (!/^[0-9]{1,5}$/u.test(named)) return null;
  const port = Number(named);
  return port >= 1 && port <= 65_535 ? port : null;
}

/** What a run's sentences call it: its words joined by one space, or `the whole suite` where it has none. */
function whatOf(/** @type {readonly string[]} */ words) {
  return words.length === 0 ? "the whole suite" : words.join(" ");
}

/**
 * Whether the filter `filter` selects the test file `file`, a path from
 * `root`, as vitest does for a run started in `cwd`: a final `:<line>` is
 * the line of a case and no part of the path, an absolute path selects each
 * file under it, and otherwise the file's path, lowercased, holds the
 * filter, or the filter's path from `root`, lowercased.
 */
function selects(/** @type {string} */ filter, /** @type {string} */ file, /** @type {string} */ root, /** @type {string} */ cwd) {
  const path = filter.replace(/:\d+$/u, "");
  if (isAbsolute(path) && join(root, file).startsWith(path)) return true;
  const fromRoot = `${relative(root, resolve(cwd, path))}${path.endsWith("/") ? "/" : ""}`;
  const name = file.toLowerCase();
  return name.includes(path.toLowerCase()) || name.includes(fromRoot.toLowerCase());
}

/**
 * Whether a run of the launcher given `words` can hold a file of the layer
 * `pty` or `app`, over the test files `files` gives by layer, as paths from
 * `root`, with the run started in `cwd`. A word `--project=<name>`, or
 * `--project` and the word after it, names a project, any other word that
 * opens with `-` and holds `=` is skipped, and any other word that opens
 * with `-` makes the run heavy, since the word after it may be its value.
 * Every other word is a filter. The run is heavy where a named project is no
 * layer, or where a file the filters select, of the named projects where
 * one is named, is of the layer `pty` or `app`. The sort may read more files
 * than vitest runs, and never fewer.
 */
export function heavyRun(/** @type {readonly string[]} */ words, /** @type {Record<(typeof LAYERS)[number], string[]>} */ files, /** @type {string} */ root, /** @type {string} */ cwd) {
  /** @type {string[]} */
  const projects = [];
  /** @type {string[]} */
  const filters = [];
  for (let at = 0; at < words.length; at++) {
    const word = /** @type {string} */ (words[at]);
    if (word.startsWith("--project=")) projects.push(word.slice("--project=".length));
    else if (word === "--project") {
      // A `--project` with no word after it names no layer.
      projects.push(words[at + 1] ?? "");
      at++;
    } else if (word.startsWith("-")) {
      if (!word.includes("=")) return true;
    } else filters.push(word);
  }
  if (projects.some((project) => !(/** @type {readonly string[]} */ (LAYERS).includes(project)))) return true;
  const layers = projects.length === 0 ? HEAVY_LAYERS : HEAVY_LAYERS.filter((layer) => projects.includes(layer));
  return layers.some((layer) => files[/** @type {"pty" | "app"} */ (layer)].some((file) => filters.length === 0 || filters.some((filter) => selects(filter, file, root, cwd))));
}

/** @typedef {{ pid: number; folder: string; words: string[] }} Holder */
/** @typedef {Holder & { is: "suite-turn"; since: number }} HolderLine */

/** The holder's line `text` holds, or null where it is no line of a holder of this turn. */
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

/** `HH:MM:SS` of the time `ms`, in the machine's own time zone. */
function clock(/** @type {number} */ ms) {
  const at = new Date(ms);
  return [at.getHours(), at.getMinutes(), at.getSeconds()].map((part) => String(part).padStart(2, "0")).join(":");
}

/** The sentence a run that cannot take the turn says, for the port `port` and the error code `code`. */
export function unboundSays(/** @type {readonly string[]} */ words, /** @type {string} */ port, /** @type {string} */ code) {
  return `${whatOf(words)} starts without the machine's turn: port ${port} could not be bound (${code}).`;
}

/** Listens on `port` of the loopback address, the one bind of a turn. */
function listenOn(/** @type {import("node:net").Server} */ server, /** @type {number} */ port) {
  server.listen({ port, host: "127.0.0.1", exclusive: true });
}

/**
 * Takes the machine's turn on `port`, waiting while a run of this suite
 * holds it, and gives whether it holds the turn and how it lets it go. The
 * holder writes its line, `holder` with `is` and `since`, to each
 * connection, and keeps the connection open until it lets the turn go. A
 * run that waits says through `say` who holds the turn, once for each
 * holder, and how long it waited once it holds the turn. It holds no turn,
 * says why, and gives at once where the port cannot be bound for a reason
 * other than a holder, or where the port is held and gives no holder's line
 * within `lineWaitMs`. `listen` binds the server, and a case gives one that
 * fails.
 */
export function takeTurn(/** @type {{ port: number; holder: Holder; say: (line: string) => void; lineWaitMs?: number; listen?: (server: import("node:net").Server, port: number) => void }} */ { port, holder, say, lineWaitMs = LINE_WAIT_MS, listen = listenOn }) {
  /** @type {HolderLine} */
  const line = { is: "suite-turn", pid: holder.pid, folder: holder.folder, words: holder.words, since: 0 };
  const what = whatOf(holder.words);
  /** @type {Set<import("node:net").Socket>} */
  const accepted = new Set();
  const server = createServer((socket) => {
    accepted.add(socket);
    socket.on("error", () => {});
    socket.on("close", () => accepted.delete(socket));
    socket.write(`${JSON.stringify(line)}\n`);
  });
  // An error of a listen is read by the attempt that made it, and the server meets no other.
  server.on("error", () => {});
  const release = () => {
    for (const socket of accepted) socket.destroy();
    server.close();
  };
  /** When this run said it waits for the first time, or null while it has not. */
  let waitedSince = /** @type {number | null} */ (null);
  /** The process id of the last holder this run named. */
  let named = /** @type {number | null} */ (null);
  /** When this run began to find the port held with no holder's line, or null while the last connection gave one. */
  let silentSince = /** @type {number | null} */ (null);

  return new Promise(
    /** @param {(turn: { held: boolean; release: () => void }) => void} give */ (give) => {
      const without = () => give({ held: false, release: () => {} });
      const foreign = () => {
        say(`${what} starts without the machine's turn: port ${port} is held by a program that is no run of this suite.`);
        without();
      };

      const attempt = () => {
        const failed = (/** @type {NodeJS.ErrnoException} */ error) => {
          server.off("listening", listening);
          if (error.code === "EADDRINUSE") ask();
          else {
            say(unboundSays(holder.words, String(port), error.code ?? error.message));
            without();
          }
        };
        const listening = () => {
          server.off("error", failed);
          line.since = Date.now();
          if (waitedSince !== null) say(`${what} starts after ${Math.round((Date.now() - waitedSince) / 1000)} s of waiting for the machine.`);
          give({ held: true, release });
        };
        server.once("error", failed);
        server.once("listening", listening);
        try {
          listen(server, port);
        } catch (error) {
          server.off("error", failed);
          failed(/** @type {NodeJS.ErrnoException} */ (error));
        }
      };

      const ask = () => {
        silentSince ??= Date.now();
        const socket = createConnection({ port, host: "127.0.0.1" });
        let text = "";
        let read = false;
        let done = false;
        const timer = setTimeout(
          () => {
            done = true;
            socket.destroy();
            foreign();
          },
          Math.max(0, lineWaitMs - (Date.now() - (silentSince ?? Date.now()))),
        );
        socket.setEncoding("utf8");
        socket.on("error", () => {});
        socket.on("data", (/** @type {string} */ chunk) => {
          if (read || done) return;
          text += chunk;
          const end = text.indexOf("\n");
          if (end === -1) return;
          read = true;
          clearTimeout(timer);
          const held = holderOf(text.slice(0, end));
          if (held === null) {
            done = true;
            socket.destroy();
            foreign();
            return;
          }
          silentSince = null;
          if (held.pid !== named) {
            named = held.pid;
            waitedSince ??= Date.now();
            say(`${what} waits for the machine: ${whatOf(held.words)} in ${held.folder} holds the turn since ${clock(held.since)}.`);
          }
        });
        socket.on("close", () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          if (read) attempt();
          // Nothing listened, or the connection closed with no line: a holder that is ending, or a program that holds the port and says nothing.
          // The line's timer stops a run that connects again and again too, but a refused connection can close before the timer runs, so the time is read here as well.
          else if (Date.now() - (silentSince ?? Date.now()) >= lineWaitMs) foreign();
          else setTimeout(attempt, RETRY_MS);
        });
      };

      attempt();
    },
  );
}

/**
 * The machine's turn of a run of the launcher given `words`, started in
 * `folder`, over the test files under `root`: it takes none where `env`
 * holds the mark of a held turn, where a test file names no layer, which
 * vitest then names, or where the run cannot hold a file of the layer `pty`
 * or `app`. Otherwise it takes the turn on the port `env` names, and says
 * so where that names no port. It gives how the turn is let go.
 */
export async function suiteTurn(/** @type {{ env: NodeJS.ProcessEnv; words: string[]; root: string; folder: string; say: (line: string) => void }} */ { env, words, root, folder, say }) {
  const none = () => {};
  if (env.OWLERY_TEST_TURN === TURN_HELD.OWLERY_TEST_TURN) return none;
  let files;
  try {
    files = filesByLayer(root);
  } catch {
    return none;
  }
  if (!heavyRun(words, files, root, folder)) return none;
  const port = turnPort(env);
  if (port === null) {
    // Node's own code for a port that is no port number.
    say(unboundSays(words, env[PORT_VARIABLE] ?? "", "ERR_SOCKET_BAD_PORT"));
    return none;
  }
  return (await takeTurn({ port, holder: { pid: process.pid, folder, words }, say })).release;
}
