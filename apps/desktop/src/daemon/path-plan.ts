// What the path of a work item reads from its plan (`work-path.ts`): the
// phases with how each stands, the issues the build waits for, and the orders
// of two merges the table under "Overlap with the release" names.
//
// The phases are read through the reader that refuses no hand-written plan
// (`plan-parts.ts#plannedPhases`), and the issues through the reader the
// chain holds a build by (`prerequisites-record.ts`). The overlap table is
// read for a picture alone: no step of a chain waits on it, and a cell in
// other words than the form's gives no order.
//
// It reads no file and no git.
import type { PathOrder, PathPhase } from "../shared/protocol-path";
import { gfmLines, stripped, walk } from "./markdown-walk";
import { type PlannedPhase, plannedPhases } from "./plan-parts";
import { DELIMITER, SECTION_END, cellsOf } from "./plan-record";
import { PREREQUISITES_BLOCK, read } from "./record-blocks";
import { PrerequisitesUnread, readPrerequisites } from "./prerequisites-record";

/** A phase of the plan with the commits its Status cell names. */
export interface PathPlanPhase extends PathPhase {
  commits: string[];
}

/** What the path reads from a plan. `unread` says that a part of it stands and does not read: a phase whose Phase cell is no number, or the block of the issues the build waits for. */
export interface PathPlan {
  phases: PathPlanPhase[];
  buildAfter: number[] | null;
  order: PathOrder[];
  orderInWords: number;
  unread: boolean;
}

/** The heading the overlap table stands under. */
const OVERLAP_HEADING = /^## +Overlap with the release *#* *$/u;
/** The column whose cell says which of two works merges first. */
const MERGES_FIRST = "Merges first";
/** A cell that names issues alone, each by its number. */
const ISSUES = /^#[1-9][0-9]*(?:(?:, | and )#[1-9][0-9]*)*$/u;
/** A cell that says that no order stands between the two. */
const NO_ORDER = /^(?:either)?$/iu;

/** The numbers of the issues a text names as `#<n>`, each once, in the text's order. */
const issuesIn = (text: string): number[] => [...new Set([...text.matchAll(/(?<![\w#])#([1-9][0-9]*)\b/gu)].map(([, digits]) => Number(digits)))];

/** The text without Markdown's marks for code and for bold words, as a person reads it. */
export const unmarked = (text: string): string => text.replace(/\*\*|`/gu, "").trim();

/** The first sentence of a Delivers cell as a person reads it, or null where there is none and where it opens with a citation of the plan's other parts: words in italics, a heading, or the number of a scenario, a handover or a rule, such as `S1`. */
export function deliversSays(delivers: string | null): string | null {
  if (delivers === null) return null;
  const sentence = /^.*?[.!?](?=\s|$)/su.exec(delivers)?.[0] ?? delivers;
  if (/^(?:\*(?!\*)|`?#|[A-Z][0-9]+\b)/u.test(sentence)) return null;
  return unmarked(sentence) || null;
}

/** The first two cells an order is read from in each row of the overlap table: what names the other work, and the `Merges first` cell. None where no such table stands, and a row with another count of cells than the head is passed by, since a pipe in one of its cells moves the others. */
function overlapRows(plan: string): { names: string; first: string }[] {
  const lines = gfmLines(plan);
  const { kinds } = walk(lines);
  const live = (index: number): string => (kinds[index] === "live" ? stripped(lines[index] ?? "") : "");
  const rows: { names: string; first: string }[] = [];
  let under = false;
  for (let at = 0; at < lines.length; at += 1) {
    if (SECTION_END.test(live(at))) under = OVERLAP_HEADING.test(live(at));
    if (!under || !live(at).startsWith("|")) continue;
    const head = cellsOf(live(at)).map(({ text }) => text);
    const column = head.indexOf(MERGES_FIRST);
    const reads = column > 0 && live(at + 1).startsWith("|") && cellsOf(live(at + 1)).every(({ text }) => DELIMITER.test(text));
    const top = at;
    while (live(at + 1).startsWith("|")) {
      at += 1;
      const cells = cellsOf(live(at));
      if (reads && at > top + 1 && cells.length === head.length) rows.push({ names: cells[0]?.text ?? "", first: cells[column]?.text ?? "" });
    }
  }
  return rows;
}

/** The orders the plan's overlap table names by number, and how many rows state one in other words. `own` is the work item's own issue: a cell that names it says that this work merges first, as `this work` does. */
export function overlapOrders(plan: string, own: number | null): { order: PathOrder[]; orderInWords: number } {
  const said = new Map<number, Set<PathOrder["first"]>>();
  let orderInWords = 0;
  for (const { names, first } of overlapRows(plan)) {
    if (NO_ORDER.test(first)) continue;
    const named = ISSUES.test(first) ? issuesIn(first) : [];
    const mine = first === "this work" || (named.length === 1 && named[0] === own);
    const issues = (mine ? issuesIn(names) : named).filter((issue) => issue !== own);
    if (issues.length === 0) orderInWords += 1;
    for (const issue of issues) said.set(issue, (said.get(issue) ?? new Set()).add(mine ? "this" : "it"));
  }
  // A plan that names both orders of one issue, for two parts of the work, names no one order, so its rows are left for a person to read.
  const order = [...said].flatMap(([issue, [first, other]]) => (first === undefined || other !== undefined ? [] : [{ issue, first }]));
  return { order, orderInWords: orderInWords + said.size - order.length };
}

const phaseOf = ({ name, delivers, state, commits }: PlannedPhase): PathPlanPhase[] => (/^[1-9][0-9]*$/u.test(name) ? [{ number: Number(name), state, says: deliversSays(delivers), commits }] : []);

/** What the path reads from the text of a plan, with `own` the work item's own issue, or null where it has none. */
export function readPathPlan(plan: string, own: number | null): PathPlan {
  const planned = plannedPhases(plan);
  const phases = planned.flatMap(phaseOf);
  let buildAfter: number[] | null = null;
  let refused = false;
  try {
    const issues = readPrerequisites(plan);
    if (read(plan, [PREREQUISITES_BLOCK]).blocks.length > 0) buildAfter = issues;
  } catch (error) {
    if (!(error instanceof PrerequisitesUnread)) throw error;
    refused = true;
  }
  return { phases, buildAfter, ...overlapOrders(plan, own), unread: refused || phases.length < planned.length };
}
