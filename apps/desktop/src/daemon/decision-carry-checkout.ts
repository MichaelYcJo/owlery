// The carry of a reversed decision in a checkout: a repository's main checkout
// (issue #139), or the worktree of a merged work item whose merged commit
// does not hold the reversal, or may not hold it (issue #1842), which `carry-place.ts` chooses. It
// holds the read of the decision's record at the commit the checkout stands
// at, what blocks a carry there, and the commit that writes the decision's
// state as `carried #<number>`. The commit is made as every commit of
// Owlery's on a branch is (`worktree-stands.ts#commitPaths`): that record
// alone, with the person's git identity and the repository's hooks, under the
// daemon's bounds, and nothing is pushed. What blocks a carry, the draft and
// the sentences are `decision-carry.ts`'s. No `gh` is called here: the caller
// calls `checkCarry` before it reaches GitHub, and `writeCarried`, which
// checks again, once it has the issue's number.
import { isUtf8 } from "node:buffer";
import { chmodSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Carry, CarryDraft } from "../shared/protocol-carry";
import { ROOT } from "../shared/protocol-repository";
import type { CommitBounds } from "./bounded-git";
import { type MergedWithout, NOT_COMMITTED_SAYS, NO_IDENTITY_SAYS, WORD_OWED_SAYS, carryDraft, carryHome, carrySubject, whyNotHere, whyNotThis } from "./decision-carry";
import { RECORD_FILE, changedRecord } from "./decision-record";
import { type DecisionBlock, decisionLines, owedWords, readDecisionRecord, withCarried } from "./decision-record-text";
import { writeRecordFile } from "./record-writer";
import { git } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { SETTLE_TRAILER } from "./settle-removal";
import { commitPaths, standsAt } from "./worktree-stands";

/** What a carry in a work item's worktree has that one in a main checkout does not: the branch its commit lands on, its commit's trailer, why a person's hand act is held in the work item now or null, and what the merged commit says of the reversal. */
export interface InWorktree {
  branch: string;
  trailer: string;
  held: () => string | null;
  merged: MergedWithout;
}

/** The commit the checkout stands at, the branch it stands on or null, and what is under way there or null. It throws git's words where the checkout has no commit or cannot be read. */
async function standing(folder: string): Promise<{ commit: string; branch: string | null; under: string | null }> {
  const stands = await standsAt(folder);
  if (stands !== null) return { commit: stands.head, branch: stands.short, under: stands.under };
  const head = await git(folder, ["rev-parse", "--verify", "HEAD^{commit}"]);
  throw new Error(head.stderr.trim() || `git could not say where ${folder} stands`);
}

/** The path of the record of a work item's directory, given as the settle's plan names one. It throws where the text names no such directory, since a client sent it and the path is written to. */
function recordPath(directory: string): string {
  const [root, threads, name = "", ...deeper] = directory.split("/");
  if (root !== ROOT || threads !== "threads" || ["", ".", ".."].includes(name) || deeper.length > 0) throw new Error(`${directory} is no work item's directory`);
  return `${directory}/${RECORD_FILE}`;
}

/** The text of the record the commit holds at that path, as a file and no link, or null where the commit holds none. It throws git's words where git fails, a commit the clone does not hold among them. */
export async function recordIn(folder: string, commit: string, path: string): Promise<string | null> {
  const listed = await git(folder, ["ls-tree", "-z", commit, "--", path]);
  if (listed.code !== 0) throw new Error(listed.stderr.trim() || `git could not list ${path}`);
  if (!/^100(?:644|755) blob /u.test(listed.stdout)) return null;
  const blob = await git(folder, ["cat-file", "blob", `${commit}:${path}`]);
  if (blob.code !== 0) throw new Error(blob.stderr.trim() || `git could not read ${path}`);
  return blob.stdout;
}

/** The text `recordIn` gives. It throws where the commit holds none. */
async function recordAt(folder: string, commit: string, path: string): Promise<string> {
  const text = await recordIn(folder, commit, path);
  if (text === null) throw new Error(`The commit ${commit} holds no file at ${path}.`);
  return text;
}

/** Whether the record in a work item's worktree holds a word of the person's that the record at its commit does not, null where the commit holds none, which Owlery commits itself (`decision-record-text.ts#owedWords`). A record that cannot be read owes none. */
function owesWord(folder: string, path: string, committed: string | null): boolean {
  try {
    const written = repositoryFileText(join(folder, path));
    return written !== null && Object.values(owedWords(committed, written)).some((ids: number[]) => ids.length > 0);
  } catch {
    return false;
  }
}

/** The decision of that id the record's text holds. It throws where the reader returns none. */
function decisionIn(text: string, path: string, id: number): DecisionBlock {
  const decision = readDecisionRecord(text).decisions.find((each) => each.id === id);
  if (decision === undefined) throw new Error(`The commit this checkout stands at holds no decision ${String(id)} that Owlery's reader reads in ${path}.`);
  return decision;
}

/** The path as git takes it for itself and no pattern, as `settle-removal.ts` hands git a directory. */
const literal = (path: string): string => `:(literal)${path}`;

/** The change a carry makes to the record in the checkout, made and not written, with the text that stands. It throws where the file cannot be read as the write reads it, and where it holds a byte that is no UTF-8, which a write of its text would change. */
function change(folder: string, path: string, decision: number, home: string): { before: string; after: string } {
  const file = join(folder, path);
  const { before, after } = changedRecord(dirname(file), (text) => withCarried(text, decision, home));
  if (before === null) throw new Error(`No file stands at ${path} in the checkout.`);
  if (!isUtf8(readFileSync(file))) throw new Error(`${path} holds bytes that are no UTF-8, which Owlery cannot write back as they stand.`);
  return { before, after };
}

/** Why that decision, as the commit holds it, cannot be carried in the checkout, or null. */
async function whyNot(folder: string, path: string, decision: DecisionBlock): Promise<string | null> {
  const status = await git(folder, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all", "--", literal(path)]);
  if (status.code !== 0) throw new Error(status.stderr.trim() || "git could not say how the checkout differs from its commit");
  const why = whyNotThis(path, status.stdout !== "", decision);
  if (why !== null) return why;
  // Git answers both identities of a commit as `git commit` takes them, and fails where it would.
  for (const identity of ["GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"]) if ((await git(folder, ["var", identity])).code !== 0) return NO_IDENTITY_SAYS;
  try {
    // The change is made once and not written, so a file the write would refuse, one git was told not to compare among them, is refused before an issue is opened.
    change(folder, path, decision.id, carryHome(1));
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/**
 * The draft of the issue a decision is carried to, read from the record as
 * the commit the checkout stands at holds it, with why the carry cannot
 * now be made where it cannot. Nothing is written. It reads no remote, so
 * its `repository` is null, which the caller fills. It throws where the
 * checkout, the commit or the record cannot be read, and where the record
 * holds no such decision, but in a work item's worktree where the branch, a
 * commit of the person's word or a session is waited for: what is waited for
 * can bring the decision, so the draft is then blocked with an empty title
 * and an empty body.
 */
export async function readCarryDraft(folder: string, directory: string, id: number, worktree: InWorktree | null = null): Promise<CarryDraft> {
  const path = recordPath(directory);
  const stands = await standing(folder);
  const held = worktree === null ? await recordAt(folder, stands.commit, path) : await recordIn(folder, stands.commit, path);
  const waits = whyNotHere(stands, null, worktree?.branch) ?? (worktree !== null && owesWord(folder, path, held) ? WORD_OWED_SAYS : null) ?? worktree?.held() ?? null;
  const draft = { commit: stands.commit, directory, decision: id, repository: null };
  if (worktree !== null && waits !== null && (held === null || !readDecisionRecord(held).decisions.some((each) => each.id === id))) return { ...draft, title: "", body: "", blocked: waits };
  const text = held ?? (await recordAt(folder, stands.commit, path));
  const decision = decisionIn(text, path, id);
  return { ...draft, ...carryDraft({ path, commit: stands.commit, decision, lines: decisionLines(text, id), merged: worktree?.merged ?? null }), blocked: waits ?? (await whyNot(folder, path, decision)) };
}

/** Reads the checkout again for a carry, and throws the one sentence of why it cannot be made there, which `readCarryDraft` gives, or that the checkout moved since the draft, or what `readCarryDraft` throws. Where it can, gives the branch the commit lands on and the record's path. Nothing is written. */
export async function checkCarry(folder: string, carry: Carry, worktree: InWorktree | null = null): Promise<{ branch: string; path: string }> {
  const path = recordPath(carry.directory);
  const stands = await standing(folder);
  // The commit is compared first, since another commit may hold no such record.
  const here = whyNotHere(stands, carry.commit, worktree?.branch);
  if (here !== null) throw new Error(here);
  const text = await recordAt(folder, stands.commit, path);
  const waits = (worktree !== null && owesWord(folder, path, text) ? WORD_OWED_SAYS : null) ?? worktree?.held() ?? null;
  if (waits !== null) throw new Error(waits);
  const why = await whyNot(folder, path, decisionIn(text, path, carry.decision));
  if (why !== null) throw new Error(why);
  return { branch: stands.branch ?? "", path };
}

/**
 * Writes the decision's state as `carried #<issue>` into the record in the
 * checkout and commits that file alone on the checkout's branch, with
 * `carrySubject` and the settle's trailer, or the work item's own in its
 * worktree, under `bounds` as
 * `worktree-stands.ts#commitPaths` states. The checkout is checked again
 * first (`checkCarry`), since it may have changed while the issue was opened,
 * but not for what holds a hand act in the work item: a session that began
 * meanwhile leaves the commit to be tried, since the issue stands.
 * Where the commit fails or is ended, and where git made none, the record is
 * put back as it stood, its permissions among it, and the error says why, a
 * hook's output among git's words. A commit ended in a hook that runs after
 * it, such as `post-commit`, was made, and stands.
 */
export async function writeCarried(folder: string, carry: Carry, issue: number, bounds: CommitBounds = {}, worktree: InWorktree | null = null): Promise<void> {
  const { branch, path } = await checkCarry(folder, carry, worktree === null ? null : { ...worktree, held: () => null });
  const file = join(folder, path);
  const home = carryHome(issue);
  const { before, after } = change(folder, path, carry.decision, home);
  const mode = statSync(file).mode & 0o777;
  // The writer of records leaves a file the user alone can read, and git commits a lost execute bit as a change.
  const put = (text: string): void => {
    writeRecordFile(folder, file, text);
    chmodSync(file, mode);
  };
  try {
    put(after);
    await commitPaths(folder, branch, [literal(path)], carrySubject(issue), [worktree?.trailer ?? SETTLE_TRAILER], bounds);
    // `commitPaths` makes no commit where git sees no change, as under a clean filter that takes the state out again.
    const { state } = decisionIn(await recordAt(folder, "HEAD", path), path, carry.decision);
    if (state.is !== "carried" || state.home !== home) throw new Error(NOT_COMMITTED_SAYS);
  } catch (error) {
    try {
      put(before);
      // Under a clean filter the index can hold the size of the file as the carry wrote it, and git then lists the file it equals as changed.
      await git(folder, ["add", "--", literal(path)]);
    } catch {
      // The caller is told why the commit was not made, not why the record could not be put back.
    }
    throw error;
  }
}
