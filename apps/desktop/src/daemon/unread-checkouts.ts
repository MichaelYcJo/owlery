// What the commands of the orchestrator's judgment for a repository read
// nothing of among the folders Owlery keeps, which is each of them whole
// (#2247). Such a session works in a repository of its own that holds one
// commit (`judgment-worktree.ts`), and what it writes reaches GitHub, so the
// rest of the person's work on the machine stays out of its commands' reach:
// the files git ignores, the changes no commit holds and the stashes. A
// session of a work item, and the settler's, need the clone's git folder and
// what a setup linked from the main checkout, so they are refused nothing here.
//
// A place is refused with all it holds, whatever stands there, so a program in
// one does not start in a command either. What the session's start needs is
// given back where such a place holds it: the role bundle here, and the
// session's own folder, its names of programs and Claude Code's shell
// snapshots by the adapter (`adapters/claude.ts`).
import { realpathSync } from "node:fs";
import { gitFolderOf } from "./commit-reads";
import { heldIn, outermost, placesOf } from "./credential-places";
import { madeFrom } from "./made-from";

/** The places a judgment's commands read nothing of, and those inside them that they read again, each a real path. */
export interface CheckoutReads {
  unread: string[];
  again: string[];
}

/**
 * The reads of a session that works in `folder`, or null where that is no
 * repository Owlery made for a judgment. Refused are each folder of
 * `kept`, the folders Owlery keeps, and the git folder of the repository that
 * is judged, which can stand elsewhere, as one made with `--separate-git-dir`
 * or a submodule's does. A kept folder that is the home or holds it is not
 * refused, since no command would run without the home
 * (`credential-places.ts#placesOf`), while the git folder inside it is.
 * `needed` are the folders the start hands the session. It throws git's words
 * where git names no git folder for the main checkout, so no session starts
 * that could read one nobody refused.
 */
export async function checkoutReads(folder: string, home: string, kept: readonly string[], needed: readonly string[]): Promise<CheckoutReads | null> {
  const main = madeFrom(realpathSync(folder));
  if (main === null) return null;
  const unread = outermost(placesOf([...kept, main, await gitFolderOf(main)], home));
  return { unread, again: heldIn(unread, placesOf(needed, home)) };
}
