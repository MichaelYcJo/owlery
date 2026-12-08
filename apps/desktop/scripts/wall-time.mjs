// The account of what set a run's wall time, which the reporter
// `test-times.mjs` prints after its table, writes into its record and, on
// GitHub, adds to the step summary. Vitest runs the projects of one
// `groupOrder` together and each group after the one before it has ended:
// the layers before the built app first, then the built-app files
// (`vitest.config.mts`). A group that runs `atOnce` files at once, over
// files whose times sum to `sumMs`, ends no sooner than `sumMs / atOnce`
// after it starts, its bound, so a second taken from one of its files
// shortens it by that second over `atOnce`. The time its span stood above
// the bound says how far a file that started late or ran long held it, and
// the account names the file that started last and the longest. A run's
// wall time is then its wait for the machine's slots, which the launcher
// takes before vitest starts, the time before its first file, and its
// groups' spans (issue #1030). The cases stand in `test/wall-time.test.ts`.
import { LAYERS } from "./layers.mjs";

/** Milliseconds as seconds with one decimal. */
export const seconds = (/** @type {number} */ ms) => `${(ms / 1000).toFixed(1)} s`;

/** @typedef {{ file: string, layer: string, ms: number, startMs: number, endMs: number, groupOrder: number, atOnce: number }} TimedFile */
/** @typedef {{ layers: string[], atOnce: number, startMs: number, endMs: number, files: number, sumMs: number, boundMs: number, gapMs: number, lastStart: { file: string, startMs: number }, longest: { file: string, startMs: number, endMs: number } }} Group */
/** @typedef {{ wallMs: number, slotWaitMs: number | null, groups: Group[] }} Account */

/**
 * The groups of the run whose files are `files`, each file with its start
 * and end in milliseconds from the run's start, its project's `groupOrder`
 * and its project's count of files at once, in the order the groups ran.
 * A group's layers stand in the order of `LAYERS`, and its longest file is
 * the one whose span in the run is longest; where two files tie, the first
 * of `files` is named.
 */
export function groupsOf(/** @type {readonly TimedFile[]} */ files) {
  const orders = [...new Set(files.map(({ groupOrder }) => groupOrder))].sort((a, b) => a - b);
  return orders.map((order) => {
    const own = files.filter(({ groupOrder }) => groupOrder === order);
    const first = /** @type {TimedFile} */ (own[0]);
    const named = new Set(own.map(({ layer }) => layer));
    const layers = [...LAYERS.filter((layer) => named.has(layer)), ...[...named].filter((layer) => !(/** @type {readonly string[]} */ (LAYERS).includes(layer)))];
    const startMs = Math.min(...own.map(({ startMs: start }) => start));
    const endMs = Math.max(...own.map(({ endMs: end }) => end));
    const sumMs = own.reduce((sum, { ms }) => sum + ms, 0);
    const boundMs = Math.round(sumMs / first.atOnce);
    const last = own.reduce((later, one) => (one.startMs > later.startMs ? one : later));
    const longest = own.reduce((longer, one) => (one.endMs - one.startMs > longer.endMs - longer.startMs ? one : longer));
    return /** @type {Group} */ ({
      layers,
      atOnce: first.atOnce,
      startMs,
      endMs,
      files: own.length,
      sumMs,
      boundMs,
      gapMs: endMs - startMs - boundMs,
      lastStart: { file: last.file, startMs: last.startMs },
      longest: { file: longest.file, startMs: longest.startMs, endMs: longest.endMs },
    });
  });
}

/** The time a group's span stood above its bound, or under it. */
function gapOf(/** @type {Group} */ group) {
  return `${seconds(Math.abs(group.gapMs))} ${group.gapMs >= 0 ? "above" : "under"} it`;
}

/** What the account says of the wait for the machine's slots. */
function waitOf(/** @type {number | null} */ slotWaitMs) {
  return slotWaitMs === null ? "with no wait for the machine's slots read, since vitest started without the launcher" : `after ${seconds(slotWaitMs)} of waiting for the machine's slots`;
}

/** What the account says of the time before the first file and of the groups after it, or that no file ran. */
function courseOf(/** @type {Group[]} */ groups) {
  const first = groups[0];
  return first === undefined ? "no file ran." : `${seconds(first.startMs)} before its first file, then each group of files that ran together, one after another`;
}

/** The lines of the account the reporter prints after its table: one for the run, then one for each group. */
export function accountLines(/** @type {Account} */ { wallMs, slotWaitMs, groups }) {
  const lines = [`What set the run's ${seconds(wallMs)} (scripts/wall-time.mjs), ${waitOf(slotWaitMs)}: ${courseOf(groups)}${groups.length > 0 ? ":" : ""}`];
  for (const group of groups) {
    const { layers, atOnce, startMs, endMs, sumMs, boundMs, lastStart, longest } = group;
    lines.push(`  ${layers.join(", ")}: ${seconds(endMs - startMs)} across, ${seconds(sumMs)} of files ${atOnce} at once, a bound of ${seconds(boundMs)} and ${gapOf(group)}; the last to start ${lastStart.file} at ${seconds(lastStart.startMs)}, the longest ${longest.file}, ${seconds(longest.endMs - longest.startMs)}`);
  }
  return lines;
}

/** The account as the reporter adds it to a step summary on GitHub: a heading, its sentence, and a table of one row for each group. */
export function accountTable(/** @type {Account} */ { wallMs, slotWaitMs, groups }) {
  const wait = waitOf(slotWaitMs);
  const sentence = `${wait.charAt(0).toUpperCase()}${wait.slice(1)}${groups.length > 0 ? ", " : ": "}${courseOf(groups)}${groups.length > 0 ? "." : ""}`;
  const table = [`### What set the run's ${seconds(wallMs)}`, "", sentence];
  if (groups.length === 0) return table;
  table.push("", "| Group | Span | Files' sum | At once | Bound | Above the bound | Last to start | Longest |", "|---|---|---|---|---|---|---|---|");
  for (const { layers, atOnce, startMs, endMs, sumMs, boundMs, gapMs, lastStart, longest } of groups) {
    table.push(`| ${layers.join(", ")} | ${seconds(endMs - startMs)} | ${seconds(sumMs)} | ${atOnce} | ${seconds(boundMs)} | ${seconds(gapMs)} | \`${lastStart.file}\` at ${seconds(lastStart.startMs)} | \`${longest.file}\`, ${seconds(longest.endMs - longest.startMs)} |`);
  }
  return table;
}
