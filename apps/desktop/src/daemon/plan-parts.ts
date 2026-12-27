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
// It reads no file and no git, so a test and the daemon read alike.
import { FRAME_FOLDER, PLAN_FILE } from "./chain/record-names";
import { type MemoRow, readClosingMemo } from "./closing-memo";
import { gfmLines, stripped, walk } from "./markdown-walk";
import { answererOpening } from "./memo-openings";
import { DELIMITER, PHASES_HEADING, SECTION_END, cellsOf } from "./plan-record";

/** The file of a work item's directory that holds its plan. */
export const PLAN_PATH = `${FRAME_FOLDER}/${PLAN_FILE}`;

/**
 * The open phases of a plan that leaves a part of the work item open, each as
 * its Phase cell names it, in the order of the rows; none where no phase is
 * open or every Status cell is empty. The phases are the rows of each table under a
 * `## Phases` heading whose head holds a `Phase` and a `Status` cell, but for
 * a row whose Phase cell is empty; a table inside a fence or a comment is
 * none. A row with fewer cells than the head has an empty Status cell, as
 * GitHub shows it. A pipe that a cell's text does not escape gives a row more
 * cells than the head, and its Status cell is then counted from the row's
 * end, where whoever closed the phase wrote it.
 */
export function openPhases(plan: string): string[] {
  const closes = /(?<![\w-])(?!20\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\b)[0-9a-f]{7,64}(?![\w-])|\bdeferred #\d+\b|^done\b/iu;
  const lines = gfmLines(plan);
  const { kinds } = walk(lines);
  const live = (index: number): string => (kinds[index] === "live" ? stripped(lines[index] ?? "") : "");
  const phases: { name: string; status: string }[] = [];
  let under = false;
  for (let at = 0; at < lines.length; at += 1) {
    if (SECTION_END.test(live(at))) under = PHASES_HEADING.test(live(at));
    if (!under || !live(at).startsWith("|")) continue;
    const head = cellsOf(live(at)).map(({ text }) => text);
    const [phase, status] = [head.indexOf("Phase"), head.indexOf("Status")];
    const read = phase >= 0 && status >= 0 && live(at + 1).startsWith("|") && cellsOf(live(at + 1)).every(({ text }) => DELIMITER.test(text));
    // The table's lines, up to the last that opens with a pipe: the head, the delimiter row and the rows.
    const top = at;
    while (live(at + 1).startsWith("|")) {
      at += 1;
      const cells = cellsOf(live(at)).map(({ text }) => text);
      const name = cells[phase] ?? "";
      if (read && at > top + 1 && name !== "") phases.push({ name, status: cells[status + Math.max(0, cells.length - head.length)] ?? "" });
    }
  }
  return phases.some(({ status }) => status !== "") ? phases.filter(({ status }) => !closes.test(status)).map(({ name }) => name) : [];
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
