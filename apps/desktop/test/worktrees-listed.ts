// The worktrees git lists of a repository, for a poll that reads them while
// the daemon's git adds or removes one. `git worktree list` reads the folder
// `.git/worktrees` file by file, and the daemon's git changes it beside that
// read, so the list can fail for the moment of the reading alone: for the
// folder, which goes with the last linked worktree, for an entry's
// `commondir`, which `git worktree add` makes empty before it writes it and
// which goes with the entry, and for an entry's `locked`, which goes as the
// worktree is unlocked or removed. A poll that threw there failed its case for
// its reading and not for the app. The sentences are those git 2.54 gave on
// 2026-12-30 to a list run over and over while one worktree was added and
// removed, and while one file of its entry was written and removed. That is a
// sample: another sentence git may have for such a moment is thrown.
//
// An entry a killed `git worktree add` left with an empty `commondir` fails
// every list, so a wait here ends with what git last said.
import { git } from "./repositories";
import { until } from "./waits";

/** The words of git for a list that met another git's change of `.git/worktrees`. An empty file that git reads gives no error of the system's, which macOS names `Undefined error: 0` and Linux `Success`. */
const MEANWHILE = [
  /^fatal: Invalid path '.*\/\.git\/worktrees': No such file or directory$/mu,
  /^fatal: failed to read .*\.git\/worktrees\/[^/]+\/commondir: (?:Undefined error: 0|Success|No such file or directory)$/mu,
  /^fatal: failed to read '.*\.git\/worktrees\/[^/]+\/locked': No such file or directory$/mu,
];

/** What `git worktree list --porcelain` prints for the repository, or nothing where the list met another git's change of it, so a poll reads again; `met` is handed git's words then. Any other failure is thrown. */
export function worktreesListed(repo: string, list = (): string => git(repo, "worktree", "list", "--porcelain"), met: (words: string) => void = () => undefined): string | undefined {
  try {
    return list();
  } catch (error) {
    if (!(error instanceof Error) || !MEANWHILE.some((words) => words.test(error.message))) throw error;
    met(error.message);
    return undefined;
  }
}

/** Waits until what git lists of the repository's worktrees holds `words`, or holds them no more where `stands` is false, `ms` at most where it is given. A wait that runs out names what git listed or said last. */
export async function untilWorktreesHold(repo: string, words: string, stands: boolean, what: string, ms?: number): Promise<void> {
  let last = "";
  await until(
    () => {
      const listed = worktreesListed(repo, undefined, (said) => (last = said));
      if (listed === undefined) return undefined;
      last = listed;
      return listed.includes(words) === stands ? true : undefined;
    },
    what,
    { read: () => last, ...(ms === undefined ? {} : { ms }) },
  );
}
