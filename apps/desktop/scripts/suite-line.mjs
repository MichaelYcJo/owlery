// The line of the runs of the launcher (`test-in-electron.mjs`) that wait for
// the machine's turn (`suite-turn.mjs`), served in the order they began to
// wait (issue #2105). Its places are the `PLACES` ports of the loopback
// address after the machine's last slot. A run holds a place by listening on
// the first of them that is free, and writes to each connection the line a
// holder of the turn writes, with the time it took its place and the port of
// the turn it waits for. A run stands before another where it took its place
// earlier, whichever port each holds. The system frees a place with its
// process, so a run that ended while it waited holds nobody up and leaves
// nothing. A run that is suspended gives no line, so the runs behind it pass
// it, and it stands in its place again once it goes on. The cases stand in
// `test/suite-line.test.ts`, and those that start launchers in
// `test/suite-turn.test.ts`.
import { ask, bind, holding, LINE_WAIT_MS, listenOn, RETRY_MS } from "./suite-port.mjs";

/** How many places the line has: more than the runs a machine has the memory to keep waiting, and under the ports the suite's cases take for themselves. */
export const PLACES = 64;

/** How long a run waits behind another, of the line or the holder of the turn, before it asks it again, in milliseconds: the connection to a suspended run never closes. */
export const READ_AGAIN_MS = 10_000;

/** The last port there is. */
const LAST_PORT = 65_535;

/** @typedef {import("./suite-port.mjs").HolderLine} HolderLine */
/** @typedef {{ first: () => Promise<void>; leave: () => void }} Place how a run waits until no run stands before it, and how it leaves the line */

/** Whether the run of `one` stands before the run of `other`: the one that took its place earlier, and of two in one millisecond the one with the lower process id. */
function isBefore(/** @type {HolderLine} */ one, /** @type {HolderLine} */ other) {
  return one.since < other.since || (one.since === other.since && one.pid < other.pid);
}

/** Settles once `woken` does or `ms` milliseconds have passed, and leaves no timer behind. */
export async function within(/** @type {Promise<void>} */ woken, /** @type {number} */ ms) {
  /** @type {NodeJS.Timeout | undefined} */
  let timer;
  await Promise.race([woken, new Promise((done) => (timer = setTimeout(done, ms)))]);
  clearTimeout(timer);
}

/**
 * Takes a place of the line for the run `holder`, which waits for the turn
 * on the port `turn` of a machine of `slots` slots, and waits for a place to
 * free where every one of the `places` is held. It gives `first`, which
 * settles once no run stands before this one, and `leave`. A run that comes
 * later stands behind this one, so once `first` has settled it asks no place
 * again and settles at once, until a port that gave no line gives one. Each
 * time it finds runs before this one it hands their lines to `waits`, the one
 * that is next first. Where a place cannot be bound for a reason other than a
 * holder and none could be bound, it hands `refused` the port and the code,
 * and the run goes on with no place. A port that gives no line within `lineWaitMs`, or
 * the line of a run that waits for another turn, is no run of the line, and a
 * port that gave no line is waited for once: its connection stays, and the
 * port is asked again once a line comes on it. A run that stands before this
 * one is asked again every `readAgainMs`. `listen` binds a server, and a case
 * gives one that fails.
 */
export async function joinLine(/** @type {{ turn: number; slots: number; holder: import("./suite-port.mjs").Holder; waits: (before: HolderLine[]) => void | Promise<void>; refused: (port: number, code: string) => void; places?: number | undefined; lineWaitMs?: number | undefined; readAgainMs?: number | undefined; listen?: ((server: import("node:net").Server, port: number) => void) | undefined }} */ { turn, slots, holder, waits, refused, places = PLACES, lineWaitMs = LINE_WAIT_MS, readAgainMs = READ_AGAIN_MS, listen = listenOn }) {
  // Every run of the line stands before one that has no place yet.
  /** @type {HolderLine} */
  const line = { is: "suite-turn", pid: holder.pid, folder: holder.folder, words: holder.words, since: Infinity, turn };
  const ports = Array.from({ length: places }, (_, at) => turn + slots + 1 + at);
  const place = holding(line);
  let placed = false;
  /** The runs before this one, by their place's port, each with the connection that closes when it leaves. */
  /** @type {Map<number, import("./suite-port.mjs").Held>} */
  const before = new Map();
  /** The connections that gave no line yet, by the port. */
  /** @type {Map<number, import("node:net").Socket>} */
  const silent = new Map();
  /** Whether a reading found no run before this one and no silent place has spoken since that reading began. */
  let clear = false;
  /** @type {() => void} */
  let wake = () => {};

  const note = (/** @type {number} */ port, /** @type {import("./suite-port.mjs").Answer} */ answer) => {
    if (answer.kind === "silent") {
      silent.set(port, answer.socket);
      answer.late.then(() => {
        answer.socket.destroy();
        silent.delete(port);
        clear = false;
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
  /** Asks every place but those that gave no line yet, and gives whether one was held by nobody. A turn's port near the last port has places past it, which nobody holds. */
  const read = async () => {
    let free = false;
    await Promise.all(
      ports.map(async (port) => {
        if (port > LAST_PORT || silent.has(port)) return;
        const answer = await ask(port, Date.now() + lineWaitMs);
        before.get(port)?.socket.destroy();
        before.delete(port);
        note(port, answer);
        if (answer.kind === "gone") free = true;
      }),
    );
    return free;
  };
  const inOrder = () => [...before.values()].map((held) => held.line).sort((one, other) => (isBefore(one, other) ? -1 : 1));
  const leave = () => {
    place.release();
    for (const socket of [...silent.values(), ...[...before.values()].map((held) => held.socket)]) socket.destroy();
    silent.clear();
    before.clear();
  };

  while (!placed) {
    /** @type {Promise<void>} */
    const woken = new Promise((done) => (wake = done));
    /** @type {{ port: number; code: string } | null} */
    let failed = null;
    for (const port of ports) {
      const code = await bind(place.server, port, listen);
      if (code === null) {
        placed = true;
        line.since = Date.now();
        break;
      }
      if (code !== "EADDRINUSE") failed ??= { port, code };
    }
    if (placed) break;
    if (failed !== null) {
      refused(failed.port, failed.code);
      leave();
      return /** @type {Place} */ ({ first: async () => {}, leave: () => {} });
    }
    const free = await read();
    if (before.size > 0) await waits(inOrder());
    await within(woken, free ? RETRY_MS : readAgainMs);
  }
  const first = async () => {
    while (!clear) {
      /** @type {Promise<void>} */
      const woken = new Promise((done) => (wake = done));
      // A silent place that speaks during the reading takes this back, and the line is read again.
      clear = true;
      await read();
      if (before.size === 0) continue;
      clear = false;
      await waits(inOrder());
      await within(woken, readAgainMs);
    }
  };
  return /** @type {Place} */ ({ first, leave });
}
