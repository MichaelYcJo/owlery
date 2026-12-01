// What the cases of the worktree modules' test files share: the cleanups
// each file runs after a case, a temporary repository and clone that a
// cleanup removes, and the reads of a ref's commit, a branch's upstream and
// each worktree's branch that the cases compare against.
import { git, temporaryClone, temporaryRepository } from "./repositories";

export const cleanups: (() => void)[] = [];

export function repository(name?: string) {
  const made = temporaryRepository(name);
  cleanups.push(made.remove);
  return made;
}

export function clone(branch?: string) {
  const made = temporaryClone(branch);
  cleanups.push(made.remove);
  return made;
}

/** The commit a ref of the repository points at. */
export function commitOf(repo: string, ref: string): string {
  return git(repo, "rev-parse", "--verify", ref).trim();
}

/** The upstream of a local branch, or an empty string where it has none. */
export function upstreamOf(repo: string, branch: string): string {
  return git(repo, "for-each-ref", "--format=%(upstream)", `refs/heads/${branch}`).trim();
}

/** The branch each worktree of the repository is on, by the worktree's folder. */
export function worktrees(repo: string): Record<string, string> {
  const found: Record<string, string> = {};
  let folder = "";
  for (const line of git(repo, "worktree", "list", "--porcelain").split("\n")) {
    if (line.startsWith("worktree ")) folder = line.slice("worktree ".length);
    if (line.startsWith("branch ")) found[folder] = line.slice("branch ".length);
  }
  return found;
}
