// Whether a change of a work item's `decisions.md` leaves an inspection, and
// a passed run of a check, standing: a commit that does nothing to the file
// but mark steps taken, or add the inspector's own steps with a verdict.
// `decisions.md` is no closing record (`chain/record-names.ts`), and in those
// two changes alone it counts as one, since neither says anything an
// inspector could have read. The pull request check reads the same rule and
// gives the same answer for the same history: the docstring of
// `pr-check/lib/left_steps.py` states it whole, its conditions (a) to (c) for
// one commit and what a range from a commit to the head asks beyond them, and
// this module follows that text. A change of the rule is a change to both,
// and `test/left-steps.test.ts` gives each history and each text to both.
//
// A change of one commit is asked by `leftStepsAlone`, and what followed a
// commit by `leftStepsSince`. Where git does not answer, each says no, and the
// file is then judged as any other file is. Nothing here writes.
import { basename } from "node:path";
import { execGit } from "./bounded-git";
import { closingRecord } from "./chain/step";
import { type LapsedPath, type LeftOut, pathsSinceCleared } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { LINES_WITH_ENDS } from "./decision-record-text";
import { INSPECTION_FILE } from "./inspection-records";
import { readRuns } from "./inspection-runs";
import { gfmLines, stripped } from "./markdown-walk";
import { STEP_BLOCK, type Block, field, read } from "./record-blocks";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** The role whose own step a verdict's commit may add, as the step's `by:` line names it. */
const INSPECTOR = "inspector";

/** What a record of decisions opens with, in each wording a build that left steps has written (`decision-record.ts#head`): the heading of the work item's directory, a blank line, and one of these lines. `pr-check/lib/left_steps.py#OPENINGS` holds the same. */
const HEADING = "# Decisions and questions: ";
const LATEST =
  "Each `aicd` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one question a stage of its chain asked, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.";
const LATER = (opener: string): string =>
  `Each \`${opener}\` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.`;
const OPENINGS: readonly string[] = [
  LATEST,
  LATER("aicd"),
  LATER("iadd"),
  "Each `iadd` block below is one decision made for this work item without asking the person, one question it was parked with, or one step left for the person. A line outside a block is prose.",
];

/** The modes git gives a regular file. */
const REGULAR: readonly string[] = ["100644", "100755"];

/** What a commit holds at a path: git's mode and the id of the object. */
interface Entry {
  mode: string;
  id: string;
}

/** A commit and its parents, each by its whole id. */
export interface Commit {
  commit: string;
  parents: string[];
}

/** The commits after `from` that `to` holds, each by its whole id, and the base's own commit, whose commits are none of the branch's, or null where the base names none and no commit is left out. */
export interface Range {
  from: string;
  to: string;
  outside: string | null;
}

/** The path of the record of decisions in the work item's directory `directory`, both from the worktree's top, with `/` between their parts. */
export function pathIn(directory: string, file: string): string {
  return `${directory.split("\\").join("/").replace(/\/+$/u, "")}/${file}`;
}

/** The bytes git prints. It throws where git fails. */
function printed(worktree: string, args: string[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    execGit(args, { cwd: worktree, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}

/** What the commit holds at the path, from the worktree's top, or null where it holds nothing there. */
async function entryAt(worktree: string, commit: string, path: string): Promise<Entry | null> {
  const listed = (await printed(worktree, ["ls-tree", "-z", "--full-tree", commit, "--", path])).toString("utf8");
  const [mode = "", , id = ""] = (listed.split("\t")[0] ?? "").split(" ");
  return listed === "" ? null : { mode, id };
}

/** Whether two commits hold the same at a path: the same bytes with the same mode, or nothing. */
const sameEntry = (one: Entry | null, other: Entry | null): boolean => one?.mode === other?.mode && one?.id === other?.id;

/** The text of an entry, or null where it is no regular file or its bytes are not UTF-8. A byte order mark is a character of it, as the check reads one. */
async function textOf(worktree: string, { mode, id }: Entry): Promise<string | null> {
  if (!REGULAR.includes(mode)) return null;
  const bytes = await printed(worktree, ["cat-file", "blob", id]);
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** The commits `git rev-list --parents` lists for the arguments. It throws where git fails. */
export async function commitsOf(worktree: string, ...args: string[]): Promise<Commit[]> {
  const lines = (await printed(worktree, ["rev-list", "--parents", ...args])).toString("utf8").split("\n");
  return lines.flatMap((line) => {
    const [commit = "", ...parents] = line.split(" ");
    return commit === "" ? [] : [{ commit, parents }];
  });
}

const withoutEnd = (line: string): string => line.replace(/[\r\n]+$/u, "");
const stepsOf = (text: string): Block[] => read(text, [STEP_BLOCK]).blocks;

/**
 * What the text `after` of a record of decisions does to the text `before`,
 * null where the parent holds none, in the work item's directory of the name
 * `name`: `adds` where it adds a step of the inspector's, `marks` where it
 * marks steps taken and adds none, and null where it makes any other change
 * (the rule's condition (b)).
 */
export function stepsChange(before: string | null, after: string, name: string): "adds" | "marks" | null {
  const old = (before ?? "").match(LINES_WITH_ENDS) ?? [];
  const now = after.match(LINES_WITH_ENDS) ?? [];
  const left = new Set(stepsOf(before ?? "").flatMap((block) => { const state = field(block, "state:"); return state?.value === "left" ? [state.line - 1] : []; }));
  let ended = false;
  for (const [at, was] of old.entries()) {
    const is = now[at] ?? "";
    if (is === was) continue;
    // The last line, which had no end and gained one.
    if (was === withoutEnd(is)) ended = true;
    else if (!left.has(at) || is !== `state: taken${was.slice(withoutEnd(was).length)}`) return null;
  }
  const opens = before === null && withoutEnd(now[0] ?? "") === `${HEADING}${name}` && withoutEnd(now[1] ?? "") === "" && OPENINGS.includes(withoutEnd(now[2] ?? ""));
  const start = opens ? 3 : old.length;
  const added = new Set<number>();
  for (const block of stepsOf(after)) {
    if (block.line - 1 < start || field(block, "by:")?.value !== INSPECTOR || field(block, "state:")?.value !== "left") continue;
    for (let at = block.line - 1; at < block.end; at += 1) added.add(at);
  }
  if (now.some((line, at) => at >= start && !added.has(at) && stripped(line) !== "")) return null;
  if (added.size > 0) return "adds";
  return ended || now.length > old.length ? null : "marks";
}

/** The text of each verdict block of an inspection's text, in its order. */
function verdictsOf(text: string): string[] {
  const lines = gfmLines(text);
  return readRuns(text).blocks.map((block) => lines.slice(block.line - 1, block.end).join("\n"));
}

/** Whether the commit's `inspection.md` holds each verdict block its parent's does, in the same order, and one more after them (the rule's condition (c)). */
async function addsVerdict(worktree: string, directory: string, commit: string, parent: string): Promise<boolean> {
  const path = pathIn(directory, INSPECTION_FILE);
  const [held, was] = [await entryAt(worktree, commit, path), await entryAt(worktree, parent, path)];
  if (held === null) return false;
  const [after, before] = [await textOf(worktree, held), was === null ? "" : await textOf(worktree, was)];
  if (after === null || before === null) return false;
  const now = verdictsOf(after);
  return now.length > 0 && JSON.stringify(now.slice(0, -1)) === JSON.stringify(verdictsOf(before));
}

/** What a commit of one parent does to the left steps of the record of decisions (`stepsChange`), and null for any other commit and where the file is no text or changed its mode. It throws where git does not answer. */
export async function changeOf(worktree: string, directory: string, { commit, parents }: Commit): Promise<"adds" | "marks" | null> {
  const [parent, ...others] = parents;
  if (parent === undefined || others.length > 0) return null;
  const path = pathIn(directory, RECORD_FILE);
  const [held, was] = [await entryAt(worktree, commit, path), await entryAt(worktree, parent, path)];
  if (held === null || (was !== null && was.mode !== held.mode)) return null;
  const [after, before] = [await textOf(worktree, held), was === null ? null : await textOf(worktree, was)];
  if (after === null || (was !== null && before === null)) return null;
  return stepsChange(before, after, basename(path.slice(0, -RECORD_FILE.length)));
}

/** `leftStepsAlone` for a commit whose parents are read. It throws where git does not answer. */
async function alone(worktree: string, directory: string, each: Commit): Promise<boolean> {
  const change = await changeOf(worktree, directory, each);
  return change === "marks" || (change === "adds" && (await addsVerdict(worktree, directory, each.commit, each.parents[0] ?? "")));
}

/** Whether each of the commits leaves the record of decisions as its first parent holds it, or changes left steps alone in it. It throws where git does not answer. */
async function everyAlone(worktree: string, directory: string, commits: Iterable<Commit>): Promise<boolean> {
  const path = pathIn(directory, RECORD_FILE);
  // A commit's parent is most often the next commit of the walk, so each is asked for once.
  const asked = new Map<string, Promise<Entry | null>>();
  const entry = (commit: string): Promise<Entry | null> => {
    const answer = asked.get(commit) ?? entryAt(worktree, commit, path);
    asked.set(commit, answer);
    return answer;
  };
  for (const each of commits) {
    const parent = each.parents[0];
    if (sameEntry(await entry(each.commit), parent === undefined ? null : await entry(parent))) continue;
    if (!(await alone(worktree, directory, each))) return false;
  }
  return true;
}

/** The answer, or false where git gives none. */
const orNo = (answer: Promise<boolean>): Promise<boolean> => answer.catch(() => false);

/** Whether the commit, which changed `decisions.md` of the work item's directory, from the worktree's top, changes left steps alone, and false where git does not answer. */
export function leftStepsAlone(worktree: string, directory: string, commit: string): Promise<boolean> {
  return orNo(commitsOf(worktree, "--no-walk", commit).then(([only]) => only !== undefined && alone(worktree, directory, only)));
}

/**
 * Whether `decisions.md` of the work item's directory is left out over the
 * range, at whose two ends it differs, and false where git does not answer:
 * each commit of the branch's own in the range, and each on the line of first
 * parents from `to` back to `from`, which that line has to reach, leaves the
 * file as its first parent holds it or changes left steps alone in it.
 */
export function leftStepsSince(worktree: string, directory: string, { from, to, outside }: Range): Promise<boolean> {
  const answer = async (): Promise<boolean> => {
    const own = await commitsOf(worktree, to, `^${from}`, ...(outside === null ? [] : [`^${outside}`]));
    const line = await commitsOf(worktree, "--first-parent", to, `^${from}`);
    if (line.at(-1)?.parents[0] !== from) return false;
    return everyAlone(worktree, directory, new Map([...own, ...line].map((each) => [each.commit, each])).values());
  };
  return orNo(answer());
}

/** Whether each commit of the branch's own in the range that has one parent and changed `decisions.md` of the work item's directory changes left steps alone in it, a merge read by none, as the pull request check's gate arm walks them (`chain_check.py#follows`), and false where git does not answer. */
export function leftStepsWalked(worktree: string, directory: string, { from, to, outside }: Range): Promise<boolean> {
  return orNo(commitsOf(worktree, "--no-merges", to, `^${from}`, ...(outside === null ? [] : [`^${outside}`])).then((own) => everyAlone(worktree, directory, own)));
}

/**
 * What a walk of commits leaves out as a closing record of the work item's
 * directory, from the worktree's top: each path that is one
 * (`chain/step.ts#closingRecord`), and `decisions.md` of a commit that changes
 * left steps alone in it.
 */
export function closingIn(worktree: string, directory: string): LeftOut {
  const record = pathIn(directory, RECORD_FILE);
  return (path, commit) => closingRecord(path, directory) || (path === record && leftStepsAlone(worktree, directory, commit));
}

/** The paths of a check's input or of a range's trees without `decisions.md` of the work item's directory, where `leavesOut` says that it counts as a closing record there. */
export function withoutRecord(paths: readonly string[], directory: string, leavesOut: boolean): string[] {
  const record = pathIn(directory, RECORD_FILE);
  return paths.filter((path) => !leavesOut || path !== record);
}

/** Whether `decisions.md` of the work item's directory is among the paths. */
export const holdsRecord = (paths: readonly (string | null)[], directory: string): boolean => paths.includes(pathIn(directory, RECORD_FILE));

/**
 * Where the inspection of the commit `cleared` lapsed by the commit `to`, as
 * `commit-reads.ts#pathsSinceCleared` reads it for the work item's directory
 * `directory`, without `decisions.md` where only left steps changed in it
 * since (`leftStepsSince`). The other closing records are among the paths.
 * `named` is the commit `base` names, or null where it names none.
 */
export async function lapsesSince(worktree: string, cleared: string, to: string, base: string, directory: string, recorded: string | null, named: string | null): Promise<LapsedPath[]> {
  const lapses = await pathsSinceCleared(worktree, cleared, to, base, directory, recorded, named);
  if (!holdsRecord(lapses.map(({ path }) => path), directory)) return lapses;
  if (!(await leftStepsSince(worktree, directory, { from: cleared, to, outside: named }))) return lapses;
  return lapses.filter(({ path }) => path !== pathIn(directory, RECORD_FILE));
}
