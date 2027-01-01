// The machine's slots a run of the launcher (`test-in-electron.mjs`) takes
// before it starts vitest: one for each file of the layers `process`,
// `daemon`, `pty` and `app` it runs at once (`layers.mjs`), of one slot for
// each core of the machine, and every slot for a run that measures
// (`OWLERY_TEST_ALONE=1`), so no other run of the suite starts beside it.
// Which files a run's words select is read from them by `launcher-words.mjs`.
// The slots are ports of the loopback address (`suite-port.mjs`): the port of
// the turn, one port after it for each slot, and after those the places of the
// line of the runs that wait for the turn (`suite-line.mjs`). A run takes a
// place in the line, binds the turn's port once no run stands before it there,
// leaves the line, binds free slots until it holds what it asks, waiting while
// too few are free, then frees the turn's port and holds its slots until its
// process ends, when the system frees them however it ended. A run that waits
// for several slots holds the turn meanwhile and names the slots it does not
// need, and a run that waits behind it leaves the line and starts where those
// are as many as it asks (`suite-spare.mjs`). A run that waits says on its
// error output how many runs stand before it and which run holds what it waits
// for, and goes on when that holder's connection closes. A run that is
// suspended while it holds the turn or slots gives no line, and keeps from the
// runs that wait the slots it holds and no others (issue #2170): the first of
// the line goes past the turn, and keeps its place there in the turn's stead
// until it has its slots, and a run waits on for the slots of the runs that
// answer, and starts without its slots only where those and the free ones are
// too few. The cases that call it stand in `test/suite-turn-slots.test.ts`,
// `test/suite-line.test.ts` and `test/suite-spare.test.ts`, and those that
// start the launcher in `test/suite-turn.test.ts`.
import { availableParallelism } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { countsAtOnce, filesByLayer, LAYERS } from "./layers.mjs";
import { joinLine, READ_AGAIN_MS } from "./suite-line.mjs";
import { ask, bind, connectTo, holding, isShort, LINE_AGAIN_MS, LINE_WAIT_MS, listenOn, pause, RETRY_MS, triesOf, UNASKED_MS, watch, within } from "./suite-port.mjs";
import { mayAskAll, spareOf, spareSlots, takeSpare } from "./suite-spare.mjs";

/** The port of the machine's turn. It, the slots after it and the places of the line after those are under the range a system hands out for outgoing connections, so no client socket of a run holds one by chance. */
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
 * The layers of `SLOT_LAYERS` of which a run of the launcher runs a file,
 * each with how many of its files the words select, where vitest reads the
 * words as `read` (`launcher-words.mjs`), over the test files `files` gives by
 * layer, as paths from `root`, with the run started in `cwd`. Words that do
 * not say which files run select every file of the layers they run: words
 * nothing read, words with no filter, and words that name another root,
 * configuration or folder of tests. A named project that is no layer selects
 * every layer. The sort may read more files than vitest runs, and never fewer.
 */
function layersRun(/** @type {import("./launcher-words.mjs").WordsRead} */ read, /** @type {Record<(typeof LAYERS)[number], string[]>} */ files, /** @type {string} */ root, /** @type {string} */ cwd) {
  const { projects } = read;
  const filters = read.elsewhere ? [] : (read.filters ?? []);
  const named = projects.some((project) => !(/** @type {readonly string[]} */ (LAYERS).includes(project))) ? [] : projects;
  const layers = SLOT_LAYERS.filter((layer) => named.length === 0 || named.includes(layer));
  const noFile = filters.length === 0;
  const selected = layers.map((layer) => ({ layer, count: files[layer].filter((file) => noFile || filters.some((filter) => selects(filter, file, root, cwd))).length }));
  return selected.filter(({ count }) => count > 0);
}

/**
 * Whether a run of the launcher whose words vitest reads as `read`, started
 * in `folder` over the test files under `root`, holds a file of the layer
 * `app` (`layersRun`). It is false where a test file names no layer, which
 * vitest then names.
 */
export function holdsBuiltApp(/** @type {{ read: import("./launcher-words.mjs").WordsRead; root: string; folder: string }} */ { read, root, folder }) {
  try {
    return layersRun(read, filesByLayer(root), root, folder).some(({ layer }) => layer === "app");
  } catch {
    return false;
  }
}

/**
 * How many slots a run of the launcher whose words vitest reads as `read`
 * (`launcher-words.mjs`) asks of a machine of `cores` cores, over the test
 * files `files` gives by layer, as paths from `root`, with the run started in
 * `cwd`: one for each file of the layers `process`, `daemon`, `pty` and `app`
 * its filters select, at most the count the configuration runs at once for
 * the layers of those files by `counts`, the tree's counts for `cores` where
 * none are given, the larger where they are of both counts, and at most
 * `cores`. A run whose words do not say which files run asks the count of the
 * layers it runs (`layersRun`). A run of `logic` files alone asks none.
 */
export function slotsAsked(/** @type {import("./launcher-words.mjs").WordsRead} */ read, /** @type {Record<(typeof LAYERS)[number], string[]>} */ files, /** @type {string} */ root, /** @type {string} */ cwd, /** @type {number} */ cores, /** @type {{ before: number, app: number }} */ counts = countsAtOnce({}, cores)) {
  const run = layersRun(read, files, root, cwd);
  const total = run.reduce((sum, { count }) => sum + count, 0);
  return Math.min(total, Math.max(0, ...run.map(({ layer }) => atOnce(layer, counts))), cores);
}

/** @typedef {import("./suite-port.mjs").Holder} Holder */
/** @typedef {import("./suite-port.mjs").HolderLine} HolderLine */

/** `HH:MM:SS` of the time `ms`, in the machine's own time zone. */
function clock(/** @type {number} */ ms) {
  const at = new Date(ms);
  return [at.getHours(), at.getMinutes(), at.getSeconds()].map((part) => String(part).padStart(2, "0")).join(":");
}

/** The sentence a run that cannot take its slots says, for the port `port` and the error code `code`. */
function unboundSays(/** @type {readonly string[]} */ words, /** @type {string} */ port, /** @type {string} */ code) {
  return `${whatOf(words)} starts without the machine's slots: port ${port} could not be bound (${code}).`;
}

/** The sentence a run says that starts without its slots since it needs the slot of the port `port`, whose holder gives no line of a run of this suite: another program does not, and neither does a run that is suspended. */
function foreignSays(/** @type {readonly string[]} */ words, /** @type {number} */ port) {
  return `${whatOf(words)} starts without the machine's slots: port ${port} is held by a program that is no run of this suite, or by a run of it that is suspended.`;
}

/** The sentence a run says once that cannot ask who holds the port `port`, for the code `code` of its connection's error, the time `againMs` between two questions and the time `unaskedMs` after which it takes the holder for a suspended run. */
function unaskedSays(/** @type {readonly string[]} */ words, /** @type {number} */ port, /** @type {string} */ code, /** @type {number} */ againMs, /** @type {number} */ unaskedMs) {
  return `${whatOf(words)} cannot ask who holds port ${port}, one of the machine's turn, slots and line (${code}): this machine's ports for connections may be used up. It asks again every ${againMs / 1000} s, and takes the holder of a port it could not ask for ${unaskedMs / 1000} s for a suspended run.`;
}

/** The sentence a run says that starts without its slots since it needs the slot of the port `port`, which it could not ask, for the code `code` of the last error. */
function neverAskedSays(/** @type {readonly string[]} */ words, /** @type {number} */ port, /** @type {string} */ code) {
  return `${whatOf(words)} starts without the machine's slots: port ${port} is held, and who holds it could not be asked (${code}).`;
}

/** The sentence a run says once that cannot bind the port `port` since the system is short, for the code `code`, the time `againMs` between two tries and the time `unaskedMs` it waits for such ports in all. */
function shortSays(/** @type {readonly string[]} */ words, /** @type {number} */ port, /** @type {string} */ code, /** @type {number} */ againMs, /** @type {number} */ unaskedMs) {
  return `${whatOf(words)} cannot bind port ${port}, one of the machine's turn, slots and line (${code}): the machine is short of memory or open files. It tries again every ${againMs / 1000} s, for ${unaskedMs / 1000} s in all.`;
}

/** The sentence a run that takes no place in the line says, for the port `port` and the error code `code`. */
function placelessSays(/** @type {readonly string[]} */ words, /** @type {number} */ port, /** @type {string} */ code) {
  return `${whatOf(words)} has no place in the line of the runs that wait for the machine: port ${port} could not be bound (${code}).`;
}

/**
 * The sentence a run says that waits behind other runs: how many stand before
 * it, those of `before`, in their order, and `turn`, the holder of the turn,
 * and which run holds what it waits for: the holder of the turn, or the first
 * of the line where no holder of the turn gave its line at that moment.
 */
function behindSays(/** @type {readonly string[]} */ words, /** @type {readonly HolderLine[]} */ before, /** @type {HolderLine | null} */ turn) {
  const next = turn ?? /** @type {HolderLine} */ (before[0]);
  const count = new Set([...before, next].map((line) => line.pid)).size;
  return `${whatOf(words)} waits for the machine behind ${count} ${count === 1 ? "run" : "runs"}: ${whatOf(next.words)} in ${next.folder} ${turn === null ? "is the next in the line, and waits" : "holds the turn"} since ${clock(next.since)}.`;
}

/** The sentence a run says that starts on `asked` slots which the holder of the turn, whose line is `turn`, does not need. */
function spareSays(/** @type {readonly string[]} */ words, /** @type {number} */ asked, /** @type {number} */ slots, /** @type {HolderLine} */ turn) {
  return `${whatOf(words)} takes ${asked} of the machine's ${slots} slots that ${whatOf(turn.words)} in ${turn.folder} does not need while it waits for its own.`;
}

/**
 * Takes `asked` of the machine's `slots` slots on the ports after `port`, the
 * turn's port, and gives how many it holds and how it lets them go. It takes
 * a place in the line of the runs that wait (`suite-line.mjs#joinLine`) and
 * binds the turn's port once no run stands before it there, waiting while a
 * run of this suite holds it. Then it leaves the line, binds free slots until
 * it holds `asked`, waiting while too few are free, and frees the turn's port
 * once it holds them. Each port it holds writes its line, `holder` with `is`
 * and `since`, to each connection, and keeps the connection open until it
 * lets the port go. A run that waits says through `say` once how many runs
 * stand before it and which run holds what it waits for, once for each holder
 * of its slots which run that is, and how long it waited once it holds them.
 *
 * Where the run holds the turn and has to wait for slots, it chooses once
 * which ones it waits with (`suite-spare.mjs#spareSlots`), holds none of the
 * others and names those in its line on the turn's port. It takes them itself
 * only where they are free and make up all it lacks, which it tries at each
 * slot that frees and every `readAgainMs`. A run that waits behind it, in the
 * line or at the turn's port, reads the names as it comes and every
 * `readAgainMs`, and where it can take `asked` of them it leaves the line,
 * says so and gives, with no turn of its own. It takes none while a run before
 * it in the line may ask every slot, or a place of the line could not be
 * asked.
 *
 * A holder gives no line where it is suspended or is no run of this suite:
 * none within `lineWaitMs` of the first question, or, of one that gave its
 * line and is asked for it again every `readAgainMs`
 * (`suite-port.mjs#watch`), none within `lineAgainMs`. Where the holder of the
 * turn gives none, the run goes on to its slots without the turn. It then
 * keeps its place in the line until it holds them, so the runs behind it wait
 * for it, and holds no slot while it waits, so the holder of the turn finds
 * them free once it goes on. A slot whose holder gives no line is one the run
 * cannot have until that holder gives its line or lets the slot go. Where the
 * machine's slots less those are fewer than `asked`, the run holds none, says
 * so and gives. It does the same where the turn's port or a slot's cannot be
 * bound for a reason other than a holder. Where it can bind no place of the
 * line for such a reason, it says so and goes on with none.
 *
 * Where the reason is that the system is short (`suite-port.mjs#isShort`), the
 * run first waits: it says so once and tries again every `readAgainMs`. It
 * waits `unaskedMs` in all, whichever of its ports it waits for, so a
 * shortage that stays holds it up no longer than that.
 *
 * A port that is held and cannot be asked (`suite-port.mjs#ask`), as where the
 * system has no port left for a connection, is one whose holder this run does
 * not know: it waits for it, says so once, and tries the port again every
 * `readAgainMs`. Once it could not ask that port for `unaskedMs`, it takes the
 * holder for one that gives no line. A time in which it did not try the port,
 * since other runs stood before it, does not count. So an error that stays holds the run up
 * no longer than that and one more `readAgainMs` for each such port, and the
 * ports it cannot ask at one time count together.
 *
 * `listen` binds a server and `connect` opens a connection, and a case gives
 * ones that fail, a line of `places` places, and the times.
 */
export async function takeSlots(/** @type {{ port: number; slots: number; asked: number; holder: Holder; say: (line: string) => void; lineWaitMs?: number; lineAgainMs?: number; unaskedMs?: number; connect?: (port: number) => import("node:net").Socket; listen?: (server: import("node:net").Server, port: number) => void; places?: number; readAgainMs?: number }} */ { port, slots, asked, holder, say, lineWaitMs = LINE_WAIT_MS, lineAgainMs = LINE_AGAIN_MS, unaskedMs = UNASKED_MS, connect = connectTo, listen = listenOn, places, readAgainMs = READ_AGAIN_MS }) {
  /** @type {HolderLine} */
  const line = { is: "suite-turn", pid: holder.pid, folder: holder.folder, words: holder.words, since: 0 };
  const what = whatOf(holder.words);
  /** When this run said it waits for the first time, or null while it has not. */
  let waitedSince = /** @type {number | null} */ (null);
  /** Whether this run said which runs it waits behind. */
  let saidBehind = false;
  /** The ports this run cannot ask, each with the code of the last error. */
  /** @type {Map<number, string>} */
  const unasked = new Map();
  // Two questions to such a port are one `readAgainMs` apart, and what a question takes.
  const unaskedTries = triesOf(2 * readAgainMs + lineWaitMs);
  let saidUnasked = false;
  const asks = async (/** @type {number} */ at, /** @type {number} */ deadline) => {
    const answer = await ask(at, deadline, connect);
    if (answer.kind !== "unasked") unasked.delete(at);
    // A connection that closes with no line can come from a program that ends each one so, and is no answer.
    if (answer.kind !== "unasked" && (answer.kind !== "gone" || answer.refused)) unaskedTries.end(at);
    return answer;
  };
  /** Counts the held port `at` as one that could not be asked, and gives whether this run still waits for it. */
  const waitsUnasked = (/** @type {number} */ at, /** @type {string} */ code) => {
    unasked.set(at, code);
    const since = unaskedTries.since(at);
    waitedSince ??= Date.now();
    if (!saidUnasked) say(unaskedSays(holder.words, at, code, readAgainMs, unaskedMs));
    saidUnasked = true;
    return Date.now() - since < unaskedMs;
  };
  let saidShort = false;
  /** How long this run has waited for the system to have room for a bind. */
  let shortMs = 0;
  /** Waits until the port `at`, which the error `code` refused, is worth another try, or until `woken` settles, and gives true. It gives false at once where the error is no shortage of the system, and where this run has waited for one as long as it does. */
  const waitsShort = async (/** @type {number} */ at, /** @type {string} */ code, /** @type {Promise<void>} */ woken = new Promise(() => {})) => {
    if (!isShort(code) || shortMs >= unaskedMs) return false;
    waitedSince ??= Date.now();
    if (!saidShort) say(shortSays(holder.words, at, code, readAgainMs, unaskedMs));
    saidShort = true;
    // The machine's own clock can be set back meanwhile.
    const from = performance.now();
    const ms = Math.min(readAgainMs, unaskedMs - shortMs);
    await within(woken, ms);
    // A run that was suspended meanwhile waited no longer for the system.
    shortMs += Math.min(performance.now() - from, ms);
    return true;
  };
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
  /** The slots whose holder gave no line, by the slot's port, each with the connection on which that line can still come, or null where the holder gave another line or closed each connection. */
  /** @type {Map<number, import("node:net").Socket | null>} */
  const unanswered = new Map();
  /** The line this run gives as the holder of the turn, which names the slots it does not need once it chose them. */
  /** @type {HolderLine} */
  const turnLine = { ...line };
  const turn = holding(turnLine);
  /** The holder of the turn that gave this run its line, with that line as it gave it last and its watch, or null where none did or the last one let the turn go or gave its line no more. `freed` gives whether it let the turn go. */
  /** @type {{ socket: import("node:net").Socket; line: HolderLine; freed: Promise<boolean> } | null} */
  let turnHolder = null;
  /** The line of the run whose spare slots this run holds, or null while it holds none. */
  /** @type {HolderLine | null} */
  let spareOfRun = null;
  /** @type {() => void} */
  let pass = () => {};
  /** Settles once this run holds spare slots, so it waits for nothing more. */
  /** @type {Promise<void>} */
  const passed = new Promise((resolve) => (pass = resolve));
  /** The try of the spare slots under way, one at a time. */
  /** @type {Promise<boolean> | null} */
  let trying = null;
  /** Whether each answer of the holder of the turn has this run try the slots it names. */
  let tries = false;
  const trySpare = async (/** @type {readonly HolderLine[] | null} */ before) => {
    const from = turnHolder?.line;
    if (from === undefined || before === null || before.some((run) => mayAskAll(run, slots))) return false;
    const named = spareOf(from, port, slots);
    line.since = Date.now();
    // The holder may have changed what it names since it gave its line, or let the turn go to a run that needs these slots.
    const stands = async (/** @type {number[]} */ taken) => {
      const answer = await asks(port, Date.now() + lineWaitMs);
      if ("socket" in answer) answer.socket.destroy();
      if (answer.kind !== "holder") return false;
      const still = spareOf(answer.line, port, slots);
      return taken.every((slot) => still.includes(slot));
    };
    const taken = await takeSpare({ named, asked, line, listen, stands });
    if (taken === null) return false;
    for (const [slot, release] of taken) held.set(slot, release);
    spareOfRun = from;
    pass();
    return true;
  };
  /** Takes the slots this run asks from those the holder of the turn names as spare, and gives whether it holds them, where the lines of the runs that stand before it in the line are `before`. It takes none while one of those may ask every slot, nor while it does not know them all, for which `before` is null. */
  const takesSpare = (/** @type {readonly HolderLine[] | null} */ before) => {
    trying ??= trySpare(before).finally(() => (trying = null));
    return trying;
  };
  const watchTurn = (/** @type {import("./suite-port.mjs").Held} */ answer) => {
    const freed = watch(port, answer, readAgainMs, lineAgainMs, readAgainMs, asks, (heard) => {
      mine.line = heard;
      if (tries) void takesSpare(place?.before() ?? null);
    }).then((silent) => {
      silent?.socket.destroy();
      return silent === null;
    });
    const mine = { socket: answer.socket, line: answer.line, freed };
    turnHolder = mine;
    mine.freed.then(() => {
      mine.socket.destroy();
      if (turnHolder === mine) turnHolder = null;
    });
    return mine;
  };
  /** @type {import("./suite-line.mjs").Place | undefined} */
  let place;
  place = await joinLine({
    turn: port,
    slots,
    asked,
    holder,
    places,
    lineWaitMs,
    readAgainMs,
    listen,
    refused: async (at, code) => {
      if (await waitsShort(at, code)) return true;
      say(placelessSays(holder.words, at, code));
      return false;
    },
    unasked: waitsUnasked,
    asks,
    waits: async (before, known) => {
      // A run that asks every slot finds none spare, and asks who holds the turn for its sentence alone.
      if (turnHolder === null && (!saidBehind || asked < slots)) {
        const answer = await asks(port, Date.now() + lineWaitMs);
        if (answer.kind === "silent") answer.socket.destroy();
        if (answer.kind === "holder") watchTurn(answer);
      }
      if (await takesSpare(known ? before : null)) return true;
      if (saidBehind) return false;
      saidBehind = true;
      waitedSince ??= Date.now();
      say(behindSays(holder.words, before, turnHolder?.line ?? null));
      return false;
    },
  });
  /** Leaves the line and the turn, and asks no holder any more. */
  const done = () => {
    tries = false;
    place.leave();
    turnHolder?.socket.destroy();
    for (const { socket } of watched.values()) socket.destroy();
    for (const socket of unanswered.values()) socket?.destroy();
    unanswered.clear();
    turn.release();
  };
  const without = (/** @type {string} */ sentence) => {
    done();
    letGo();
    say(sentence);
    return { held: 0, release: () => {} };
  };
  const saysStart = () => {
    if (waitedSince !== null) say(`${what} starts after ${Math.round((Date.now() - waitedSince) / 1000)} s of waiting for the machine.`);
  };
  /** Starts on the spare slots this run holds. */
  const besides = (/** @type {HolderLine} */ from) => {
    done();
    say(spareSays(holder.words, asked, slots, from));
    saysStart();
    return { held: held.size, release: letGo };
  };
  /** Asks who holds the turn while this run stands in the line and knows no holder, every `readAgainMs`, until `over` settles: the turn goes from run to run meanwhile, and the next one may name spare slots. */
  const followTurn = async (/** @type {Promise<void>} */ over) => {
    let isOver = false;
    over.then(() => (isOver = true));
    while (!isOver) {
      if (turnHolder !== null) await Promise.race([turnHolder.freed, over]);
      await within(over, readAgainMs);
      if (isOver || turnHolder !== null) continue;
      const answer = await asks(port, Date.now() + lineWaitMs);
      if (answer.kind === "holder" && !isOver && turnHolder === null) {
        watchTurn(answer);
        if (tries) void takesSpare(place.before());
      } else if ("socket" in answer) answer.socket.destroy();
    }
  };
  /** Settles once no run stands before this one in the line, or once it holds spare slots. */
  const comesFirst = async () => {
    /** @type {() => void} */
    let end = () => {};
    /** @type {Promise<void>} */
    const over = new Promise((resolve) => (end = resolve));
    if (asked < slots) void followTurn(over);
    await Promise.race([place.first(), passed]);
    end();
  };

  // The turn.
  /** The tries of the turn's port and of each slot's that found it held with no holder's line. The next one follows after `RETRY_MS`, so a second between two is a break also on a machine at work. */
  const silentTries = triesOf(1_000);
  let hasTurn = false;
  for (;;) {
    tries = true;
    await comesFirst();
    // From here on it takes the turn or none, so no try may run beside the bind.
    tries = false;
    await trying;
    if (spareOfRun !== null) return besides(spareOfRun);
    const code = await bind(turn.server, port, listen);
    if (code === null) {
      hasTurn = true;
      break;
    }
    if (code !== "EADDRINUSE") {
      if (await waitsShort(port, code)) continue;
      return without(unboundSays(holder.words, String(port), code));
    }
    let watching = /** @type {{ line: HolderLine; freed: Promise<boolean> } | null} */ (turnHolder);
    if (watching === null) {
      const answer = await asks(port, silentTries.since(port) + lineWaitMs);
      if (answer.kind === "unasked") {
        silentTries.end(port);
        if (!waitsUnasked(port, answer.code)) break;
        await pause(readAgainMs);
        continue;
      }
      if (answer.kind === "silent") answer.socket.destroy();
      if (answer.kind === "silent" || answer.kind === "foreign") break;
      if (answer.kind === "gone") {
        silentTries.tried(port);
        await pause(RETRY_MS);
        continue;
      }
      silentTries.end(port);
      watching = watchTurn(answer);
    }
    await takesSpare(place.before());
    if (spareOfRun !== null) return besides(spareOfRun);
    if (!saidBehind) {
      saidBehind = true;
      waitedSince ??= Date.now();
      say(behindSays(holder.words, [], watching.line));
    }
    tries = true;
    const goesOn = await Promise.race([watching.freed, passed.then(() => true)]);
    tries = false;
    await trying;
    if (spareOfRun !== null) return besides(spareOfRun);
    if (!goesOn) break;
  }
  line.since = Date.now();
  turnLine.since = line.since;
  if (hasTurn) place.leave();

  // The slots.
  /** @type {() => void} */
  let wake = () => {};
  /** Counts `slot` as one this run cannot have until its holder, which gave no line, gives one or lets the slot go. */
  const cannotHave = (/** @type {number} */ slot, /** @type {import("./suite-port.mjs").Silent} */ { socket, late }) => {
    unanswered.set(slot, socket);
    late.then(() => {
      socket.destroy();
      if (unanswered.get(slot) === socket) unanswered.delete(slot);
      wake();
    });
  };
  /** Asks who holds `slot`, and gives whether it is worth another try at once: nobody was there, as where a holder is ending. */
  const asksAt = async (/** @type {number} */ slot) => {
    const answer = await asks(slot, silentTries.since(slot) + lineWaitMs);
    if (answer.kind === "gone") return !unanswered.has(slot);
    silentTries.end(slot);
    if (answer.kind === "foreign" || (answer.kind === "unasked" && !waitsUnasked(slot, answer.code))) unanswered.set(slot, null);
    if (answer.kind === "silent") cannotHave(slot, answer);
    if (answer.kind === "holder") {
      unanswered.delete(slot);
      watched.set(slot, { socket: answer.socket, line: answer.line });
      watch(slot, answer, readAgainMs, lineAgainMs, readAgainMs, asks).then((again) => {
        answer.socket.destroy();
        if (watched.get(slot)?.socket === answer.socket) watched.delete(slot);
        if (again !== null) cannotHave(slot, again);
        wake();
      });
    }
    return false;
  };
  /** The slots this run named as spare, none before it chose them (`suite-spare.mjs`). */
  /** @type {Set<number>} */
  let spare = new Set();
  const ports = Array.from({ length: slots }, (_, at) => port + 1 + at);
  /** Names the slots this run does not need, once, and lets go what it has of them. From then on it names one less for each slot it kept whose holder gives no line any more, and waits for that one and for the one it names no more, whichever it gets. It gives whether a slot is new among those it waits for. */
  const names = () => {
    if (turnLine.spare === undefined) {
      const lines = new Map([...watched].map(([slot, { line: other }]) => [slot, other]));
      spare = new Set(spareSlots({ ports, asked, mine: new Set(held.keys()), holders: lines, silent: new Set(unanswered.keys()) }));
      for (const slot of spare) {
        held.get(slot)?.();
        held.delete(slot);
        watched.get(slot)?.socket.destroy();
        watched.delete(slot);
      }
      turnLine.spare = [...spare];
      return false;
    }
    const can = [...spare].filter((slot) => !unanswered.has(slot));
    const lacks = asked - ports.filter((slot) => !spare.has(slot) && !unanswered.has(slot)).length;
    for (const slot of can.slice(0, Math.max(0, lacks))) spare.delete(slot);
    turnLine.spare = [...spare];
    return lacks > 0;
  };
  while (held.size < asked) {
    // Without the turn the line alone orders the runs, and one that was suspended there and goes on stands before this one again.
    if (!hasTurn) await place.first();
    /** @type {Promise<void>} */
    const woken = new Promise((resolve) => (wake = resolve));
    /** The slots this pass found held by a holder whose line this run does not have. */
    const unknown = [];
    /** The first slot of this pass that the system is too short to bind, with the error's code. */
    /** @type {{ slot: number; code: string } | null} */
    let short = null;
    for (let slot = port + 1; slot <= port + slots && held.size < asked; slot++) {
      // A holder that is watched, or whose line can still come, wakes this run once it lets the slot go.
      if (held.has(slot) || watched.has(slot) || unanswered.get(slot) || spare.has(slot)) continue;
      const taken = holding(line);
      const code = await bind(taken.server, slot, listen);
      if (code === null) {
        held.set(slot, taken.release);
        silentTries.end(slot);
        unanswered.delete(slot);
        unasked.delete(slot);
        unaskedTries.end(slot);
      } else if (code === "EADDRINUSE") unknown.push(slot);
      else if (isShort(code)) short ??= { slot, code };
      else return without(unboundSays(holder.words, String(slot), code));
    }
    if (held.size >= asked) break;
    // Where spare slots are free that no run took, and make up all it lacks, it starts on them. Otherwise it goes on holding none of them.
    const last = await takeSpare({ named: [...spare], asked: asked - held.size, line, listen });
    if (last !== null) {
      for (const [slot, release] of last) held.set(slot, release);
      break;
    }
    if (!hasTurn) letGo();
    if (short !== null) {
      if (await waitsShort(short.slot, short.code, woken)) continue;
      return without(unboundSays(holder.words, String(short.slot), short.code));
    }
    // All at once, since each that gives no line takes the whole of `lineWaitMs`.
    const retry = (await Promise.all(unknown.map(asksAt))).includes(true);
    // The next pass waited for the slowest answer of this one, which is no break in the tries of the other slots.
    for (const slot of unknown) silentTries.tried(slot);
    if (slots - unanswered.size < asked) {
      const slot = Math.min(...unanswered.keys());
      const code = unasked.get(slot);
      return without(code === undefined ? foreignSays(holder.words, slot) : neverAskedSays(holder.words, slot, code));
    }
    /** The holders of the slots this run asked about, by process id, in the order of their slots. */
    /** @type {Map<number, { line: HolderLine; count: number }>} */
    const holders = new Map();
    for (const [, { line: other }] of [...watched].sort(([one], [next]) => one - next)) holders.set(other.pid, { line: other, count: (holders.get(other.pid)?.count ?? 0) + 1 });
    // A slot that it waits for only now may be free.
    if (hasTurn && names()) continue;
    const waitedFor = new Set([...watched.values()].map(({ line: other }) => other.pid));
    for (const [pid, { line: other, count }] of holders) {
      if (named.has(pid) || !waitedFor.has(pid)) continue;
      named.add(pid);
      waitedSince ??= Date.now();
      say(`${what} waits for ${asked} of the machine's ${slots} slots: ${whatOf(other.words)} in ${other.folder} holds ${count} of them since ${clock(other.since)}.`);
    }
    // This run keeps no connection to a program that is no run of this suite, nor to a holder it cannot ask, nor to the holder of a spare slot, so it tries their slots again.
    if (retry) await within(woken, RETRY_MS);
    else if (spare.size > 0 || [...unanswered.values()].includes(null) || unknown.some((slot) => unasked.has(slot))) await within(woken, readAgainMs);
    else await woken;
  }
  done();
  saysStart();
  return { held: held.size, release: letGo };
}

/**
 * The machine's slots of a run of the launcher given `words`, which vitest
 * reads as `read` (`launcher-words.mjs`), started in `folder`, over the test
 * files under `root`, on a machine of `cores` cores, the machine's own where
 * none is given: it takes none where `env` holds the mark of a held turn. A run that measures asks every slot, whatever its
 * words select and before it reads any test file's layer line. Any other run
 * takes none where a test file names no layer, which vitest then names, or
 * where it asks none (`slotsAsked`, by the counts `layers.mjs#countsAtOnce`
 * reads from `env`). It takes them after the turn's port `env` names, one
 * slot for each core, and says so where that names no port. It gives how the
 * slots are let go, and whether the run asked for any, also where it starts
 * without them.
 */
export async function suiteTurn(/** @type {{ env: NodeJS.ProcessEnv; words: string[]; read: import("./launcher-words.mjs").WordsRead; root: string; folder: string; say: (line: string) => void; cores?: number }} */ { env, words, read, root, folder, say, cores = availableParallelism() }) {
  const none = { asked: false, release: () => {} };
  if (env.OWLERY_TEST_TURN === TURN_HELD.OWLERY_TEST_TURN) return none;
  let asked = cores;
  if (!measuresAlone(env)) {
    let files;
    try {
      files = filesByLayer(root);
    } catch {
      return none;
    }
    asked = slotsAsked(read, files, root, folder, cores, countsAtOnce(env, cores));
    if (asked === 0) return none;
  }
  const port = turnPort(env);
  if (port === null) {
    // Node's own code for a port that is no port number.
    say(unboundSays(words, env[PORT_VARIABLE] ?? "", "ERR_SOCKET_BAD_PORT"));
    return { ...none, asked: true };
  }
  const { release } = await takeSlots({ port, slots: cores, asked, holder: { pid: process.pid, folder, words }, say });
  return { asked: true, release };
}
