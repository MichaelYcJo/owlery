// What the commands of the orchestrator's judgment for a repository read
// nothing of among the folders Owlery keeps, which is each of them whole
// (#2247). Such a session works in a repository of its own that holds one
// commit (`judgment-worktree.ts`), and what it writes reaches GitHub, so the
// rest of the person's work on the machine stays out of its commands' reach:
// the files git ignores, the changes no commit holds and the stashes. A
// session of a work item, and the settler's, need the clone's git folder and
// what a setup linked from the main checkout, so they are refused nothing here.
//
// A place is refused with all it holds, whatever stands there, the person's
// home among them where that is a repository Owlery keeps. Other sessions keep
// the home, whose settings and programs their commands need
// (`credential-places.ts#placesOf`). A judgment's git reads none of them
// (`session-path.ts`), and its prompt asks for no command. What the session's
// start needs is given back where such a place holds it: the role bundle here,
// and the session's own folder, its names of programs and Claude Code's shell
// snapshots by the adapter (`adapters/claude.ts`).
import { realpathSync } from "node:fs";
import { join, sep } from "node:path";
import { gitFolderOf } from "./commit-reads";
import { heldIn, outermost, realPlace } from "./credential-places";
import { madeFrom } from "./made-from";

/** The places a judgment's commands read nothing of, and those inside them that they read again, each a real path. */
export interface CheckoutReads {
  unread: string[];
  again: string[];
}

/**
 * The reads of a session that works in `folder`, or null where that is no
 * repository Owlery made for a judgment. Refused are each of `checkouts`, the
 * main checkouts Owlery keeps, each of `others`, the other folders it keeps,
 * and the git folder of each checkout, which can stand elsewhere, as one made
 * with `--separate-git-dir` or a submodule's does. The disk's own top is not
 * refused, since macOS's programs stand in it, while a git folder there is.
 * `needed` are the folders the start hands the session. It throws git's words
 * where git names no git folder for the checkout that is judged, so no session
 * starts that could read one nobody refused. Any other checkout git names none
 * for, as one that is gone, holds up no judgment, and the folder `.git` in it
 * is refused.
 */
export async function checkoutReads(folder: string, home: string, checkouts: readonly string[], others: readonly string[], needed: readonly string[]): Promise<CheckoutReads | null> {
  const main = madeFrom(realpathSync(folder));
  if (main === null) return null;
  const gits = await Promise.all([gitFolderOf(main), ...checkouts.map((checkout) => gitFolderOf(checkout).catch(() => join(checkout, ".git")))]);
  const real = (paths: readonly string[]): string[] => paths.map((path) => realPlace(path, home));
  const unread = outermost(real([main, ...checkouts, ...others, ...gits]).filter((place) => place !== sep));
  return { unread, again: heldIn(unread, real(needed)) };
}
