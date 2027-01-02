// The main checkout that each repository of one commit was made from
// (`commit-repository.ts`). Such a repository is no linked worktree, and no
// file of it says where it came from, so Owlery's process keeps that here from
// the making to the removal. By it `git-hooks.ts` has a git for the repository
// start in that main checkout, as one for a linked worktree does: a version
// manager's shim then picks the program it picks there, and never meets a
// folder it does not know. A repository that a daemon before this one left is
// not known here, and no git starts in it.
import { sep } from "node:path";

/** The main checkouts, each by the folder of its repository with every link resolved. */
const checkouts = new Map<string, string>();

/** Keeps that the repository in `folder`, a full path with every link resolved, was made from the main checkout `main`. */
export const keepMadeFrom = (folder: string, main: string): void => void checkouts.set(folder, main);

/** Keeps nothing more of the repository in `folder`. */
export const forgetMadeFrom = (folder: string): void => void checkouts.delete(folder);

/** The main checkout that the repository a place stands in was made from, or null where the place, a full path with every link resolved, stands in none that is kept. */
export function madeFrom(place: string): string | null {
  for (const [folder, main] of checkouts) if (place === folder || place.startsWith(folder + sep)) return main;
  return null;
}
