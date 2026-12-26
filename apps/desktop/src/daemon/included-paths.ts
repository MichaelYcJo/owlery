// Which paths of a repository's main checkout a new worktree gets, a subject
// of its own (#2033): what the patterns of `.worktreeinclude` name and git
// ignores, and then what the person's own patterns add to that and keep out
// of it. The copy into a new worktree (`worktree-setup.ts#beginSetup`) and
// into one kept ready (`worktree-setup.ts#copyIncluded`) and the reading of what a ready one was
// made from (`ready-made-from.ts#filesNow`) take their paths from here, and
// so does the judgment of which of the person's lines do nothing
// (`idle-patterns.ts`), which asks git of one line at a time by the two
// questions that make the list, `takenIn` and `withMatcher`. None of them
// reads a pattern itself. Git decides what each line matches,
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

/** A line of the person's patterns that git is given. */
export interface PersonLine {
  /** The line as the person wrote it, without its line end. */
  line: string;
  /** Whether it opens with `!` and leaves out what it matches. */
  leavesOut: boolean;
  /** The pattern git is given for it: a line that leaves out without its `!`. */
  pattern: string;
}

/** Whether git reads a pattern as an empty line: it trims the spaces, and matches the empty pattern that is left with the end of each folder's name. */
export const isEmpty = (pattern: string): boolean => /^[ \r]*$/u.test(pattern);

/** The lines of the person's patterns in their order, without the comments and the empty lines; a `!` with nothing after it is among them. Without its `!`, a line that goes on with `#` or `!` would be a comment or would take back, so it gets the backslash with which git reads the character as itself. */
export function linesOf(own: string): PersonLine[] {
  return own.split("\n").flatMap((written, index) => {
    // Git passes over the mark some editors write at the start of a file, which would hide a first line's `!`.
    const read = index === 0 ? written.replace(/^\uFEFF/u, "") : written;
    const leavesOut = read.startsWith("!");
    if (!leavesOut && (isEmpty(read) || read.startsWith("#"))) return [];
    return [{ line: written.replace(/\r$/u, ""), leavesOut, pattern: leavesOut ? asRead(read.slice(1)).replace(/^(?=[!#])/u, "\\") : read }];
  });
}

/** Lines of the person's patterns that stand together and do the same: they add what they match, or leave it out. */
interface Step {
  leavesOut: boolean;
  /** The patterns, one a line, as `PersonLine` holds each. */
  patterns: string;
}

/** The person's patterns as steps, in their order. */
function stepsOf(own: string): Step[] {
  const steps: Step[] = [];
  for (const { leavesOut, pattern } of linesOf(own)) {
    if (isEmpty(pattern)) continue;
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

/** What `patterns`, lines of the person's that add, name of `repo` and `ignored`, its `ignoredPaths`, holds. */
export function takenIn(repo: string, patterns: string, ignored: ReadonlySet<string>): Promise<string[]> {
  return withPatterns(patterns, (file) => named(repo, file, ignored));
}

/** Those of `names`, paths as `asRead` gives them, that `patterns` match, or that stand below one they match. */
export type Matcher = (patterns: string, names: string[]) => Promise<Set<string>>;

/**
 * Runs `act` with a matcher of patterns that leave out. Git is asked about
 * each path by its name in a repository that holds no file, so the patterns
 * handed over are the one list git reads: no ignore file of the repository or
 * of the person's account has a say. Case counts as it does for git in
 * `repo`. The matcher makes that repository at the first question that names
 * a path, and `act` asks one question after another, since each is handed
 * over in the same file.
 */
export function withMatcher<T>(repo: string, act: (matched: Matcher) => Promise<T>): Promise<T> {
  return withPatterns("", (file, asked) => {
    let ignoresCase: string | undefined;
    return act(async (patterns, names) => {
      if (names.length === 0) return new Set();
      if (ignoresCase === undefined) {
        await answer(asked, "init", "--quiet", "--template=");
        ignoresCase = (await answer(repo, "config", "--type=bool", "--default=false", "--get", "core.ignorecase")).trim();
      }
      await writeFile(file, patterns);
      return ignoredOf(asked, names, ["-c", `core.ignorecase=${ignoresCase}`, "-c", `core.excludesFile=${file}`]);
    });
  });
}

/** `paths` without what `patterns` match, a folder with all it holds, and the names of what was matched. */
async function without(repo: string, paths: string[], patterns: string): Promise<{ left: string[]; out: Set<string> }> {
  const stands: Standing[] = [];
  for (const path of paths) stands.push(await standing(repo, path));
  const names = stands.flatMap((at) => [...pathsIn(at)].map(asRead));
  const out = await withMatcher(repo, (matched) => matched(patterns, names));
  return { left: topmost(stands.flatMap((at) => partsLeft(at, out))), out };
}

/** One reading of which paths a new worktree gets. */
export interface Included {
  /** The paths it gets, as `includedPaths` gives them. */
  paths: string[];
  /** The names, as `asRead` gives them, of what a line of the person's leaves out and no later one takes in again. A folder of which something is copied is not among them. */
  keptOut: string[];
  /** The paths of the repository git ignores, as `ignoredPaths` gives them. */
  ignored: ReadonlySet<string>;
}

/** Those of `out` that no path of `paths` gives, by itself, by a folder above it or by something in it. */
function notCopied(out: ReadonlySet<string>, paths: string[]): string[] {
  const copied = new Set(paths.map(asRead));
  const parted = new Set([...copied].flatMap((path) => [...above(path)]));
  return [...out].filter((path) => !covers(copied, path) && !parted.has(path));
}

/** Reads which paths of the main checkout `repo` a new worktree gets and what the person's lines keep out of it, by the rule `includedPaths` states. It throws where git fails or a folder cannot be read now. */
export async function readIncluded(repo: string, own: string | null): Promise<Included> {
  const include = join(repo, INCLUDE_FILE);
  const ignored = await ignoredPaths(repo);
  let paths = own === null || (await isFile(include)) ? topmost(await named(repo, include, ignored)) : [];
  const out = new Set<string>();
  for (const { leavesOut, patterns } of own === null ? [] : stepsOf(own)) {
    if (leavesOut) {
      const step = await without(repo, paths, patterns);
      paths = step.left;
      for (const name of step.out) out.add(name);
    } else paths = topmost([...paths, ...(await takenIn(repo, patterns, ignored))]);
  }
  return { paths, keptOut: notCopied(out, paths), ignored };
}

/** Why a reading failed, from what it threw. */
export const whyOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** One reading of which paths a new worktree gets, or why there is none, and then no path. */
export type IncludedPaths = (Included & { failure: null }) | { paths: []; failure: string };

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
 * Beside the paths stands what else the reading gave, by which
 * `idle-patterns.ts#idleKeepOuts` judges the lines that leave out.
 */
export async function includedPaths(repo: string, own: string | null = null): Promise<IncludedPaths> {
  try {
    return { ...(await readIncluded(repo, own)), failure: null };
  } catch (error) {
    return { paths: [], failure: whyOf(error) };
  }
}
