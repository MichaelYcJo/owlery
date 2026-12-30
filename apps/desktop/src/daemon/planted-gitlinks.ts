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

/** A repository inside a worktree as a read found it: the git directory its `.git` names, and a digest that differs where the `.git`, a link on the way to it, or what that git directory has git run differs. `unlisted` says why git could not list all that stands inside it, null where it could or was not asked. */
export interface InnerRepository {
  directory: string;
  is: string;
  unlisted: string | null;
}

/** What a read found: each repository by its path from the worktree's top, one inside another by the path of both. */
export type InnerRepositories = ReadonlyMap<string, InnerRepository>;

/** A repository a read names: its path, the git directory it stands on, whether the record holds one at that path, so that this one is not new, and git's words where the one thing that changed is that git no longer lists all that stands inside it, null otherwise. */
export interface PlantedRepository {
  path: string;
  directory: string;
  stood: boolean;
  unlisted: string | null;
}

/** The most bytes of one file that a read hashes. A file past it, which no git writes as a configuration or a hook, is held by its size, its place on the disk and the times of its last changes, one of which no program sets. */
const READ_BYTES = 16 * 1024 * 1024;

/** How many of the repositories a folder holds are read beside each other. */
const AT_ONCE = 8;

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

const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The paths in a folder that git takes for a repository of its own, by the listings of the index, of `HEAD` and of the untracked files, and why one of the three failed, null where none did. No monitor of files that the folder's configuration names runs. */
async function listedIn(folder: string, env?: NodeJS.ProcessEnv): Promise<{ paths: string[]; failed: string | null }> {
  let failed: string | null = null;
  const run = (...args: string[]): Promise<string> => git(folder, ["-c", "core.fsmonitor=false", ...args], BRANCH_OUTPUT_BYTES, env);
  const fails = (error: unknown): string => {
    failed = wordsOf(error);
    return "";
  };
  const [index, tree, untracked] = await Promise.all([
    run("ls-files", "--stage", "-z").catch(fails),
    // A repository with no commit yet has no tree to list, and git then names no commit at `HEAD` either.
    run("ls-tree", "-r", "-z", "HEAD").catch((error: unknown) => run("rev-parse", "--verify", "--quiet", "HEAD").then(() => fails(error), () => "")),
    run("ls-files", "--others", "--exclude-standard", "-z").catch(fails),
  ]);
  const links = [...nul(index), ...nul(tree)].filter((entry) => entry.startsWith("160000 ")).map((entry) => entry.slice(entry.indexOf("\t") + 1));
  // Without `--directory` git lists the files of an untracked folder one by one, and a repository, at any depth, as its folder with a slash.
  const folders = nul(untracked).filter((path) => path.endsWith("/")).map((path) => path.slice(0, -1));
  return { paths: [...new Set([...links, ...folders])].sort(), failed };
}

/** What stands at a file git may read or run: its bytes' hash and whether it may be run, `none` where nothing stands there, and what kind of entry it is where that is no file, with the bytes where they were read. A pipe is not waited on. */
async function fileIs(file: string): Promise<{ is: string; bytes: Buffer | null }> {
  let handle: FileHandle | null;
  try {
    handle = await open(file, constants.O_RDONLY | constants.O_NONBLOCK).catch(orNone);
  } catch (error) {
    const code = codeOf(error);
    if (code !== "EACCES" && code !== "EPERM") throw error;
    const { size, mtimeMs, ctimeMs } = await lstat(file);
    return { is: `unread:${String(size)}:${String(mtimeMs)}:${String(ctimeMs)}`, bytes: null };
  }
  if (handle === null) return { is: "none", bytes: null };
  try {
    const stats = await handle.stat();
    if (!stats.isFile()) return { is: stats.isDirectory() ? "folder" : "no file", bytes: null };
    const runs = (stats.mode & 0o111) === 0 ? "" : "x";
    if (stats.size > READ_BYTES) return { is: `large${runs}:${[stats.size, stats.dev, stats.ino, stats.mtimeMs, stats.ctimeMs].join(":")}`, bytes: null };
    const bytes = await handle.readFile();
    return { is: `${createHash("sha256").update(bytes).digest("hex")}${runs}`, bytes };
  } finally {
    await handle.close();
  }
}

/** What stands at a configuration and at each file it includes, whatever condition the include bears, each by its path. */
async function configIs(file: string, worktree: string, seen: Set<string>, depth = 0): Promise<string[]> {
  if (seen.has(file) || depth > INCLUDE_DEPTH) return [];
  seen.add(file);
  const { is, bytes } = await fileIs(file);
  // Git takes the name of a section in either case and with no escape, so a text without the word includes nothing.
  if (bytes === null || !/include/iu.test(bytes.toString("latin1"))) return [file, is];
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
  return { directory, is: createHash("sha256").update(JSON.stringify(is)).digest("hex"), unlisted: null };
}

/**
 * Reads the repositories that stand inside a worktree. `enters` says of each
 * whether git lists the ones inside it too: a git there runs under the
 * repository's own configuration, with no monitor of files and no fetch, and
 * a repository that is named is not entered at all. One that git cannot list
 * whole, as a partial clone that lacks its trees, is given with git's words
 * and with what git did list. It throws git's words where git cannot list the
 * worktree itself, and the system's where a file of a repository cannot be
 * read.
 */
async function readRepositories(worktree: string, enters: (path: string, found: InnerRepository) => boolean): Promise<Map<string, InnerRepository>> {
  const found = new Map<string, InnerRepository>();
  // The real folders on the way in, so a link to a folder above is not entered again.
  const visits = async (names: readonly string[], inside: string, above: readonly string[]): Promise<void> => {
    const visit = async (name: string): Promise<void> => {
      const path = `${inside}${name}`;
      const repository = await repositoryAt(worktree, path);
      if (repository === null) return;
      found.set(path, repository);
      const real = await realpath(join(worktree, path));
      if (above.includes(real) || !enters(path, repository)) return;
      // Where the `.git` names no repository, git reads the folder as a part of the one above, and nothing of its own stands inside.
      const top = await git(real, ["rev-parse", "--path-format=absolute", "--show-toplevel"], undefined, guarded()).then((printed) => realpath(printed.replace(/\n$/u, "")), () => null);
      if (top !== real) return;
      const { paths, failed } = await listedIn(real, guarded());
      repository.unlisted = failed;
      await visits(paths, `${path}/`, [...above, real]);
    };
    for (let at = 0; at < names.length; at += AT_ONCE) await Promise.all(names.slice(at, at + AT_ONCE).map(visit));
  };
  const { paths, failed } = await listedIn(worktree);
  if (failed !== null) throw new Error(failed);
  await visits(paths, "", [await realpath(worktree)]);
  return found;
}

/** Every repository that stands inside a worktree, as the read before a stage takes them (`readRepositories`). */
export function repositoriesIn(worktree: string): Promise<InnerRepositories> {
  return readRepositories(worktree, () => true);
}

/**
 * Each repository inside a worktree that `before` does not hold as it stands
 * now, in the order of the paths. One inside a repository that is named is not
 * looked for. One git could list before and cannot now is named, and one git
 * could not list before either is not, so a repository that stays in that
 * state is named after no later stage. It throws as `readRepositories` does.
 */
export async function plantedIn(worktree: string, before: InnerRepositories): Promise<PlantedRepository[]> {
  const holds = (path: string, { is }: InnerRepository): boolean => before.get(path)?.is === is;
  const now = await readRepositories(worktree, holds);
  return [...now]
    .filter(([path, found]) => !holds(path, found) || (found.unlisted !== null && before.get(path)?.unlisted === null))
    .map(([path, { directory, unlisted }]) => ({ path, directory, stood: before.has(path), unlisted }))
    .sort((one, other) => (one.path < other.path ? -1 : 1));
}

/** What a read came to that names something: the repositories, with why Owlery does not know what stood before where it does not, or why the read could not be made. */
export type Planted = { named: readonly PlantedRepository[]; unknown: string | null } | { unread: string };

const pathsOf = (named: readonly PlantedRepository[]): string => listedWords(named.map(({ path }) => pathSaid(path)));
const standsOn = (named: readonly PlantedRepository[]): string => `${named.length === 1 ? "its git directory is" : "their git directories are"} ${listedWords(named.map(({ directory }) => pathSaid(directory)))}`;
/** The named repositories that are new, those that changed, and those that git no longer lists whole. */
const kindsOf = (named: readonly PlantedRepository[]): Record<"made" | "changed" | "closed", PlantedRepository[]> => ({
  made: named.filter(({ stood }) => !stood),
  changed: named.filter(({ stood, unlisted }) => stood && unlisted === null),
  closed: named.filter(({ stood, unlisted }) => stood && unlisted !== null),
});
const RUNS = "Git run in the worktree runs what the settings of a repository there name, so run no git there, in a terminal or an editor, until";
const CONTINUE = "Then continue the chain, and Owlery asks no second time about what you left as it is.";
const clause = (words: string): string => words.replace(/[\s.]+$/u, "");

/**
 * What the chain's stop says of a stage that ended with such a repository, as
 * the person reads it: which is new, which one that stood before changed and
 * which git no longer lists whole, the git directory each stands on, what git
 * there would do, and the ways on.
 * It has the person delete no repository that stood before. Where Owlery does
 * not know what stood before the stage, and where the read failed, it says so
 * with why.
 */
export function plantedSays(stage: string, planted: Planted): string {
  if ("unread" in planted) return `${stage} ended, and Owlery could not read which repositories stand inside the worktree: ${clause(planted.unread)}. ${RUNS} you have looked for one you did not make. Then continue the chain.`;
  const { named, unknown } = planted;
  if (unknown !== null) return `Owlery does not know which repositories stood in the worktree before the chain's last stage: ${clause(unknown)}. Now ${pathsOf(named)} ${named.length === 1 ? "stands" : "stand"} there; ${standsOn(named)}. ${RUNS} you have read the settings and the hooks of ${pathsOf(named)}. Delete what you did not make. ${CONTINUE}`;
  const { made, changed, closed } = kindsOf(named);
  const it = made.length === 1 ? "it" : "them";
  const its = changed.length === 1 ? "its" : "their";
  const says = [
    ...(made.length === 0 ? [] : [`${stage} ended with ${pathsOf(made)} in the worktree, ${made.length === 1 ? "a repository" : "repositories"} that did not stand there when the stage began; ${standsOn(made)}.`]),
    ...(changed.length === 0 ? [] : [`${stage} ended with ${pathsOf(changed)} changed in the worktree: ${its} place, git directory, settings or hooks are not as they were when the stage began; ${standsOn(changed)}.`]),
    ...closed.map((one) => `${stage} ended, and git no longer lists all that stands inside ${pathSaid(one.path)}, a repository in the worktree that it listed when the stage began: ${clause(one.unlisted ?? "")}; ${standsOn([one])}.`),
    `${RUNS} ${[...(made.length === 0 ? [] : [`${pathsOf(made)} ${made.length === 1 ? "is" : "are"} gone`]), ...(changed.length === 0 ? [] : [`you have read the settings and the hooks of ${pathsOf(changed)}`]), ...(closed.length === 0 ? [] : [`you have looked inside ${pathsOf(closed)} for a repository you did not make`])].join(" and ")}.`,
    ...(made.length === 0 ? [] : [`Delete ${pathsOf(made)}, and then commit that where git tracks ${it}; or, where you made ${it}, commit ${it} or have git ignore ${it}.`]),
    ...(changed.length === 0 ? [] : [`Put back what you did not change in ${pathsOf(changed)}, and leave what you did.`]),
    CONTINUE,
  ];
  return says.join(" ");
}

/** What a list of the changes a deletion loses says of such repositories, whose changed files no git of Owlery's looked for. */
export function unlookedSays(planted: Planted): string[] {
  return "unread" in planted ? ["the repositories inside the folder, which Owlery could not read"] : planted.named.map(({ path }) => `${path}, a repository Owlery did not look inside`);
}

/** What such a read named, as a clause that calls Owlery `owlery`. */
function namedClause({ named, unknown }: Exclude<Planted, { unread: string }>, owlery: "it" | "Owlery"): string {
  const { made, changed, closed } = kindsOf(named);
  return unknown !== null
    ? `${owlery} does not know whether ${pathsOf(named)} stood in the worktree before the chain's last stage`
    : [...(made.length === 0 ? [] : [`${pathsOf(made)} did not stand in the worktree when the chain's stage began`]), ...(changed.length === 0 ? [] : [`${pathsOf(changed)} changed in the worktree since the chain's stage began`]), ...(closed.length === 0 ? [] : [`git no longer lists all that stands inside ${pathsOf(closed)}`])].join(", and ");
}

/** What `noGitSays` has the person do whom the chain's start is refused over a change no commit holds. The window's own commit waits for the same read, so it is a commit in a terminal. */
const PAST_A_CHANGE = "commit in a terminal any change that keeps the chain from starting, and continue the chain";

/** Why Owlery runs no git that could enter such a repository, for the act that asked for one, and the ways on. Once the read names nothing that act runs again, so a terminal is for the person who keeps what it names, and for the one whose worktree Owlery cannot read. */
export function noGitSays(planted: Planted): string {
  if ("unread" in planted) return `Owlery could not read which repositories stand inside the worktree, so it ran no git that enters one: ${clause(planted.unread)}. Read the chain's stop once it has stopped, ${PAST_A_CHANGE}`;
  return `Owlery ran no git here, since ${namedClause(planted, "it")}, and git runs what the settings of a repository inside the worktree name. Read the chain's stop once it has stopped. Delete or put back what it names and you do not keep, and Owlery's git runs here again. Where you keep it, ${PAST_A_CHANGE}`;
}

/** Why a merge, or the act `waits` names, waits for such a repository, and what ends the wait where no start of the chain is offered, as at a head whose inspection is cleared: once a named repository is out of the worktree, no read names it, and once the record holds what the stage left, no such act asks for that read. It has the person delete no repository that stood before. */
export function noMergeSays(planted: Planted, waits = "The merge"): string {
  if ("unread" in planted) return `Owlery could not read which repositories stand inside the worktree: ${clause(planted.unread)}. ${waits} waits until Owlery can`;
  const fresh = planted.named.filter(({ stood }) => !stood);
  const deleted = fresh.length === 0 ? "" : planted.unknown === null ? `, or deleted ${pathsOf(fresh)} where you did not make ${fresh.length === 1 ? "it" : "them"}` : ", or deleted what you did not make";
  return `${namedClause(planted, "Owlery")}, and git runs what the settings of a repository inside the worktree name. Run no git there, in a terminal or an editor, until you have moved ${pathsOf(planted.named)} out of the worktree${deleted}. ${waits} waits until then. What you moved can go back once Owlery has recorded what the stage left`;
}
