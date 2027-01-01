// The line of the runs of the launcher (`test-in-electron.mjs`) that wait for
// the machine's turn (`suite-turn.mjs`), which get it in the order they began
// to wait (issue #2105). A run also leaves the line where it starts on slots
// the run with the turn does not need (`suite-spare.mjs`). Its places are the
// `PLACES` ports of the loopback address after the machine's last slot. A run
// holds a place by listening on the first of them that is free, and writes to
// each connection the line a holder of the turn writes, with the time it took
// its place, the port of the turn it waits for and how many slots it asks. A
// run stands before another where it took its place earlier, whichever port
// each holds. The system frees a place with its process, so a run that ended
// while it waited holds nobody up and leaves nothing. A run that is suspended
// gives no line, so the runs behind it pass it, and it stands in its place
// again once it goes on. A run that has read the line asks the nearest run
// before it and no other until none is left, since the connection it keeps to
// each of them tells when that one leaves. While each run asked the whole line
// again and again, a long line could use up the ports the system gives to
// every program's connections (issue #2223).
// The cases stand in `test/suite-line.test.ts`, and those that start
// launchers in `test/suite-turn.test.ts`.
import { ask, bind, holding, isHeld, LINE_WAIT_MS, listenOn, pause, RETRY_MS, watch, within } from "./suite-port.mjs";

/** How many places the line has: more than the runs a machine has the memory to keep waiting, and under the ports the suite's cases take for themselves. */
export const PLACES = 64;

/** How long a run waits behind another, of the line or the holder of the turn or of a slot, before it asks it again, in milliseconds: the connection to a suspended run never closes. */
export const READ_AGAIN_MS = 10_000;

/** The last port there is. */
const LAST_PORT = 65_535;

/** @typedef {import("./suite-port.mjs").HolderLine} HolderLine */
/** @typedef {{ first: () => Promise<void>; before: () => HolderLine[] | null; leave: () => void }} Place how a run waits until no run stands before it, the lines of the runs before it, or null while it does not know them, and how it leaves the line */

/** Whether the run of `one` stands before the run of `other`: the one that took its place earlier, and of two in one millisecond the one with the lower process id. */
function isBefore(/** @type {HolderLine} */ one, /** @type {HolderLine} */ other) {
  return one.since < other.since || (one.since === other.since && one.pid < other.pid);
}

/**
 * Takes a place of the line for the run `holder`, which waits for the turn
 * on the port `turn` of a machine of `slots` slots, and waits for a place to
 * free where every one of the `places` is held. It gives `first`, which
 * settles once no run stands before this one, and `leave`. A run that comes
 * later stands behind this one, so once `first` has settled it asks no place
 * again and settles at once, until a port that gave no line gives one. Each
 * time it has read the line and runs stand before this one it hands their
 * lines to `waits`, the one that is next first, with whether every place that
 * is held could be asked. A run that has no place yet tries for none any more
 * where `waits` gives true. Once the run has left the line, `first` settles
 * and asks no place any more. `before` gives the lines of the runs that stand
 * before this one, or null while it does not know them all. The line this run
 * writes says that it asks `asked` slots. Where a place cannot be bound for a
 * reason other than a holder and none could be bound, it hands `refused` the
 * port and the code. Where that gives true it tries every place again, and
 * otherwise the run goes on with no place. A port that gives no
 * line within `lineWaitMs`, or the line of a run that waits for another turn,
 * is no run of the line, and a port that gave no line is waited for once: its
 * connection stays, and the port is asked again once a line came on it, as the
 * line is read next. Of the
 * runs that stand before this one the nearest alone is asked again, every
 * `readAgainMs`, and is passed where it gives no line within `lineWaitMs`.
 * Once it is passed or leaves, the next one is the nearest and is asked at
 * once, and once none is left the line is read again. A place that is held and
 * cannot be asked (`suite-port.mjs#ask`) is asked again every `readAgainMs`,
 * and this run does not go on for as long as `unasked`, which is given the
 * port and the error's code, says that it is to be waited for. `asks` asks a
 * port. `listen` binds a server, and a case gives one that fails.
 */
export async function joinLine(/** @type {{ turn: number; slots: number; holder: import("./suite-port.mjs").Holder; asked: number; waits: (before: HolderLine[], known: boolean) => Promise<boolean>; refused: (port: number, code: string) => Promise<boolean>; unasked: (port: number, code: string) => boolean; asks?: ((port: number, deadline: number) => Promise<import("./suite-port.mjs").Answer>) | undefined; places?: number | undefined; lineWaitMs?: number | undefined; readAgainMs?: number | undefined; listen?: ((server: import("node:net").Server, port: number) => void) | undefined }} */ { turn, slots, asked, holder, waits, refused, unasked, asks = ask, places = PLACES, lineWaitMs = LINE_WAIT_MS, readAgainMs = READ_AGAIN_MS, listen = listenOn }) {
  // Every run of the line stands before one that has no place yet.
  /** @type {HolderLine} */
  const line = { is: "suite-turn", pid: holder.pid, folder: holder.folder, words: holder.words, since: Infinity, turn, asked };
  const ports = Array.from({ length: places }, (_, at) => turn + slots + 1 + at);
  const place = holding(line);
  /** The port of this run's own place, or null while it has none. */
  let own = /** @type {number | null} */ (null);
  /** The runs before this one, by their place's port, each with the connection that closes when it leaves. */
  /** @type {Map<number, import("./suite-port.mjs").Held>} */
  const before = new Map();
  /** The connections that gave no line yet, by the port. */
  /** @type {Map<number, import("node:net").Socket>} */
  const silent = new Map();
  /** The places the next reading asks. This run goes on once none is left and no run stands before it. */
  const due = new Set(ports);
  /** @type {() => void} */
  let wake = () => {};
  /** Whether `before` holds every run the last reading found, so not while the line is read, before it was, and where a place that is held could not be asked. */
  let isRead = false;
  let left = false;

  const note = (/** @type {number} */ port, /** @type {import("./suite-port.mjs").Answer} */ answer) => {
    if (left) {
      if ("socket" in answer) answer.socket.destroy();
      return;
    }
    if (answer.kind === "silent") {
      silent.set(port, answer.socket);
      answer.late.then(() => {
        answer.socket.destroy();
        silent.delete(port);
        due.add(port);
        wake();
      });
    } else if (answer.kind === "holder") {
      if (answer.line.turn !== turn || !isBefore(answer.line, line)) {
        answer.socket.destroy();
        return;
      }
      before.set(port, answer);
      answer.closed.then(() => {
        if (before.get(port) !== answer) return;
        before.delete(port);
        wake();
      });
    }
  };
  /** Asks every place that is due but this run's own, those that gave no line yet and those of the runs known to stand before this one, whose connections tell when they leave. It gives whether one was held by nobody, and whether one that is held could not be asked and is due again. A turn's port near the last port has places past it, which nobody holds. */
  const read = async () => {
    isRead = false;
    const toAsk = [...due];
    due.clear();
    let free = false;
    let blocked = false;
    await Promise.all(
      toAsk.map(async (port) => {
        if (port > LAST_PORT || port === own || silent.has(port) || before.has(port)) return;
        const answer = await asks(port, Date.now() + lineWaitMs);
        note(port, answer);
        if (answer.kind === "gone") free = true;
        if (answer.kind !== "unasked" || left) return;
        if (!(await isHeld(port, listen))) free = true;
        else if (unasked(port, answer.code)) {
          due.add(port);
          blocked = true;
        }
      }),
    );
    isRead = !blocked;
    return { free, blocked };
  };
  const allDue = () => {
    for (const port of ports) due.add(port);
  };
  /** The runs before this one, each with its place's port, the one that is next first and the nearest last. */
  const inOrder = () => [...before].sort(([, one], [, other]) => (isBefore(one.line, other.line) ? -1 : 1));
  const lines = () => inOrder().map(([, held]) => held.line);
  const forget = () => {
    for (const { socket } of before.values()) socket.destroy();
    before.clear();
  };
  const leave = () => {
    left = true;
    place.release();
    for (const socket of silent.values()) socket.destroy();
    silent.clear();
    forget();
  };

  while (own === null) {
    /** @type {Promise<void>} */
    const woken = new Promise((done) => (wake = done));
    /** @type {{ port: number; code: string } | null} */
    let failed = null;
    for (const port of ports) {
      const code = await bind(place.server, port, listen);
      if (code === null) {
        own = port;
        line.since = Date.now();
        break;
      }
      if (code !== "EADDRINUSE") failed ??= { port, code };
    }
    if (own !== null) break;
    if (failed !== null) {
      if (await refused(failed.port, failed.code)) continue;
      leave();
      return /** @type {Place} */ ({ first: async () => {}, before: () => null, leave: () => {} });
    }
    allDue();
    const { free } = await read();
    if (before.size > 0 && (await waits(lines(), isRead))) {
      leave();
      return /** @type {Place} */ ({ first: async () => {}, before: () => null, leave: () => {} });
    }
    await within(woken, free ? RETRY_MS : readAgainMs);
  }
  // Every run of the line stood before this one while it had no place, and it compares their times with its own from here on.
  forget();
  isRead = false;
  allDue();
  const first = async () => {
    /** How long after now the nearest run is asked: a reading of the line has just asked it, and one that became the nearest since then was asked by that reading alone. */
    let askIn = readAgainMs;
    while (!left && (due.size > 0 || before.size > 0)) {
      if (before.size === 0) {
        // A silent place that speaks during the reading is due again, and so is one that could not be asked.
        const { blocked } = await read();
        if (before.size === 0) {
          if (blocked) await pause(readAgainMs);
          continue;
        }
        // Once none of them is left.
        allDue();
        askIn = readAgainMs;
        await waits(lines(), isRead);
      }
      const nearest = inOrder().at(-1);
      if (nearest === undefined) continue;
      const [port, held] = nearest;
      const suspended = await watch(port, held, readAgainMs, lineWaitMs, askIn, asks);
      before.delete(port);
      held.socket.destroy();
      if (suspended !== null) note(port, suspended);
      askIn = 0;
    }
  };
  return /** @type {Place} */ ({ first, before: () => (isRead ? lines() : null), leave });
}
