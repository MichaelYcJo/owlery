// The hold on the rows of a work item's closing memo: which row stops a
// chain, and why. A row that is open says its kind in the opening of its
// `answerer:` line, and a row a crafter's stage closed says the run or the
// record that closed it in the opening of its `closure:` line
// (`memo-openings.ts`, which reads the spelling alone). This module judges
// whether the phase, the commit or the path an opening names is there,
// against git and the worktree, and which rows of a memo are held at all.
//
// A crafter stage's record commit reads it (`stage-commit.ts#memoStops`), and
// so do the start of a check and of the inspection, over the memo the head
// holds (`inspectionRowsStop`): in the daemon's chain
// `daemon-gate.ts#GateSubject.runGate` and
// `daemon-chain-run.ts#ChainRunSubject.runInspection`, and in the chain
// command `owed` and `gate` (`chain-command-stages.ts`).
// A coordinate is text a role wrote. No command is run from one, a path is
// asked of git only where it is a plain path below the top, behind `--` and
// as a literal pathspec, and a commit's digits reach git on its input. The
// module writes nothing.
import { lstatSync } from "node:fs";
import { join, relative } from "node:path";
import { FRAME_FOLDER, PLAN_FILE } from "./chain/record-names";
import { CLOSING_MEMO_FILE, type MemoRow, readClosingMemo } from "./closing-memo";
import { commitsNamed, holdsCommit } from "./commit-reads";
import { ANSWERER_OPENINGS, CLOSURE_OPENINGS, answererOpening, closureOpening } from "./memo-openings";
import { PhasesUnread, readPhases } from "./plan-record";
import { fileAt } from "./version-files-git";

/** What a memo's rows are held against: the worktree, the work item's directory, a folder of it by its whole path, and the commit a phase, a workflow file and a run's commit are looked for in, by its whole hash. */
export interface HeldAt {
  worktree: string;
  directory: string;
  head: string;
}

/** A row that is held: its id, the line its block opens at, which of its lines is out of form, and why, as the words that follow the row's name in a sentence. */
export interface HeldRow {
  id: number;
  line: number;
  of: "answerer" | "closure";
  why: string;
}

/** Why a work item's closing memo stops a chain: `why`, a sentence with no stop at its end that names the memo's path, and `until`, what ends the stop, as the words that follow "only once". */
export interface MemoStop {
  why: string;
  until: string;
}

/** What ends the stop over a held row (`MemoStop.until`). */
export const ROWS_HOLD_UNTIL = "each row it names opens as the closing memo's form gives it, with a coordinate that resolves";

/** Git's first words of a read it failed. */
const gitSaid = (error: unknown): string => `and git said "${(error instanceof Error ? error.message : String(error)).split("\n")[0] ?? ""}"`;

/** Whether a path is one below the folder it is read from, its parts joined with `/`: no absolute path, no empty part, no `.` and no `..`. */
function isBelow(path: string): boolean {
  return !path.includes("\0") && path.split("/").every((part) => part !== "" && part !== "." && part !== "..");
}

/** What stands at a path of the work item's directory in the worktree, through no link: a file, the closing memo itself, under another case of its name on a volume that folds case among them, or neither. */
function recordAt(directory: string, path: string): "file" | "memo" | null {
  const parts = path.split("/");
  try {
    const folders = parts.slice(0, -1).map((_, index) => join(directory, ...parts.slice(0, index + 1)));
    if (!folders.every((folder) => lstatSync(folder).isDirectory())) return null;
    const file = lstatSync(join(directory, ...parts));
    if (!file.isFile()) return null;
    const memo = lstatSync(join(directory, CLOSING_MEMO_FILE), { throwIfNoEntry: false });
    return memo !== undefined && memo.dev === file.dev && memo.ino === file.ino ? "memo" : "file";
  } catch {
    return null;
  }
}

/** Why the plan at the head holds no phase of that number, or null where it holds one. */
async function phaseWhy({ worktree, directory, head }: HeldAt, phase: number): Promise<string | null> {
  const plan = `${FRAME_FOLDER}/${PLAN_FILE}`;
  const names = `its \`answerer:\` line names phase ${String(phase)}`;
  let held: Awaited<ReturnType<typeof fileAt>>;
  try {
    held = await fileAt(worktree, head, `${relative(worktree, directory).split("\\").join("/")}/${plan}`);
  } catch (error) {
    return `${names}, ${gitSaid(error)} when asked for ${plan} at the head`;
  }
  if (held.is !== "file") return `${names}, and the head ${head.slice(0, 7)} holds no ${plan} of the work item`;
  try {
    return readPhases(held.text).some((each) => each.phase === phase) ? null : `${names}, and ${plan} at the head ${head.slice(0, 7)} holds no such phase`;
  } catch (error) {
    if (!(error instanceof PhasesUnread)) throw error;
    return `${names}, and the phases of ${plan} at the head ${head.slice(0, 7)} do not read: ${error.message}`;
  }
}

/** Why the head holds no file at the path an open row names, from the worktree's top, or null where it holds one. */
async function workflowWhy({ worktree, head }: HeldAt, path: string): Promise<string | null> {
  const names = `its \`answerer:\` line names \`${path}\``;
  if (!isBelow(path)) return `${names}, which is no path from the repository's top`;
  try {
    return (await fileAt(worktree, head, path)).is === "file" ? null : `${names}, and the head ${head.slice(0, 7)} holds no file there`;
  } catch (error) {
    return `${names}, ${gitSaid(error)} when asked for that path at the head`;
  }
}

/** Why the head does not hold the commit a closed row names, or null where it is the head or one before it. A name git gives another commit for, as a branch spelt in the same digits, names none. */
async function commitWhy({ worktree, head }: HeldAt, commit: string): Promise<string | null> {
  const names = `its \`closure:\` line names the commit \`${commit}\``;
  try {
    const named = (await commitsNamed(worktree, [commit])).get(commit) ?? null;
    return named !== null && named.startsWith(commit) && (await holdsCommit(worktree, head, named)) ? null : `${names}, which the head ${head.slice(0, 7)} does not hold`;
  } catch (error) {
    return `${names}, ${gitSaid(error)} when asked whether the head holds it`;
  }
}

/** Why the path a closed row names is no record that can have closed it, or null where it is one. */
function recordWhy({ directory }: HeldAt, path: string): string | null {
  const names = `its \`closure:\` line names \`${path}\``;
  const is = isBelow(path) ? recordAt(directory, path) : null;
  if (is === "memo") return `${names}, which is the memo itself`;
  return is === "file" ? null : `${names}, which is no file of the work item's directory`;
}

/**
 * The open rows among `rows` that are held, in their order (H1 of #1792):
 * each whose `answerer:` line opens with no kind of open row, and each whose
 * kind names a phase the plan at the head does not hold or a path the head
 * holds no file at. Where git cannot say, the row is held with git's first
 * words. A closed row is not read.
 */
export async function openRowsHeld(at: HeldAt, rows: readonly MemoRow[]): Promise<HeldRow[]> {
  const held: HeldRow[] = [];
  for (const { id, line, state, answerer } of rows) {
    if (state !== "open") continue;
    const opening = answererOpening(answerer);
    let why: string | null = null;
    if (opening === null) why = "its `answerer:` line opens with no kind of open row";
    else if (opening.kind === "laterAct") why = await phaseWhy(at, opening.phase);
    else if (opening.kind === "pullRequestChecks") why = await workflowWhy(at, opening.path);
    if (why !== null) held.push({ id, line, of: "answerer", why: `is open, and ${why}` });
  }
  return held;
}

/**
 * The closed rows among `rows` a stage closed that are held, in their order
 * (H2 of #1792): each whose `closure:` line opens with neither opening of a
 * closed row, names a commit the head does not hold, or names a path that is
 * no file of the work item's directory or is the memo. A row the stage
 * closed is one the memo at the commit `started` does not read as closed
 * with the same `closure:`, so a row closed before the stage is never held,
 * whatever its `closure:` says. A memo that does not read there reads no row
 * as closed. Where git cannot give that memo, it throws git's words.
 */
export async function closedRowsHeld(at: HeldAt, rows: readonly MemoRow[], started: string): Promise<HeldRow[]> {
  const closed = rows.filter(({ state }) => state === "closed");
  if (closed.length === 0) return [];
  const before = await fileAt(at.worktree, started, `${relative(at.worktree, at.directory).split("\\").join("/")}/${CLOSING_MEMO_FILE}`);
  const reading = before.is === "file" ? readClosingMemo(before.text) : null;
  // An open row's `closure` is null, which no closed row's is.
  const stood = new Map(reading?.is === "rows" ? reading.rows.map(({ id, closure }) => [id, closure]) : []);
  const held: HeldRow[] = [];
  for (const { id, line, closure } of closed) {
    if (stood.get(id) === closure) continue;
    const opening = closureOpening(closure ?? "");
    const why = opening === null ? "its `closure:` line opens with neither opening of a closed row" : opening.kind === "ran" ? await commitWhy(at, opening.commit) : recordWhy(at, opening.path);
    if (why !== null) held.push({ id, line, of: "closure", why: `was closed since the stage started, and ${why}` });
  }
  return held;
}

/** Held rows as a sentence names them, each with its id, its line and why. */
const rowsSay = (held: readonly HeldRow[]): string => held.map(({ id, line, why }) => `row ${String(id)} at line ${String(line)} ${why}`).join("; ");

/** A line's openings as a sentence names them, each as the form spells it. */
const quoted = (openings: Readonly<Record<string, string>>): string => Object.values(openings).map((opening) => `"${opening}"`).join(", ");

/** The sentence, with no stop at its end, that names held rows of the memo at `path`, each with its id, its line and why, and then the openings a line of theirs takes. */
export function heldSays(path: string, held: readonly HeldRow[]): string {
  const takes = [
    ...(held.some(({ of }) => of === "answerer") ? [`an open row's \`answerer:\` line opens with one of ${quoted(ANSWERER_OPENINGS)}`] : []),
    ...(held.some(({ of }) => of === "closure") ? [`a closed row's \`closure:\` line opens with one of ${quoted(CLOSURE_OPENINGS)}`] : []),
  ].join(", and ");
  return `the closing memo ${path} holds a row out of its form: ${rowsSay(held)}. In that form ${takes}`;
}

/**
 * Why the rows of a memo that reads stop the record commit of a stage a
 * crafter ran, or null where no row does (H3 of #1792): each open row is
 * held to its kind (`openRowsHeld`), and each row closed since the commit
 * `started` to what closed it (`closedRowsHeld`). The rows are named in the
 * memo's order.
 */
export async function stageRowsStop(at: HeldAt, rows: readonly MemoRow[], started: string): Promise<MemoStop | null> {
  const path = relative(at.worktree, join(at.directory, CLOSING_MEMO_FILE)).split("\\").join("/");
  let held: HeldRow[];
  try {
    held = [...(await openRowsHeld(at, rows)), ...(await closedRowsHeld(at, rows, started))].sort((a, b) => a.line - b.line);
  } catch (error) {
    return { why: `the rows of the closing memo ${path} cannot be held to the memo at ${started.slice(0, 7)}, where the stage started, ${gitSaid(error)}`, until: "git gives that memo" };
  }
  return held.length === 0 ? null : { why: heldSays(path, held), until: ROWS_HOLD_UNTIL };
}

/**
 * Why a check of the inspector module and the inspection do not start over
 * the closing memo the head holds, as a sentence with no stop at its end, or
 * null where no row stops them (H3 of #1792). A row stops them where it is
 * open and is held as a crafter stage's record commit holds it
 * (`openRowsHeld`), or where its kind says that a stage closes it before the
 * inspection. The sentence names each such row in the memo's order, says how
 * a row is mended or closed, and says that the mend is committed, since the
 * worktree's memo is not read. No closed row is read, and a memo that reads
 * as anything but rows, or that the head does not hold as a file, stops
 * nothing here. Where git cannot give the memo, the sentence says what git
 * said.
 */
export async function inspectionRowsStop(at: HeldAt): Promise<string | null> {
  const path = relative(at.worktree, join(at.directory, CLOSING_MEMO_FILE)).split("\\").join("/");
  const memo = `the closing memo ${path} at the head ${at.head.slice(0, 7)}`;
  let text: string | null;
  try {
    const found = await fileAt(at.worktree, at.head, path);
    text = found.is === "file" ? found.text : null;
  } catch (error) {
    return `${memo} cannot be read, ${gitSaid(error)}`;
  }
  const reading = text === null ? null : readClosingMemo(text);
  if (reading?.is !== "rows") return null;
  const due = reading.rows.filter(({ state, answerer }) => state === "open" && answererOpening(answerer)?.kind === "beforeInspection");
  const { beforeInspection, ...standing } = ANSWERER_OPENINGS;
  const owed = due.map(({ id, line }): HeldRow => ({ id, line, of: "answerer", why: `is open, and its \`answerer:\` line opens with \`${beforeInspection}\`, and no stage closed it` }));
  const held = [...(await openRowsHeld(at, reading.rows)), ...owed].sort((a, b) => a.line - b.line);
  if (held.length === 0) return null;
  return `${memo} holds an open row the inspection cannot clear: ${rowsSay(held)}. A row that stands open at the inspection opens its \`answerer:\` line with one of ${quoted(standing)}, with a coordinate that resolves, and any other row is closed by \`state: closed\` and a \`closure:\` line that opens with one of ${quoted(CLOSURE_OPENINGS)}. Commit the mended memo before the chain is started again, because this step reads the memo the head holds`;
}
