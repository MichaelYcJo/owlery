// Whether a work item's records name a part of it that is still to merge
// (issue #2010, `frame/design.md` H2 and H3), which a settle and the settle's
// judgment ask. Two records name one: the plan, whose table under
// `## Phases` of `frame/plan.md` holds a phase that its Status cell leaves
// open and at least one Status cell that is filled, and the closing memo, one of whose open rows opens
// its `answerer:` line with `a later part` (`memo-openings.ts`).
//
// The plan is read beside `plan-record.ts#readPhases`, which refuses a plan
// whose phases it cannot order by. This reader refuses none: a directory
// removed with work still to do is the loss, and one kept too long is named
// with what ends it. So a Status cell closes its phase where it holds a
// commit's id, with or without backticks, or `deferred #<issue>`, or opens
// with `done`, which builders write by hand. Any other text, such as `in
// progress`, a dash or `deferred` with no issue's number, leaves the phase
// open. What reads as a commit's id is 7 to 64 digits and letters `a` to `f`
// that stand as a word of their own: no piece of a name a hyphen or an
// underscore joins, such as a work item's directory or a session's id, and no
// date in eight digits that opens with a year from 2000 to 2099. No git is
// asked, so another number of that length, such as that of a run on GitHub or
// a date that opens with its day, reads as one too. A plan with no such
// table, or whose Status cells are all empty, names no part.
//
// A person can carry the plan's open phases to an issue at a settle (issue
// #2023), and `withPhasesDeferred` then writes that issue into the Status cell
// of each phase this reader names, so the reader names none of them after it.
//
// The path of a work item (`path-plan.ts`) takes every phase from this reader
// too (`plannedPhases`), since it draws a plan a person wrote as well.
//
// It reads no file and no git, so a test and the daemon read alike.
import { FRAME_FOLDER, PLAN_FILE } from "./chain/record-names";
import { type MemoRow, readClosingMemo } from "./closing-memo";
import { LINES_WITH_ENDS } from "./decision-record-text";
import { gfmLines, stripped, walk } from "./markdown-walk";
import { answererOpening } from "./memo-openings";
import { DELIMITER, PHASES_HEADING, SECTION_END, cellsOf } from "./plan-record";

/** The file of a work item's directory that holds its plan. */
export const PLAN_PATH = `${FRAME_FOLDER}/${PLAN_FILE}`;

/** What reads as a commit's id in a Status cell. */
const COMMIT_ID = /(?<![\w-])(?!20\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\b)[0-9a-f]{7,64}(?![\w-])/iu;
/** The issue a Status cell hands its phase to. */
const DEFERRED = /\bdeferred #\d+\b/iu;
/** A Status cell that closes its phase. */
const CLOSES = new RegExp(`${COMMIT_ID.source}|${DEFERRED.source}|^done\\b`, "iu");

/** A row of a phase as the plan holds it: its Phase cell, its Delivers cell's text, or null where the table has no such column or the row holds another count of cells than the head, its Status cell's text, empty where the row ends before the cell, the index of its line and of its table's head, the bounds of its Status cell in the line, or null where the row ends before it, and how many cells the row lacks before that cell. */
interface PhaseRow {
  name: string;
  delivers: string | null;
  status: string;
  line: number;
  head: number;
  cell: { start: number; end: number } | null;
  lacks: number;
}

/**
 * The rows of the plan's phases, in their order: those of each table under a
 * `## Phases` heading whose head holds a `Phase` and a `Status` cell, but for
 * a row whose Phase cell is empty; a table inside a fence or a comment is
 * none. A row with fewer cells than the head has an empty Status cell, as
 * GitHub shows it. A pipe that a cell's text does not escape gives a row more
 * cells than the head, and its Status cell is then counted from the row's
 * end, where whoever closed the phase wrote it.
 */
function phaseRows(plan: string): PhaseRow[] {
  const lines = gfmLines(plan);
  const { kinds } = walk(lines);
  const live = (index: number): string => (kinds[index] === "live" ? stripped(lines[index] ?? "") : "");
  const phases: PhaseRow[] = [];
  let under = false;
  for (let at = 0; at < lines.length; at += 1) {
    if (SECTION_END.test(live(at))) under = PHASES_HEADING.test(live(at));
    if (!under || !live(at).startsWith("|")) continue;
    const head = cellsOf(live(at)).map(({ text }) => text);
    const [phase, delivers, status] = [head.indexOf("Phase"), head.indexOf("Delivers"), head.indexOf("Status")];
    const read = phase >= 0 && status >= 0 && live(at + 1).startsWith("|") && cellsOf(live(at + 1)).every(({ text }) => DELIMITER.test(text));
    // The table's lines, up to the last that opens with a pipe: the head, the delimiter row and the rows.
    const top = at;
    while (live(at + 1).startsWith("|")) {
      at += 1;
      const cells = cellsOf(live(at));
      const name = cells[phase]?.text ?? "";
      if (!read || at <= top + 1 || name === "") continue;
      const place = status + Math.max(0, cells.length - head.length);
      const cell = cells[place];
      // The cells are counted in the line without the white space at its ends.
      const indent = (lines[at] ?? "").indexOf(live(at));
      phases.push({ name, delivers: cells.length === head.length ? (cells[delivers]?.text ?? null) : null, status: cell?.text ?? "", line: at, head: top, cell: cell === undefined ? null : { start: cell.start + indent, end: cell.end + indent }, lacks: Math.max(0, place - cells.length) });
    }
  }
  return phases;
}

/** A phase of the plan as its row says it stands: its Phase and Delivers cells as `PhaseRow` gives them, whether its Status cell says that it was built, handed to an issue or neither, and each commit's id the cell of a built one names, in lower case, in the cell's order, none where it says `done` alone. */
export interface PlannedPhase {
  name: string;
  delivers: string | null;
  state: "built" | "deferred" | "open";
  commits: string[];
}

/** Every phase of the plan, in the order of the rows, whatever its Status cell holds. A cell that names an issue the phase was handed to and a commit too says that the phase was handed on. */
export function plannedPhases(plan: string): PlannedPhase[] {
  return phaseRows(plan).map(({ name, delivers, status }) => {
    const state = DEFERRED.test(status) ? "deferred" : CLOSES.test(status) ? "built" : "open";
    return { name, delivers, state, commits: state === "built" ? [...status.matchAll(new RegExp(COMMIT_ID.source, "giu"))].map(([id]) => id.toLowerCase()) : [] };
  });
}

/** The rows of the open phases of a plan that leaves a part of the work item open: none where no phase is open or every Status cell is empty. */
function openRows(plan: string): PhaseRow[] {
  const phases = phaseRows(plan);
  return phases.some(({ status }) => status !== "") ? phases.filter(({ status }) => !CLOSES.test(status)) : [];
}

/** The open phases of a plan that leaves a part of the work item open, each as its Phase cell names it, in the order of the rows (`openRows`). */
export function openPhases(plan: string): string[] {
  return openRows(plan).map(({ name }) => name);
}

/** The lines of the open phases' rows as the plan holds them, each table's under its head and its delimiter row, with a line end after each. */
export function openPhaseLines(plan: string): string {
  const lines = gfmLines(plan);
  const rows = openRows(plan);
  return [...new Set(rows.map(({ head }) => head))].flatMap((head) => [head, head + 1, ...rows.filter((row) => row.head === head).map(({ line }) => line)]).map((index) => `${lines[index] ?? ""}\n`).join("");
}

/**
 * The plan with the Status cell of each open phase (`openRows`) written
 * `deferred #<issue>` in the place of what it held, and every other cell,
 * line and line end as it stood. A row that ends before that cell gains the
 * cells up to it, and one with no pipe at its end keeps none. It throws where
 * the plan names no open phase.
 */
export function withPhasesDeferred(plan: string, issue: number): string {
  const rows = new Map(openRows(plan).map((row) => [row.line, row]));
  if (rows.size === 0) throw new Error("the plan names no phase still to merge");
  const written = ` deferred #${String(issue)} `;
  return (plan.match(LINES_WITH_ENDS) ?? [])
    .map((whole, index) => {
      const row = rows.get(index);
      if (row === undefined) return whole;
      const line = whole.replace(/[\r\n]+$/u, "");
      const end = whole.slice(line.length);
      if (row.cell !== null) return `${line.slice(0, row.cell.start)}${written}${line.slice(row.cell.end)}${end}`;
      const cells = line.replace(/[ \t]+$/u, "");
      return `${cells}${/(?<!\\)\|$/u.test(cells) ? "" : " |"}${"  |".repeat(row.lacks)}${written}|${end}`;
    })
    .join("");
}

/** Why the plan keeps its work item's directory, as one sentence with no stop at its end, or null where it names no part still to merge: the open phases, the plan's file, and what a person writes there for the directory to go. */
export function planKeeps(plan: string): string | null {
  const [first, ...more] = openPhases(plan);
  if (first === undefined) return null;
  const named = more.length === 0 ? `phase ${first}` : `phases ${[first, ...more.slice(0, -1)].join(", ")} and ${more.at(-1) ?? ""}`;
  return `a part of the work item is still to merge: ${named} of ${PLAN_PATH} ${more.length === 0 ? "is" : "are"} open; the directory goes once ${more.length === 0 ? "that phase's" : "each such phase's"} Status cell names its commit or \`deferred #<issue>\``;
}

/** The rows of a closing memo that name a part of the work item still to merge, in the memo's order: its open rows on a later part, and none where the memo reads as anything but rows. */
export function laterPartRows(memo: string): MemoRow[] {
  const reading = readClosingMemo(memo);
  return reading.is === "rows" ? reading.rows.filter(({ state, answerer }) => state === "open" && answererOpening(answerer)?.kind === "laterPart") : [];
}
