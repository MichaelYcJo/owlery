// The repositories that stand inside a worktree, and the ones a stage planted
// there (#470). A git that enters such a repository runs what its
// configuration names, `core.fsmonitor` among it. The sandbox of a crafter's
// command refuses each file that decides this (`role-grants.ts#commandPlaces`),
// and a command can still move or link a folder that holds a ready `.git`
// into the worktree, or commit a gitlink, which writes none of those files.
// So the daemon reads the repositories before a stage and after it, and names
// each one that the read before does not hold as it stands now.
//
// The read says that a repository differs, and not who made it: one the
// person cloned while the stage worked reads as one the stage planted. Which
// read is kept, until when, and who asks is `planted-gitlinks-kept.ts`'s.
//
// Which repositories are read: each path the index or `HEAD` holds as a
// gitlink, and each untracked folder git takes for a repository, which its
// `git add --all` makes a gitlink of, but only where the path holds a `.git`,
// since git enters none without one. The same is read inside each of them. A
// repository git ignores, and an untracked link to one, are not read, since
// git enters neither.
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { type FileHandle, lstat, open, readdir, realpath } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { listedWords } from "./chain/says";
import { pathSaid } from "./taken-back-copies";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** A repository inside a worktree as a read found it: the git directory its `.git` names, and a digest that differs where the `.git`, a link on the way to it, or what that git directory has git run differs. */
export interface InnerRepository {
  directory: string;
  is: string;
}

/** What a read found: each repository by its path from the worktree's top, one inside another by the path of both. */
export type InnerRepositories = ReadonlyMap<string, InnerRepository>;

/** A repository a read names: its path and the git directory it stands on. */
export interface PlantedRepository {
  path: string;
  directory: string;
}

/** The most bytes of one file that a read hashes. A file past it, which no git writes as a configuration or a hook, is held by its size, its place on the disk and the times of its last changes, one of which no program sets. */
const READ_BYTES = 16 * 1024 * 1024;

/** How many files one configuration may lead through by `include`, as git bounds it. */
const INCLUDE_DEPTH = 10;

/** The environment of a git that runs inside a repository a stage may have planted: it fetches no object it lacks, since a fetch runs what the configuration names. A git that does not read `GIT_NO_LAZY_FETCH` is held from the fetch by `GIT_ALLOW_PROTOCOL`, which names no transport. */
const guarded = (): NodeJS.ProcessEnv => ({ ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" });

const codeOf = (error: unknown): string | undefined => (error as NodeJS.ErrnoException).code;
/** Null where a read failed because nothing stands at the path. It throws any other failure. */
const orNone = (error: unknown): null => {
  if (["ENOENT", "ENOTDIR", "ELOOP"].includes(codeOf(error) ?? "")) return null;
  throw error;
};
const nul = (printed: string): string[] => printed.split("\0").filter((entry) => entry !== "");

/** The paths in a folder that git takes for a repository of its own, by the listings of the index, of `HEAD` and of the untracked files. No monitor of files that the folder's configuration names runs. */
async function listedIn(folder: string, env?: NodeJS.ProcessEnv): Promise<string[]> {
  const run = (...args: string[]): Promise<string> => git(folder, ["-c", "core.fsmonitor=false", ...args], BRANCH_OUTPUT_BYTES, env);
  // A repository with no commit yet has no tree to list.
  const head = await run("rev-parse", "--verify", "--quiet", "HEAD^{commit}").then((printed) => printed.trim(), () => null);
  const [index, tree, untracked] = await Promise.all([run("ls-files", "--stage", "-z"), head === null ? "" : run("ls-tree", "-r", "-z", head), run("ls-files", "--others", "--exclude-standard", "-z")]);
  const links = [...nul(index), ...nul(tree)].filter((entry) => entry.startsWith("160000 ")).map((entry) => entry.slice(entry.indexOf("\t") + 1));
  // Without `--directory` git lists the files of an untracked folder one by one, and a repository, at any depth, as its folder with a slash.
  const folders = nul(untracked).filter((path) => path.endsWith("/")).map((path) => path.slice(0, -1));
  return [...new Set([...links, ...folders])].sort();
}

/** What stands at a file git may read or run: its bytes' hash and whether it may be run, `none` where nothing stands there, and what kind of entry it is where that is no file. A pipe is not waited on. */
async function fileIs(file: string): Promise<{ is: string; read: boolean }> {
  let handle: FileHandle | null;
  try {
    handle = await open(file, constants.O_RDONLY | constants.O_NONBLOCK).catch(orNone);
  } catch (error) {
    const code = codeOf(error);
    if (code !== "EACCES" && code !== "EPERM") throw error;
    const { size, mtimeMs, ctimeMs } = await lstat(file);
    return { is: `unread:${String(size)}:${String(mtimeMs)}:${String(ctimeMs)}`, read: false };
  }
  if (handle === null) return { is: "none", read: false };
  try {
    const stats = await handle.stat();
    if (!stats.isFile()) return { is: stats.isDirectory() ? "folder" : "no file", read: false };
    const runs = (stats.mode & 0o111) === 0 ? "" : "x";
    if (stats.size > READ_BYTES) return { is: `large${runs}:${[stats.size, stats.dev, stats.ino, stats.mtimeMs, stats.ctimeMs].join(":")}`, read: false };
    return { is: `${createHash("sha256").update(await handle.readFile()).digest("hex")}${runs}`, read: true };
  } finally {
    await handle.close();
  }
}

/** What stands at a configuration and at each file it includes, whatever condition the include bears, each by its path. */
async function configIs(file: string, worktree: string, seen: Set<string>, depth = 0): Promise<string[]> {
  if (seen.has(file) || depth > INCLUDE_DEPTH) return [];
  seen.add(file);
  const { is, read } = await fileIs(file);
  if (!read) return [file, is];
  // Git prints nothing, and fails, for a file that includes none and for one it cannot parse, which no git then takes a setting from.
  const included = nul(await git(worktree, ["config", "--file", file, "--no-includes", "-z", "--get-regexp", "^include(if\\..*)?\\.path$"]).catch(() => ""));
  const below = await Promise.all(
    included.map((entry) => {
      const path = entry.slice(entry.indexOf("\n") + 1);
      return configIs(path.startsWith("~/") ? join(homedir(), path.slice(2)) : resolve(dirname(file), path), worktree, seen, depth + 1);
    }),
  );
  return [file, is, ...below.flat()];
}

/** What a git directory has git run: its configuration, the one of its own worktree, and its hooks but the samples git runs none of. */
async function runsOf(directory: string, worktree: string, seen: Set<string>): Promise<string[]> {
  const hooks = (await readdir(join(directory, "hooks")).catch(orNone)) ?? [];
  const named = hooks.filter((name) => !name.endsWith(".sample")).sort();
  const files = await Promise.all(named.map(async (name) => [name, (await fileIs(join(directory, "hooks", name))).is]));
  return [...(await configIs(join(directory, "config"), worktree, seen)), ...(await configIs(join(directory, "config.worktree"), worktree, seen)), ...files.flat()];
}

/** The text of a file one line of which names a folder, a `.git` or a `commondir`, or null where no such file stands. A pipe is not waited on. */
async function lineIn(file: string): Promise<string | null> {
  const handle = await open(file, constants.O_RDONLY | constants.O_NONBLOCK).catch(orNone);
  if (handle === null) return null;
  try {
    const stats = await handle.stat();
    return stats.isFile() && stats.size < READ_BYTES ? (await handle.readFile("utf8")).replace(/[\r\n]+$/u, "") : null;
  } finally {
    await handle.close();
  }
}

/** The repository at a path of the worktree, or null where the path holds no `.git`. It runs no git inside it. */
async function repositoryAt(worktree: string, path: string): Promise<InnerRepository | null> {
  const folder = join(worktree, path);
  const entry = await lstat(join(folder, ".git")).catch(orNone);
  if (entry === null) return null;
  const really = async (named: string): Promise<string> => (await realpath(named).catch(orNone)) ?? named;
  // The `.git` is the git directory, or a file that names it, or a link to either.
  const pointer = await really(join(folder, ".git"));
  const named = entry.isDirectory() ? null : /^gitdir: (.*)$/su.exec((await lineIn(pointer)) ?? "")?.[1];
  const directory = named === null || named === undefined ? pointer : await really(resolve(dirname(pointer), named));
  const common = resolve(directory, (await lineIn(join(directory, "commondir"))) ?? ".");
  const seen = new Set<string>();
  // Where the folder really stands says of each link on the way to it.
  const is = [await realpath(folder), directory, common, await runsOf(directory, worktree, seen), common === directory ? [] : await runsOf(common, worktree, seen)];
  return { directory, is: createHash("sha256").update(JSON.stringify(is)).digest("hex") };
}

/**
 * Reads the repositories that stand inside a worktree. `enters` says of each
 * whether git lists the ones inside it too: a git there runs under the
 * repository's own configuration, with no monitor of files and no fetch, and
 * a repository that is named is not entered at all. It throws git's words
 * where git cannot list the worktree or a repository it enters, and the
 * system's where a file of one cannot be read.
 */
async function readRepositories(worktree: string, enters: (path: string, found: InnerRepository) => boolean): Promise<Map<string, InnerRepository>> {
  const found = new Map<string, InnerRepository>();
  // The real folders on the way in, so a link to a folder above is not entered again.
  const visits = async (folder: string, inside: string, above: readonly string[]): Promise<void> => {
    for (const name of await listedIn(folder, inside === "" ? undefined : guarded())) {
      const path = `${inside}${name}`;
      const repository = await repositoryAt(worktree, path);
      if (repository === null) continue;
      found.set(path, repository);
      const real = await realpath(join(worktree, path));
      if (above.includes(real) || !enters(path, repository)) continue;
      // Where the `.git` names no repository, git reads the folder as a part of the one above, and nothing of its own stands inside.
      const top = await git(real, ["rev-parse", "--path-format=absolute", "--show-toplevel"], undefined, guarded()).then((printed) => realpath(printed.replace(/\n$/u, "")), () => null);
      if (top === real) await visits(real, `${path}/`, [...above, real]);
    }
  };
  await visits(worktree, "", [await realpath(worktree)]);
  return found;
}

/** Every repository that stands inside a worktree, as the read before a stage takes them (`readRepositories`). */
export function repositoriesIn(worktree: string): Promise<InnerRepositories> {
  return readRepositories(worktree, () => true);
}

/** Each repository inside a worktree that `before` does not hold as it stands now, in the order of the paths. One inside a repository that is named is not looked for. It throws as `readRepositories` does. */
export async function plantedIn(worktree: string, before: InnerRepositories): Promise<PlantedRepository[]> {
  const holds = (path: string, { is }: InnerRepository): boolean => before.get(path)?.is === is;
  const now = await readRepositories(worktree, holds);
  return [...now].filter(([path, found]) => !holds(path, found)).map(([path, { directory }]) => ({ path, directory }));
}

/** What a read came to that names something: the repositories, or why it could not be made. */
export type Planted = { named: readonly PlantedRepository[] } | { unread: string };

const saidOf = (named: readonly PlantedRepository[], each: (one: PlantedRepository) => string): string => listedWords(named.map((one) => pathSaid(each(one))));

/**
 * What the chain's stop says of a stage that ended with such a repository, as
 * the person reads it: which, the git directory it stands on, what git there
 * would do, and the two ways on. Where the read failed, it says so with the
 * words it failed with.
 */
export function plantedSays(stage: string, planted: Planted): string {
  if ("unread" in planted) return `${stage} ended, and Owlery could not read which repositories stand inside the worktree: ${planted.unread.replace(/\.+$/u, "")}. Git runs what the settings of such a repository name, so run no git in the worktree, in a terminal or an editor, until you have looked for one you did not make. Then continue the chain.`;
  const { named } = planted;
  const [a, it, its, directory] = named.length === 1 ? ["a repository", "it", "its", "its git directory is"] : ["repositories", "them", "their", "their git directories are"];
  return `${stage} ended with ${saidOf(named, ({ path }) => path)} in the worktree, ${a} that did not stand there so when the stage began; ${directory} ${saidOf(named, (one) => one.directory)}. Git run in the worktree runs what ${its} settings name, so run no git there, in a terminal or an editor, until ${it === "it" ? "it is" : "they are"} gone. Delete ${it}, and then commit that where git tracks ${it}; or, where you made ${it}, commit ${it} or have git ignore ${it}. Then continue the chain, and Owlery asks about ${it} no second time.`;
}

/** What a list of the changes a deletion loses says of such repositories, whose changed files no git of Owlery's looked for. */
export function unlookedSays(planted: Planted): string[] {
  return "unread" in planted ? ["the repositories inside the folder, which Owlery could not read"] : planted.named.map(({ path }) => `${path}, a repository Owlery did not look inside`);
}

/** Why Owlery runs no git that could enter such a repository, for the act that asked for one. */
export function noGitSays(planted: Planted): string {
  if ("unread" in planted) return `Owlery could not read which repositories stand inside the worktree, so it ran no git that enters one: ${planted.unread}`;
  const { named } = planted;
  return `Owlery ran no git here, since ${saidOf(named, ({ path }) => path)} did not stand so in the worktree when the chain's stage began, and git runs what the settings of a repository inside the worktree name. Delete ${named.length === 1 ? "it" : "them"} where you did not make ${named.length === 1 ? "it" : "them"}, or continue the chain once it has stopped on ${named.length === 1 ? "it" : "them"}`;
}
