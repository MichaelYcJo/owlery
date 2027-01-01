// The slots that a run of the launcher (`test-in-electron.mjs`) which holds
// the machine's turn and waits for its slots (`suite-turn.mjs`) does not need,
// so a run that waits behind it takes what it asks from those and starts
// (issue #2223). The run with the turn chooses once which slots it waits with,
// and names the others in the field `spare` of its line on the turn's port. A
// slot it once kept is never named after that, and each run that takes a slot
// from the list asks once more whether the list still holds it. So none of
// those runs keeps a slot from the run with the turn that this one kept, and it
// holds its slots, at the latest, once the runs have ended that held one as it
// chose.
// The cases stand in `test/suite-spare.test.ts`, and those that start
// launchers in `test/suite-turn.test.ts`.
import { bind, holding } from "./suite-port.mjs";

/** @typedef {import("./suite-port.mjs").HolderLine} HolderLine */

/** The slots after the turn's port `port` that the line `line` of the holder of the turn names as spare on a machine of `slots` slots, in its order, or none where it names none: a launcher of an earlier build writes no such field, and a field that is no list of the machine's slots, each named once, says nothing. */
export function spareOf(/** @type {HolderLine} */ line, /** @type {number} */ port, /** @type {number} */ slots) {
  /** @type {unknown} */
  const named = line.spare;
  if (!Array.isArray(named) || new Set(named).size !== named.length) return [];
  return named.every((slot) => Number.isInteger(slot) && slot > port && slot <= port + slots) ? /** @type {number[]} */ (named) : [];
}

/** Whether the run of the line `line`, which waits in the line, may ask every one of `slots` slots, as a run that measures does. A launcher of an earlier build does not say how many it asks. */
export function mayAskAll(/** @type {HolderLine} */ line, /** @type {number} */ slots) {
  return typeof line.asked !== "number" || line.asked >= slots;
}

/**
 * The slots a run that asks `asked` of the slots `ports` and holds the turn
 * does not wait with, in the order another run is to try them: all but as many
 * as it asks. `mine` are the ones it has bound, `holders` gives the line of
 * whoever holds a slot, and `silent` are the ones whose holder gave no line. A
 * slot that is none of these has a holder nobody knows.
 *
 * It keeps first the slots of the runs without whose end it cannot start,
 * since it waits for those in any case. Then it keeps the slots of the runs
 * that hold the fewest, which are the runs of few files, the one that began
 * first before the others, so it does not wait for a wide run it can do
 * without. Free ones come after those, since a later run can start at once on
 * one that it names, and a slot whose holder gave no line comes last.
 *
 * A run that asks one slot names none. It keeps no free slot from anybody
 * while it waits, and takes the first that frees, so a run that took that one
 * would only go before it. A run that asks every slot has none to name.
 */
export function spareSlots(/** @type {{ ports: readonly number[]; asked: number; mine: ReadonlySet<number>; holders: ReadonlyMap<number, HolderLine>; silent: ReadonlySet<number> }} */ { ports, asked, mine, holders, silent }) {
  if (asked <= 1) return [];
  const usable = ports.filter((slot) => !silent.has(slot));
  /** The runs that hold a slot, by process id, and each holder nobody knows as a run of its own. */
  /** @type {Map<number | string, { since: number; slots: number[] }>} */
  const runs = new Map();
  for (const slot of usable) {
    if (mine.has(slot)) continue;
    const line = holders.get(slot);
    const run = runs.get(line?.pid ?? `slot ${slot}`);
    if (run === undefined) runs.set(line?.pid ?? `slot ${slot}`, { since: line?.since ?? Infinity, slots: [slot] });
    else run.slots.push(slot);
  }
  /** Whether the other slots are too few without this run's. */
  const needed = (/** @type {{ slots: number[] }} */ run) => usable.length - run.slots.length < asked;
  const all = [...runs.values()];
  const waitedFor = all.filter(needed);
  const others = all.filter((run) => !needed(run)).sort((one, other) => one.slots.length - other.slots.length || (one.since < other.since ? -1 : one.since > other.since ? 1 : 0));
  const [free, rest] = [usable.filter((slot) => mine.has(slot)), usable.filter((slot) => !mine.has(slot))];
  const kept = new Set([...[...waitedFor, ...others].flatMap((run) => run.slots), ...free, ...silent].slice(0, asked));
  return [...free, ...rest, ...silent].filter((slot) => !kept.has(slot));
}

/**
 * Takes `asked` of the slots `named` for the run of the line `line`, trying
 * them in their order through `listen`, and gives how each is let go, by its
 * port. Where it gets fewer, or `stands` gives false of the ones it got, it
 * lets go what it bound and gives null, so a run that waits on holds none of
 * them. Where `named` holds fewer it binds none, since a slot held for a
 * moment is not free to a run that comes in it.
 */
export async function takeSpare(/** @type {{ named: readonly number[]; asked: number; line: HolderLine; listen: (server: import("node:net").Server, port: number) => void; stands?: (slots: number[]) => Promise<boolean> }} */ { named, asked, line, listen, stands = async () => true }) {
  if (named.length < asked) return null;
  /** @type {Map<number, () => void>} */
  const taken = new Map();
  for (const slot of named) {
    if (taken.size === asked) break;
    const holder = holding(line);
    if ((await bind(holder.server, slot, listen)) === null) taken.set(slot, holder.release);
  }
  if (taken.size === asked && (await stands([...taken.keys()]))) return taken;
  for (const release of taken.values()) release();
  return null;
}
