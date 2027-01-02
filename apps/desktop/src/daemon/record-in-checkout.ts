// One record of a work item in a checkout, read at a commit, changed and
// committed at a person's press: the read of the record a commit holds, what
// refuses a commit whichever record it changes, and the commit of that record
// alone. The commit is made as every
// commit of Owlery's on a branch is (`worktree-stands.ts#commitPaths`), with
// the person's git identity, under the daemon's bounds, and nothing is pushed.
// The repository's hooks run at it in a main checkout and not in a linked
// worktree (`git-hooks.ts`). The carry of a decision
// (`decision-carry-checkout.ts`) and the press on a row that keeps a directory
// at a settle (`kept-row-act.ts`) both write through it, so both refuse the
// same states of git and put a record back the same way. Which change is made,
// and whether the checkout stands where the person read it, are the caller's
// to say.
import { isUtf8 } from "node:buffer";
import { chmodSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { CommitBounds } from "./bounded-git";
import { recordRespelling, respelledOver } from "./machine-paths";
import { writeRecordFile } from "./record-writer";
import { git } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { commitPaths } from "./worktree-stands";

/** Why a record's change was not written where git made no commit of it. */
export const NOT_COMMITTED_SAYS = "Git made no commit of the record's change, so Owlery put the record back.";

/** Why nothing can be committed where git knows no name or no email to commit with. */
export const NO_IDENTITY_SAYS = "Git knows no name and email of yours to commit with in this checkout. Set `user.name` and `user.email` with `git config`, and open this again.";

/** What the error of a commit that was not made says too where the record was changed by another party while the commit ran, and so was not put back. */
export function editedSays(path: string): string {
  return `${path} was changed while the commit ran, so Owlery left it as it stands now. Read it before you commit it, since it may hold what this press wrote.`;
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
export async function recordAt(folder: string, commit: string, path: string): Promise<string> {
  const text = await recordIn(folder, commit, path);
  if (text === null) throw new Error(`The commit ${commit} holds no file at ${path}.`);
  return text;
}

/** The path as git takes it for itself and no pattern, as `settle-removal.ts` hands git a directory. */
const literal = (path: string): string => `:(literal)${path}`;

/** Whether git lists the record as staged, changed or not tracked in the checkout. */
export async function recordDiffers(folder: string, path: string): Promise<boolean> {
  const status = await git(folder, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--untracked-files=all", "--", literal(path)]);
  if (status.code !== 0) throw new Error(status.stderr.trim() || "git could not say how the checkout differs from its commit");
  return status.stdout !== "";
}

/** Whether git knows who commits in the checkout: it answers both identities of a commit as `git commit` takes them, and fails where it would. */
export async function knowsIdentity(folder: string): Promise<boolean> {
  for (const identity of ["GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"]) if ((await git(folder, ["var", identity])).code !== 0) return false;
  return true;
}

/** The record in the checkout as `change` leaves it, made and not written, beside the text that stands. It throws what `change` throws, given the empty text where no file stands, and where no file stands, where the file cannot be read as the write reads it, and where it holds a byte that is no UTF-8, which a write of its text would change. */
export function changedInCheckout(folder: string, path: string, change: (text: string) => string): { before: string; after: string } {
  const file = join(folder, path);
  const before = repositoryFileText(file);
  const after = change(before ?? "");
  if (before === null) throw new Error(`No file stands at ${path} in the checkout.`);
  if (!isUtf8(readFileSync(file))) throw new Error(`${path} holds bytes that are no UTF-8, which Owlery cannot write back as they stand.`);
  return { before, after };
}

/** A change of one record: the branch its commit lands on, the record's path from the repository's top, the change of its text, whether a text holds the change, and the commit's subject and trailer. */
export interface RecordCommit {
  branch: string;
  path: string;
  change: (text: string) => string;
  holds: (text: string) => boolean;
  subject: string;
  trailer: string;
}

/**
 * Writes the change into the record in the checkout, without the folders of
 * the person's machine it names (`machine-paths.ts#respelledOver`), and commits that file
 * alone on the branch, under `bounds` as `worktree-stands.ts#commitPaths`
 * states, with what else is staged left staged. The record is read and
 * written in one turn of the daemon's thread, so a caller that read the
 * checkout last writes over nothing that changed since but within the read
 * itself. Where the commit fails or is ended, and where git made none, the
 * record is put back as it stood, its permissions among it, and the error
 * says why, with what a program of the commit printed among git's words. It is put back only while the
 * file holds what this call wrote: a record that another party wrote or
 * removed since, as a person who edits it while such a program runs, is left as that
 * party left it, and the error says so (`editedSays`). Either way the change
 * is left out of the index. A commit ended in a hook of
 * a main checkout that runs after it, such as `post-commit`, was made, and stands.
 */
export async function commitRecord(folder: string, { branch, path, change, holds, subject, trailer }: RecordCommit, bounds: CommitBounds = {}): Promise<void> {
  const file = join(folder, path);
  const respell = recordRespelling(folder);
  const { before, after } = changedInCheckout(folder, path, (text) => respelledOver(change(text), text, respell));
  const mode = statSync(file).mode & 0o777;
  // The writer of records leaves a file the user alone can read, and git commits a lost execute bit as a change.
  const put = (text: string): void => {
    writeRecordFile(folder, file, text);
    chmodSync(file, mode);
  };
  try {
    put(after);
    await commitPaths(folder, branch, [literal(path)], subject, [trailer], bounds);
    // `commitPaths` makes no commit where git sees no change, as under a clean filter that takes the change out again.
    if (!holds(await recordAt(folder, "HEAD", path))) throw new Error(NOT_COMMITTED_SAYS);
  } catch (error) {
    const stands = recordStanding(file);
    const edited = stands !== after && stands !== before;
    try {
      if (stands === after) put(before);
      // Under a clean filter the index can hold the size of the file as the change wrote it, and git then lists the file it equals as changed. An edited record is not staged: the index takes the commit's.
      await git(folder, edited ? ["reset", "--quiet", "--", literal(path)] : ["add", "--", literal(path)]);
    } catch {
      // The caller is told why the commit was not made, not why the record could not be put back.
    }
    if (edited) throw new Error(`${error instanceof Error ? error.message : String(error)}\n${editedSays(path)}`, { cause: error });
    throw error;
  }
}

/** The text of the file at that path, or null where no file of the checkout's own that Owlery reads stands there. */
function recordStanding(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}
