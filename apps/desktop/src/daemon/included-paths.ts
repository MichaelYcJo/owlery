// Which paths of a repository's main checkout a new worktree gets, a subject
// of its own (#2033): what the patterns of `.worktreeinclude` name and git
// ignores, and then what the person's own patterns add to that and keep out
// of it. The copy into a new worktree and into one kept ready
// (`worktree-setup.ts#copyIncluded`) and the reading of what a ready one was
// made from (`ready-made-from.ts#filesNow`) take their paths from here, and
// none of them reads a pattern itself. Git decides what each line matches,
// never Owlery's own reading of it, and git runs with arguments, never
// through a shell. Nothing here writes in the repository.
import type { Dirent } from "node:fs";
import { mkdtemp, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gitWith } from "./bounded-git";

export const INCLUDE_FILE = ".worktreeinclude";

/** Whether a file, and not a folder, stands at the path. */
export async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

/** The paths `text` holds, as git prints and reads them with `-z`. */
const split = (text: string): string[] => text.split("\0").filter((entry) => entry !== "");

/** The error of a git that failed: its first line of complaint, or its exit code where it printed none. */
function failed(command: string, { code, stderr }: { code: number | null; stderr: string }): Error {
  return new Error(stderr.split("\n").find((line) => line.trim() !== "")?.trim() ?? `git ${command} ended with ${String(code)}`);
}

/** What `git <command> <args>` printed in `cwd`. It throws where git failed. */
async function answer(cwd: string, command: string, ...args: string[]): Promise<string> {
  const result = await gitWith(cwd, [command, ...args], "");
  if (result.code !== 0) throw failed(command, result);
  return result.stdout;
}

/**
 * Those of `paths` that `git check-ignore`, given `options`, says are
 * ignored in `cwd`. It throws where git failed. Each path is handed with `./` in front, since git reads a path
 * that opens with `:` as one of its own forms.
 */
async function ignoredOf(cwd: string, paths: string[], options: string[] = []): Promise<Set<string>> {
  if (paths.length === 0) return new Set();
  const result = await gitWith(cwd, [...options, "check-ignore", "--stdin", "-z"], paths.map((path) => `./${path}\0`).join(""));
  // It exits 1 where it prints nothing: none of the paths is ignored.
  if (result.code !== 0 && !(result.code === 1 && result.stdout === "")) throw failed("check-ignore", result);
  return new Set(split(result.stdout).map((path) => path.slice("./".length)));
}

/** The folders above a path, each as git names one, with a slash at its end. */
function* above(path: string): Generator<string> {
  for (let at = path.indexOf("/"); at !== -1 && at < path.length - 1; at = path.indexOf("/", at + 1)) yield path.slice(0, at + 1);
}

/** Whether `paths` holds the path or a folder above it. */
function covers(paths: ReadonlySet<string>, path: string): boolean {
  if (paths.has(path)) return true;
  for (const folder of above(path)) if (paths.has(folder)) return true;
  return false;
}

/** A path as two spellings of one name compare: macOS shows a letter and its marks alike whether they stand on the disk as one character or as several. */
const asRead = (path: string): string => path.normalize("NFC");

/** The paths in their order, without one that stands in a folder that is among them. */
function topmost(paths: string[]): string[] {
  const byName = new Map(paths.map((path) => [asRead(path), path]));
  const names = new Set(byName.keys());
  return [...byName].filter(([name]) => ![...above(name)].some((folder) => names.has(folder))).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, path]) => path);
}

/**
 * The untracked paths of `repo` that git ignores, a folder git ignores whole
 * as one path. Git's listing also names a folder that merely holds nothing
 * but ignored paths, beside those paths, and that folder is left to them:
 * each folder is asked for without the slash at its end, with which a
 * pattern such as `keep/*` matches `keep` itself.
 */
async function ignoredPaths(repo: string): Promise<Set<string>> {
  const listed = split(await answer(repo, "ls-files", "--others", "--ignored", "--exclude-standard", "--directory", "-z"));
  const folders = await ignoredOf(repo, listed.filter((path) => path.endsWith("/")).map((path) => path.slice(0, -1)));
  return new Set(listed.filter((path) => !path.endsWith("/") || folders.has(path.slice(0, -1))));
}

/** What the patterns of `file` name of `repo`, read by git as one list, and `ignored` holds: of a folder they name that git ignores in part, what git ignores in it. */
async function named(repo: string, file: string, ignored: ReadonlySet<string>): Promise<string[]> {
  const names = new Set(split(await answer(repo, "ls-files", "--others", "--ignored", `--exclude-from=${file}`, "--directory", "-z")));
  return [...[...names].filter((path) => covers(ignored, path)), ...[...ignored].filter((path) => covers(names, path))];
}

/** Lines of the person's patterns that stand together and do the same: they add what they match, or leave it out. */
interface Step {
  leavesOut: boolean;
  /** The patterns, one a line, without the `!` of a line that leaves out. */
  patterns: string;
}

/** The person's patterns as steps, in their order. Without its `!`, a line that goes on with `#` or `!` would be a comment or would take back, so it gets the backslash with which git reads the character as itself. */
function stepsOf(own: string): Step[] {
  const steps: Step[] = [];
  // Git passes over the mark some editors write at the start of a file, which would hide a first line's `!`.
  for (const line of own.replace(/^﻿/u, "").split("\n")) {
    const leavesOut = line.startsWith("!");
    const pattern = leavesOut ? asRead(line.slice(1)).replace(/^(?=[!#])/u, "\\") : line;
    // Git trims the spaces, and matches the empty pattern that is left with the end of each folder's name.
    if (/^[ \r]*$/u.test(pattern) || (!leavesOut && line.startsWith("#"))) continue;
    const last = steps.at(-1);
    if (last?.leavesOut === leavesOut) last.patterns += `${pattern}\n`;
    else steps.push({ leavesOut, patterns: `${pattern}\n` });
  }
  return steps;
}

/** A path to copy, and what stands in it where it is a folder: null for a folder that cannot be read. */
interface Standing {
  path: string;
  holds: Standing[] | null;
}

/** The errors of a folder that no copy can read either, or that is gone. */
const UNREADABLE = new Set(["EACCES", "EPERM", "ENOENT", "ENOTDIR"]);

/** Reads what stands at `path` of `repo`, a clone of another repository inside a folder among it, which git's own listing passes over. A link is not followed. */
async function standing(repo: string, path: string): Promise<Standing> {
  if (!path.endsWith("/")) return { path, holds: [] };
  let entries: Dirent[];
  try {
    entries = await readdir(join(repo, path), { withFileTypes: true });
  } catch (error) {
    // It stays in the list, and its copy fails and says why. Any other error, as where too many files are open, could pass before the copy, which would then hold what was never asked about.
    if (UNREADABLE.has((error as NodeJS.ErrnoException).code ?? "")) return { path, holds: null };
    throw error;
  }
  const holds: Standing[] = [];
  for (const entry of entries) holds.push(await standing(repo, `${path}${entry.name}${entry.isDirectory() ? "/" : ""}`));
  return { path, holds };
}

/** The path of `at` and of everything in it. */
function* pathsIn(at: Standing): Generator<string> {
  yield at.path;
  for (const held of at.holds ?? []) yield* pathsIn(held);
}

/** What is left of `at` without the paths `out` holds and all below them: `at` itself where nothing of it is left out, and otherwise its parts. */
function partsLeft(at: Standing, out: ReadonlySet<string>): string[] {
  if (out.has(asRead(at.path))) return [];
  const parts = (at.holds ?? []).map((held) => ({ held, left: partsLeft(held, out) }));
  return parts.every(({ held, left }) => left.length === 1 && left[0] === held.path) ? [at.path] : parts.flatMap(({ left }) => left);
}

/**
 * `paths` without what the patterns of `file` match, a folder with all it
 * holds. Git is asked about each path that stands in them, by its name, in
 * `asked`, a repository that holds no file, so `file` is the one list of
 * patterns git reads: no ignore file of the repository or of the person's
 * account has a say. Case counts as it does for git in `repo`.
 */
async function without(repo: string, paths: string[], file: string, asked: string): Promise<string[]> {
  if (paths.length === 0) return paths;
  await answer(asked, "init", "--quiet", "--template=");
  const ignoresCase = (await answer(repo, "config", "--type=bool", "--default=false", "--get", "core.ignorecase")).trim();
  const stands: Standing[] = [];
  for (const path of paths) stands.push(await standing(repo, path));
  const names = stands.flatMap((at) => [...pathsIn(at)].map(asRead));
  const out = await ignoredOf(asked, names, ["-c", `core.ignorecase=${ignoresCase}`, "-c", `core.excludesFile=${file}`]);
  return topmost(stands.flatMap((at) => partsLeft(at, out)));
}

/** Runs `act` with a folder outside the repository, readable by the user alone, that holds the file `patterns` and the empty folder `asked`, and removes it once `act` ended. Git reads patterns from a file as it reads those of `.worktreeinclude`, its comments and its spaces at a line's end among them, and an argument it reads otherwise. */
async function withPatterns<T>(patterns: string, act: (file: string, asked: string) => Promise<T>): Promise<T> {
  const folder = await mkdtemp(join(tmpdir(), "owlery-patterns-"));
  try {
    const file = join(folder, "patterns");
    await writeFile(file, patterns, { mode: 0o600 });
    return await act(file, await mkdtemp(join(folder, "asked-")));
  } finally {
    await rm(folder, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * The paths of the main checkout `repo` that a new worktree gets, each as git
 * names it, a folder with a slash at its end, and none that stands in
 * another. The patterns of its `.worktreeinclude`, which git reads as one
 * list, give what they match and git ignores. Then each line of `own`, the
 * person's patterns, acts on that in its order: one that opens with `!`
 * leaves out what it matches, a folder with all it holds, whatever named it,
 * and each other one adds what it matches and git ignores. A folder that
 * holds something left out is given by its parts, and each other one as one
 * path. Where the person set none, a `.worktreeinclude` that does not stand
 * is git's failure, and where they set some, theirs alone are read. Where
 * git fails for any of the patterns, or a folder cannot be read now and could
 * be when it is copied, there is no path and `failure` says why, since a list
 * made without one line, or one folder, could copy what a line leaves out.
 */
export async function includedPaths(repo: string, own: string | null = null): Promise<{ paths: string[]; failure: null } | { paths: []; failure: string }> {
  const include = join(repo, INCLUDE_FILE);
  try {
    const ignored = await ignoredPaths(repo);
    let paths = own === null || (await isFile(include)) ? topmost(await named(repo, include, ignored)) : [];
    for (const { leavesOut, patterns } of own === null ? [] : stepsOf(own)) {
      const before = paths;
      paths = await withPatterns(patterns, async (file, asked) => (leavesOut ? without(repo, before, file, asked) : topmost([...before, ...(await named(repo, file, ignored))])));
    }
    return { paths, failure: null };
  } catch (error) {
    return { paths: [], failure: error instanceof Error ? error.message : String(error) };
  }
}
