// The snapshot of a worktree, one effect of the daemon: the tree of every
// file of the worktree that git does not ignore, tracked or not, written into
// the repository's objects through an index file of the daemon's own. The
// worktree's files, its index, its refs and its branch stay as they were, and
// no ref holds the tree, so git's own cleaning removes it in its time. The
// bounds of a pane's turn write one when a turn starts and one when it ends
// (`turn-bounds.ts`).
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** How many snapshots this process has begun, which names each one's index file apart from another under way. */
let begun = 0;

/** The folder a daemon's snapshots write their index files in: `snapshots` in its run folder, or in the system's temporary folder for a daemon given none. */
export function snapshotFolder(runDir: string | undefined): string {
  return join(runDir ?? tmpdir(), "snapshots");
}

/** Runs git in a folder with `GIT_INDEX_FILE` set where `index` is given, and gives what it printed. It throws git's words where git failed, and ends git where `ended` aborts. */
function run(cwd: string, args: string[], ended: AbortSignal, index?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile("git", args, { cwd, encoding: "utf8", signal: ended, ...(index === undefined ? {} : { env: { ...process.env, GIT_INDEX_FILE: index } }) }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message));
      else resolve(stdout);
    });
  });
}

/**
 * Writes the tree of the worktree's files that git does not ignore and gives
 * its name. The worktree's own index is copied first to a file in
 * `indexFolder`, which is made where it stands nowhere, so `git add --all`
 * hashes only the files that changed since that index was written; a
 * repository whose index git has not written yet starts from none. The copy
 * is removed once the tree is written or the write failed. It throws the
 * sentence a worktree that is gone is refused with, and git's words where
 * git fails. Where `ended` aborts, the git under way is ended and no later
 * git starts (`turn-bounds.ts#SNAPSHOT_BOUND_MS`).
 */
export async function snapshotWorktree(worktree: string, indexFolder: string, ended: AbortSignal = new AbortController().signal): Promise<string> {
  if (!existsSync(worktree)) throw new Error(`The worktree ${worktree} is gone, so Owlery cannot take a snapshot of it.`);
  await mkdir(indexFolder, { recursive: true, mode: 0o700 });
  begun += 1;
  const index = join(indexFolder, `snapshot-${String(process.pid)}-${String(begun)}.index`);
  try {
    const own = (await run(worktree, ["rev-parse", "--path-format=absolute", "--git-path", "index"], ended)).trim();
    await copyFile(own, index).catch((error: unknown) => {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    });
    await run(worktree, ["add", "--all"], ended, index);
    return (await run(worktree, ["write-tree"], ended, index)).trim();
  } finally {
    await rm(index, { force: true });
  }
}
