// Whether a closing release may leave a work item out of its close (issue
// #1837, `frame/design.md` H1): the one question that asks who has the merge
// of a work item the person gave Owlery in the window, read from the routings
// of the work item's worktree and of its branch's head. The close asks it of
// each work item its hold would leave out by its stored route
// (`release-hold.ts#heldBack`), since a routing can keep the merge with the
// person whatever the window stored. A release that shipped without such work
// cannot be taken back, so where a read fails, the close waits for the work. A text that
// does not read as a routing is no failed read: it is no routing. The module
// writes nothing, and it reads the working tree, git's objects and refs of
// the clone alone, and no remote.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { ROUTING_FILE } from "./decision-record";
import type { ReleaseGit } from "./release-close-github";
import { repositoryFileText } from "./repository-file";
import { type RouteRows, routeRows } from "./routing-declaration";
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
 * The routings of the worktree, committed or not, by their directories, each
 * path from the worktree's top as `settle-removal.ts#declaredAt` names a
 * commit's: none where the worktree's folder is gone, and none for a text
 * that does not read as a routing. It throws where the folder of the
 * directories stands and cannot be listed, and where a `routing.md` stands
 * that `repository-file.ts#repositoryFileText` does not read, a link among
 * them, since what that one says is not known.
 */
function worktreeRoutings(worktree: string): Map<string, RouteRows> {
  const threads = join(worktree, THREADS);
  const routings = new Map<string, RouteRows>();
  for (const name of standing(() => readdirSync(threads)) ?? []) {
    const rows = routeRows(standing(() => repositoryFileText(join(threads, name, ROUTING_FILE))) ?? "");
    if (rows !== null) routings.set(`${THREADS}/${name}`, rows);
  }
  return routings;
}

/**
 * The directories whose routings answer for the work item of `branch`, of
 * those one place holds with the branch each names: each that names the
 * branch, or, where none there does, as after a rename whose new name is not
 * written or not committed, each the work brought itself, whatever name
 * stands in it. The work brought a routing where the commit its branch's head
 * last shared with the release's tip holds none in that directory that reads.
 * `shared` gives the routings of that commit, or of each where git names
 * several, as after merges both ways, and the work then brought each that one
 * of them lacks.
 */
async function answering(named: ReadonlyMap<string, string>, branch: string, shared: () => Promise<ReadonlyMap<string, string>[]>): Promise<string[]> {
  const own = [...named].flatMap(([directory, name]) => (name === branch ? [directory] : []));
  if (own.length > 0) return own;
  const before = await shared();
  return [...named.keys()].filter((directory) => !before.every((held) => held.has(directory)));
}

/**
 * Whether a closing release may leave out the work item of `branch` and
 * `worktree` (#1837's H1), at the tip `tip` of the release's branch: where it
 * has no branch yet, and where each routing that answers for it, in its
 * worktree and at its branch's head, each read by itself (`answering`), gives
 * Owlery the merge, so also where none stands. Where one of them keeps the
 * merge with the person, it may not, and the close waits for the work item
 * and names it. So it may not where its branch is gone or a routing of its
 * worktree does not read (`worktreeRoutings`), which only the person ends.
 * Where another call of git fails, the answer is null: the close waits for
 * the work item at this read, and a later one can say. A head and a tip that
 * share no commit answer null at each read where the routings the work brought
 * are asked for, since git's failure there reads as any other. The worktree is read before the branch's head: a rename
 * under way moves the branch before it rewrites the worktree's routing, so a
 * read that finds that routing under its new name finds no branch of the old
 * one.
 *
 * A routing that keeps the merge with the person and that these reads do not
 * show as the work item's own holds nothing, so the work may be left out: one
 * of a work item with no branch, one that stands only in commits the clone's
 * branch lacks, as ones pushed from another machine, one whose text does not
 * read as a routing, and one that names another branch in a directory that
 * shared commit already holds a routing in. The last is the work's own where
 * an earlier pull request of the same branch merged and the branch was then
 * renamed, with its commit refused and a worktree that does not show the new
 * name. Nothing there tells it from another work's that the release holds.
 */
export async function mayLeaveOut({ folder, git, tip }: { folder: string; git: ReleaseGit; tip: string }, { branch, worktree }: { branch: string | null; worktree: string }): Promise<boolean | null> {
  if (branch === null) return true;
  let routings: Map<string, RouteRows>;
  try {
    routings = worktreeRoutings(worktree);
  } catch {
    return false;
  }
  const ref = `refs/heads/${branch}`;
  try {
    const head = (await git(["rev-parse", "--verify", `${ref}^{commit}`])).trim();
    let read: Promise<ReadonlyMap<string, string>[]> | undefined;
    const shared = () =>
      (read ??= git(["merge-base", "--all", head, tip]).then((printed) => Promise.all(printed.split("\n").flatMap((commit) => (commit === "" ? [] : [declaredAt(folder, commit, THREADS)])))));
    // A worktree that holds no routing asks nothing of git.
    if (routings.size > 0) {
      for (const directory of await answering(new Map([...routings].map(([each, rows]) => [each, rows.branch])), branch, shared)) if (routings.get(directory)?.merge !== "Owlery") return false;
    }
    for (const directory of await answering(await declaredAt(folder, head, THREADS), branch, shared)) {
      if (routeRows(await git(["cat-file", "blob", `${head}:${directory}/${ROUTING_FILE}`]))?.merge !== "Owlery") return false;
    }
    return true;
  } catch {
    const gone = await git(["for-each-ref", "--format=%(refname)", ref]).then((printed) => !printed.split("\n").includes(ref), () => false);
    return gone ? false : null;
  }
}
