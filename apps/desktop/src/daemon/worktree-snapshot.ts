// The snapshot of a worktree, one effect of the daemon: the tree of every
// file of the worktree that git does not ignore, tracked or not, written into
// the repository's objects through an index file of the daemon's own. The
// worktree's files, its index, its refs and its branch stay as they were, and
// no ref holds the tree, so git's own cleaning removes it in its time. The
// bounds of a pane's turn write one when a turn starts and one when it ends
// (`turn-bounds.ts`).
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gitStart } from "./git-hooks";
import { begins, readsEnded } from "./under-way";

/** How many snapshots this process has begun, which names each one's index file apart from another under way. */
let begun = 0;

/** The folder a daemon's snapshots write their index files in: `snapshots` in its run folder, or in the system's temporary folder for a daemon given none. */
export function snapshotFolder(runDir: string | undefined): string {
  return join(runDir ?? tmpdir(), "snapshots");
}

/** How long after the abort's SIGTERM a snapshot's git and what it started are given before SIGKILL. */
export const SNAPSHOT_END_GRACE_MS = 2000;

/** The sentence a git the abort ended is refused with. */
const ABORTED = "The operation was aborted";

/**
 * Runs git in a folder with `GIT_INDEX_FILE` set where `index` is given, as
 * the leader of a process group of its own, and gives what it printed. It
 * throws git's words where git failed, and where it printed none, the code
 * it exited with or the signal that ended it. Where `ended` aborts, it ends the
 * group, so git and every process git started in it, a clean filter among
 * them: SIGTERM, then SIGKILL `SNAPSHOT_END_GRACE_MS` later to whatever of
 * the group is left. It throws once git's pipes close, or at that SIGKILL
 * where git has exited and only a process outside its group holds a pipe.
 * The daemon's close ends the group the same way, and after it no git of a
 * snapshot starts (`under-way.ts#endReads`), since nothing keeps a turn past
 * the daemon's end.
 */
async function run(cwd: string, args: string[], ended: AbortSignal, index?: string): Promise<string> {
  const start = await gitStart(cwd, index === undefined ? undefined : { ...process.env, GIT_INDEX_FILE: index }, { ended }).catch((error: unknown) => {
    throw ended.aborted || readsEnded() ? new Error(ABORTED) : error;
  });
  return new Promise((resolve, reject) => {
    if (ended.aborted || readsEnded()) {
      reject(new Error(ABORTED));
      return;
    }
    // `execFile` hands `spawn` no `detached`, so git is spawned here to lead a group the abort can signal whole.
    const child = spawn("git", [...start.first, ...args], { cwd: start.cwd, detached: true, stdio: ["ignore", "pipe", "pipe"], env: start.env });
    let stdout = "";
    let stderr = "";
    let code: number | null = null;
    // The signal that ended git, where one did; its code is then null.
    let by: NodeJS.Signals | null = null;
    let exited = false;
    let killed = false;
    let settled = false;
    let ending = false;
    child.stdout.setEncoding("utf8").on("data", (text: string) => (stdout += text));
    child.stderr.setEncoding("utf8").on("data", (text: string) => (stderr += text));
    const signal = (name: NodeJS.Signals): void => {
      if (child.pid === undefined) return;
      try {
        // The negative id names the group git leads.
        process.kill(-child.pid, name);
      } catch {
        // The group is gone already.
      }
    };
    const settle = (error?: string): void => {
      if (settled) return;
      settled = true;
      over();
      ended.removeEventListener("abort", end);
      if (ending) reject(new Error(ABORTED));
      else if (error !== undefined) reject(new Error(error));
      else if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `git ${args[0] ?? ""} ended with ${String(code ?? by)}`));
    };
    function end(): void {
      if (ending) return;
      ending = true;
      signal("SIGTERM");
      // The SIGKILL comes at its time even where git's pipes closed first, for a process of the group that outlived SIGTERM and holds none of them.
      setTimeout(() => {
        killed = true;
        signal("SIGKILL");
        if (exited) settle();
      }, SNAPSHOT_END_GRACE_MS);
    }
    ended.addEventListener("abort", end, { once: true });
    const over = begins({ name: `git ${args[0] ?? ""}`, deletes: () => false, end, kill: () => signal("SIGKILL") });
    child.on("error", (error) => settle(error.message));
    // A settle at `exit` comes only after the abort, which refuses with the abort's words, so only `close` reads the signal.
    child.on("exit", (exitCode) => {
      exited = true;
      code = exitCode;
      if (killed) settle();
    });
    child.on("close", (exitCode, exitSignal) => {
      code ??= exitCode;
      by = exitSignal;
      settle();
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
 * git fails. Where `ended` aborts, the git under way is ended with every
 * process it started that stays in its process group (`run`), and no later
 * git starts
 * (`turn-bounds.ts#SNAPSHOT_BOUND_MS`).
 *
 * The tree holds each submodule at the commit the worktree's index holds, and
 * not at the one its folder stands at. To read the second, git enters the
 * folder and runs what its configuration names, and a snapshot is written
 * while a stage's command can put another repository there (#470). A
 * repository the index does not hold is taken at the commit it stands at,
 * which git reads with no program run.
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
    const entries = (await run(worktree, ["ls-files", "--stage", "-z"], ended, index)).split("\0");
    const links = new Set(entries.filter((entry) => entry.startsWith("160000 ")).map((entry) => `:(exclude,literal)${entry.slice(entry.indexOf("\t") + 1)}`));
    await run(worktree, ["add", "--all", "--", ":/", ...links], ended, index);
    return (await run(worktree, ["write-tree"], ended, index)).trim();
  } finally {
    await rm(index, { force: true });
  }
}
