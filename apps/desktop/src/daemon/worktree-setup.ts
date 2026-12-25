// The setup of a repository's new worktrees: the read of the two files that
// name it at the top of the main checkout, which the person keeps and Owlery
// only reads, the copy of the paths they name, and the setup's begin and end.
// The two files are
// `.worktreeinclude`, patterns in the syntax of `.gitignore` naming the
// ignored paths a new worktree gets from the main checkout, and
// `.worktreesetup`, the command a new worktree runs. What the person set for
// the repository joins them (`person-setup.ts#newSetup`). Git decides what the
// patterns match, never Owlery's own reading of them, and git runs with
// arguments, never through a shell.
import { spawn } from "node:child_process";
import { constants as files, type Dirent } from "node:fs";
import { chmod, copyFile, cp, link, lstat, mkdir, mkdtemp, readFile, readdir, readlink, realpath, rename, rm, rmdir, stat, symlink, writeFile } from "node:fs/promises";
import { constants, tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, sep } from "node:path";
import type { WorktreeSetup } from "../shared/protocol-work-item";
import { execGit } from "./bounded-git";
import { type RepositorySetup, newSetup, textOrNone } from "./person-setup";
import { APPROVAL_MOVED, COMMAND_CHANGED_SINCE_APPROVED, type KeptSetup, approvalOf } from "./setup-command";

export const INCLUDE_FILE = ".worktreeinclude";
export const SETUP_FILE = ".worktreesetup";

/** How many entries each list of a setup carries, as each list of a loss does. */
const COPIES_LISTED = 500;

/** Whether a file, and not a folder, stands at the path. */
async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

/**
 * What the repository's main checkout names: whether `.worktreeinclude`
 * stands as a file, the patterns it holds and the command `.worktreesetup`
 * holds, each whole, where it holds more than white space. A folder of either
 * name names nothing. Both are read whether git tracks them or not. Nothing
 * is thrown: `unread` says why a `.worktreesetup` that stands could not be
 * read.
 */
export async function readSetup(repo: string): Promise<RepositorySetup> {
  const include = await isFile(join(repo, INCLUDE_FILE));
  const patterns = include ? textOrNone(await readFile(join(repo, INCLUDE_FILE), "utf8").catch(() => null)) : null;
  try {
    return { include, patterns, command: textOrNone(await readFile(join(repo, SETUP_FILE), "utf8")), unread: null };
  } catch (error) {
    const { code, message } = error as NodeJS.ErrnoException;
    return { include, patterns, command: null, unread: code === "ENOENT" || code === "EISDIR" || code === "ENOTDIR" ? null : message };
  }
}

/** Runs git in `cwd` with `input` on its standard input, and gives its exit code and what it printed, under the limit `bounded-git.ts#execGit` states: a git ended at it gives no exit code, and says so as its error output. The setup and the restore of an archive (`worktree-archive.ts`) run it. */
export function gitWith(cwd: string, args: string[], input: string): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execGit(args, { cwd, encoding: "utf8", maxBuffer: Infinity, input }, (error, stdout, stderr) => {
      // A code that is no number is the name of why git did not start, which its message says.
      if (typeof error?.code === "string") resolve({ code: null, stdout, stderr: error.message });
      else resolve({ code: error === null ? 0 : error.code, stdout, stderr });
    });
  });
}

/** Git's first line of complaint, or the exit code where it printed none. */
function complaint(command: string, result: { code: number | null; stderr: string }): string {
  return result.stderr.split("\n").find((line) => line.trim() !== "")?.trim() ?? `git ${command} ended with ${String(result.code)}`;
}

/** The program that clones a path: `cp -c` clones each file on APFS, so the copy writes almost nothing to the disk. */
export const CLONE = "/bin/cp";

/** Whether `program`, run as `cp -c -R -P`, cloned `source` to `target`: false where it exited with another code than 0 or could not start. */
function cloned(program: string, source: string, target: string): Promise<boolean> {
  return new Promise((resolve) => {
    const child = spawn(program, ["-c", "-R", "-P", source, target], { stdio: "ignore" });
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });
}

/** Why a path is not copied where a link of the worktree leads the folder it would be written in out of the worktree. */
export const LEADS_OUT = "a link in the worktree leads its folder out of the worktree";

/**
 * Whether the nearest folder of `target` that stands lies inside `root` once
 * each link is read: a link the worktree's branch tracks can lead a path out
 * of the worktree, and a write follows it. A folder that stands and cannot
 * be read through, as a link to nothing, leads nowhere a write may go.
 * `root` is a real path.
 */
async function staysInside(root: string, target: string): Promise<boolean> {
  for (let folder = dirname(target); ; folder = dirname(folder)) {
    try {
      const inside = relative(root, await realpath(folder));
      return inside === "" || (inside !== ".." && !inside.startsWith(`..${sep}`) && !isAbsolute(inside));
    } catch {
      if ((await lstat(folder).then(() => true, () => false)) || dirname(folder) === folder) return false;
    }
  }
}

/** Why a path is not copied where it came to stand in the worktree while it was copied, as by a command in the person's pane: the copy is not moved over it. */
export const APPEARED = "it came to stand in the worktree during the copy, and was left as it is";

/** The errors with which a move refuses a target that stands. */
const STANDS = new Set(["EEXIST", "ENOTEMPTY", "ENOTDIR", "EISDIR"]);

/** The errors with which a hard link is refused where the volume makes none, as exFAT refuses one with `ENOTSUP`, or where it would cross volumes. */
const NO_HARD_LINK = new Set(["ENOTSUP", "EXDEV", "EPERM"]);

/**
 * Moves the copy at `stage` to `target`, and throws `APPEARED` where
 * anything stands at `target`, with no write over it: a folder by `rename`,
 * which refuses a file and a folder that is not empty, a link by making it
 * again, and anything else by a hard link, or, where the volume makes no
 * hard link, by a copy that refuses a target that stands. Each of these
 * refuses whatever stands, except that `rename` takes the place of an empty
 * folder.
 */
async function place(stage: string, target: string): Promise<void> {
  const kind = await lstat(stage);
  try {
    if (kind.isDirectory()) await rename(stage, target);
    // A hard link of a link is, on macOS, a hard link of the file it names.
    else if (kind.isSymbolicLink()) await symlink(await readlink(stage), target);
    else
      await link(stage, target).catch((error: NodeJS.ErrnoException) => {
        if (!NO_HARD_LINK.has(error.code ?? "")) throw error;
        return copyFile(stage, target, files.COPYFILE_EXCL);
      });
  } catch (error) {
    throw STANDS.has((error as NodeJS.ErrnoException).code ?? "") ? new Error(APPEARED) : error;
  }
}

/** The start of the name of the folder `copyPath` writes a copy in. */
const STAGING = ".owlery-copy-";
/** The whole name of that folder, which `mkdtemp` ends with six letters or digits. */
const STAGING_NAME = /^\.owlery-copy-[A-Za-z0-9]{6}$/;

/** What the `.gitignore` of a staging folder holds, so git sees nothing in the folder. */
const UNSEEN = "*\n";

/** The folder of a staging folder that holds the copy, beside its `.gitignore`. */
const COPY = "copy";

/** Gives `folder` and each folder under it its owner's read, write and search bits, since a copy keeps the modes of the source's folders. A link is not followed. */
async function writable(folder: string): Promise<void> {
  const kind = await lstat(folder).catch(() => null);
  if (!kind?.isDirectory()) return;
  await chmod(folder, (kind.mode & 0o7777) | 0o700);
  for (const name of await readdir(folder)) await writable(join(folder, name));
}

/**
 * Removes `copy`, a copy the daemon made in a staging folder. Where a folder
 * the source kept read-only refuses the removal of what it holds, it gives
 * the copy's folders their owner's write bit and removes it again.
 */
async function removeCopy(copy: string): Promise<void> {
  await rm(copy, { recursive: true, force: true }).catch(async (error: NodeJS.ErrnoException) => {
    if (error.code !== "EACCES" && error.code !== "EPERM") throw error;
    await writable(copy);
    await rm(copy, { recursive: true, force: true });
  });
}

/**
 * Removes the staging folder `staging`, the copy in it before its
 * `.gitignore`, by `removeCopy`, and throws where either removal fails.
 * `staging` is a folder, never a link, since the removal of the copy
 * resolves the folder's name: `copyPath` made it, and `removeLeftCopies`
 * passes over a link. A `cp` that a stopped daemon started may still write
 * in the copy, and a removal it defeats, or one the daemon's stop cuts
 * short, then leaves the folder with its `.gitignore`, so git still sees
 * nothing in it and a later setup removes it. Once the copy is gone, such a
 * `cp` makes nothing there again, since it makes no folder above its target.
 */
async function removeStaging(staging: string): Promise<void> {
  await removeCopy(join(staging, COPY));
  await rm(staging, { recursive: true, force: true });
}

/** What the error of a path that failed to copy adds where its staging folder, `name`, could not be removed, for `why`. */
function stagingStayed(name: string, why: string): string {
  return `its staging folder ${name} stayed beside it, which git ignores: ${why}`;
}

/**
 * Removes from `folder` each staging folder a copy left, as where the daemon
 * stopped during the copy and `copyPath` never removed its own: a folder of
 * the staging folder's name that is empty, or that holds the `.gitignore`
 * `copyPath` writes, with all else it holds, by `removeStaging`. One whose
 * copy something still writes in stays, as git ignores it. A link of that
 * name stays too: no copy made it, and a removal inside it would follow it
 * out of `folder`. Nothing else in `folder` is touched, and a `folder` that
 * does not stand holds none.
 */
async function removeLeftCopies(folder: string): Promise<void> {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => [] as Dirent[]);
  for (const entry of entries) {
    // `readdir` reads each entry without following it, so a link is no folder here.
    if (!entry.isDirectory() || !STAGING_NAME.test(entry.name)) continue;
    const left = join(folder, entry.name);
    // A copy stopped before it wrote the `.gitignore` left the folder empty.
    if (await rmdir(left).then(() => true, () => false)) continue;
    if ((await readFile(join(left, ".gitignore"), "utf8").catch(() => null)) === UNSEEN) await removeStaging(left).catch(() => {});
  }
}

/**
 * Copies `source` to `target` through a folder of its own beside the
 * target, so nothing stands at the target until the copy is whole: clones it
 * with `clone` run as `cp -c -R -P`, copies it with Node's copy in place of
 * what a failed clone left, then `place`s it. Git sees nothing in that
 * folder, which holds a `.gitignore` of `*` and the copy one folder further
 * down, so a command in the person's pane neither lists nor adds the copy
 * before it stands in its place, nor a folder a stopped daemon left. The
 * folder goes, with whatever a failed copy left in it, by `removeStaging`.
 * Where a failed copy's folder cannot be removed, the error it throws names
 * the folder, which stays with its `.gitignore`.
 */
async function copyPath(clone: string, source: string, target: string): Promise<void> {
  const staging = await mkdtemp(join(dirname(target), STAGING));
  try {
    // The repository's patterns may be anchored at its top, which this folder may stand below, so the folder says itself what git ignores in it.
    await writeFile(join(staging, ".gitignore"), UNSEEN);
    // One folder further down, so an included path named `.gitignore` is not that file.
    const stage = join(staging, COPY, basename(target));
    await mkdir(dirname(stage));
    if (!(await cloned(clone, source, stage))) {
      await removeCopy(stage);
      await cp(source, stage, { recursive: true, verbatimSymlinks: true, force: false, errorOnExist: false });
    }
    await place(stage, target);
  } catch (error) {
    // The path is listed as failed, so its error names the folder where the folder could not go, and the setup never says nothing of the path stays when something does.
    const why = error instanceof Error ? error.message : String(error);
    await removeStaging(staging).catch((removal: unknown) => {
      throw new Error(`${why}; ${stagingStayed(basename(staging), removal instanceof Error ? removal.message : String(removal))}`);
    });
    throw error;
  }
  await removeStaging(staging).catch(() => {});
}

/** Runs `act` with a file outside the repository that holds the person's patterns, readable by the user alone, and removes the file once `act` ended; with null where the person set none. Git reads patterns from a file as it reads those of `.worktreeinclude`, its comments and its spaces at a line's end among them, and an argument it reads otherwise. */
async function withPatternsFile<T>(patterns: string | null, act: (file: string | null) => Promise<T>): Promise<T> {
  if (patterns === null) return act(null);
  const folder = await mkdtemp(join(tmpdir(), "owlery-patterns-"));
  try {
    const file = join(folder, "patterns");
    await writeFile(file, patterns, { mode: 0o600 });
    return await act(file);
  } finally {
    await rm(folder, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * The paths of the main checkout `repo` that a pattern of its
 * `.worktreeinclude` or of `own`, the person's patterns, matches and git
 * ignores, each as git names it, a folder with a slash at its end: those that
 * `git ls-files --others --ignored --exclude-from` lists with a folder as one
 * path, which `git check-ignore` then confirms git ignores. Git is given the
 * person's patterns after the repository's, so it reads the two as one list,
 * and a pattern of the person's that opens with `!` takes out a path the
 * repository's matched. Where the person set none, a `.worktreeinclude` that
 * does not stand is git's failure, and where they set some, theirs alone are
 * read. Where either git command fails, none, and `failure` says why.
 * `copyIncluded` copies them, and the keeper of ready worktrees reads what
 * they hold (`ready-worktree.ts`).
 */
export async function includedPaths(repo: string, own: string | null = null): Promise<{ paths: string[]; failure: null } | { paths: []; failure: string }> {
  const include = join(repo, INCLUDE_FILE);
  let listed: Awaited<ReturnType<typeof gitWith>>;
  try {
    listed = await withPatternsFile(own, async (file) => {
      const texts = file === null ? [include] : (await isFile(include)) ? [include, file] : [file];
      return gitWith(repo, ["ls-files", "--others", "--ignored", ...texts.map((text) => `--exclude-from=${text}`), "--directory", "-z"], "");
    });
  } catch (error) {
    return { paths: [], failure: `the patterns of your own could not be handed to git: ${error instanceof Error ? error.message : String(error)}` };
  }
  if (listed.code !== 0) return { paths: [], failure: complaint("ls-files", listed) };
  // A folder that holds an ignored path is listed too, and git ignores no such folder itself.
  const ignored = await gitWith(repo, ["check-ignore", "--stdin", "-z"], listed.stdout);
  // `check-ignore` exits 1 where it prints nothing: none of the paths is ignored.
  if (ignored.code !== 0 && !(ignored.code === 1 && ignored.stdout === "")) return { paths: [], failure: complaint("check-ignore", ignored) };
  return { paths: ignored.stdout.split("\0").filter((entry) => entry !== ""), failure: null };
}

/**
 * Copies into `worktree` each path of the main checkout `repo` that a
 * pattern of its `.worktreeinclude` or of `own`, the person's patterns,
 * matches and git ignores, as `includedPaths` lists them, so
 * a tracked file and an untracked file git does not ignore are never
 * copied. A folder is copied whole, a link as a link with its target as it
 * reads, and a path that already stands in the worktree is neither written
 * over nor listed. A path whose folder a link of the worktree leads out of
 * it is listed as not copied, and nothing is written there. In each other
 * path's folder, whether the path stands or not, a staging folder a stopped
 * copy left is removed once nothing writes in it (`removeLeftCopies`). The
 * folders the worktree lacks above a path are made, then the path is cloned
 * beside its place with
 * `clone` run as `cp -c -R -P`, which copies the bytes itself where no clone
 * can be made, as on a volume that is not APFS or across volumes. Where that
 * process fails, as on a file it cannot read, or cannot start, Node's copy
 * writes the path there instead. The copy then moves into its place whole.
 * A path that came to stand in the worktree meanwhile is left as it is and
 * listed as not copied. A path that
 * fails to copy is listed with its error, nothing of it is left in the
 * worktree, the folders made for it among them, and the others go on. A
 * copy that holds a folder the source keeps read-only is made writable to
 * be removed. Where its staging folder still cannot be removed, the folder
 * stays, with the folders above it, and the path's error names it. Where
 * either git command fails, nothing is copied and `failure` says why;
 * nothing is thrown.
 */
export async function copyIncluded(repo: string, worktree: string, clone = CLONE, own: string | null = null): Promise<{ copied: string[]; copiedCount: number; failed: { path: string; why: string }[]; failure: string | null }> {
  const none = { copied: [], copiedCount: 0, failed: [] };
  const included = await includedPaths(repo, own);
  if (included.failure !== null) return { ...none, failure: included.failure };
  let root: string;
  try {
    // macOS reaches its temporary folders through a link, so the worktree is compared by its real path.
    root = await realpath(worktree);
  } catch (error) {
    return { ...none, failure: `the worktree could not be read: ${error instanceof Error ? error.message : String(error)}` };
  }
  const copied: string[] = [];
  const failed: { path: string; why: string }[] = [];
  const swept = new Set<string>();
  for (const path of included.paths) {
    // A folder is listed with a slash at its end, and stands in the worktree without it. `cp` given a folder with the slash would copy what it holds.
    const source = join(repo, path.replace(/\/$/, ""));
    const target = join(worktree, path.replace(/\/$/, ""));
    // Before any read or write of the target, each of which follows the links above it.
    if (!(await staysInside(root, target))) {
      failed.push({ path, why: LEADS_OUT });
      continue;
    }
    // A copy into this folder that a stopped daemon left goes, whatever has come to stand at the path since.
    if (!swept.has(dirname(target))) {
      swept.add(dirname(target));
      await removeLeftCopies(dirname(target));
    }
    try {
      await lstat(target);
      continue;
    } catch {
      // Nothing stands there, so the path is copied.
    }
    let made: string | undefined;
    try {
      // `cp` makes none of the folders above its target, which the check above holds inside the worktree.
      made = await mkdir(dirname(target), { recursive: true });
      await copyPath(clone, source, target);
      copied.push(path);
    } catch (error) {
      failed.push({ path, why: error instanceof Error ? error.message : String(error) });
      // The folders made for the path go with it, each where nothing else came to stand in it, so a run again finds the path missing.
      for (let folder = dirname(target); made !== undefined && folder.startsWith(made); folder = dirname(folder)) {
        if (!(await rmdir(folder).then(() => true, () => false))) break;
      }
    }
  }
  return { copied: copied.slice(0, COPIES_LISTED), copiedCount: copied.length, failed: failed.slice(0, COPIES_LISTED), failure: null };
}

/**
 * The setup as it ends: at the exit of its command's process with
 * `exitCode`, or at once where no command stands or none could run, with a
 * null code. It succeeded where the code is 0 or null, no copy failed and
 * nothing gave a `failure`, the one of `end` before the setup's own.
 */
export function endedSetup(setup: WorktreeSetup, end: { exitCode: number | null; failure: string | null }, now: number): WorktreeSetup {
  const failure = end.failure ?? setup.failure;
  const failed = failure !== null || setup.failedCopies.length > 0 || (end.exitCode !== null && end.exitCode !== 0);
  return { ...setup, state: failed ? "failed" : "succeeded", exitCode: end.exitCode, failure, endedAt: now };
}

/** The sentence of a setup whose command, the person's or the repository's, was another than the one shown before the press, or one where none was shown, or none where one was: no command ran. */
export const COMMAND_CHANGED = "The setup's command changed after the setup was shown, so no command ran.";

/**
 * Begins the setup of a worktree of the repository `repo`, the one a new
 * worktree gets (`person-setup.ts#newSetup`): reads the two files, and copies
 * the included paths where `.worktreeinclude` stands or the person set
 * patterns. Null where the repository names no setup and the person set none.
 * Where a command stands, it is the person's own or the text the person
 * approved for the repository, whole, and it is `shown`, the
 * text the person was shown before the press, whole, the setup is `running`
 * and names no pane yet: the daemon starts the pane. In each other case the
 * setup has ended by the copy, and names the command a new worktree runs, so
 * the next showing names it. It succeeded where no command stands and none
 * was shown. Where the command is the repository's, it failed with
 * `COMMAND_CHANGED_SINCE_APPROVED` (`setup-command.ts`) where the person
 * approved another command of the repository. Otherwise it failed with
 * `COMMAND_CHANGED` where the command is not the one shown. Where the person
 * approved no command of the repository and its command is the one shown, the
 * setup is `unapproved` and did not fail for it. `kept` gives what the store
 * keeps of the repository's setup, the approval and what the person set
 * (`setup-command.ts#keptIn`). It is read before the copy for the patterns
 * and after it for the command, so an approval taken back, and a command of
 * the person's saved or cleared, during the copy runs nothing the person was
 * not shown. A `.worktreesetup` that cannot be read, where the person set no
 * command, is a setup that failed, and nothing is copied. `now` is read when
 * the setup begins, before the copy, and again where it ends, after it.
 */
export async function beginSetup(repo: string, worktree: string, now: () => number, shown: string | null, kept: () => KeptSetup): Promise<WorktreeSetup | null> {
  const begun = { copied: [], copiedCount: 0, failedCopies: [], command: null, paneId: null, state: "running" as const, exitCode: null, failure: null, startedAt: now(), endedAt: null };
  const unread = (setup: WorktreeSetup, why: string): WorktreeSetup => endedSetup(setup, { exitCode: null, failure: `${SETUP_FILE} could not be read: ${why}` }, now());
  const files = await readSetup(repo);
  const first = kept().own;
  const before = newSetup(files, first);
  if (before.unread !== null) return unread(begun, before.unread);
  if (!before.includes && before.command === null) return null;
  const copy = before.includes ? await copyIncluded(repo, worktree, CLONE, first.patterns) : { copied: [], copiedCount: 0, failed: [], failure: null };
  // The command runs with the person's rights, so only as they wrote it or approved it, and were shown it.
  const { approved, own } = kept();
  const named = newSetup(files, own);
  const setup: WorktreeSetup = { ...begun, copied: copy.copied, copiedCount: copy.copiedCount, failedCopies: copy.failed, command: named.command, failure: copy.failure };
  if (named.unread !== null) return unread(setup, named.unread);
  const approval = own.command === null ? approvalOf(named.command, approved) : "approved";
  if (approval === "changed") return endedSetup(setup, { exitCode: null, failure: COMMAND_CHANGED_SINCE_APPROVED }, now());
  if (named.command !== shown) return endedSetup(setup, { exitCode: null, failure: COMMAND_CHANGED }, now());
  if (approval === "unapproved") return endedSetup({ ...setup, unapproved: true }, { exitCode: null, failure: null }, now());
  return named.command === null ? endedSetup(setup, { exitCode: null, failure: null }, now()) : setup;
}

/** Refuses the approval of `command` for the repository whose main checkout is `repo` where `.worktreesetup` holds another text now, or none, or cannot be read, so the person approves only a command they were shown and the file still holds (#1094). */
export async function refuseMovedApproval(repo: string, command: string): Promise<void> {
  const { command: held, unread } = await readSetup(repo);
  if (unread !== null) throw new Error(`${SETUP_FILE} could not be read: ${unread}`);
  if (held !== command) throw new Error(APPROVAL_MOVED);
}

/** The sentence of a setup whose pane the daemon ended, at a close, an archive, a removal or a delete. */
export const PANE_ENDED = "The setup pane ended before its command did.";

/** The sentence of a setup the store read as running at the daemon's start. */
export const DAEMON_STOPPED = "The daemon stopped before the setup command ended.";

/** The sentence of a setup whose command's process a signal ended, by the signal's name where the system names it, as "SIGTERM". */
export function signalEnded(signal: number): string {
  const name = Object.entries(constants.signals).find(([, number]) => number === signal)?.[0];
  return `The setup command was ended by ${name ?? `signal ${signal}`}.`;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
const isNumberOrNull = (value: unknown): value is number | null => value === null || typeof value === "number";

/** Whether a value read from a file is a setup with every field of the protocol's. */
export function isWorktreeSetup(value: unknown): value is WorktreeSetup {
  return (
    isRecord(value) &&
    Array.isArray(value.copied) &&
    value.copied.every((path) => typeof path === "string") &&
    typeof value.copiedCount === "number" &&
    Array.isArray(value.failedCopies) &&
    value.failedCopies.every((entry) => isRecord(entry) && typeof entry.path === "string" && typeof entry.why === "string") &&
    isTextOrNull(value.command) &&
    isNumberOrNull(value.paneId) &&
    (value.state === "running" || value.state === "succeeded" || value.state === "failed") &&
    isNumberOrNull(value.exitCode) &&
    isTextOrNull(value.failure) &&
    typeof value.startedAt === "number" &&
    isNumberOrNull(value.endedAt) &&
    (value.takenReady === undefined || value.takenReady === true) &&
    (value.unapproved === undefined || value.unapproved === true)
  );
}

/** A copy of a setup with only the protocol's fields, its lists among them. */
export function setupOf(setup: WorktreeSetup): WorktreeSetup {
  const { copied, copiedCount, failedCopies, command, paneId, state, exitCode, failure, startedAt, endedAt, takenReady, unapproved } = setup;
  return { copied: [...copied], copiedCount, failedCopies: failedCopies.map(({ path, why }) => ({ path, why })), command, paneId, state, exitCode, failure, startedAt, endedAt, ...(takenReady === true ? { takenReady } : {}), ...(unapproved === true ? { unapproved } : {}) };
}
