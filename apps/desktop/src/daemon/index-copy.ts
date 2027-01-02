// The copy of a worktree's index that a read of the worktree's changes runs
// on (`onIndexCopy`). A `git diff` that compares a file with the worktree
// refreshes the index it reads, and writes it back under git's lock whatever
// `--no-optional-locks` says. Run on the worktree's own index it would write
// the person's index at a look, and an agent's `git add` could meet its lock.
// So each such diff of the daemon runs on a copy that goes after it.
//
// Git passes over a tracked file whose entry of the index says so, by
// `assume-unchanged` or `skip-worktree`, and names no change in it. What a
// removal of the folder would take is so read with those flags taken off a
// copy (`pastFlags`, `takesFlagsOff`).
import { copyFile, lstat, mkdtemp, rm, stat, utimes } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gitWith } from "./bounded-git";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** Copies the index file at `own` to `to`. Git reads a file changed in the second its index was written by its text and not by its times, so the copy takes the index's own second: with the copy's time, git would read such a file as unchanged. */
export async function copyIndex(own: string, to: string): Promise<void> {
  // The time is read before the bytes: an index written between the two has a later one, and an earlier time has git read more files by their text, never fewer.
  const written = Math.floor((await stat(own)).mtimeMs / 1000);
  await copyFile(own, to);
  await utimes(to, written, written);
}

/**
 * Runs `read` with the environment of a git that reads a copy of the
 * worktree's index and takes no optional lock, so the worktree's index and
 * its lock stay as they were. The copy stands in a folder of its own under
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
    await copyIndex(own, index).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw uncopied(error);
    });
    return await read({ ...process.env, GIT_INDEX_FILE: index, GIT_OPTIONAL_LOCKS: "0" });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

/** The entries of an index git compares with no file: each set `assume-unchanged`, and each set `skip-worktree` at whose path something stands. One set `skip-worktree` at whose path nothing stands is a file a checkout of a part of the tree leaves out, and no change. */
interface PassedOver {
  assumed: string[];
  skipped: string[];
}

/** How many paths are asked of the disk at once: a checkout of a part of a large repository leaves out some hundred thousand files. */
const ASKED_AT_ONCE = 1000;

/** The entries `git ls-files -v -z` printed that git compares with no file in `top`. Git prints a letter before each path, in lower case where the entry is set `assume-unchanged`, and an `S` where it is set `skip-worktree`. */
async function passedOver(top: string, listed: string): Promise<PassedOver> {
  const passed: PassedOver = { assumed: [], skipped: [] };
  const maybe: string[] = [];
  for (const entry of listed.split("\0")) {
    const [letter = "", path] = [entry.slice(0, 1), entry.slice(2)];
    if (/[a-z]/u.test(letter)) passed.assumed.push(path);
    if (/s/iu.test(letter)) maybe.push(path);
  }
  const stands = (path: string): Promise<boolean> => lstat(join(top, path)).then(() => true, (error: NodeJS.ErrnoException) => !["ENOENT", "ENOTDIR"].includes(error.code ?? ""));
  for (let at = 0; at < maybe.length; at += ASKED_AT_ONCE) {
    const some = maybe.slice(at, at + ASKED_AT_ONCE);
    const standing = await Promise.all(some.map(stands));
    passed.skipped.push(...some.filter((_path, place) => standing[place]));
  }
  return passed;
}

/** A git of a read: it gives what git printed, and throws git's words where git failed. */
type Run = (args: string[], input?: string) => Promise<string>;

/** Takes the flags of those entries off the index `run` has git write, which is a copy of the one they were read from. */
async function takenOff({ assumed, skipped }: PassedOver, run: Run): Promise<void> {
  // Git would write the part of an index it splits into the person's git directory.
  const off = (flag: string, paths: string[]): Promise<unknown> => (paths.length === 0 ? Promise.resolve() : run(["-c", "core.splitIndex=false", "update-index", "-z", flag, "--stdin"], paths.map((path) => `${path}\0`).join("")));
  await off("--no-assume-unchanged", assumed);
  await off("--no-skip-worktree", skipped);
}

/** Has the git of `run`, whose index is a copy already, compare each tracked file in `top`, whatever the index says of it. */
export async function takesFlagsOff(top: string, run: Run): Promise<void> {
  await takenOff(await passedOver(top, await run(["ls-files", "-v", "-z"])), run);
}

/**
 * Runs `read` with the environment of a git that compares each tracked file
 * of the worktree, whatever its index says of one: a copy of the index with
 * the flags taken off (`onIndexCopy`). Where the index passes over nothing,
 * `read` gets no environment and no copy is made, so a full disk holds up
 * no delete of such a worktree.
 */
export async function pastFlags<T>(worktree: string, read: (env?: NodeJS.ProcessEnv) => Promise<T>): Promise<T> {
  const passed = await passedOver(worktree, await git(worktree, ["ls-files", "-v", "-z"], BRANCH_OUTPUT_BYTES));
  if (passed.assumed.length + passed.skipped.length === 0) return read();
  return onIndexCopy(worktree, async (env) => {
    await takenOff(passed, async (args, input = "") => {
      const { code, stdout, stderr } = await gitWith(worktree, args, input, env);
      if (code !== 0) throw new Error(stderr.trim() || `git update-index ended with ${String(code)}`);
      return stdout;
    });
    return read(env);
  });
}
