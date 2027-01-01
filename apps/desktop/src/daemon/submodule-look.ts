// What the daemon reads of the submodules that stand in a worktree, and runs
// nothing a submodule's configuration names: what changed inside each
// (`lookInside`), the same with what a removal of the folder needs
// (`lookWhole`), the same past what its index hides (`lookPastIndex`), what
// git ignores inside each (`ignoredInside`), which of them
// are initialized (`initializedIn`), the submodules' repositories a worktree's
// git directory holds (`modulesOf`), and the commits only such a repository
// holds (`commitsHeld`).
//
// A git that runs inside a submodule reads the submodule's configuration, and
// runs what it names, `core.fsmonitor` and a filter among it (#470). A role
// session's command can have made that configuration. So each git here runs
// with a git directory Owlery makes for it in the temporary folder
// (`onRepository`). Its configuration is one Owlery writes, its index a copy
// of the submodule's, its objects the submodule's own, each read as it was
// made, and its refs links to the submodule's. No hook stands in it. What the submodule's configuration
// has git run is so out of reach by what is absent, and by no list of what is
// turned off. The folder is removed once the read ends, however it ends.
//
// Of the submodule's own configuration the written one takes the settings of
// `COPIED` alone. Each says how git compares a file's bytes, name or mode, or
// how the repository keeps its objects and refs, and none has a command or a
// path for a value. Of a file its configuration includes nothing is read. The
// patterns of its `info/exclude` and `info/attributes` hold too. The person's
// own configuration of git holds as it does for any git, a filter it names
// among it, but for `core.fsmonitor`, which is off.
//
// Git compares a file that goes through a filter only by running the filter.
// Where the submodule's configuration names it and the person's own does not,
// git here has no such filter and compares the file's bytes as they stand. A
// file it then calls changed is given as one Owlery could not compare.
//
// A submodule that cannot be read is given with why, and the others are still
// read. The paths no submodule stands at are git's own to name: a folder that
// was replaced by a file or by a link is a change `git status` of the worktree
// gives. A folder of a submodule that holds no `.git` is none to git, which
// names no file in it and removes them all with the worktree, so `lookWhole`
// gives each such folder that holds anything.
import { constants } from "node:fs";
import { type FileHandle, lstat, mkdir, mkdtemp, open, readdir, realpath, rm, stat, symlink, writeFile } from "node:fs/promises";
import { devNull, tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { execGit, gitLimitMs } from "./bounded-git";
import { withoutHooks } from "./git-hooks";
import { copyIndex } from "./index-copy";
import { AS_MADE, BRANCH_OUTPUT_BYTES, closed, git } from "./worktree-git";

/** One change inside a submodule: its path from the worktree's top, what happened to the file, a new one being `added`, and whether git tracks it. */
export interface SubmoduleChange {
  path: string;
  status: "added" | "deleted" | "modified";
  tracked: boolean;
}

/** What changed inside one submodule of a worktree, by its path from the worktree's top. `unread` holds a whole sentence for each thing in it that was not looked at or could not be compared. With no change and nothing unread the submodule is clean. A submodule inside it is read too, and its changes and its sentences stand here. */
export interface SubmoduleLook {
  path: string;
  changes: SubmoduleChange[];
  unread: string[];
}

/** Where a submodule's repository stands, each path real: the git directory `own`, and the one that holds its objects and refs, another only where `own` is a linked worktree's. `folder` holds its files, or is null where no folder does. */
export interface SubmodulePlace {
  own: string;
  common: string;
  folder: string | null;
}

/** A look with what a removal of the worktree's folder needs: the ignored files and folders inside, each folder of a submodule inside it with no `.git` that holds anything, by its path and a slash, and where its repository and that of each submodule inside it stands. A submodule Owlery was told to pass over has its place alone. */
export interface WholeLook extends SubmoduleLook {
  ignored: string[];
  filled: string[];
  places: { path: string; place: SubmodulePlace }[];
}

/** The settings of a submodule's own configuration its look takes, by the names git prints them under. */
const COPIED = ["core.autocrlf", "core.filemode", "core.ignorecase", "core.precomposeunicode", "core.sparsecheckout", "core.symlinks", "extensions.objectformat", "extensions.refstorage"];

/** What git keeps refs in, and what bounds the history it reads, of the folder that holds them. The look links to each. */
const LINKED = ["refs", "reftable", "logs", "worktrees", "packed-refs", "shallow"];

/** The most bytes of a submodule's `.git`, `HEAD`, configuration or patterns that are read. No git writes one past it. */
const READ_BYTES = 16 * 1024 * 1024;

/** How many of a worktree's submodules are looked at beside each other. */
const AT_ONCE = 4;

const none = (error: unknown): null => {
  if (["ENOENT", "ENOTDIR"].includes((error as NodeJS.ErrnoException).code ?? "")) return null;
  throw error;
};
const nul = (printed: string): string[] => printed.split("\0").filter((entry) => entry !== "");
/** Why a read failed, on one line and closed as a sentence. */
export const wordsOf = (error: unknown): string => closed((error instanceof Error ? error.message : String(error)).trim().replace(/\s*\n\s*/gu, " "));

/** The text of a file, or null where nothing stands there. What stands there and is no file is not waited on, and throws as a file past `READ_BYTES` does. */
async function textOf(file: string): Promise<string | null> {
  const handle: FileHandle | null = await open(file, constants.O_RDONLY | constants.O_NONBLOCK).catch(none);
  if (handle === null) return null;
  try {
    const stats = await handle.stat();
    if (!stats.isFile() || stats.size > READ_BYTES) throw new Error(`${file} is no file git writes there`);
    return await handle.readFile("utf8");
  } finally {
    await handle.close();
  }
}

/** Whether a folder is a git directory with objects and refs of its own, as git tells one: by its `HEAD`, its `objects` and its `refs`. */
async function isRepository(folder: string): Promise<boolean> {
  const [head, objects, refs] = await Promise.all(["HEAD", "objects", "refs"].map((name) => stat(join(folder, name)).catch(none)));
  return head?.isFile() === true && objects?.isDirectory() === true && refs?.isDirectory() === true;
}

/** Where the repository a git directory belongs to stands. It throws where the directory is none. */
async function placeIn(directory: string, folder: string | null): Promise<SubmodulePlace> {
  const own = await realpath(directory).catch(none);
  if (own === null) throw new Error(`its git directory ${directory} is not there`);
  const named = (await textOf(join(own, "commondir")))?.replace(/[\r\n]+$/u, "");
  const common = named === undefined ? own : await realpath(resolve(own, named));
  if (!(await isRepository(common))) throw new Error(`its git directory ${own} is no repository`);
  return { own, common, folder };
}

/** Where the repository of the submodule at a folder stands, by the folder's `.git`: a git directory, a file that names one, or a link to either. */
async function placeAt(folder: string): Promise<SubmodulePlace> {
  const pointer = await realpath(join(folder, ".git"));
  if ((await stat(pointer)).isDirectory()) return placeIn(pointer, folder);
  const named = /^gitdir: (.*?)[\r\n]*$/su.exec((await textOf(pointer)) ?? "")?.[1];
  if (named === undefined) throw new Error("its .git names no git directory");
  return placeIn(resolve(dirname(pointer), named), folder);
}

/** A git of a look: it runs in the submodule's folder, or in the look's own where none stands, and throws git's words where git failed. */
type Run = (args: readonly string[], options?: { input?: string; env?: Record<string, string> }) => Promise<{ stdout: string; stderr: string }>;

/** What a git of a look needs: the runner, the git directory made for the look, and the submodule's own configuration, each key as git prints it with its last value. */
interface Look {
  run: Run;
  made: string;
  settings: ReadonlyMap<string, string>;
}

/** Runs `read` with a git that reads the repository at `place` through a git directory Owlery makes for it, as the head of this file states. */
async function onRepository<T>(place: SubmodulePlace, read: (look: Look) => Promise<T>): Promise<T> {
  const made = await mkdtemp(join(tmpdir(), "owlery-look-"));
  try {
    const cwd = place.folder ?? made;
    // No hook of the person's own configuration, which the made directory is read under, runs in the submodule's folder. The names are read with no repository, so no setting of the submodule's is read.
    const off = await withoutHooks(cwd, { limitMs: gitLimitMs() }, { ...process.env, GIT_DIR: devNull });
    const env: NodeJS.ProcessEnv = {
      ...off,
      ...AS_MADE,
      GIT_DIR: made,
      GIT_WORK_TREE: cwd,
      GIT_INDEX_FILE: join(made, "index"),
      GIT_OBJECT_DIRECTORY: join(place.common, "objects"),
      GIT_ALTERNATE_OBJECT_DIRECTORIES: undefined,
      GIT_COMMON_DIR: undefined,
      GIT_NAMESPACE: undefined,
      GIT_SHALLOW_FILE: undefined,
      GIT_OPTIONAL_LOCKS: "0",
      // An object a partial clone lacks is not fetched. A git that does not read the first is held from the fetch by the second, which names no transport.
      GIT_NO_LAZY_FETCH: "1",
      GIT_ALLOW_PROTOCOL: "",
    };
    const run: Run = (args, options = {}) =>
      new Promise((done, fail) => {
        execGit(["-c", "core.fsmonitor=false", ...args], { cwd, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, input: options.input, env: { ...env, ...options.env }, hooks: "given" }, (error, stdout, stderr) => {
          // The person knows the submodule's git directory, and not the one made for the look.
          if (error) fail(new Error((stderr.trim() || error.message).replaceAll(made, place.own)));
          else done({ stdout, stderr });
        });
      });
    const head = await textOf(join(place.own, "HEAD"));
    if (head === null) throw new Error(`its git directory ${place.own} holds no HEAD`);
    await writeFile(join(made, "HEAD"), head);
    await mkdir(join(made, "info"));
    for (const name of ["exclude", "attributes"]) {
      const patterns = await textOf(join(place.common, "info", name));
      if (patterns !== null) await writeFile(join(made, "info", name), patterns);
    }
    const shared = (await readdir(place.own)).filter((name) => name.startsWith("sharedindex.")).map((name) => join(place.own, name));
    for (const file of [...LINKED.map((name) => join(place.common, name)), ...shared]) {
      const stands = await stat(file).catch(none);
      if (stands === null) continue;
      if (!stands.isFile() && !stands.isDirectory()) throw new Error(`${file} is no file git writes there`);
      await symlink(file, join(made, file.slice(dirname(file).length + 1)));
    }
    const settings = await settingsOf(place, made, run);
    await writeFile(join(made, "config"), written(settings));
    const index = await stat(join(place.own, "index")).catch(none);
    if (index !== null && !index.isFile()) throw new Error(`${join(place.own, "index")} is no file git writes there`);
    if (index !== null) await copyIndex(join(place.own, "index"), join(made, "index"));
    return await read({ run, made, settings });
  } finally {
    await rm(made, { recursive: true, force: true });
  }
}

/** Every setting of a submodule's own configuration, that of its own worktree over the other's where `extensions.worktreeConfig` has git read it. Git parses a copy of each file and follows no `include`. */
async function settingsOf(place: SubmodulePlace, made: string, run: Run): Promise<Map<string, string>> {
  const settings = new Map<string, string>();
  const takes = async (file: string): Promise<void> => {
    const text = await textOf(file);
    if (text === null) return;
    const copy = join(made, "theirs");
    await writeFile(copy, text);
    for (const entry of nul((await run(["config", "--file", copy, "--no-includes", "--null", "--list"])).stdout)) {
      const end = entry.indexOf("\n");
      // A key with no value is true.
      settings.set(end === -1 ? entry : entry.slice(0, end), end === -1 ? "true" : entry.slice(end + 1));
    }
  };
  await takes(join(place.common, "config"));
  if (["true", "yes", "on", "1"].includes((settings.get("extensions.worktreeconfig") ?? "").toLowerCase())) await takes(join(place.own, "config.worktree"));
  return settings;
}

/** The text of the configuration a look writes: the settings of `COPIED` the submodule has. A value of more than letters and digits is none git gives them. Without such a setting of `core` a file reads as changed at worst, and without one of `extensions` git would misread the repository, so that one throws. */
function written(settings: ReadonlyMap<string, string>): string {
  const lines = COPIED.flatMap((key) => {
    const value = settings.get(key);
    if (value === undefined) return [];
    const [section = "", name = ""] = key.split(".");
    if (/^[A-Za-z0-9]*$/u.test(value)) return [`[${section}]\n\t${name} = ${value}\n`];
    if (section === "extensions") throw new Error(`its setting ${key} is one Owlery does not know`);
    return [];
  });
  return `[core]\n\trepositoryformatversion = ${lines.some((line) => line.startsWith("[extensions]")) ? "1" : "0"}\n\tbare = false\n${lines.join("")}`;
}

/** What a look asks: `whole` for the rest of `WholeLook` beside the changes, or `ignored` for the files git ignores and no change; `pastIndex` for the changes the submodule's index hides too; and the paths `skips` whose submodules are not looked into. */
interface Asks {
  whole: boolean | "ignored";
  pastIndex?: true;
  skips: ReadonlySet<string>;
}

/** The commit each submodule of a commit's tree stands at, by its path, as `git ls-tree -r -z` lists the tree. */
export const pointersIn = (listed: string): Map<string, string> => new Map(nul(listed).flatMap((entry): [string, string][] => { const [, commit, path] = /^160000 commit ([0-9a-f]+)\t(.*)$/su.exec(entry) ?? []; return commit === undefined || path === undefined ? [] : [[path, commit]]; }));

/** The paths of the submodules a listing of an index by `git ls-files --stage -z` holds, in git's order. */
const linksIn = (listed: string): string[] => [...new Set(nul(listed).flatMap((entry) => (entry.startsWith("160000 ") ? [entry.slice(entry.indexOf("\t") + 1)] : [])))];

/** What stands at a submodule's path in a folder: an initialized submodule, whose folder holds a `.git`, a folder that holds other things alone, or neither, as where a link stands on the way to it. */
export async function standsAt(folder: string, path: string): Promise<"initialized" | "filled" | null> {
  let at = folder;
  for (const part of path.split("/")) {
    at = join(at, part);
    if ((await lstat(at).catch(none))?.isDirectory() !== true) return null;
  }
  if ((await lstat(join(at, ".git")).catch(none)) !== null) return "initialized";
  return (await readdir(at)).length > 0 ? "filled" : null;
}

/** What stands at each of the submodules' paths `paths` of a folder, by its path from the worktree's top, which is `prefix` before it. Where that could not be told, a sentence that says why joins `unread`. */
async function sorted(folder: string, prefix: string, paths: readonly string[], unread: string[]): Promise<{ initialized: string[]; filled: string[] }> {
  const found: { initialized: string[]; filled: string[] } = { initialized: [], filled: [] };
  for (const path of paths) {
    const stands = await standsAt(folder, path).catch((error: unknown) => {
      unread.push(unreadSays(`${prefix}${path}`, error));
      return null;
    });
    if (stands !== null) found[stands].push(`${prefix}${path}`);
  }
  return found;
}

/** The sentence that says Owlery did not look inside the submodule or the folder at `path`, with why. */
export const unreadSays = (path: string, error: unknown): string => `Owlery did not look inside ${path}: ${wordsOf(error)}`;

/** The sentences for the folders a git under `LC_ALL=C` could not open. It goes on past one, and says so in a warning alone. `under` gives a folder's path from the worktree's top. */
export const unopened = (warnings: string, under = (path: string): string => path): string[] =>
  [...warnings.matchAll(/^warning: could not open directory '(.*)': (.*)$/gmu)].map(([, folder = "", why = ""]) => unreadSays(under(folder.replace(/\/$/u, "")), new Error(why)));

/** The changes a `git status --porcelain=v2 -z` printed, each by its path inside the submodule, and which of them git gives for a file's bytes in the worktree alone. */
function changesIn(printed: string): (SubmoduleChange & { bytes: boolean })[] {
  return nul(printed).flatMap((entry): (SubmoduleChange & { bytes: boolean })[] => {
    if (entry.startsWith("? ")) return [{ path: entry.slice(2), status: "added", tracked: false, bytes: false }];
    // A conflict's entry holds a mode and an object for each of its three sides.
    const conflict = /^u \S+ \S+ (?:\d+ ){4}(?:\S+ ){3}(.*)$/su.exec(entry)?.[1];
    if (conflict !== undefined) return [{ path: conflict, status: "modified", tracked: true, bytes: false }];
    const [, x = "", y = "", head = "", index = "", worktree = "", path] = /^1 (.)(.) \S+ (\d+) (\d+) (\d+) \S+ \S+ (.*)$/su.exec(entry) ?? [];
    if (path === undefined) return [];
    const status = x === "D" || y === "D" ? "deleted" : head === "000000" ? "added" : "modified";
    return [{ path, status, tracked: true, bytes: x === "." && y === "M" && index === worktree && index.startsWith("100") }];
  });
}

/** Of the paths given, those whose file goes through a filter that the submodule's own configuration names, or may name in a file it includes, and the person's own does not, each with the filter's name. */
async function unfiltered({ run, settings }: Look, paths: readonly string[]): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map();
  const names = (key: string): string[] => /^filter\.(.*)\.(?:clean|process)$/su.exec(key)?.slice(1, 2) ?? [];
  const theirs = new Set([...settings.keys()].flatMap(names));
  const includes = [...settings.keys()].some((key) => /^include(?:if\..*)?\.path$/su.test(key));
  if (theirs.size === 0 && !includes) return new Map();
  // Git exits 1 where no key matches.
  const persons = new Set(nul(await run(["config", "--null", "--name-only", "--get-regexp", "^filter\\."]).then(({ stdout }) => stdout, () => "")).flatMap(names));
  const given = (await run(["check-attr", "-z", "--stdin", "filter"], { input: paths.map((path) => `${path}\0`).join("") })).stdout.split("\0");
  const found = new Map<string, string>();
  for (let at = 0; at + 2 < given.length; at += 3) {
    const [path = "", , value = ""] = given.slice(at, at + 3);
    if (!["unspecified", "unset", "set"].includes(value) && !persons.has(value) && (theirs.has(value) || includes)) found.set(path, value);
  }
  return found;
}

/** The changes of the files a submodule's commit holds as an index made from the commit alone shows them, since a session can write the submodule's own index and have git pass over a file there. A file a checkout in part leaves out is no change. */
async function changesPastIndex({ run, made }: Look): Promise<ReturnType<typeof changesIn>> {
  const env = { GIT_INDEX_FILE: join(made, "index-of-head") };
  await run(["read-tree", "HEAD"], { env });
  const leftOut = new Set(nul((await run(["ls-files", "-z", "-t"])).stdout).flatMap((entry) => (entry.startsWith("S ") ? [entry.slice(2)] : [])));
  return changesIn((await run(["status", "--porcelain=v2", "-z", "--untracked-files=no"], { env })).stdout).filter(({ path, status }) => status !== "deleted" || !leftOut.has(path));
}

/** Looks into the submodule at `path` of the worktree `top` and into each one inside it, and puts what it finds in `into`. No link is followed on the way (`standsAt`), so it ends where the folders do. */
async function looks(top: string, path: string, asks: Asks, into: WholeLook): Promise<void> {
  const folder = join(top, path);
  const under = (inside: string): string => `${path}/${inside}`;
  try {
    const place = await placeAt(folder);
    into.places.push({ path, place });
    if (asks.skips.has(path)) return;
    const inner = await onRepository(place, async (look) => {
      const changes = asks.whole === "ignored" ? [] : changesIn((await look.run(["status", "--porcelain=v2", "-z", "--untracked-files=all"])).stdout);
      if (asks.pastIndex === true) changes.push(...(await changesPastIndex(look)));
      const apart = await unfiltered(look, changes.filter(({ bytes }) => bytes).map((change) => change.path));
      for (const { bytes: _bytes, ...change } of changes) {
        const filter = apart.get(change.path);
        if (filter === undefined) into.changes.push({ ...change, path: under(change.path) });
        else into.unread.push(`Owlery could not compare ${under(change.path)}: your git configuration names no filter ${filter}, and Owlery runs none that a submodule's configuration names.`);
      }
      if (asks.whole !== false) {
        const { stdout, stderr } = await look.run(["ls-files", "--others", "--ignored", "--exclude-standard", "--directory", "-z"], { env: { LC_ALL: "C" } });
        into.ignored.push(...nul(stdout).map(under));
        into.unread.push(...unopened(stderr, under));
      }
      return linksIn((await look.run(["ls-files", "--stage", "-z"])).stdout);
    });
    const { initialized, filled } = await sorted(folder, `${path}/`, inner, into.unread);
    into.filled.push(...filled.map((inside) => `${inside}/`));
    for (const inside of initialized) await looks(top, inside, asks, into);
  } catch (error) {
    into.unread.push(unreadSays(path, error));
  }
}

/** The paths of the submodules the index of a worktree holds, or of those at or under `folder` alone, in git's order. */
const linksOf = async (worktree: string, folder: string | null): Promise<string[]> => linksIn(await git(worktree, ["-c", "core.fsmonitor=false", "ls-files", "--stage", "-z", "--", ...(folder === null ? [] : [`:(top,literal)${folder}`])], BRANCH_OUTPUT_BYTES));

/** The paths of the initialized submodules of a worktree, in git's order, one whose folder Owlery could not read among them. No git runs in any. */
export async function initializedIn(worktree: string): Promise<string[]> {
  const links = await linksOf(worktree, null);
  const stands = await Promise.all(links.map((path) => standsAt(worktree, path).catch(() => "initialized" as const)));
  return links.filter((_path, at) => stands[at] === "initialized");
}

/** Looks into each initialized submodule the index of the worktree holds, and gives the folders of the others that hold anything. */
async function readAll(worktree: string, folder: string | null, asks: Asks): Promise<{ looked: WholeLook[]; filled: string[] }> {
  const links = await linksOf(worktree, folder);
  const fresh = (path: string): WholeLook => ({ path, changes: [], unread: [], ignored: [], filled: [], places: [] });
  const looked: WholeLook[] = [];
  const filled: string[] = [];
  const one = async (path: string): Promise<WholeLook[]> => {
    const into = fresh(path);
    const found = await sorted(worktree, "", [path], into.unread);
    filled.push(...found.filled.map((name) => `${name}/`));
    if (found.initialized.length > 0) await looks(worktree, path, asks, into);
    return found.initialized.length > 0 || into.unread.length > 0 ? [into] : [];
  };
  for (let at = 0; at < links.length; at += AT_ONCE) looked.push(...(await Promise.all(links.slice(at, at + AT_ONCE).map(one))).flat());
  return { looked, filled: filled.sort() };
}

/**
 * What changed inside each initialized submodule of a worktree, in git's
 * order of their paths, and inside those under `folder` alone where one is
 * given, by its path from the worktree's top. A submodule that could not be
 * looked into is given with why. It throws git's words where git cannot read
 * the worktree's own index.
 */
export async function lookInside(worktree: string, folder: string | null = null): Promise<SubmoduleLook[]> {
  const { looked } = await readAll(worktree, folder, { whole: false, skips: new Set() });
  // A folder of a submodule inside with no `.git` stands beside no change of git's, and a person's file in it is one.
  return looked.map(({ path, changes, unread, filled }) => ({ path, changes: [...changes, ...filled.map((inside): SubmoduleChange => ({ path: inside, status: "added", tracked: false }))], unread }));
}

/** What `lookInside` reads with the rest a removal of the worktree's folder needs, but for the submodules at `skips`, and each folder of a submodule with no `.git` that holds anything, by its path and a slash. */
export function lookWhole(worktree: string, skips: ReadonlySet<string>): Promise<{ looked: WholeLook[]; filled: string[] }> {
  return readAll(worktree, null, { whole: true, skips });
}

/** What `lookWhole` reads of every submodule, with each change that a submodule's own index hides among the changes, where a path can stand twice. */
export function lookPastIndex(worktree: string): Promise<{ looked: WholeLook[]; filled: string[] }> {
  return readAll(worktree, null, { whole: true, pastIndex: true, skips: new Set() });
}

/** What git ignores inside the initialized submodules of a worktree, each by its path from the worktree's top, a folder ignored whole as one that ends in a slash. It throws why where one of them, or a folder of one, could not be read. */
export async function ignoredInside(worktree: string): Promise<string[]> {
  const { looked } = await readAll(worktree, null, { whole: "ignored", skips: new Set() });
  const [why] = looked.flatMap(({ unread }) => unread);
  if (why !== undefined) throw new Error(why);
  return looked.flatMap(({ ignored }) => ignored);
}

/** What the folder `modules` of a git directory holds: each submodule's repository by its name, which can hold a slash, and each folder that holds a file and is no repository, with why it is not read. */
export interface Modules {
  held: { name: string; directory: string }[];
  unread: { name: string; why: string }[];
}

/** The submodules' repositories a git directory holds, or null where it holds no folder `modules`. A repository's own submodules are not looked for, and a link is not followed, since a removal of the git directory leaves what it leads to. */
export async function modulesOf(directory: string): Promise<Modules | null> {
  const top = join(directory, "modules");
  const found: Modules = { held: [], unread: [] };
  if ((await stat(top).catch(none))?.isDirectory() !== true) return null;
  if (!(await lstat(top)).isDirectory()) return found;
  const visit = async (folder: string): Promise<void> => {
    const name = folder.slice(top.length + 1).split(sep).join("/");
    try {
      if (name !== "" && (await isRepository(folder))) return void found.held.push({ name, directory: folder });
      const entries = await readdir(folder, { withFileTypes: true });
      if (entries.some((entry) => !entry.isDirectory())) throw new Error(`${folder} is no repository`);
      for (const entry of entries) await visit(join(folder, entry.name));
    } catch (error) {
      found.unread.push({ name: name === "" ? "its submodules" : name, why: wordsOf(error) });
    }
  };
  await visit(top);
  return found;
}

/** The path of each submodule by its name, as `.gitmodules` of the index `run` reads names it. */
export async function pathsByName(run: (args: string[]) => Promise<string>): Promise<Map<string, string>> {
  // Git fails where the index holds no such file, and a name then stands for the path, as git first gives it.
  const printed = await run(["config", "--blob", ":.gitmodules", "--no-includes", "--null", "--get-regexp", "^submodule\\..*\\.path$"]).catch(() => "");
  return new Map(nul(printed).map((entry) => [entry.slice("submodule.".length, entry.indexOf("\n") - ".path".length), entry.slice(entry.indexOf("\n") + 1)]));
}

/** A commit only a submodule's repository holds. */
export interface HeldCommit {
  hash: string;
  subject: string;
}

/**
 * The commits that `HEAD`, a branch or another ref of a submodule's
 * repository or an entry of its stash holds, and that no remote's branch and
 * no tag there holds, the newest first, with the path of each submodule its
 * index holds by its name. What git's maintenance fetched ahead of a fetch is
 * a remote's. So is the commit `given`, with what stands before it, where the
 * caller knows one the repository can hold from a remote alone: git fetches a
 * submodule's commit by its hash where no branch of the clone reaches it.
 */
export async function commitsHeld(place: SubmodulePlace, given: string | null = null): Promise<{ commits: HeldCommit[]; paths: Map<string, string> }> {
  return onRepository(place, async ({ run }) => {
    const stashed = (await run(["for-each-ref", "refs/stash"])).stdout === "" ? [] : (await run(["rev-list", "--walk-reflogs", "refs/stash", "--"])).stdout.split("\n").filter((line) => line !== "");
    // Git reads its arguments in order, so `--ignore-missing` has it pass over a commit given that the repository lacks, and still fail at a ref that names such a one.
    const { stdout } = await run(["rev-list", "--format=%x1f%h%x1f%s", "--exclude=refs/prefetch/*", "--all", ...new Set(stashed), "--not", "--remotes", "--tags", ...(given === null ? [] : ["--ignore-missing", given]), "--"]);
    const commits = stdout.split("\n").flatMap((line) => {
      if (!line.startsWith("\x1f")) return [];
      const [, hash = "", ...subject] = line.split("\x1f");
      return [{ hash, subject: subject.join("\x1f") }];
    });
    return { commits, paths: await pathsByName(async (args) => (await run(args)).stdout) };
  });
}

/** Where the repository at a git directory of `modulesOf` stands. */
export const modulePlace = (directory: string): Promise<SubmodulePlace> => placeIn(directory, null);
