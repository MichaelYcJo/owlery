// The release's settle: every work item's `decisions.md` read with the
// daemon's reader, the directories a settle keeps with the rows that keep
// each, and the decisions the release made without asking. This module
// removes no directory and runs no other tool: the removal stands in
// `settle-removal.ts`, which a person starts from the window and the daemon
// starts for a release whose repository's setting asks for it
// (`daemon-release-settle.ts`, issue #239), and reads a commit with
// `readCommit` below.
//
// A directory is kept while its record holds a `reversed` decision, a
// `returned` one whose step stands `left`, an `open`
// question, a stage's question with no ruling
// (`chain/stage-rulings.ts#unruledQuestions`), a step that files an issue and
// stands `left` (`kept-row-ends.ts`, which says which press ends each) or a block the reader
// refuses, and while its plan or its closing memo names a part of the work
// item still to merge (`plan-parts.ts`, issue #2010): a finding nobody filed
// stands in that step alone, the next part is built from those records, and a
// record that cannot be read is not a record with nothing open, and a
// `decisions.md`, a `frame/plan.md` or a `gaps.md` that stands and cannot be
// opened stops the reading. So does a link where a work item's directory
// stands, one of those files or a `threads/` that links to nothing, and a
// directory or one of those files that `HEAD` holds as a link where the
// working tree lacks the file: a record may stand behind each, so none is
// read as nothing. A notice of the reader is named and keeps nothing.
//
// The release's work items are the directories the working tree holds and no
// earlier release shipped, as `earlier-releases.ts` reads the earlier releases
// of `HEAD` (issue #1744), and those that an earlier release shipped with a
// part still to merge, or with another plan, and that name none now
// (`shippedWhole`). So the release of a work item's first part lists it, and
// the release that finishes it lists it again, judges it and waits for its
// directory.
//
// `readSettle` reads the working tree and asks git these things alone: the
// earlier releases, the directories they shipped with the plan and the memo
// of each that still stands, the subject of the commit that added each
// directory's `routing.md`, and each record `HEAD` holds that the working
// tree lacks. It writes nothing.
//
// `readCommit` reads a commit and nothing else, from git's objects alone, with
// no working tree: each work item's directory the commit holds, with the rows
// of its `decisions.md` and of its `frame/plan.md` that keep it, why its
// closing memo `gaps.md` keeps it as `closing-memo.ts#memoKeeps` reads it, and
// why any of the three cannot be read. `readSettledAt` reads through
// it whether the release the commit holds is settled, which is whether no
// directory of the release stands there that no row keeps (issue #1107,
// `frame/design.md` H2), and the removal reads through it what it removes
// (issue #139), a directory an earlier release shipped whole and that no row
// keeps now among them, so the two read one rule of what keeps a directory.
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FRAME_FOLDER, ROUNDS_FOLDER, roundNumber } from "./chain/record-names";
import { CLOSING_MEMO_FILE, type MemoReading, memoKeeps, openRowSays, readClosingMemo } from "./closing-memo";
import { unruledQuestions } from "./chain/stage-rulings";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord, type DecisionBlock, type DecisionKind, type DecisionRecord } from "./decision-record-text";
import { ROOT } from "../shared/protocol-repository";
import type { RowEnds } from "../shared/protocol-settle";
import { earlierReleases, gitPrinted, heldIn } from "./earlier-releases";
import { execGit } from "./bounded-git";
import { askEnds, decisionKeeps, memoRowEnds, planEnds, questionEnds, stepEnds, untilMended } from "./kept-row-ends";
import { PLAN_PATH, laterPartRows, planKeeps } from "./plan-parts";
import { opensWithMarker, rootOf } from "./records-place";
import { readRoundRecord } from "./round-record";
import { ANY_FINDING, type RoundFindings, findingsWithheld, lineTold, recordTold } from "./withheld-findings";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** One row that keeps a directory: of its `decisions.md`, a reversed decision, a returned one whose step the person has not marked taken, an open question, a stage's question with no ruling, a step that files an issue and that the person has not marked taken, or a refusal of the reader, at its 1-based line; or, with no line, of its plan or its closing memo, which `why` names, a part of the work item still to merge. A row of a decision holds the decision's id as `decision`, and no other row holds one. A row that a press ends otherwise, a returned decision's among them, holds that as `ends` (`kept-row-ends.ts`), and the words of a refusal, which no press ends, say what does. A row of a step, one of a refusal and one whose words name a finding of a review round hold as `posts` what a pull request's body says in the place of `why` (`shared/protocol-settle.ts#SettleRow`). */
export interface KeptRow {
  line: number | null;
  why: string;
  decision?: number;
  ends?: RowEnds;
  posts?: string;
}

/** A directory the settle keeps, relative to the folder, such as `agentory/threads/<id>`, with each row that keeps it. */
export interface KeptDirectory {
  directory: string;
  rows: KeptRow[];
}

/** A work item of the release, by its directory's name, with the pull request its `routing.md` came in by, the one of its first part where it merged in parts, and its decisions in the record's order, as the list, which may be public, gives them (`withheld-findings.ts#recordTold`). */
export interface ListedWorkItem {
  id: string;
  pullRequest: number | null;
  decisions: DecisionBlock[];
  /** Each block of its record the reader refuses, at its 1-based line with the reader's reason, which the list names and cannot list. */
  refused: { line: number; why: string }[];
}

/** What a settle reads of a folder's records. */
export interface SettleReading {
  /** The records root's name, or null where the folder holds none. */
  root: string | null;
  kept: KeptDirectory[];
  notices: { directory: string; line: number; why: string }[];
  /** The ref the release is read from: the one the person named, or the earlier release of the highest version (`earlier-releases.ts#EarlierReleases`), and null where no release stands before `HEAD` and every work item is the release's. */
  since: string | null;
  release: ListedWorkItem[];
}

/** The kinds of decision in the order the grammar gives them, which is the order the list counts them in. */
const KINDS: DecisionKind[] = ["route", "default", "scope", "answered", "chosen", "fold", "local"];

/** A pull request's number at the end of a commit's subject, as a squash merge writes it. */
const PULL_REQUEST = /\(#([1-9][0-9]*)\)$/;

/** Throws, naming the path, where what stands there is a link that leads to nothing; returns where nothing stands there at all. */
function nothingStands(folder: string, path: string): void {
  try {
    lstatSync(join(folder, path));
  } catch {
    return;
  }
  throw new Error(`${path} cannot be read: it is a link to nothing`);
}

/**
 * The names of the directories under `threads` in the folder, in order, or
 * none where nothing stands there. A link there, or a `threads` that links to
 * nothing, stops the reading, naming it: a work item's record may stand behind
 * it, so it is not read as nothing.
 */
function directoriesIn(folder: string, threads: string): string[] {
  let entries;
  try {
    entries = readdirSync(join(folder, threads), { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    nothingStands(folder, threads);
    return [];
  }
  const link = entries.find((entry) => entry.isSymbolicLink());
  if (link !== undefined) throw new Error(`${threads}/${link.name} is a link, and the settle reads a work item's directory only where one stands`);
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/** The file's text, or null where nothing stands at its path, as where a file stands in the place of its folder. A record that stands and cannot be read throws, naming it, and so does a link to nothing. */
function recordText(folder: string, path: string): string | null {
  try {
    return readFileSync(join(folder, path), "utf8");
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") {
      nothingStands(folder, path);
      return null;
    }
    throw new Error(`${path} cannot be read: ${code ?? String(error)}`);
  }
}

/** The findings of each round record a work item's directory holds under `rounds` in the working tree, and none where nothing stands there. A folder or a record that stands and cannot be read throws, as `recordText` does. */
function roundsIn(folder: string, rounds: string): RoundFindings[] {
  let files;
  try {
    files = readdirSync(join(folder, rounds));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT" && code !== "ENOTDIR") throw error;
    nothingStands(folder, rounds);
    return [];
  }
  return files.flatMap((file) => {
    const round = roundNumber(file);
    return round === null ? [] : [{ round, findings: readRoundRecord(recordText(folder, `${rounds}/${file}`) ?? "").findings }];
  });
}

/** The pull request the commit that added the file came in by, or null where its subject names none or no commit added it. */
async function pullRequestOf(folder: string, path: string): Promise<number | null> {
  const subject = (await gitPrinted(folder, ["log", "-1", "--diff-filter=A", "--format=%s", "--", path])).trim();
  const number = PULL_REQUEST.exec(subject)?.[1];
  return number === undefined ? null : Number(number);
}

/** The files of a work item's directory that say whether it is kept: its record of decisions, its closing memo and its plan. */
const READ_FILES = [RECORD_FILE, CLOSING_MEMO_FILE, PLAN_PATH] as const;
type ReadFile = (typeof READ_FILES)[number];

/** What a commit holds under `threads`: each of the files the settle reads, by its directory's name, as the object git names, and what the commit holds as a link there, each by its path from `threads`: a directory, one of those files, and the folder the plan stands in. */
interface HeldAt {
  files: Readonly<Record<ReadFile, Map<string, string>>>;
  links: Set<string>;
}

/** What the commit, `HEAD` by default, holds under `threads`. */
async function headOf(folder: string, threads: string, commit = "HEAD"): Promise<HeldAt> {
  const files = { [RECORD_FILE]: new Map<string, string>(), [CLOSING_MEMO_FILE]: new Map<string, string>(), [PLAN_PATH]: new Map<string, string>() };
  const links = new Set<string>();
  for (const entry of (await gitPrinted(folder, ["ls-tree", "-r", "-z", commit, "--", `${threads}/`])).split("\0")) {
    const match = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t(.*)$/s.exec(entry);
    if (match === null) continue;
    const [, mode, object, path] = match as unknown as [string, string, string, string];
    const [id, ...within] = path.slice(threads.length + 1).split("/");
    if (id === undefined) continue;
    const inside = within.join("/");
    const file = READ_FILES.find((each) => each === inside);
    if (mode === "120000" && (file !== undefined || inside === "" || inside === FRAME_FOLDER)) links.add([id, ...within].join("/"));
    else if (file !== undefined) files[file].set(id, object);
  }
  return { files, links };
}

/** The path the commit holds as a link in the place of a work item's file, the file's own or the folder it stands in, from `threads`, or null where neither is a link. */
const linkAt = ({ links }: HeldAt, id: string, file: ReadFile): string | null => [`${id}/${file}`, ...(file === PLAN_PATH ? [`${id}/${FRAME_FOLDER}`] : [])].find((path) => links.has(path)) ?? null;

/** A tree of an earlier release that holds directories the reading still finds: its commit, those directories' names, and the files it holds. */
interface ShippedIn {
  tree: string;
  ids: Set<string>;
  held: HeldAt;
}

/** The trees of the earlier releases that hold one of the directories `ids`, each with the ones it holds. */
async function shippedIn(folder: string, trees: readonly string[], threads: string, ids: ReadonlySet<string>): Promise<ShippedIn[]> {
  const found: ShippedIn[] = [];
  for (const tree of trees) {
    const shipped = new Set([...(await heldIn(folder, [tree], threads))].map((path) => path.slice(threads.length + 1)).filter((id) => ids.has(id)));
    if (shipped.size > 0) found.push({ tree, ids: shipped, held: await headOf(folder, threads, tree) });
  }
  return found;
}

/**
 * Whether an earlier release shipped the work item whole, so no later one
 * lists it, judges it or waits for its directory (`frame/design.md` H4 of
 * #2010): one of the trees that hold the directory holds it with `plan`,
 * the object of the plan the commit read holds or undefined where it holds
 * none, and with no part still to merge named in that plan or in the tree's
 * closing memo (`plan-parts.ts`). A plan that changed since may have taken a
 * phase that tree never held. A link there names no part, as no file of the
 * tree does. `textOf` gives an object's text, and throws with why where git
 * cannot read it: a memo not read is no memo that names no part.
 */
async function shippedWhole(shipped: readonly ShippedIn[], id: string, plan: string | undefined, textOf: (object: string) => string | Promise<string>): Promise<boolean> {
  for (const { tree, ids, held } of shipped) {
    if (!ids.has(id) || held.files[PLAN_PATH].get(id) !== plan) continue;
    const text = async (file: ReadFile): Promise<string> => {
      const object = held.files[file].get(id);
      try {
        return object === undefined ? "" : await textOf(object);
      } catch (error) {
        throw new Error(`${id}/${file} of the earlier release's commit ${tree} cannot be read: ${(error as Error).message}`);
      }
    };
    if (planKeeps(await text(PLAN_PATH)) === null && laterPartRows(await text(CLOSING_MEMO_FILE)).length === 0) return true;
  }
  return false;
}

/**
 * Each row of the record that keeps its directory, in the record's order. The
 * body of a settle's pull request shows them, and no round of the work item
 * is read for it, so a row whose words name any finding of a review round
 * holds as `posts` the words it has once every finding gives way: its
 * decision or its question is still named by its id and its line.
 */
function rowsOf(got: DecisionRecord): KeptRow[] {
  const told = rowsIn(recordTold(got, ANY_FINDING));
  return rowsIn(got).map((row, at) => posting(row, told[at]?.why ?? ""));
}

/** The row with `posts`, what a pull request's body says in its place, where that is other words than its own and the row holds none yet. */
function posting(row: KeptRow, posts: string): KeptRow {
  return row.posts !== undefined || posts === row.why ? row : { ...row, posts };
}

/** The rows of `rowsOf` in the words of the record given. */
function rowsIn(got: DecisionRecord): KeptRow[] {
  const rows: (KeptRow & { line: number })[] = [];
  for (const decision of got.decisions) {
    const { id, state } = decision;
    const keeps = decisionKeeps(decision, got.steps);
    if (keeps === null || state.is === "decided") continue;
    const became = state.is === "returned" ? `is reversed, and the fix pass did not carry that out; decided: ${decision.decided}; reversal: ${state.message}; why not: ${state.why}` : `is reversed; decided: ${decision.decided}; reversal: ${state.message}`;
    rows.push({ line: decision.line, why: `decision ${id} ${became}`, decision: id, ...keeps });
  }
  for (const question of got.questions) {
    const ends = questionEnds(question);
    if (ends !== null) rows.push({ line: question.line, why: `question ${question.id} is open; asks: ${question.asks}`, ends });
  }
  for (const question of unruledQuestions(got)) rows.push({ line: question.line, why: `question ${question.id}, which a stage asked, has no ruling; asks: ${question.asks}`, ends: askEnds(question) });
  for (const step of got.steps) {
    const says = `step ${step.id}, which files an issue, is not marked taken`;
    const ends = stepEnds(step);
    if (ends !== null) rows.push({ line: step.line, why: `${says}; does: ${step.does}`, ends, posts: says });
  }
  // The reader's reason quotes the line, which may be one of a finding's step.
  for (const refusal of got.refusals) rows.push({ line: refusal.line, why: untilMended(`the reader refuses the line: ${refusal.why}`, RECORD_FILE), posts: untilMended("the reader refuses the line", RECORD_FILE) });
  return rows.sort((a, b) => a.line - b.line);
}

/** Each row that keeps a directory for its closing memo's sake, as the settle's plan and its command show it: an open row with what ends it, and otherwise each reason `closing-memo.ts#memoKeeps` gives of a memo that does not read, with the words of what ends that, and what a pull request's body says in the place of one that names a finding of a review round (`rowsOf`). */
export function memoRows(memo: MemoReading): KeptRow[] {
  if (memo.is !== "rows") return memoKeeps(memo).map((why) => posting({ line: null, why: untilMended(why, CLOSING_MEMO_FILE) }, untilMended(lineTold(why, ANY_FINDING), CLOSING_MEMO_FILE)));
  return memo.rows.flatMap((row) => {
    const ends = memoRowEnds(row);
    return ends === null ? [] : [posting({ line: null, why: openRowSays(row), ends }, openRowSays({ ...row, item: lineTold(row.item, ANY_FINDING), answerer: lineTold(row.answerer, ANY_FINDING) }))];
  });
}

/** The row that keeps a directory for its plan's sake (`plan-parts.ts#planKeeps`), with what ends it, or none where the plan names no part still to merge. */
function planRows(plan: string | null): KeptRow[] {
  const why = plan === null ? null : planKeeps(plan);
  const ends = plan === null ? null : planEnds(plan);
  return why === null || ends === null ? [] : [{ line: null, why, ends }];
}

/**
 * What a settle reads of the folder's records: each directory under
 * `<root>/threads/` in the working tree, committed or not, read with the
 * daemon's reader. Of a closing memo it names the open rows on a later part
 * of the work item alone, which the window's settle names with every other
 * reason a memo gives. Where the working tree lacks a file that `HEAD` holds,
 * as a settle that removed a directory and was stopped before its commit
 * leaves it, the file `HEAD` holds decides whether the directory is kept and
 * whether a part of its work item is still to merge, and nothing else.
 * `since` names the previous release, whose tree alone then says what shipped
 * before; by default the trees of the earlier releases of `HEAD` do
 * (`earlier-releases.ts`). The release's work items are the directories none
 * of those trees holds, and those that each tree that holds them holds with a
 * part still to merge, or with another plan than `HEAD`'s, and that name none
 * now (`shippedWhole`). Throws where
 * git cannot read `since`, the earlier releases or `HEAD`, and where a file it
 * reads stands and cannot be read.
 */
export async function readSettle(folder: string, since?: string): Promise<SettleReading> {
  const root = rootOf(folder);
  if (root === null) return { root, kept: [], notices: [], since: since ?? null, release: [] };
  const threads = `${root}/threads`;
  const earlier = since === undefined ? await earlierReleases(folder) : { since, trees: [since] };
  const standing = directoriesIn(folder, threads);
  const shipped = await shippedIn(folder, earlier.trees, threads, new Set(standing));
  const head = await headOf(folder, threads);

  const kept: KeptDirectory[] = [];
  const notices: SettleReading["notices"] = [];
  const release: ListedWorkItem[] = [];
  const blob = (object: string): Promise<string> => gitPrinted(folder, ["cat-file", "blob", object]);
  /** The text of a file `HEAD` holds of a directory whose file the working tree lacks, or null where it holds none. */
  const atHead = async (id: string, file: ReadFile): Promise<string | null> => {
    const link = head.links.has(id) ? id : linkAt(head, id, file);
    if (link !== null) throw new Error(`${threads}/${link} is a link in HEAD, and the settle reads a record only where one stands`);
    const object = head.files[file].get(id);
    return object === undefined ? null : blob(object);
  };
  const stands = new Set(standing);
  for (const id of new Set([...standing, ...READ_FILES.flatMap((file) => [...head.files[file].keys()]), ...[...head.links].map((link) => link.split("/")[0] ?? link)])) {
    const directory = `${threads}/${id}`;
    const inTree = (file: ReadFile): string | null => (stands.has(id) ? recordText(folder, `${directory}/${file}`) : null);
    const text = inTree(RECORD_FILE);
    const got = readDecisionRecord(text ?? "");
    const parts = [...planRows(inTree(PLAN_PATH) ?? (await atHead(id, PLAN_PATH))), ...memoRows({ is: "rows", rows: laterPartRows(inTree(CLOSING_MEMO_FILE) ?? (await atHead(id, CLOSING_MEMO_FILE)) ?? "") })];
    const rows = [...rowsOf(text === null ? readDecisionRecord((await atHead(id, RECORD_FILE)) ?? "") : got), ...parts];
    if (rows.length > 0) kept.push({ directory, rows });
    for (const notice of got.notices) notices.push({ directory, ...notice });
    if (!stands.has(id)) continue;
    if (!shipped.some(({ ids }) => ids.has(id)) || (parts.length === 0 && !(await shippedWhole(shipped, id, head.files[PLAN_PATH].get(id), blob)))) {
      const refused = got.refusals.map((refusal) => ({ line: refusal.line, why: `the reader refuses the line: ${refusal.why}` }));
      release.push({ id, pullRequest: await pullRequestOf(folder, `${directory}/routing.md`), decisions: recordTold(got, findingsWithheld(got.decisions, roundsIn(folder, `${directory}/${ROUNDS_FOLDER}`))).decisions, refused });
    }
  }
  kept.sort((a, b) => (a.directory < b.directory ? -1 : a.directory > b.directory ? 1 : 0));
  return { root, kept, notices, since: earlier.since, release };
}

/** A directory the commit holds that the settle would remove, or that the reader cannot read: `why` is the reader's reason where it cannot, and null where the directory reads and no row keeps it. */
export interface UnsettledDirectory {
  directory: string;
  why: string | null;
}

/** What a commit holds of the release's work, as `readSettledAt` reads it. */
export interface SettledReading {
  /** The commit's full id. */
  commit: string;
  /** The records root's name, or null where the commit holds none. */
  root: string | null;
  /** The earlier release of the commit of the highest version (`earlier-releases.ts#EarlierReleases`), or null where none stands. */
  since: string | null;
  /** Each directory of the release under `<root>/threads/` at the commit that no row keeps, in the order git lists them, one whose last part merged into this release among them. The commit's records read settled where none stands, and the close also reads the version files there (`release-close.ts#closeOwed`, #1698's `frame/design.md` H5). */
  unsettled: UnsettledDirectory[];
}

/** The modes a file of a tree holds that git can read as a file, which a link and a submodule do not. */
const FILE_MODES = ["100644", "100755"];

/** The entry of a tree that holds that path at the commit, as `git ls-tree` gives it, or null where none stands. */
async function entryAt(folder: string, commit: string, path: string): Promise<{ mode: string; object: string } | null> {
  const match = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t/.exec((await gitPrinted(folder, ["ls-tree", "-z", commit, "--", path])).split("\0")[0] ?? "");
  return match === null ? null : { mode: match[1] as string, object: match[2] as string };
}

/** A work item's directory as a commit holds it under the records root's `threads/`, read with the settle's rule. */
export interface DirectoryAt {
  /** Its path from the repository's top, such as `agentory/threads/<id>`, or `agentory/threads` itself where the commit holds that as a link. */
  directory: string;
  /** Why the reader cannot read it, or null where it reads: a directory that is a link, and one whose `decisions.md`, `gaps.md` or `frame/plan.md` is a link, stands in a `frame` that is one, or is a file git cannot read, each give the reader's reason, each file's in that order. */
  unread: string | null;
  /** Each row of its `decisions.md` that keeps it, in the record's order, and then the row of its plan where that names a part still to merge (`plan-parts.ts#planKeeps`); none where it is a link, and none of a file that is unread, is not there or holds no such row. */
  rows: KeptRow[];
  /** Why its `gaps.md` keeps it, as `closing-memo.ts#memoKeeps` gives it: each open row, in the memo's order, or each reason the memo does not read, is of the form before this one or holds no block; none where it is a link, its memo is unread, it holds no memo, or its memo reads with no open row. */
  gaps: string[];
  /** How its `gaps.md` reads (`closing-memo.ts#readClosingMemo`), which the settle's judgment hands the settler; null where it is a link, holds no memo, or its memo is a link or a file git cannot read, which `unread` then names. */
  memo: MemoReading | null;
  /** Whether its plan or its closing memo names a part of the work item still to merge (`plan-parts.ts`), so the settle's judgment leaves it to the release that finishes it. */
  unfinished: boolean;
}

/** What `readCommit` reads of a commit. */
export interface CommitReading {
  /** The commit's full id. */
  commit: string;
  /** The records root's name, or null where the commit holds none. */
  root: string | null;
  /** The earlier release of the commit of the highest version (`earlier-releases.ts#EarlierReleases`), or null where none stands or the commit holds no records root. */
  since: string | null;
  /** The commits whose trees hold what the earlier releases shipped (`earlier-releases.ts#EarlierReleases`), none where `since` is null. */
  earlier: string[];
  /** Each directory under `<root>/threads/` at the commit, in the order git lists them; where `readCommit` was asked to leave them out, without those an earlier release shipped whole and without those whose plan and memo stand as an earlier release shipped them, unfinished ones among them. An entry there that is no directory and no link, a file among them, is none. */
  directories: DirectoryAt[];
  /** The paths of those of `directories` that an earlier release shipped, and none shipped whole; none where `readCommit` read every directory, whichever release shipped it. */
  continued: Set<string>;
}

/**
 * Each work item's directory the commit holds under the records root's
 * `threads/`, read from git's objects alone with the settle's rule: the rows
 * of `rowsOf` of its `decisions.md`, the row of its `frame/plan.md`
 * (`plan-parts.ts#planKeeps`) and the reasons of
 * `closing-memo.ts#memoKeeps` of its `gaps.md` that keep it, and the reader's
 * reason where one of the three cannot be read.
 * Where the commit holds no records root, it holds no directory. With
 * `released` false, each directory an earlier release of the commit
 * (`earlier-releases.ts`) shipped whole is left out (`shippedWhole`), and one
 * whose plan and memo stand as such a release shipped them is left out with
 * its files not read, since it names a part now where it named one then.
 * Each git is waited for with the daemon's thread free. One
 * `git cat-file --batch` reads every record, memo and plan;
 * where git itself ends that batch, each is read alone, with room for as much
 * as the batch. A
 * file whose object git cannot read, one its store lacks or holds corrupt
 * among them, or holds as no file, is unread, naming the object; where it
 * was read alone, also with git's words where git printed any, and otherwise
 * with the message of the read's error, as for a read that ended with no
 * exit code. Throws where git cannot read the commit, its earlier releases,
 * or the memo that says whether one of them shipped a directory whole, with
 * what git said, and where a git reached its limit or the daemon's stop ended
 * it, which leaves what stands there unknown, with the sentence that says so.
 * It reads no working tree and writes nothing.
 */
export async function readCommit(folder: string, revision: string, released = true): Promise<CommitReading> {
  const commit = (await gitPrinted(folder, ["rev-parse", "--verify", `${revision}^{commit}`])).trim();
  const readme = await entryAt(folder, commit, `${ROOT}/README.md`);
  if (readme === null || !FILE_MODES.includes(readme.mode) || !opensWithMarker(await gitPrinted(folder, ["cat-file", "blob", readme.object]))) return { commit, root: null, since: null, earlier: [], directories: [], continued: new Set() };
  const threads = `${ROOT}/threads`;
  const { since, trees } = await earlierReleases(folder, commit);
  const reading = (directories: DirectoryAt[], continued = new Set<string>()): CommitReading => ({ commit, root: ROOT, since, earlier: trees, directories, continued });
  const place = await entryAt(folder, commit, threads);
  if (place?.mode === "120000") return reading([{ directory: threads, unread: `${threads} is a link, and the settle reads work items' directories only where one stands`, rows: [], gaps: [], memo: null, unfinished: false }]);
  const head = await headOf(folder, threads, commit);
  const standing: { mode: string; directory: string; id: string }[] = [];
  for (const entry of (await gitPrinted(folder, ["ls-tree", "-z", commit, "--", `${threads}/`])).split("\0")) {
    const match = /^([0-7]{6}) [a-z]+ [0-9a-f]+\t(.*)$/s.exec(entry);
    if (match === null) continue;
    const [, mode, directory] = match as unknown as [string, string, string];
    if (mode !== "040000" && mode !== "120000") continue;
    standing.push({ mode, directory, id: directory.slice(threads.length + 1) });
  }
  const shipped = await shippedIn(folder, released ? [] : trees, threads, new Set(standing.map(({ id }) => id)));
  /** The files that say whether a part of a work item is still to merge. */
  const naming = [CLOSING_MEMO_FILE, PLAN_PATH] as const;
  const entries = standing.filter(({ id }) => !shipped.some(({ ids, held }) => ids.has(id) && naming.every((file) => held.files[file].get(id) === head.files[file].get(id))));
  // One git prints every record, every closing memo and every plan, and the memos the earlier releases shipped, as "<object> <type> <size>\n<bytes>\n" for each object on its input in their order, and "<object> missing\n" for one the store lacks or whose head it cannot read. Git ends the whole batch, exiting other than 0, at an object whose head it reads and whose bytes it cannot, as a truncated loose object does; each object is then read alone, awaited one at a time, so that record keeps its directory with git's words and every other one still reads.
  const objects = [...new Set(entries.flatMap(({ id }) => [...READ_FILES.map((file) => head.files[file].get(id)), ...shipped.map(({ held }) => held.files[CLOSING_MEMO_FILE].get(id))].filter((object) => object !== undefined)))];
  const printed =
    objects.length === 0
      ? Buffer.alloc(0)
      : await new Promise<Buffer | null>((resolve, reject) => {
          execGit(["cat-file", "--batch"], { cwd: folder, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES, input: `${objects.join("\n")}\n` }, (error, stdout) => (error?.ended === true ? reject(error) : resolve(error ? null : stdout)));
        });
  /** Each object's text where git holds it as a file, and otherwise why it is no record. */
  const texts = new Map<string, string>();
  const why = new Map<string, string>();
  if (printed === null) {
    for (const object of objects) {
      // With the batch's own room, so a record the batch reads whole reads alone too; and every failure, an exit with no code among them, is this object's reason alone.
      const one = await new Promise<{ text: string } | { said: string }>((resolve, reject) => {
        execGit(["cat-file", "blob", object], { cwd: folder, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) =>
          error?.ended === true ? reject(error) : resolve(error ? { said: stderr.toString("utf8").trim() || error.message.trim() } : { text: stdout.toString("utf8") }),
        );
      });
      if ("text" in one) texts.set(object, one.text);
      else why.set(object, `git cannot read its object ${object}${one.said === "" ? "" : `: ${one.said}`}`);
    }
  } else {
    let at = 0;
    for (const object of objects) {
      const end = printed.indexOf(10, at);
      const [, type = "", size = ""] = printed.subarray(at, end).toString("utf8").split(" ");
      at = end + 1;
      if (!/^\d+$/u.test(size)) {
        why.set(object, `git cannot read its object ${object}`);
        continue;
      }
      if (type === "blob") texts.set(object, printed.subarray(at, at + Number(size)).toString("utf8"));
      else why.set(object, `git holds ${object} there as a ${type}, not a file`);
      at += Number(size) + 1;
    }
  }
  const directories: DirectoryAt[] = [];
  const continued = new Set<string>();
  const readBack = (object: string): string => {
    const text = texts.get(object);
    if (text === undefined) throw new Error(why.get(object) ?? `git cannot read its object ${object}`);
    return text;
  };
  for (const { mode, directory, id } of entries) {
    if (await shippedWhole(shipped, id, head.files[PLAN_PATH].get(id), readBack)) continue;
    if (shipped.some(({ ids }) => ids.has(id))) continued.add(directory);
    if (mode === "120000") {
      directories.push({ directory, unread: `${directory} is a link, and the settle reads a work item's directory only where one stands`, rows: [], gaps: [], memo: null, unfinished: false });
      continue;
    }
    const unread: string[] = [];
    /** The text of the file the directory holds by that name, or null where it holds none or the file is unread, which names why. */
    const textOf = (file: ReadFile, what: string): string | null => {
      const link = linkAt(head, id, file);
      const object = head.files[file].get(id);
      if (link !== null) unread.push(`${threads}/${link} is a link, and the settle reads ${what} only where one stands`);
      else if (object !== undefined && texts.has(object)) return texts.get(object) ?? null;
      else if (object !== undefined) unread.push(`${directory}/${file} cannot be read: ${why.get(object) ?? ""}`);
      return null;
    };
    const record = textOf(RECORD_FILE, "a record");
    const memoText = textOf(CLOSING_MEMO_FILE, "a closing memo");
    const plan = planRows(textOf(PLAN_PATH, "a plan"));
    const memo = memoText === null ? null : readClosingMemo(memoText);
    directories.push({
      directory,
      unread: unread.length === 0 ? null : unread.join("; "),
      rows: [...(record === null ? [] : rowsOf(readDecisionRecord(record))), ...plan],
      gaps: memo === null ? [] : memoKeeps(memo),
      memo,
      unfinished: plan.length > 0 || laterPartRows(memoText ?? "").length > 0,
    });
  }
  return reading(directories, continued);
}

/**
 * Whether the records of the release the commit holds are settled (issue
 * #1107, `frame/design.md` H2), the part of settled that is no version file
 * (#1698's `frame/design.md` H5, `release-close.ts#closeOwed`), read from
 * git's objects alone through `readCommit`: no directory stands
 * under the records root's `threads/` at the commit that no earlier release
 * of the commit shipped whole, other than a directory a
 * settle keeps, one whose `decisions.md` holds a row of `rowsOf`, whose plan
 * names a part still to merge (`plan-parts.ts#planKeeps`) or whose
 * `gaps.md` gives a reason of `closing-memo.ts#memoKeeps`. Where the commit holds no records
 * root, it reads settled. A directory that is a link, and one of whose three
 * files one is a link or a file git cannot read, is
 * unsettled where no row keeps it, with the reader's reason. Throws where
 * git cannot read the commit or its earlier releases, with what git said. It reads no
 * working tree and writes nothing.
 */
export async function readSettledAt(folder: string, revision: string): Promise<SettledReading> {
  const { commit, root, since, directories } = await readCommit(folder, revision, false);
  // A directory the reader cannot read holds no row, so it is named too, with the reader's reason.
  const unsettled = directories.filter((directory) => directory.rows.length === 0 && directory.gaps.length === 0).map(({ directory, unread }) => ({ directory, why: unread }));
  return { commit, root, since, unsettled };
}

const counted = (count: number, word: string): string => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Each block of the release's records the reader refuses, as `<record>:<line>` with the reader's reason, in the order of the directories and the lines. */
function refusedIn(reading: SettleReading): { at: string; why: string }[] {
  return reading.release.flatMap((item) => item.refused.map((row) => ({ at: `${reading.root}/threads/${item.id}/${RECORD_FILE}:${row.line}`, why: row.why })));
}

/** A run of backticks to the next run of the same length, as the Markdown specifications read a code span, or one character they read as markup. */
const MARKUP = /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)|[\\`*_[\]<>&~|#]/g;

/** A record's value as Markdown that shows what the record holds: its code spans as they stand, and each other markup character escaped with a backslash. */
function literal(value: string): string {
  return value.replace(MARKUP, (match: string, ticks: string | undefined) => (ticks === undefined ? `\\${match}` : match));
}

/** The text as one Markdown code span, its fence a run of backticks longer than any it holds, padded with a space where it opens or ends with one. */
function code(text: string): string {
  const fence = "`".repeat(Math.max(0, ...[...text.matchAll(/`+/g)].map((run) => run[0].length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

/** A decision's state as the list gives it: its word, with the person's message where it holds one. */
function stateOf(decision: DecisionBlock): string {
  const state = decision.state;
  if (state.is === "decided") return "`decided`";
  const word = state.is === "applied" ? `applied ${state.commit}` : state.is === "carried" ? `carried ${state.home}` : state.is;
  return `${code(word)}: ${literal(state.message)}`;
}

/**
 * The release's decisions made without asking, as Markdown for the release's
 * pull request and its note: one line per kind that occurs, counting its
 * decisions and those the person reversed, and a line counting and naming
 * each block of the release the reader refuses, which the list cannot list;
 * then each work item that holds a decision, in the order of the directories'
 * names.
 */
export function listMarkdown(reading: SettleReading): string {
  const items = reading.release.filter((item) => item.decisions.length > 0);
  const refused = refusedIn(reading);
  if (items.length === 0 && refused.length === 0) return "No decision was made without asking in this release.\n";
  const all = items.flatMap((item) => item.decisions);
  const lines: string[] = [];
  for (const kind of KINDS) {
    const of = all.filter((decision) => decision.kind === kind);
    if (of.length === 0) continue;
    lines.push(`- \`${kind}\`: ${counted(of.length, "decision")}, ${of.filter((decision) => decision.state.is !== "decided").length} reversed by the person`);
  }
  if (refused.length > 0) lines.push(`- Not listed: ${counted(refused.length, "block")} the reader cannot read (${refused.map((block) => code(block.at)).join(", ")})`);
  for (const item of items) {
    lines.push("", `### ${literal(item.id)}${item.pullRequest === null ? "" : ` (#${item.pullRequest})`}`, "");
    for (const decision of item.decisions) {
      lines.push(`- Decision ${decision.id}, \`${decision.kind}\`: ${literal(decision.decided)}`, `  - Grounds: ${literal(decision.grounds)}`);
      if (decision.by !== null) lines.push(`  - By: ${literal(decision.by)}`);
      lines.push(`  - State: ${stateOf(decision)}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

/** Where the command prints. */
export interface Printer {
  out: (text: string) => void;
  err: (text: string) => void;
}

const USAGE = "usage: settle [--list] [--since <ref>]";

/**
 * The command `pnpm --filter @owlery/desktop run settle`, run in `cwd`, which
 * reads the repository whose top git names there. With no flag it prints each
 * kept directory with its rows, one for a part of the work item still to merge among them, each notice, and then the list, and exits 1
 * where it keeps a directory and 0 where it keeps none. `--list` prints the
 * list alone, names on the error stream each block of the release the reader
 * refuses, and exits 1 where it names one and 0 otherwise. `--since <ref>`
 * names the previous release. A flag it does not know, `--apply` among them,
 * is refused with its usage. It exits 2 where it cannot read or do what it
 * was asked to.
 */
export async function command(args: readonly string[], cwd: string, print: Printer): Promise<number> {
  let list = false;
  let since: string | undefined;
  let wrong: string | null = null;
  for (let at = 0; at < args.length && wrong === null; at += 1) {
    const arg = args[at];
    const next = args[at + 1];
    const ref = next !== undefined && !next.startsWith("--") ? next : undefined;
    if (arg === "--list") list = true;
    else if (arg === "--since" && ref === undefined) wrong = `${arg} names no ref`;
    else if (arg === "--since") {
      since = ref;
      at += 1;
    } else wrong = `settle does not know \`${arg}\``;
  }
  if (wrong !== null) {
    print.err(`${wrong}\n${USAGE}\n`);
    return 2;
  }
  let reading: SettleReading;
  try {
    reading = await readSettle((await gitPrinted(cwd, ["rev-parse", "--show-toplevel"])).trim(), since);
  } catch (error) {
    print.err(`settle: ${(error as Error).message}\n`);
    return 2;
  }
  if (list) {
    const refused = refusedIn(reading);
    for (const block of refused) print.err(`settle: not listed ${block.at}: ${block.why}\n`);
    print.out(listMarkdown(reading));
    return refused.length === 0 ? 0 : 1;
  }
  const lines: string[] = [];
  if (reading.root === null) lines.push("The repository holds no records root.");
  for (const kept of reading.kept) {
    lines.push(`kept ${kept.directory}/`);
    for (const row of kept.rows) lines.push(`  ${kept.directory}/${row.line === null ? "" : `${RECORD_FILE}:${row.line}`}: ${row.why}`);
  }
  for (const notice of reading.notices) lines.push(`notice ${notice.directory}/${RECORD_FILE}:${notice.line}: ${notice.why}`);
  const count = reading.kept.length;
  lines.push(count === 0 ? "Kept no directory." : `Kept ${count} ${count === 1 ? "directory" : "directories"} with an open row.`);
  lines.push("", reading.since === null ? "The release's work items are every work item: no release tag shares a commit with HEAD." : `The release's work items are those that no release up to ${reading.since} shipped, and those that shipped with a part still to merge, or with another plan, and name no such part now.`, "");
  print.out(`${lines.join("\n")}\n${listMarkdown(reading)}`);
  return reading.kept.length === 0 ? 0 : 1;
}
