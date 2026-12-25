// The copy of a worktree's index that a read of the worktree's changes runs
// on (`onIndexCopy`). A `git diff` that compares a file with the worktree
// refreshes the index it reads, and writes it back under git's lock whatever
// `--no-optional-locks` says. Run on the worktree's own index it would write
// the person's index at a look, and an agent's `git add` could meet its lock.
// So each such diff of the daemon runs on a copy that goes after it.
import { copyFile, mkdtemp, rm, stat, utimes } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { git } from "./worktree-git";

/** Copies the index file at `own` to `to`. Git reads a file changed in the second its index was written by its text and not by its times, so the copy takes the index's own second: with the copy's time, git would read such a file as unchanged. */
async function copied(own: string, to: string): Promise<void> {
  // The time is read before the bytes: an index written between the two has a later one, and an earlier time has git read more files by their text, never fewer.
  const written = Math.floor((await stat(own)).mtimeMs / 1000);
  await copyFile(own, to);
  await utimes(to, written, written);
}

/**
 * Runs `read` with the environment of a git that reads a copy of the
 * worktree's index and takes no optional lock, so the worktree's index, its
 * lock and the index of each submodule, which git reads with a `git status`
 * of its own, stay as they were. The copy stands in a folder of its own under
 * the system's temporary folder, and is removed once `read` ends, however it
 * ends, before this gives what `read` gave. A worktree with no index file is
 * read with none, as git reads it. It throws why where the copy cannot be
 * made otherwise, since git reads a copy that is not there as an empty index,
 * and would say that nothing changed.
 */
export async function onIndexCopy<T>(worktree: string, read: (env: NodeJS.ProcessEnv) => Promise<T>): Promise<T> {
  const own = (await git(worktree, ["rev-parse", "--path-format=absolute", "--git-path", "index"])).trim();
  const uncopied = (error: NodeJS.ErrnoException): Error => new Error(`Owlery reads the changes of the worktree ${worktree} on a copy of its index, and could not make the copy: ${error.message}`);
  const folder = await mkdtemp(join(tmpdir(), "owlery-index-")).catch((error: NodeJS.ErrnoException) => Promise.reject(uncopied(error)));
  try {
    const index = join(folder, "index");
    await copied(own, index).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw uncopied(error);
    });
    return await read({ ...process.env, GIT_INDEX_FILE: index, GIT_OPTIONAL_LOCKS: "0" });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
