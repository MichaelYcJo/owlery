// The reads of git the path of a work item is composed from (`work-path.ts`),
// at each ask, with nothing kept. One git resolves the names of the head and
// the base, one lists the records the head holds, one reads their texts, and
// one lists the commits of the line. Where a step's commit is not on the line,
// one git more names the copies the clone holds of the base branch
// (`worktree-bases.ts#baseCopies`), and one reads the records of those steps and
// of the fixes on the line at each of them: a local base nobody pulled does not hold a part that merged on the
// remote. Where a step is a question of the frame's table, one git finds the
// commits that added the table's rows. Nothing is fetched. The count grows with
// no phase and no review.
//
// Every record is read at the one head the first git resolved, so a commit
// made meanwhile gives no path of two heads. The gits are started through
// `worktree-git.ts` and `record-at-commit.ts`, which bound each of them.
import type { WorkPath } from "../shared/protocol-path";
import type { WorkItem } from "../shared/protocol-work-item";
import { commitsNamed } from "./commit-reads";
import { cutText } from "./daemon-text";
import { numberOfLine } from "./frame-questions";
import { bytesOf, filesUnderThreads } from "./record-at-commit";
import { type RecordPlace, placePath } from "./record-source";
import { type PathTexts, QUESTIONS_PATH, pathReads, readPath } from "./work-path";
import type { Withheld } from "./withheld-findings";
import { baseCopies, basePatterns } from "./worktree-bases";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The most commits of the line that are read, the newest first. A line is the commits of one branch, which are far fewer, but for a work item whose base names no commit any more. A step older than them has no known order. */
const LINE_COMMITS = 20_000;

/** The commits `head` reaches and `outside` does not, or every one it reaches where `outside` is null: parents before children, and by the time of their commits between two lines a merge joined, which git gives no order. */
async function lineOf(folder: string, head: string, outside: string | null): Promise<string[]> {
  const printed = await git(folder, ["rev-list", "--date-order", "--reverse", `--max-count=${String(LINE_COMMITS)}`, head, ...(outside === null ? [] : [`^${outside}`]), "--"], BRANCH_OUTPUT_BYTES);
  return printed.split("\n").filter((commit) => commit !== "");
}

/** What opens the line that names a commit in the output of `rowsAdded`, which no line of a diff opens with. */
const COMMIT_MARK = "\0";

/**
 * The first commit of the line that added a row of each number to the table
 * of the frame's questions at `file`, by the number. A commit that takes a row
 * of the number away and gives one words it anew, or moves it, and adds none.
 * A merge adds none either, since git shows no change of a merge here: what it
 * brings in is the base's, or another commit's of the line. Each side of a
 * merge is read whole, in the order of the line, from its end.
 */
async function rowsAdded(folder: string, head: string, outside: string | null, file: string): Promise<Map<string, string>> {
  const printed = await git(folder, ["log", "--date-order", "--format=%x00%H", "--patch", "--full-history", "--no-merges", head, ...(outside === null ? [] : [`^${outside}`]), "--", `:(top,literal)${file}`], BRANCH_OUTPUT_BYTES);
  const first = new Map<string, string>();
  for (const change of printed.split(COMMIT_MARK).slice(1)) {
    const [commit = "", ...diff] = change.split("\n");
    const rows = (sign: "+" | "-"): Set<string> => new Set(diff.flatMap((each) => (each.startsWith(sign) ? (numberOfLine(each.slice(1)) ?? []) : [])));
    const gone = rows("-");
    for (const row of rows("+")) if (!gone.has(row)) first.set(row, commit);
  }
  return first;
}

/** What a client is told of a work item whose head cannot be read, `of` naming the branch or the worktree it would be the head of: no commit stands to read a record at. */
export const noRecordsSays = (of: string): string => `Owlery has no records to read for this work item, since it cannot read the head of ${of}.`;

/** The path of a work item whose records stand at `place`, read at the head of its branch, or at the commit `at` where one is given, and null where that holds no directory of the work item. `withheld` is what a path a public text draws gives no word of (`public-records.ts`). It throws the sentence that names the branch whose head it cannot read, and git's words where git fails. */
export async function readWorkPath(item: Pick<WorkItem, "branch" | "baseBranch" | "baseCommit">, place: RecordPlace, at?: string, withheld?: Withheld): Promise<WorkPath | null> {
  const { folder } = place;
  const branch = at ?? `refs/heads/${item.branch ?? ""}`;
  // The base is read as the local branch of its name where one stands, and as the remote's otherwise (`worktree-bases.ts#baseRef`), and as the commit the work was made from where neither does.
  const bases = [...(item.baseBranch === null ? [] : basePatterns(item.baseBranch)), ...(item.baseCommit === null ? [] : [item.baseCommit])];
  const named = await commitsNamed(folder, [branch, ...bases]);
  const head = named.get(branch) ?? null;
  if (head === null) throw new Error(noRecordsSays(`the branch ${item.branch ?? ""}`));
  const base = bases.map((name) => named.get(name) ?? null).find((commit) => commit !== null) ?? null;
  const from = item.baseCommit === null ? null : (named.get(item.baseCommit) ?? null);

  const directory = placePath(place);
  const files = new Map([...(await filesUnderThreads(folder, head, undefined, directory))].map(([path, object]) => [path.slice(directory.length + 1), object]));
  if (files.size === 0) return null;
  const objects = await bytesOf(folder, [...files].flatMap(([path, object]) => (pathReads(path) ? [object] : [])));
  const texts: PathTexts = new Map([...files].map(([path, object]) => [path, pathReads(path) ? (objects.get(object)?.toString("utf8") ?? null) : undefined]));

  let outside = base;
  let line = await lineOf(folder, head, outside);
  // A base that holds the head itself, as after a merge that keeps the branch's commits, leaves none of them, and their order is still git's to say.
  if (line.length === 0 && from !== null && from !== base) line = await lineOf(folder, head, (outside = from));

  const reading = readPath({ head, texts, line, withheld });
  const added = reading.asks ? await rowsAdded(folder, head, outside, `${directory}/${QUESTIONS_PATH}`) : undefined;
  if (reading.ofBase.length === 0) return reading.path({ added });
  // The line keeps the one base it is read against. Where the name names no branch, the commit the work was made from stands for it here too.
  const copies = item.baseBranch === null ? [] : await baseCopies(folder, item.baseBranch);
  // A name with a line's end in it would be two of git's input.
  const paths = reading.ofBase.filter((path) => !/[\r\n]/u.test(`${directory}/${path}`));
  const held = (copies.length > 0 ? copies : base === null ? [] : [base]).map((copy) => paths.map((path) => ({ path, name: `${copy}:${directory}/${path}` })));
  const merged = await bytesOf(folder, held.flat().map(({ name }) => name));
  const onBase = held.map((asked) => new Map(asked.flatMap(({ path, name }) => (merged.get(name) === undefined ? [] : [[path, merged.get(name)?.toString("utf8") ?? null] as const]))));
  return reading.path({ onBase, added });
}

/** The value with each text in it cut at `daemon-text.ts#STATE_TEXT_CHARS`. */
function cut(value: unknown): unknown {
  if (typeof value === "string") return cutText(value);
  if (Array.isArray(value)) return value.map(cut);
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, each]) => [key, cut(each)]));
  return value;
}

/** The path as a client is sent it, each text of a record in it cut. */
export const pathSent = (path: WorkPath): WorkPath => cut(path) as WorkPath;
