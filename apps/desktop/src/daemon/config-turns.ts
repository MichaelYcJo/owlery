// The daemon's own writes of the git `config` a repository's worktrees share
// run one at a time for each repository (`frame/design.md` H1 of #1569). The
// file stands in the common git folder, and git takes its lock without
// waiting, so a write that begins while another holds the lock does not
// happen. The writers are a push's upstream (`github.ts#writeUpstream`), a
// creation's local branch that tracks a remote's and that branch's removal
// where the creation fails (`worktrees.ts#createWorktree`), the rename of a
// branch (`worktrees.ts#renameBranch`) and the removal of one
// (`worktree-loss.ts#removeBranch`). The turns stand in this process's memory
// alone, so a git another process runs takes none and can hold the lock.
import { gitFolderOf } from "./commit-reads";

// The end of the newest turn taken in each repository, by its common git folder: the next turn starts once it settles.
const newest = new Map<string, Promise<void>>();

/**
 * Runs `act`, git's commands on the `config` of the repository the folder
 * stands in, once every turn taken before it in that repository has ended,
 * and gives what it gives or throws what it throws. A turn that throws holds
 * back none after it. The repository is named by its common git folder, one
 * for its main checkout and its linked worktrees, and by the folder given
 * where git names none, so `act` still runs there and says git's words. An
 * `act` takes no other turn of the daemon's and awaits none, since a turn that
 * waits on one waiting for it would never end.
 */
export async function inConfigTurn<T>(folder: string, act: () => Promise<T>): Promise<T> {
  const repository = await gitFolderOf(folder).catch(() => folder);
  const done = (newest.get(repository) ?? Promise.resolve()).then(act);
  const ended = done.then(
    () => undefined,
    () => undefined,
  );
  newest.set(repository, ended);
  void ended.then(() => {
    if (newest.get(repository) === ended) newest.delete(repository);
  });
  return done;
}
