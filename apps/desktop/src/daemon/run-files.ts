// The files of a worktree that another program runs without being asked to run
// the repository's code (#469): which names they bear, whether a call's path
// is one, what a worktree holds of them, what moved between two reads, and
// the decision that names it. A file is of the class where a part of its path
// is one of `RUN_NAMES`, whether the part is a folder, a file or a link.
//
// The two reads around a stage's session say that a file differs, and not who
// wrote it: a file the person's editor or another program wrote between them
// reads as one the stage wrote. So the decision says what stood before and
// after the stage, and names no writer. A package script, a test and a file
// of a hooks folder are not of the class: they run because somebody runs the
// repository's command.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { lstat, readdir, readlink, realpath, stat } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
import type { ChainStageKind } from "../shared/protocol-chain";
import { type DiffersSays, listedWords, stageDiffers, stageName } from "./chain/says";
import { commitNamed, ignoredAmong, worktreeHead } from "./commit-reads";
import { foldedPart, placesOf } from "./role-grants";
import type { LocalDecision } from "./stage-outcome";
import { pathSaid } from "./taken-back-copies";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The names of the class, each as a part of a path: what Claude Code takes settings, hooks and servers from in the folder it starts in, what Codex takes settings and hooks from in a project the person trusts, what an editor takes a folder's tasks, hooks or servers from, the setup Owlery runs when it makes a worktree, once the person approved its text, and what a shell runs where the folder is its home. */
export const RUN_NAMES = [".claude", ".mcp.json", ".vscode", ".codex", ".cursor", ".zed", ".idea", ".worktreesetup", ".bashrc", ".bash_profile", ".bash_login", ".profile", ".zshrc", ".zprofile", ".zshenv", ".zlogin"] as const;

const NAMES: ReadonlySet<string> = new Set(RUN_NAMES);

/** Whether a path from the worktree's top is of the class: one of its parts, read as the grant reads a `.git` part (`role-grants.ts#foldedPart`), is one of `RUN_NAMES`. */
export function isRunFile(path: string): boolean {
  return path.split("/").some((part) => NAMES.has(foldedPart(part)));
}

const folded = (path: string): string => path.split("/").map(foldedPart).join("/");
const sameFile = (one: string, other: string): boolean => folded(one) === folded(other);

/**
 * The paths of the class a file tool's call names, from the worktree's top,
 * with `/` between their parts, and none where the call names none: each
 * reading of the call's path that the grant's rule reads
 * (`role-grants.ts#placesOf`), by its text and by where it really lands,
 * inside the worktree. Two readings that differ in case alone are one. It
 * judges no grant: a call the daemon refuses is not asked of here.
 */
export function runFilesOfCall(path: string, worktree: string): string[] {
  const inside = placesOf(path, worktree, worktree).filter((place) => !isAbsolute(place)).map((place) => place.split(sep).join("/"));
  return withRunFiles([], inside.filter((from) => isRunFile(from) && from !== ".." && !from.startsWith("../")));
}

/** The paths `named`, with each of `more` after them that names none of them yet, letter case and ignorable code points apart. */
export function withRunFiles(named: readonly string[], more: readonly string[]): string[] {
  const all = [...named];
  for (const path of more) if (!all.some((each) => sameFile(each, path))) all.push(path);
  return all;
}

/** The most entries, and the most bytes, one read of the class takes in. A worktree past either is not read, and the decision then says so. */
export const READ_BOUND = { entries: 50_000, bytes: 512 * 1024 * 1024 };

/** A file of the class as a read found it: what stands there, as a value that differs where it does, and the paths git knows it by, its own and, through a link, the one its bytes stand at. */
export interface RunFile {
  is: string;
  at: readonly string[];
}

/** What a read of a worktree found: the names of the class it looked for, which a build of Owlery may add to, the commit its head names, the commit a merge under way there takes in, or null, each file of the class by its path from the worktree's top, and by its path the object of each one the index holds otherwise than the head does, whatever the worktree holds of it. */
export interface RunFiles {
  names: readonly string[];
  head: string;
  merging: string | null;
  files: ReadonlyMap<string, RunFile>;
  staged: ReadonlyMap<string, string>;
}

const codeOf = (error: unknown): string | undefined => (error as NodeJS.ErrnoException).code;
/** Whether a read failed because nothing stands at the path. */
const isGone = (error: unknown): boolean => ["ENOENT", "ENOTDIR"].includes(codeOf(error) ?? "");
/** Whether a read failed because what stands there refuses it. */
const isRefused = (error: unknown): boolean => ["EACCES", "EPERM"].includes(codeOf(error) ?? "");
const nul = (printed: string): string[] => printed.split("\0").filter((path) => path !== "");

/** Whether a path is where a checkout beside others stands: below a folder `worktrees` of a folder `.claude`, where Claude Code makes its worktrees, with no part of the class between. */
function isCheckoutPlace(path: string): boolean {
  const parts = path.split("/").map(foldedPart);
  const at = parts.findLastIndex((part, index) => part === ".claude" && parts[index + 1] === "worktrees");
  return at !== -1 && parts.length > at + 2 && !parts.slice(at + 2).some((part) => NAMES.has(part));
}

/** The paths git lists in a folder, tracked, untracked and ignored, a folder it ignores whole or that is a repository of its own as one. It runs no monitor of files that the folder's configuration names. */
async function listedBy(folder: string, env?: NodeJS.ProcessEnv): Promise<string[]> {
  const listed = await Promise.all([["--cached", "--others", "--exclude-standard"], ["--others", "--ignored", "--exclude-standard", "--directory"]].map((which) => git(folder, ["-c", "core.fsmonitor=false", "ls-files", "-z", ...which], BRANCH_OUTPUT_BYTES, env)));
  return listed.flatMap(nul).map((path) => path.replace(/\/$/u, ""));
}

/** Whether a path git lists in a folder, or an earlier read held there, stands below that folder by its own parts: it is not absolute, holds no part `..`, and no folder above the entry is a link. The index holds any path a command put there, and a folder may have become a link since the earlier read. The entry itself may be a link, which the read holds by its own rule. */
async function standsBelow(folder: string, path: string): Promise<boolean> {
  const parts = path.split("/");
  if (isAbsolute(path) || parts.includes("..")) return false;
  for (let above = 1; above < parts.length; above += 1) {
    const entry = await lstat(join(folder, ...parts.slice(0, above))).catch(() => null);
    if (entry?.isSymbolicLink()) return false;
  }
  return true;
}

/** What git lists in a checkout that stands inside the worktree, or null where git cannot list it or reads the folder as part of another checkout. A stage may have written its configuration, so git runs none of its commands: no monitor of files, and no fetch of an object it lacks. A git that does not read `GIT_NO_LAZY_FETCH` is held from the fetch by `GIT_ALLOW_PROTOCOL`, which names no transport and stands above each `protocol.*` of a configuration. */
async function checkoutLists(folder: string): Promise<string[] | null> {
  const env = { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" };
  try {
    const printed = await git(folder, ["rev-parse", "--path-format=absolute", "--show-toplevel"], undefined, env);
    return (await realpath(printed.replace(/\n$/u, ""))) === (await realpath(folder)) ? await listedBy(folder, env) : null;
  } catch {
    return null;
  }
}

/** The folders of a git folder that hold no file a program runs and grow at each commit. */
const GIT_GROWS: ReadonlySet<string> = new Set(["objects", "logs"]);

/**
 * Reads the files of the class in a worktree, tracked, untracked or ignored:
 * those git lists, and each file below a folder of the class, one git ignores
 * whole and a submodule among them, but for an entry `.git` and what stands
 * in it. A checkout below `.claude/worktrees/` is read as the worktree is, by
 * the paths git lists there that are of the class from that checkout's top,
 * and file by file where git cannot list it. A folder of another name that
 * git ignores whole, such as `node_modules`, or that is a repository of its
 * own is not walked. `stood` are the paths an earlier read
 * held, which are read even where git lists them no more, as where a stage
 * made the folder above them a repository. A path that leaves the folder it
 * was listed in, by `..` or past a link, is not read. What the index holds of the class
 * is read beside the files, since a person's commit takes the index as it is.
 *
 * A file is read by its bytes. A link is read by its text and, where it leads
 * to a file or a folder inside the worktree or inside the repository's git
 * folder, where a crafter's commands write, by the bytes it leads to, those
 * below a folder by their paths below the link, but for the folders
 * `GIT_GROWS` of the git folder itself. One that leads to any other
 * place outside the worktree, which may be a folder of the person's own, to
 * nothing or to a folder it stands in is read by its text alone. An empty folder holds no file and is none. A file
 * whose bytes cannot be read is held by its size and its time, and an entry
 * that is neither a file, a folder nor a link by that alone. It throws git's
 * words where git cannot list the files, and its own past `READ_BOUND`.
 */
export async function readRunFiles(worktree: string, stood: Iterable<string> = [], bound: typeof READ_BOUND = READ_BOUND): Promise<RunFiles> {
  const top = await realpath(worktree);
  const head = await worktreeHead(worktree);
  const merging = await commitNamed(worktree, "MERGE_HEAD");
  const listed = await listedBy(worktree);
  const gitFolders = await Promise.all((await git(worktree, ["rev-parse", "--path-format=absolute", "--git-common-dir", "--git-dir"])).split("\n").filter((line) => line !== "").map((folder) => realpath(folder)));
  const files = new Map<string, RunFile>();
  let entries = 0;
  let bytes = 0;
  const counts = (size: number): void => {
    entries += 1;
    bytes += size;
    if (entries > bound.entries || bytes > bound.bytes) throw new Error(`the worktree holds more such files than Owlery reads, which is ${String(bound.entries)} files and ${String(Math.floor(bound.bytes / 1024 / 1024))} MB`);
  };
  /** Holds what stands at `path`, whose place by git's own paths is `at`, and what stands below it. `through` are the real folders that hold the links followed to it. */
  const visits = async (path: string, at: string, through: readonly string[]): Promise<void> => {
    if (files.has(path)) return;
    const file = join(top, path);
    let size = "";
    try {
      const entry = await lstat(file);
      size = `${String(entry.size)}:${String(entry.mtimeMs)}`;
      if (entry.isDirectory()) return await walks(path, at, through);
      if (entry.isSymbolicLink()) return await follows(path, at, through);
      counts(entry.size);
      files.set(path, { is: entry.isFile() ? await hashOf("", file) : "no file", at: [at] });
    } catch (error) {
      if (isGone(error)) return;
      if (!isRefused(error)) throw error;
      files.set(path, { is: `unread ${size}`, at: [at] });
    }
  };
  const walks = async (path: string, at: string, through: readonly string[]): Promise<void> => {
    counts(0);
    const folder = join(top, path);
    const stands = await readdir(folder);
    const below = stands.filter((name) => foldedPart(name) !== ".git");
    const checkout = below.length < stands.length && isCheckoutPlace(path) ? await checkoutLists(folder) : null;
    if (checkout !== null) {
      for (const from of checkout) if (isRunFile(from) && (await standsBelow(folder, from))) await visits(`${path}/${from}`, `${at}/${from}`, through);
      return;
    }
    // Only a link leads the walk into a git folder.
    const grows = through.length > 0 && gitFolders.includes(await realpath(folder));
    for (const name of below.filter((each) => !grows || !GIT_GROWS.has(each)).sort()) await visits(`${path}/${name}`, `${at}/${name}`, through);
  };
  const follows = async (path: string, at: string, through: readonly string[]): Promise<void> => {
    const text = `link:${await readlink(join(top, path))}`;
    counts(0);
    files.set(path, { is: await hashOf(text), at: [at] });
    const real = await realpath(join(top, path)).catch(() => null);
    if (real === null) return;
    const folders = [...through, await realpath(join(top, path, ".."))];
    const to = relative(top, real).split(sep).join("/");
    const inGit = gitFolders.some((folder) => `${real}${sep}`.startsWith(`${folder}${sep}`));
    const outside = to === "" || to === ".." || to.startsWith("../") || isAbsolute(to) || to.split("/").some((part) => foldedPart(part) === ".git");
    // A folder that holds this link, or one followed to it, would be walked into itself.
    if ((outside && !inGit) || folders.some((each) => `${each}${sep}`.startsWith(`${real}${sep}`))) return;
    const target = await stat(real);
    // Git knows no file of its own folder by a path.
    if (target.isDirectory()) return walks(path, inGit ? path : to, folders);
    if (!target.isFile()) return;
    counts(target.size);
    files.set(path, { is: await hashOf(text, real), at: inGit ? [at] : [at, to] });
  };
  for (const path of [...listed, ...stood]) if (isRunFile(path) && (await standsBelow(top, path))) await visits(path, path, []);
  return { names: RUN_NAMES, head, merging, files, staged: await stagedOf(worktree) };
}

/** Each entry of git's raw diff, printed with `-z` and without renames: its path, the later side's object, git's letter for it, and whether the mode of a file changed and its bytes did not. */
function rawEntries(printed: string): { path: string; object: string; letter: string; modeAlone: boolean }[] {
  const parts = nul(printed);
  return parts.flatMap((entry, index) => {
    if (index % 2 !== 0) return [];
    const [was = "", is = "", from = "", object = "", letter = ""] = entry.slice(1).split(" ");
    return [{ path: parts[index + 1] ?? "", object, letter, modeAlone: from === object && was.startsWith("100") && is.startsWith("100") }];
  });
}

/** The paths of the class whose entry the index holds otherwise than the head's tree does, each with the object it holds, and none it only takes out, that a merge left unmerged or whose mode alone differs. */
async function stagedOf(worktree: string): Promise<Map<string, string>> {
  const entries = rawEntries(await git(worktree, ["diff-index", "--cached", "--no-renames", "-z", "HEAD"], BRANCH_OUTPUT_BYTES));
  return new Map(entries.flatMap(({ path, object, letter, modeAlone }): [string, string][] => (letter === "D" || letter === "U" || modeAlone || !isRunFile(path) ? [] : [[path, object]])));
}

/** The hash of a text and, where a file is named, of the bytes it holds after it, which are never all in memory at once. */
async function hashOf(text: string, file?: string): Promise<string> {
  const hash = createHash("sha256").update(text);
  if (file !== undefined) for await (const chunk of createReadStream(file)) hash.update(chunk as Buffer);
  return hash.digest("hex");
}

/** Whether a read that looked for `names` holds a path of the class where a file stood there. A checkout below `.claude/worktrees/` is read by the paths of the class from its own top, so such a path is judged from there. */
function covers(names: readonly string[], path: string): boolean {
  const parts = path.split("/").map(foldedPart);
  const at = parts.findLastIndex((part, index) => part === ".claude" && parts[index + 1] === "worktrees");
  const below = at === -1 ? [] : parts.slice(at + 3);
  return (below.some((part) => NAMES.has(part)) ? below : parts).some((part) => names.includes(part));
}

/** What became of a file of the class between two reads: it was made, changed or removed in the worktree, or, while the worktree's file kept its bytes or none stands, a commit made between them changes it or it was put in the index. */
export type RunEditIs = "made" | "changed" | "removed" | "committed" | "staged";

/** Where such an edit stands: the commits made between the reads change the file (`commit`), git ignores it and tracks it not (`ignored`), neither (`none`), or git could not say (`unsaid`). */
export type RunCarried = "commit" | "ignored" | "none" | "unsaid";

/** A file of the class that differs between two reads. */
export interface RunEdit {
  path: string;
  is: RunEditIs;
  carried: RunCarried;
}

/** Each path whose text differs between the trees of two commits, with whether the later one holds it, a rename as its two paths and none whose mode alone differs. */
async function treesDiffer(worktree: string, from: string, to: string): Promise<Map<string, boolean>> {
  if (from === to) return new Map();
  const entries = rawEntries(await git(worktree, ["diff-tree", "-r", "-z", "--no-renames", from, to], BRANCH_OUTPUT_BYTES));
  return new Map(entries.flatMap(({ path, letter, modeAlone }): [string, boolean][] => (modeAlone ? [] : [[path, letter !== "D"]])));
}

/** The paths of `asked` git ignores and tracks not, and null for each path git cannot say it of, such as one below a link or in a submodule. */
async function ignores(worktree: string, asked: readonly string[]): Promise<Map<string, boolean | null>> {
  const said = await ignoredAmong(worktree, asked, true).catch(() => null);
  if (said !== null) return new Map(asked.map((path) => [path, said.includes(path)]));
  const each = new Map<string, boolean | null>();
  for (const path of asked) each.set(path, await ignoredAmong(worktree, [path], true).then((one) => one.length > 0, () => null));
  return each;
}

/**
 * What differs in a worktree's files of the class between the read `before`
 * and the read `after`, which was given the paths of `before`, in the order of
 * the paths. A file whose bytes a stage changed and put back differs in
 * nothing and is none.
 *
 * A file whose worktree copy did not move is `committed` where the head's
 * tree holds it otherwise than the tree of `before` does. The trees are
 * compared, and not each commit read, since a merge carries the tree: a
 * commit that a later one took back carries nothing. Where a merge stood
 * under way before, a file the head holds as that merge's other side does
 * came from there, and is none. A file only taken out of the tree is none
 * either, since no checkout then holds it, and so is one whose mode alone
 * changed. Where neither the worktree nor a commit
 * names a file and the index holds it as it did not before, it is `staged`.
 *
 * A path one of the two reads did not look for (`covers`) is none, whatever
 * stands there: an earlier build that kept the read before knew fewer names,
 * and says nothing of what stood at one it did not know.
 */
export async function runFileEdits(worktree: string, before: RunFiles, after: RunFiles): Promise<RunEdit[]> {
  const edits = new Map<string, RunEditIs>();
  for (const path of new Set([...before.files.keys(), ...after.files.keys()])) {
    const [was, is] = [before.files.get(path)?.is, after.files.get(path)?.is];
    if (was === is) continue;
    edits.set(path, was === undefined ? "made" : is === undefined ? "removed" : "changed");
  }

  const moved = await treesDiffer(worktree, before.head, after.head);
  const taken = before.merging === null ? null : await treesDiffer(worktree, before.merging, after.head);
  const atOf = (path: string): readonly string[] => [...new Set([...(before.files.get(path)?.at ?? []), ...(after.files.get(path)?.at ?? []), path])];
  const committed = new Set([...moved].flatMap(([path, holds]) => (holds && taken?.has(path) !== false ? [path] : [])));
  for (const path of committed) if (isRunFile(path) && !edits.has(path)) edits.set(path, "committed");
  for (const [path, { at }] of after.files) if (!edits.has(path) && at.some((each) => committed.has(each))) edits.set(path, "committed");
  for (const [path, object] of after.staged) if (!edits.has(path) && before.staged.get(path) !== object) edits.set(path, "staged");

  for (const path of edits.keys()) if (![before, after].every(({ names }) => covers(names, path))) edits.delete(path);

  const ignored = await ignores(worktree, [...new Set([...edits.keys()].flatMap(atOf))]);
  const carried = (path: string): RunCarried => {
    const at = atOf(path);
    if (at.some((each) => moved.has(each))) return "commit";
    // The path itself may stand below a link, where git knows the file by the other path alone.
    const said = at.map((each) => ignored.get(each) ?? null).filter((each) => each !== null);
    return said.length === 0 ? "unsaid" : said.every((each) => each) ? "ignored" : "none";
  };
  return [...edits].sort(([a], [b]) => (a < b ? -1 : 1)).map(([path, is]) => ({ path, is, carried: carried(path) }));
}

/** The `heavy:` line of the decision that names such edits, and of the one that says they were not read. */
export const RUN_HEAVY = "Another program, such as Claude Code, an editor or a shell, may run what such a file names without being asked to run the repository's code.";

/** The grounds of the decision that names such edits. */
export const RUN_GROUNDS = "Before the stage and after it, Owlery read the files of the worktree and of its index that another program runs, and what the commits made between the two reads change. The reads do not say who wrote a file: the stage, the person or another program.";

/** What each standing says of the files that stand so, named by `them`, and of them again by `it`. */
const CARRIED_SAYS: Record<Exclude<RunCarried, "unsaid">, (them: string, it: string) => string> = {
  commit: (them) => `the commits made since then change ${them}`,
  none: (them) => `no commit made since then changes ${them}`,
  ignored: (them, it) => `git ignores ${them}, so no commit carries ${it}`,
};

/** The sentence that names what differs between two reads around a stage, which `differs` opens: each file and what became of it, then where they stand, where git could say it. Where every file stands one way, the files are `it` or `them` there. */
export function editsSaid(differs: DiffersSays, edits: readonly RunEdit[]): string {
  const pronoun = (count: number): string => (count === 1 ? "it" : "them");
  const ways = (["commit", "none", "ignored"] as const).flatMap((way) => {
    const paths = edits.filter(({ carried }) => carried === way).map(({ path }) => pathSaid(path));
    return paths.length === 0 ? [] : [CARRIED_SAYS[way](paths.length === edits.length ? pronoun(paths.length) : listedWords(paths), pronoun(paths.length))];
  });
  return `${[differs(listedWords(edits.map(({ path, is }) => `${pathSaid(path)} ${is}`))), ...ways].join("; ")}.`;
}

/** What the two reads around a stage came to: what differs, or which of them failed, with why. */
export type RunFilesRead = { edits: readonly RunEdit[] } | { unread: "before" | "after"; why: string };

const why = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The read before a stage's session, or why it failed, so the session runs all the same. */
export async function runFilesBefore(worktree: string): Promise<RunFiles | { unread: "before"; why: string }> {
  return readRunFiles(worktree).catch((error: unknown) => ({ unread: "before", why: why(error) }));
}

/** What the two reads around a stage came to, once its session ended, from the one before it. Where that one failed, nothing is read. */
export async function runFilesAfter(worktree: string, before: Awaited<ReturnType<typeof runFilesBefore>>): Promise<RunFilesRead> {
  if ("unread" in before) return before;
  try {
    return { edits: await runFileEdits(worktree, before, await readRunFiles(worktree, before.files.keys())) };
  } catch (error) {
    return { unread: "after", why: why(error) };
  }
}

/**
 * The decision of the kind `local` a stage owes for the files of the class, by
 * `by` and heavy by `RUN_HEAVY`: one that names each file that differs, or one
 * that says the files were not read, with why, since a silent mark would read
 * as no edit. It is none where nothing differs, and where nothing was read, as
 * for a role whose grant writes nowhere (`read` null).
 */
export function runFilesDecision(read: RunFilesRead | null, kind: ChainStageKind, round: number, by: string): LocalDecision | null {
  if (read === null || ("edits" in read && read.edits.length === 0)) return null;
  const stage = stageName(kind, round);
  if ("edits" in read) return { kind: "local", decided: editsSaid(stageDiffers(stage), read.edits), grounds: RUN_GROUNDS, heavy: RUN_HEAVY, by };
  const decided = `${stage} ended, and Owlery names no edit of a file that another program runs, since its read of those files ${read.unread} the stage failed: ${read.why.replace(/\.+$/u, "")}.`;
  return { kind: "local", decided, grounds: "A stage with no such decision reads as one that edited no such file.", heavy: RUN_HEAVY, by };
}
