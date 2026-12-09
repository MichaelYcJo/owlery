// The machine's slots a run of the launcher (`test-in-electron.mjs`) takes
// before it starts vitest: one for each file of the layers `process`,
// `daemon`, `pty` and `app` it runs at once (`layers.mjs`), of one slot for
// each core of the machine, and every slot for a run that measures
// (`OWLERY_TEST_ALONE=1`), so no other run of the suite starts beside it.
// The slots are ports of the loopback address: the port of the turn, and one
// port after it for each slot. A run binds the
// turn's port, waiting while another holds it, binds free slots until it
// holds what it asks, waiting while too few are free, then frees the turn's
// port and holds its slots until its process ends, when the system frees them
// however it ended. A run that waits for many slots holds the turn meanwhile,
// so a later run that would fit does not pass it. A run that finds a port
// held reads who holds it, says so on its error output, and binds again when
// the holder's connection closes. The cases that call it stand in
// `test/suite-turn-slots.test.ts`, and those that start the launcher in
// `test/suite-turn.test.ts`.
import { createConnection, createServer } from "node:net";
import { availableParallelism } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { countsAtOnce, filesByLayer, LAYERS } from "./layers.mjs";

/** The port of the machine's turn. It and the slots after it are under the range a system hands out for outgoing connections, so no client socket of a run holds one by chance. */
export const TURN_PORT = 27474;

/** The variable that names another port, for a case. */
const PORT_VARIABLE = "OWLERY_TEST_TURN_PORT";

/** The mark the launcher gives vitest, so a launcher a case of the run starts takes no slot and never waits for the run it is part of. */
export const TURN_HELD = /** @type {const} */ ({ OWLERY_TEST_TURN: "held" });

/** The variable in which the launcher gives vitest the time it waited for its slots, in milliseconds, which the reporter `test-times.mjs` records. */
export const SLOT_WAIT = "OWLERY_TEST_SLOT_WAIT_MS";

/** Whether `env` marks a run that measures, which takes every slot of the machine and which the reporter records as one. */
export function measuresAlone(/** @type {NodeJS.ProcessEnv} */ env) {
  return env.OWLERY_TEST_ALONE === "1";
}

/** How long a run that waits waits for the holder's line before it reads the port as another program's, in milliseconds. */
const LINE_WAIT_MS = 2_000;

/** How long a run waits before it binds again where a port was held and nothing answered on it, in milliseconds. */
const RETRY_MS = 20;

/** The layers whose files take a slot each: a file of `logic` starts no process. */
const SLOT_LAYERS = /** @type {const} */ (["process", "daemon", "pty", "app"]);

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

/** How many files of `layer` the configuration runs at once by the counts `counts` (`layers.mjs#countsAtOnce`). */
function atOnce(/** @type {(typeof SLOT_LAYERS)[number]} */ layer, /** @type {{ before: number, app: number }} */ counts) {
  return layer === "app" ? counts.app : counts.before;
}

/**
 * How many slots a run of the launcher given `words` asks of a machine of
 * `cores` cores, over the test files `files` gives by layer, as paths from
 * `root`, with the run started in `cwd`: one for each file of the layers
 * `process`, `daemon`, `pty` and `app` its words select, at most the count the
 * configuration runs at once for the layers of those files by `counts`, the
 * tree's counts for `cores` where none are given, the larger where they are
 * of both counts, and at most `cores`. A run whose words name no
 * file selects every file of the layers it runs, so it asks that count, and
 * a run of `logic` files alone asks none. A word `--project=<name>`, or
 * `--project` and the word after it, names a project, any other word that
 * opens with `-` and holds `=` is skipped, and any other word that opens
 * with `-` makes the run one whose words name no file, since the word after
 * it may be its value.
 * Every other word is a filter. A named project that is no layer asks the
 * count of every layer. The sort may read more files than vitest runs, and
 * never fewer.
 */
export function slotsAsked(/** @type {readonly string[]} */ words, /** @type {Record<(typeof LAYERS)[number], string[]>} */ files, /** @type {string} */ root, /** @type {string} */ cwd, /** @type {number} */ cores, /** @type {{ before: number, app: number }} */ counts = countsAtOnce({}, cores)) {
  /** @type {string[]} */
  const projects = [];
  /** @type {string[]} */
  const filters = [];
  let unread = false;
  for (let at = 0; at < words.length; at++) {
    const word = /** @type {string} */ (words[at]);
    if (word.startsWith("--project=")) projects.push(word.slice("--project=".length));
    else if (word === "--project") {
      // A `--project` with no word after it names no layer.
      projects.push(words[at + 1] ?? "");
      at++;
    } else if (word.startsWith("-")) {
      if (!word.includes("=")) unread = true;
    } else filters.push(word);
  }
  const named = projects.some((project) => !(/** @type {readonly string[]} */ (LAYERS).includes(project))) ? [] : projects;
  const layers = SLOT_LAYERS.filter((layer) => named.length === 0 || named.includes(layer));
  const noFile = unread || filters.length === 0;
  const selected = layers.map((layer) => ({ layer, count: files[layer].filter((file) => noFile || filters.some((filter) => selects(filter, file, root, cwd))).length }));
  const run = selected.filter(({ count }) => count > 0);
  const total = run.reduce((sum, { count }) => sum + count, 0);
  return Math.min(total, Math.max(0, ...run.map(({ layer }) => atOnce(layer, counts))), cores);
}

/** @typedef {{ pid: number; folder: string; words: string[] }} Holder */
/** @typedef {Holder & { is: "suite-turn"; since: number }} HolderLine */

/** The holder's line `text` holds, or null where it is no line of a holder of the turn or a slot. */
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

/** The sentence a run that cannot take its slots says, for the port `port` and the error code `code`. */
function unboundSays(/** @type {readonly string[]} */ words, /** @type {string} */ port, /** @type {string} */ code) {
  return `${whatOf(words)} starts without the machine's slots: port ${port} could not be bound (${code}).`;
}

/** The sentence a run says where a program that is no run of this suite holds the port `port`. */
function foreignSays(/** @type {readonly string[]} */ words, /** @type {number} */ port) {
  return `${whatOf(words)} starts without the machine's slots: port ${port} is held by a program that is no run of this suite.`;
}

/** Listens on `port` of the loopback address, the one bind of the turn and of each slot. */
function listenOn(/** @type {import("node:net").Server} */ server, /** @type {number} */ port) {
  server.listen({ port, host: "127.0.0.1", exclusive: true });
}

/** A server that holds a port for a run: it writes `line` to each connection and keeps the connection open until `release`. */
function holding(/** @type {HolderLine} */ line) {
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
function bind(/** @type {import("node:net").Server} */ server, /** @type {number} */ port, /** @type {(server: import("node:net").Server, port: number) => void} */ listen) {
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

/** @typedef {{ kind: "holder"; line: HolderLine; closed: Promise<void>; socket: import("node:net").Socket } | { kind: "foreign" } | { kind: "gone" }} Answer */

/**
 * Asks whoever holds `port` for its line: a run of this suite, with a
 * promise that settles when its connection closes, which is when it lets the
 * port go; a program that is no run of this suite, which gives another line
 * or none by the time `deadline`; or nobody, where the connection closed with
 * no line before then, as a holder's that is ending does.
 */
function ask(/** @type {number} */ port, /** @type {number} */ deadline) {
  return new Promise(
    /** @param {(answer: Answer) => void} give */ (give) => {
      const socket = createConnection({ port, host: "127.0.0.1" });
      let text = "";
      let settled = false;
      /** @type {() => void} */
      let close = () => {};
      /** @type {Promise<void>} */
      const closed = new Promise((done) => (close = done));
      const settle = (/** @type {Answer} */ answer) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        give(answer);
      };
      const timer = setTimeout(
        () => {
          socket.destroy();
          settle({ kind: "foreign" });
        },
        Math.max(0, deadline - Date.now()),
      );
      socket.setEncoding("utf8");
      socket.on("error", () => {});
      socket.on("data", (/** @type {string} */ chunk) => {
        if (settled) return;
        text += chunk;
        const end = text.indexOf("\n");
        if (end === -1) return;
        const line = holderOf(text.slice(0, end));
        if (line === null) {
          socket.destroy();
          settle({ kind: "foreign" });
        } else settle({ kind: "holder", line, closed, socket });
      });
      socket.on("close", () => {
        close();
        // A refused connection can close before the timer runs, so the time is read here as well.
        settle(Date.now() >= deadline ? { kind: "foreign" } : { kind: "gone" });
      });
    },
  );
}

/** A promise that settles after `ms` milliseconds. */
function pause(/** @type {number} */ ms) {
  return new Promise((done) => setTimeout(done, ms));
}

/**
 * Takes `asked` of the machine's `slots` slots on the ports after `port`, the
 * turn's port, and gives how many it holds and how it lets them go. It binds
 * the turn's port first, waiting while a run of this suite holds it, then
 * binds free slots until it holds `asked`, waiting while too few are free,
 * and frees the turn's port once it holds them. Each port it holds writes
 * its line, `holder` with `is` and `since`, to each connection, and keeps the
 * connection open until it lets the port go. A run that waits says through
 * `say` which runs hold what it waits for, once for each holder of the turn
 * and once for each holder of its slots, and how long it waited once it
 * holds them. It holds none, says why, and gives at once where a port cannot
 * be bound for a reason other than a holder, or where a port is held and
 * gives no holder's line within `lineWaitMs`. `listen` binds a server, and a
 * case gives one that fails.
 */
export async function takeSlots(/** @type {{ port: number; slots: number; asked: number; holder: Holder; say: (line: string) => void; lineWaitMs?: number; listen?: (server: import("node:net").Server, port: number) => void }} */ { port, slots, asked, holder, say, lineWaitMs = LINE_WAIT_MS, listen = listenOn }) {
  /** @type {HolderLine} */
  const line = { is: "suite-turn", pid: holder.pid, folder: holder.folder, words: holder.words, since: 0 };
  const what = whatOf(holder.words);
  /** When this run said it waits for the first time, or null while it has not. */
  let waitedSince = /** @type {number | null} */ (null);
  /** The process ids of the holders of a slot this run named. */
  const named = new Set();
  /** The connections this run watches, to the holders of the slots it waits for, by the slot's port, with each holder's line. */
  /** @type {Map<number, { socket: import("node:net").Socket; line: HolderLine }>} */
  const watched = new Map();
  /** How this run lets go each slot it holds, by the slot's port. */
  /** @type {Map<number, () => void>} */
  const held = new Map();
  const letGo = () => {
    for (const release of held.values()) release();
    held.clear();
  };
  const turn = holding(line);
  const without = (/** @type {string} */ sentence) => {
    for (const { socket } of watched.values()) socket.destroy();
    letGo();
    turn.release();
    say(sentence);
    return { held: 0, release: () => {} };
  };

  // The turn.
  /** The process id of the last holder of the turn this run named. */
  let turnHolder = /** @type {number | null} */ (null);
  /** When this run began to find the turn's port held with no holder's line, or null while the last connection gave one. */
  let silentSince = /** @type {number | null} */ (null);
  for (;;) {
    const code = await bind(turn.server, port, listen);
    if (code === null) break;
    if (code !== "EADDRINUSE") return without(unboundSays(holder.words, String(port), code));
    silentSince ??= Date.now();
    const answer = await ask(port, silentSince + lineWaitMs);
    if (answer.kind === "foreign") return without(foreignSays(holder.words, port));
    if (answer.kind === "gone") {
      await pause(RETRY_MS);
      continue;
    }
    silentSince = null;
    if (answer.line.pid !== turnHolder) {
      turnHolder = answer.line.pid;
      waitedSince ??= Date.now();
      say(`${what} waits for the machine: ${whatOf(answer.line.words)} in ${answer.line.folder} holds the turn since ${clock(answer.line.since)}.`);
    }
    await answer.closed;
  }
  line.since = Date.now();

  // The slots.
  /** When this run began to find each slot's port held with no holder's line. */
  /** @type {Map<number, number>} */
  const silent = new Map();
  /** @type {() => void} */
  let wake = () => {};
  while (held.size < asked) {
    /** @type {Promise<void>} */
    const woken = new Promise((done) => (wake = done));
    /** The holders of the slots this pass found held, by process id, in the order it found them. */
    /** @type {Map<number, { line: HolderLine; count: number }>} */
    const holders = new Map();
    let retry = false;
    for (let slot = port + 1; slot <= port + slots && held.size < asked; slot++) {
      if (held.has(slot)) continue;
      const known = watched.get(slot);
      if (known !== undefined) {
        holders.set(known.line.pid, { line: known.line, count: (holders.get(known.line.pid)?.count ?? 0) + 1 });
        continue;
      }
      const taken = holding(line);
      const code = await bind(taken.server, slot, listen);
      if (code === null) {
        held.set(slot, taken.release);
        silent.delete(slot);
        continue;
      }
      if (code !== "EADDRINUSE") return without(unboundSays(holder.words, String(slot), code));
      const since = silent.get(slot) ?? Date.now();
      silent.set(slot, since);
      const answer = await ask(slot, since + lineWaitMs);
      if (answer.kind === "foreign") return without(foreignSays(holder.words, slot));
      if (answer.kind === "gone") {
        retry = true;
        continue;
      }
      silent.delete(slot);
      watched.set(slot, { socket: answer.socket, line: answer.line });
      holders.set(answer.line.pid, { line: answer.line, count: (holders.get(answer.line.pid)?.count ?? 0) + 1 });
      answer.closed.then(() => {
        watched.delete(slot);
        wake();
      });
    }
    if (held.size >= asked) break;
    for (const [pid, { line: other, count }] of holders) {
      if (named.has(pid)) continue;
      named.add(pid);
      waitedSince ??= Date.now();
      say(`${what} waits for ${asked} of the machine's ${slots} slots: ${whatOf(other.words)} in ${other.folder} holds ${count} of them since ${clock(other.since)}.`);
    }
    await (retry ? Promise.race([woken, pause(RETRY_MS)]) : woken);
  }
  for (const { socket } of watched.values()) socket.destroy();
  turn.release();
  if (waitedSince !== null) say(`${what} starts after ${Math.round((Date.now() - waitedSince) / 1000)} s of waiting for the machine.`);
  return { held: held.size, release: letGo };
}

/**
 * The machine's slots of a run of the launcher given `words`, started in
 * `folder`, over the test files under `root`, on a machine of `cores` cores,
 * the machine's own where none is given: it takes none where `env` holds the
 * mark of a held turn. A run that measures asks every slot, whatever its
 * words select and before it reads any test file's layer line. Any other run
 * takes none where a test file names no layer, which vitest then names, or
 * where it asks none (`slotsAsked`, by the counts `layers.mjs#countsAtOnce`
 * reads from `env`). It takes them after the turn's port `env` names, one
 * slot for each core, and says so where that names no port. It gives how the
 * slots are let go.
 */
export async function suiteTurn(/** @type {{ env: NodeJS.ProcessEnv; words: string[]; root: string; folder: string; say: (line: string) => void; cores?: number }} */ { env, words, root, folder, say, cores = availableParallelism() }) {
  const none = () => {};
  if (env.OWLERY_TEST_TURN === TURN_HELD.OWLERY_TEST_TURN) return none;
  let asked = cores;
  if (!measuresAlone(env)) {
    let files;
    try {
      files = filesByLayer(root);
    } catch {
      return none;
    }
    asked = slotsAsked(words, files, root, folder, cores, countsAtOnce(env, cores));
    if (asked === 0) return none;
  }
  const port = turnPort(env);
  if (port === null) {
    // Node's own code for a port that is no port number.
    say(unboundSays(words, env[PORT_VARIABLE] ?? "", "ERR_SOCKET_BAD_PORT"));
    return none;
  }
  return (await takeSlots({ port, slots: cores, asked, holder: { pid: process.pid, folder, words }, say })).release;
}
