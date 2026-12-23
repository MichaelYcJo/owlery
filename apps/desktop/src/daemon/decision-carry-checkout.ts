// The carry of a reversed decision in a repository's main checkout (issue
// #139): the read of the decision's record at the commit the checkout stands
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
import { NOT_COMMITTED_SAYS, NO_IDENTITY_SAYS, carryDraft, carryHome, carrySubject, whyNotHere, whyNotThis } from "./decision-carry";
import { RECORD_FILE, changedRecord } from "./decision-record";
import { type DecisionBlock, decisionLines, readDecisionRecord, withCarried } from "./decision-record-text";
import { writeRecordFile } from "./record-writer";
import { git } from "./records-place";
import { SETTLE_TRAILER } from "./settle-removal";
import { type CommitBounds, commitPaths, standsAt } from "./worktree-stands";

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

/** The text of the record the commit holds at that path, as a file and no link. It throws where the commit holds none. */
async function recordAt(folder: string, commit: string, path: string): Promise<string> {
  const listed = await git(folder, ["ls-tree", "-z", commit, "--", path]);
  if (listed.code !== 0) throw new Error(listed.stderr.trim() || `git could not list ${path}`);
  if (!/^100(?:644|755) blob /u.test(listed.stdout)) throw new Error(`The commit ${commit} holds no file at ${path}.`);
  const blob = await git(folder, ["cat-file", "blob", `${commit}:${path}`]);
  if (blob.code !== 0) throw new Error(blob.stderr.trim() || `git could not read ${path}`);
  return blob.stdout;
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
 * the commit the main checkout stands at holds it, with why the carry cannot
 * now be made where it cannot. Nothing is written. It reads no remote, so
 * its `repository` is null, which the caller fills. It throws where the
 * checkout, the commit or the record cannot be read, and where the record
 * holds no such decision.
 */
export async function readCarryDraft(folder: string, directory: string, id: number): Promise<CarryDraft> {
  const path = recordPath(directory);
  const stands = await standing(folder);
  const text = await recordAt(folder, stands.commit, path);
  const decision = decisionIn(text, path, id);
  const blocked = whyNotHere(stands, null) ?? (await whyNot(folder, path, decision));
  return { commit: stands.commit, directory, decision: id, ...carryDraft({ path, commit: stands.commit, decision, lines: decisionLines(text, id) }), repository: null, blocked };
}

/** Reads the checkout again for a carry, and throws the one sentence of why it cannot be made there, which `decision-carry.ts#whyNotHere` and `#whyNotThis` give, or what `readCarryDraft` throws. Where it can, gives the branch the commit lands on and the record's path. Nothing is written. */
export async function checkCarry(folder: string, carry: Carry): Promise<{ branch: string; path: string }> {
  const path = recordPath(carry.directory);
  const stands = await standing(folder);
  // The commit is compared first, since another commit may hold no such record.
  const here = whyNotHere(stands, carry.commit);
  if (here !== null) throw new Error(here);
  const why = await whyNot(folder, path, decisionIn(await recordAt(folder, stands.commit, path), path, carry.decision));
  if (why !== null) throw new Error(why);
  return { branch: stands.branch ?? "", path };
}

/**
 * Writes the decision's state as `carried #<issue>` into the record in the
 * main checkout and commits that file alone on the checkout's branch, with
 * `carrySubject` and the settle's trailer, under `bounds` as
 * `worktree-stands.ts#commitPaths` states. The checkout is checked again
 * first (`checkCarry`), since it may have changed while the issue was opened.
 * Where the commit fails or is ended, and where git made none, the record is
 * put back as it stood, its permissions among it, and the error says why, a
 * hook's output among git's words. A commit ended in a hook that runs after
 * it, such as `post-commit`, was made, and stands.
 */
export async function writeCarried(folder: string, carry: Carry, issue: number, bounds: CommitBounds = {}): Promise<void> {
  const { branch, path } = await checkCarry(folder, carry);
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
    await commitPaths(folder, branch, [literal(path)], carrySubject(issue), [SETTLE_TRAILER], bounds);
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
