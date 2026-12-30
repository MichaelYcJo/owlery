// The worktrees git lists of a repository, for a poll that reads them while
// the daemon's git adds or removes one. `git worktree list` reads the folder
// `.git/worktrees` file by file, and the daemon's git changes it beside that
// read, so the list can fail for the moment of the reading alone: once for the
// folder, which goes with the last linked worktree, and once for an entry's
// `commondir`, which `git worktree add` makes empty before it writes it. With
// one worktree added and removed 600 times on 2026-12-30, 6 and 3 lists of
// 2,740 failed so, under git 2.54. A poll that threw there failed its case
// for its reading and not for the app.
import { git } from "./repositories";

/** The two words of git for a list that met another git's change of `.git/worktrees`. An empty file that git reads gives no error of the system's, which macOS names `Undefined error: 0` and Linux `Success`. */
const MEANWHILE = [/^fatal: Invalid path '.*\/\.git\/worktrees': No such file or directory$/mu, /^fatal: failed to read .*\.git\/worktrees\/[^/]+\/commondir: (?:Undefined error: 0|Success)$/mu];

/** What `git worktree list --porcelain` prints for the repository, or nothing where the list met another git's change of it, so a poll reads again. Any other failure is thrown. */
export function worktreesListed(repo: string, list = (): string => git(repo, "worktree", "list", "--porcelain")): string | undefined {
  try {
    return list();
  } catch (error) {
    if (error instanceof Error && MEANWHILE.some((words) => words.test(error.message))) return undefined;
    throw error;
  }
}
