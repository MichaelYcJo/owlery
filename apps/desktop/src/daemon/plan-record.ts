// The phases of a work item's plan: the table under `## Phases` of its
// `frame/plan.md`, which the framer writes. The order reads from it which
// phase a build stage owes (`chain/standing.ts#standingOf`), and Owlery writes
// a phase's Status cell once its build is recorded
// (`build-stages.ts#recordBuild`), so the cell holds the one spelling this
// reader reads. Only the Phase and Status cells are read, by their header
// cells; the framer's other columns are its own.
//
// The settle asks a plan another question, whether it leaves a part of the
// work item open, and reads the table with no refusal (`plan-parts.ts`),
// through the patterns and the cells this module gives.
//
// It reads no file and writes none: the caller reads the text and writes it.
import { gfmLines, stripped, walk } from "./markdown-walk";

/** A phase of the plan: its number, whether its Status cell is open, and the commit the cell names, without its backticks, or null where it is open or names the issue the phase was handed to. */
export interface Phase {
  phase: number;
  open: boolean;
  commit: string | null;
}

/** Why a plan's phases are not read: the 1-based line, 0 for the plan whole, and why. */
export class PhasesUnread extends Error {
  constructor(
    readonly line: number,
    readonly why: string,
  ) {
    super(line === 0 ? why : `line ${String(line)}: ${why}`);
  }
}

/** The heading the table stands under. */
export const PHASES_HEADING = /^## +Phases *#* *$/u;
/** A heading that ends the section: one of the first or the second level. */
export const SECTION_END = /^#{1,2}(?: |$)/u;
/** A delimiter row's cell. */
export const DELIMITER = /^:?-+:?$/u;
/** A Status cell that closes its phase: a commit between backticks, or the issue the phase was handed to. */
const CLOSED = [/^`[0-9a-f]{7,40}`$/u, /^deferred #[1-9][0-9]*$/u];

/** The cells of a table's row, each with its text and its bounds in the line: the line cut at each pipe no backslash escapes, less the pipe that opens it and the one that ends it. */
export function cellsOf(line: string): { text: string; start: number; end: number }[] {
  const pipes: number[] = [];
  for (let index = 0; index < line.length; index += 1) if (line[index] === "|" && line[index - 1] !== "\\") pipes.push(index);
  const trimmed = line.replace(/[ \t]+$/u, "");
  const bounds = [...(pipes[0] === line.search(/\S/u) ? [] : [-1]), ...pipes, ...(pipes.at(-1) === trimmed.length - 1 ? [] : [line.length])];
  return bounds.slice(1).map((end, index) => {
    const start = (bounds[index] ?? 0) + 1;
    return { text: stripped(line.slice(start, end)), start, end };
  });
}

/** The table's rows as they stand: each phase with its line's index, its Status cell's bounds, and that cell's text. */
function rowsOf(text: string): { phase: number; index: number; status: { text: string; start: number; end: number } }[] {
  const lines = gfmLines(text);
  const { kinds } = walk(lines);
  const live = (index: number): string | null => (kinds[index] === "live" ? stripped(lines[index] ?? "") : null);
  const headings = lines.flatMap((_, index) => (PHASES_HEADING.test(live(index) ?? "") ? [index] : []));
  const [heading, twice] = headings;
  if (heading === undefined) throw new PhasesUnread(0, "the plan holds no `## Phases` heading");
  if (twice !== undefined) throw new PhasesUnread(twice + 1, "a heading above reads `## Phases` too, so neither is read");
  let at = heading + 1;
  while (at < lines.length && !SECTION_END.test(live(at) ?? "") && !(live(at) ?? "").startsWith("|")) at += 1;
  if (at >= lines.length || !(live(at) ?? "").startsWith("|")) throw new PhasesUnread(heading + 1, "no table stands under `## Phases`");
  const head = cellsOf(lines[at] ?? "").map(({ text: cell }) => cell);
  const phaseAt = head.indexOf("Phase");
  const statusAt = head.indexOf("Status");
  if (phaseAt < 0) throw new PhasesUnread(at + 1, "the table's head holds no `Phase` cell");
  if (statusAt < 0) throw new PhasesUnread(at + 1, "the table's head holds no `Status` cell");
  const delimiter = live(at + 1);
  if (delimiter === null || !delimiter.startsWith("|") || !cellsOf(lines[at + 1] ?? "").every(({ text: cell }) => DELIMITER.test(cell))) throw new PhasesUnread(at + 2, "the line under the table's head is no delimiter row");
  const rows: { phase: number; index: number; status: { text: string; start: number; end: number } }[] = [];
  for (let index = at + 2; index < lines.length && (live(index) ?? "").startsWith("|"); index += 1) {
    const cells = cellsOf(lines[index] ?? "");
    if (cells.length !== head.length) throw new PhasesUnread(index + 1, `the row holds ${String(cells.length)} cells, and the table's head ${String(head.length)}`);
    const number = cells[phaseAt]?.text ?? "";
    if (!/^[1-9][0-9]*$/u.test(number)) throw new PhasesUnread(index + 1, `the Phase cell reads "${number}", and a phase is a whole number from 1`);
    const phase = Number(number);
    if (rows.some((row) => row.phase === phase)) throw new PhasesUnread(index + 1, `phase ${number} stands twice`);
    const status = cells[statusAt] ?? { text: "", start: 0, end: 0 };
    if (status.text !== "" && !CLOSED.some((closed) => closed.test(status.text))) throw new PhasesUnread(index + 1, `phase ${number}'s Status cell reads "${status.text}", where it is empty, a commit between backticks or \`deferred #<issue>\``);
    rows.push({ phase, index, status });
  }
  if (rows.length === 0) throw new PhasesUnread(at + 1, "the table holds no phase");
  const sorted = [...rows].sort((a, b) => a.phase - b.phase);
  const gap = sorted.findIndex((row, place) => row.phase !== place + 1);
  if (gap >= 0) throw new PhasesUnread((sorted[gap]?.index ?? heading) + 1, `the phases are not the whole numbers from 1: phase ${String(gap + 1)} stands nowhere`);
  return sorted;
}

/**
 * The plan's phases, the lowest first: the rows of the table under the
 * plan's one `## Phases` heading, read by its header cells `Phase` and
 * `Status` through the walk the routing is read with
 * (`markdown-walk.ts#walk`), so a table inside a fence or a comment is no
 * table. A phase is open where its Status cell is empty, and closed where
 * the cell holds a commit of 7 to 40 hexadecimal characters between
 * backticks, which it gives, or `deferred #<issue>`. The phases are the whole numbers from
 * 1, each once, and one at least. It throws a `PhasesUnread` with the line otherwise.
 */
export function readPhases(text: string): Phase[] {
  return rowsOf(text).map(({ phase, status }) => ({ phase, open: status.text === "", commit: CLOSED[0]?.test(status.text) === true ? status.text.slice(1, -1) : null }));
}

/**
 * The plan with the Status cell of the phase given written as the commit's
 * first eight characters between backticks, which `readPhases` reads back as
 * closed, and every other line and every line end as it stood. It throws a
 * `PhasesUnread` where the plan does not read, and an `Error` where it holds
 * no such phase or the phase is closed already, but for one closed by a commit
 * where `renamed` is true, whose cell then names the commit given.
 */
export function withClosed(text: string, phase: number, commit: string, renamed = false): string {
  const row = rowsOf(text).find((each) => each.phase === phase);
  if (row === undefined) throw new Error(`the plan holds no phase ${String(phase)}`);
  if (row.status.text !== "" && !(renamed && CLOSED[0]?.test(row.status.text) === true)) throw new Error(`phase ${String(phase)}'s Status cell is closed already`);
  // The line ends are kept as they stand, so the line is found by its offset in the text.
  const ends = [...text.matchAll(/\r\n|\r|\n/gu)];
  const start = row.index === 0 ? 0 : (ends[row.index - 1]?.index ?? 0) + (ends[row.index - 1]?.[0].length ?? 0);
  const line = text.slice(start, ends[row.index]?.index ?? text.length);
  const written = `${line.slice(0, row.status.start)} \`${commit.slice(0, 8)}\` ${line.slice(row.status.end)}`;
  return `${text.slice(0, start)}${written}${text.slice(start + line.length)}`;
}
