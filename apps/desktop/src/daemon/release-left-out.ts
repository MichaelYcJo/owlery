// Whether a closing release may leave a work item out of its close (issue
// #1837, `frame/design.md` H1): the one question that asks who has the merge
// of a work item the person gave Owlery in the window, read from the routings
// of the work item's worktree and of its branch's head. The close asks it of
// each work item its hold would leave out by its stored route
// (`release-hold.ts#heldBack`), since a routing can keep the merge with the
// person whatever the window stored. A release that shipped without such work
// cannot be taken back, so where an answer cannot be read, the close waits.
// It writes nothing, and it reads the working tree, git's objects and refs of
// the clone alone, and no remote.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { ROUTING_FILE } from "./decision-record";
import type { ReleaseGit } from "./release-close-github";
import { repositoryFileText } from "./repository-file";
import { routeRows } from "./routing-declaration";
import { declaredAt } from "./settle-removal";

/** The folder of the work items' directories, from a checkout's top and from a commit's. */
const THREADS = `${ROOT}/threads`;

/** What a read of the filesystem gives, or null where nothing stands at its path, as where a folder of the path is a plain file. Any other failure is thrown. */
function standing<T>(read: () => T): T | null {
  try {
    return read();
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") return null;
    throw error;
  }
}

/**
 * Whether each routing of the worktree that names the branch gives Owlery the
 * merge, committed or not: true where none does, as where the worktree's
 * folder is gone. It throws where the folder of the directories stands and
 * cannot be listed, and where a `routing.md` stands that
 * `repository-file.ts#repositoryFileText` does not read, a link among them,
 * since which branch that one names is not known.
 */
function worktreeGives(worktree: string, branch: string): boolean {
  const threads = join(worktree, THREADS);
  return (standing(() => readdirSync(threads)) ?? []).every((name) => {
    const rows = routeRows(standing(() => repositoryFileText(join(threads, name, ROUTING_FILE))) ?? "");
    return rows === null || rows.branch !== branch || rows.merge === "Owlery";
  });
}

/**
 * Whether each routing that answers for the work item at its branch's head
 * gives Owlery the merge: each that names the branch, or, where none there
 * does, as after a rename whose new name is not committed, each the branch
 * brought itself, whatever name stands in it. The branch brought a routing
 * where the commit its head last shared with the release's tip holds none in
 * that directory that reads. Where git names several such commits, as after
 * merges both ways, it brought each that one of them lacks. It throws where a
 * call of git fails, a branch that is gone among it, and, where no routing
 * there names the branch, where the head and the tip share no commit.
 */
async function headGives(folder: string, git: ReleaseGit, branch: string, tip: string): Promise<boolean> {
  const head = (await git(["rev-parse", "--verify", `refs/heads/${branch}^{commit}`])).trim();
  const declared = await declaredAt(folder, head, THREADS);
  let answering = [...declared].flatMap(([directory, named]) => (named === branch ? [directory] : []));
  if (answering.length === 0) {
    const shared = (await git(["merge-base", "--all", head, tip])).split("\n").filter((line) => line !== "");
    const before = await Promise.all(shared.map((commit) => declaredAt(folder, commit, THREADS)));
    answering = [...declared.keys()].filter((directory) => !before.every((held) => held.has(directory)));
  }
  for (const directory of answering) {
    if (routeRows(await git(["cat-file", "blob", `${head}:${directory}/${ROUTING_FILE}`]))?.merge !== "Owlery") return false;
  }
  return true;
}

/**
 * Whether a closing release may leave out the work item of `branch` and
 * `worktree` (#1837's H1), at the tip `tip` of the release's branch: where it
 * has no branch yet, and where each routing that answers for it, in its
 * worktree (`worktreeGives`) and at its branch's head (`headGives`), gives
 * Owlery the merge, so also where none stands. Where one of them keeps the
 * merge with the person, and where a read fails, it may not, and the close
 * waits for the work item and names it. The worktree is read before the
 * branch's head: a rename under way moves the branch before it rewrites the
 * worktree's routing, so a read that finds that routing under its new name
 * finds no branch of the old one.
 */
export async function mayLeaveOut({ folder, git, tip }: { folder: string; git: ReleaseGit; tip: string }, { branch, worktree }: { branch: string | null; worktree: string }): Promise<boolean> {
  if (branch === null) return true;
  try {
    return worktreeGives(worktree, branch) && (await headGives(folder, git, branch, tip));
  } catch {
    return false;
  }
}
