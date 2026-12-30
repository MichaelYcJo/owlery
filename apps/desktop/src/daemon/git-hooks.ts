// Which hooks of a repository the daemon's git runs (#314). A role session
// writes in linked worktrees alone, a work item's and a settle's. A hook there
// is a file the session can write, or runs one, and no list says which files
// a hook will load. So a git Owlery starts in a linked worktree runs none of
// the repository's hooks: neither those of the hooks folder, nor those the
// configuration names, which git 2.54 and later run beside them. A read runs
// a hook too, since `git diff` writes the index it refreshed. A git in a main
// checkout runs its hooks as git does, but for these. One that takes back or
// puts back a branch that an unfinished act of Owlery's made or renamed runs
// none (`withoutHooks`), while one that takes a refused commit out of the
// checkout again runs them, as `settle-removal.ts#settleRecords` does. A
// `git worktree remove` that is not forced starts a `git status` in the
// linked worktree, which is that worktree's git, so it runs with the
// environment one there has (`worktree-loss.ts#removeWorktree`). A
// `git worktree add` keeps the hooks, but for a settle's worktree, which no
// person works in: a repository's `post-checkout` prepares a new worktree.
// The hooks a configuration names, and those of a hooks folder named by a
// relative path, can then be files of the commit the worktree is made from. No
// other git Owlery starts in a main checkout starts one in a linked worktree.
//
// The rule stands here alone, and each start of git in the daemon asks it, so
// no caller of a start passes it, but for that removal, which names the
// worktree its git enters. The starts are `bounded-git.ts#environmentOf`,
// `github.ts#runProcess` where it runs git, `worktree-snapshot.ts#run`,
// `worktree-bases.ts#askRemote`, `source-reads.ts#SourceReads.git` and
// `record-at-commit.ts#printed`, and, with no turn of the event loop,
// `settle.ts#git`, `earlier-releases.ts#git` and
// `worktree-repository.ts#repositoryOfSync`.
//
// Four acts in a linked worktree keep the hooks, each at its one git: the
// commit a person makes from the window (`hand-commit.ts#commitStaged`), the
// commit of a person's save (`hand-save.ts#commitOne`), the push a person
// makes from the window (`hand-push.ts#pushWorkItem`), and the push of a
// pull request's branch (`github.ts#pushCommit`), which the pull request stage
// makes, and `pull-request-send.ts#sendMarks` with a person's later marks. The
// first three are the person's own git. A push with no hook sends no object that a hook of the
// push uploads, so a pull request could hold files with no content.
//
// Git takes no option that turns every hook off. The hooks folder is named as
// one that holds nothing, and each hook the configuration names is turned off
// by its name, through git's environment, which stands over each file of the
// configuration. The names are read with one `git config`, and kept, as
// `namedAt` states. Where git cannot read the configuration, no git starts,
// and the caller is given git's words. While it runs, that `git config` is
// under way for the daemon's stop (`under-way.ts`), which ends it with the
// reads.
//
// The same reading and the same starts serve the rule on the other programs a
// configuration names (`git-programs.ts`), which states where they run. That
// rule holds at each git in a linked worktree, the four acts that keep the
// hooks among them, and at a `git worktree add`, which each start tells by the
// git's arguments and which writes the new worktree's files through a filter.
import { execFile, spawnSync } from "node:child_process";
import { type BigIntStats, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { devNull } from "node:os";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import { type Elsewhere, holdsPath, makesWorktree, ofProgram, type Setting, startedElsewhere } from "./git-programs";
import { begins, endedLate, LATE_GIT_MS, readsEnded } from "./under-way";

/** The most bytes a repository's configuration is read from git with. */
const CONFIGURATION_BYTES = 64 * 1024 * 1024;

/** What git is asked for the names of the hooks a configuration names and for its other programs: every setting it reads in the folder, each after the file that holds it. */
export const CONFIG_OF_HOOKS = ["config", "--null", "--show-origin", "--list"];

/** How many readings of a configuration are kept, the oldest given up first. One is kept for each repository or worktree a `.git` file names, and each environment of git. */
const KEPT_READINGS = 256;

/** The files git's configuration of the machine stands in, by where git was installed. One that stands elsewhere is watched from the first reading that takes a setting from it. */
const SYSTEM_FILES = ["/etc/gitconfig", "/opt/homebrew/etc/gitconfig", "/usr/local/etc/gitconfig"];

/** How long the reading of the hooks' names may take, and a signal that ends it. */
interface ReadBounds {
  limitMs?: number;
  ended?: AbortSignal;
}

/** That what a repository's configuration names could not be read, or that the script a program starts by could not be written, so no git was started. The message is git's words, or says the second. `code` is git's exit code, or the name of the error of a git that did not start, and null where git was ended: `by` then says whether the limit, the signal or the daemon's close ended it. */
export class HooksUnread extends Error {
  constructor(message: string, readonly code: number | string | null, readonly by: "limit" | "signal" | "close" | null = null) {
    super(message);
  }
}

/** One step of the reading, taken while the event loop turns or with no turn of it. */
interface Step<T> {
  wait: (bounds: ReadBounds) => Promise<T>;
  now: (bounds: ReadBounds) => T;
}
type Steps<T> = Generator<Step<unknown>, T, unknown>;

function* take<T>(step: Step<T>): Steps<T> {
  return (yield step) as T;
}

/** What `read` gives, or null where it throws. */
function orNull<T>(read: () => T): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** The texts of the files at the paths, null for each that is no file to read. */
const textsOf = (paths: readonly string[]): Step<(string | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => readFile(path, "utf8").catch(() => null))),
  now: () => paths.map((path) => orNull(() => readFileSync(path, "utf8"))),
});

/** The names in a folder, none where it cannot be read. */
const namesIn = (folder: string): Step<string[]> => ({ wait: () => readdir(folder).catch(() => []), now: () => orNull(() => readdirSync(folder)) ?? [] });

/** The folder with every link resolved, or null where none stands. */
const realOf = (folder: string): Step<string | null> => ({ wait: () => realpath(folder).catch(() => null), now: () => orNull(() => realpathSync(folder)) });

const statsOf = (paths: readonly string[]): Step<(BigIntStats | null)[]> => ({
  wait: () => Promise.all(paths.map((path) => stat(path, { bigint: true }).catch(() => null))),
  now: () => paths.map((path) => orNull(() => statSync(path, { bigint: true }))),
});

/** What git prints for `CONFIG_OF_HOOKS` in the folder. It throws a `HooksUnread` where git failed or was ended. The end of the reads of the daemon's close ends one that is waited for, and one that starts after it once it ran for `LATE_GIT_MS`, as it does each git of `bounded-git.ts#begin`. */
const configurationOf = (cwd: string, env: NodeJS.ProcessEnv): Step<string> => {
  // `git config` takes no lock and starts no program, so nothing of it is left by a SIGKILL.
  const how = (limitMs?: number) => ({ cwd, env, encoding: "utf8" as const, maxBuffer: CONFIGURATION_BYTES, killSignal: "SIGKILL" as const, ...(limitMs === undefined || !Number.isFinite(limitMs) ? {} : { timeout: Math.max(1, Math.ceil(limitMs)) }) });
  return {
    wait: ({ limitMs = Infinity, ended }) =>
      new Promise((done, failed) => {
        const name = "git config";
        const closed = (): void => failed(new HooksUnread(`${name} was ended as Owlery's daemon closed`, null, "close"));
        const late = readsEnded() && limitMs > LATE_GIT_MS;
        const child = execFile("git", CONFIG_OF_HOOKS, { ...how(late ? LATE_GIT_MS : limitMs), ...(ended === undefined ? {} : { signal: ended }) }, (error, stdout, stderr) => {
          over();
          if (error === null) return done(stdout);
          if (ended?.aborted === true) return failed(new HooksUnread(`${name} was ended`, null, "signal"));
          if (error.killed === true && error.signal === "SIGKILL") {
            if (!late) return failed(new HooksUnread(`${name} did not end in time and was ended`, null, "limit"));
            endedLate(name);
            return closed();
          }
          failed(new HooksUnread(stderr.trim() || error.message, error.code ?? null));
        });
        const kill = (): void => void child.kill("SIGKILL");
        const over = begins({ name, deletes: () => false, end: () => (closed(), kill()), kill });
      }),
    now: ({ limitMs }) => {
      const ran = spawnSync("git", CONFIG_OF_HOOKS, how(limitMs));
      if (ran.status === 0) return ran.stdout;
      const code = (ran.error as NodeJS.ErrnoException | undefined)?.code;
      if (code === "ETIMEDOUT") throw new HooksUnread("git config did not end in time and was ended", null, "limit");
      throw new HooksUnread((ran.stderr ?? "").trim() || (ran.error?.message ?? "git config failed"), code ?? ran.status);
    },
  };
};

/** Where the repository of a folder's `.git` file stands: the git directory of the folder's own, and the one every worktree shares, which is the same where the folder is no linked worktree. */
interface Repository {
  own: string;
  common: string;
}

/** What a folder is to git: the folder with every link resolved; the git directory that the linked worktree it stands in shares with the other worktrees, null where it stands in none; and the repository its own `.git` file names, null where it holds no such file. */
interface Stands {
  folder: string;
  shares: string | null;
  repository: Repository | null;
}

/** The repository whose git directory a folder has, and whether that directory is a linked worktree's, by its `commondir`. */
function* repositoryAt(own: string): Steps<{ linked: boolean; repository: Repository }> {
  const [common = null] = yield* take(textsOf([join(own, "commondir")]));
  return { linked: common !== null, repository: { own, common: common === null ? own : resolve(own, common.replace(/[\r\n]+$/u, "")) } };
}

/**
 * What a folder is to git. Each folder above it is asked whether it is a
 * linked worktree, the folder itself first, so a submodule and any other
 * repository inside a linked worktree count as in it, since a session writes
 * there. Git marks a linked worktree by a `.git` file that names a git
 * directory with a `commondir`; a submodule's names one without. A `.git` that
 * is a link to such a directory marks one too, which `git-annex` puts in the
 * file's place.
 */
function* standsAt(folder: string): Steps<Stands> {
  const real = yield* take(realOf(folder));
  if (real === null) return { folder, shares: null, repository: null };
  const above: string[] = [];
  for (let at = real; ; at = dirname(at)) {
    above.push(at);
    if (dirname(at) === at) break;
  }
  const pointers = yield* take(textsOf(above.map((at) => join(at, ".git"))));
  const links = yield* take(textsOf(above.map((at) => join(at, ".git", "commondir"))));
  let own: Repository | null = null;
  for (const [index, text] of pointers.entries()) {
    const at = above[index] ?? real;
    const named = /^gitdir: (.*?)[\r\n]*$/su.exec(text ?? "")?.[1] ?? (links[index] === null ? undefined : ((yield* take(realOf(join(at, ".git")))) ?? undefined));
    if (named === undefined) continue;
    const { linked, repository } = yield* repositoryAt(resolve(at, named));
    if (index === 0) own = repository;
    if (linked) return { folder: real, shares: repository.common, repository: own };
  }
  return { folder: real, shares: null, repository: own };
}

/** The main checkouts Owlery keeps, none in a process that keeps no repository. */
let keptCheckouts: () => readonly string[] = () => [];

/** Has `mainOf` ask `folders` for the main checkouts Owlery keeps. */
export function checkoutsFrom(folders: () => readonly string[]): void {
  keptCheckouts = folders;
}

/** How many linked worktrees may stand in each other's main checkouts before `mainOf` names none. */
const NESTED = 8;

/**
 * The main checkout of the repository whose shared git directory is `common`:
 * the folder its own configuration names as `core.worktree`, as a submodule's
 * does, and otherwise the folder that holds a `common` named `.git`. It is `/`
 * where neither says one, unless one of the checkouts Owlery keeps
 * (`checkoutsFrom`) is that repository's, as one made with
 * `--separate-git-dir` is. A checkout that stands in a linked worktree itself
 * is a repository a session could have made there, so the main checkout of
 * that worktree is given in its place.
 */
function* mainOf(common: string, named: string | null, left = NESTED): Steps<string> {
  let main = named ?? (basename(common) === ".git" ? dirname(common) : null);
  for (const kept of main === null ? keptCheckouts() : []) if ((yield* standsAt(kept)).repository?.common === common) main ??= kept;
  if (main === null || left === 0) return "/";
  const { shares } = yield* standsAt(main);
  return shares === null ? main : yield* mainOf(shares, null, left - 1);
}

/** The linked worktrees of the repository whose shared git directory is `common`, each by the path git keeps of it. */
function* worktreesOf(common: string): Steps<string[]> {
  const folder = join(common, "worktrees");
  const entries = (yield* take(namesIn(folder))).map((name) => join(folder, name));
  const pointers = yield* take(textsOf(entries.map((entry) => join(entry, "gitdir"))));
  return pointers.flatMap((text, at) => (text === null ? [] : [dirname(resolve(entries[at] ?? "", text.replace(/[\r\n]+$/u, "")))]));
}

/** The variables of git's environment that say which configuration git reads, each with its value, as one text. `PATH` says which git runs. */
const configuredBy = (env: NodeJS.ProcessEnv): string =>
  JSON.stringify(
    Object.entries(env)
      .filter(([name, value]) => value !== undefined && (name.startsWith("GIT_CONFIG") || ["GIT_DIR", "GIT_COMMON_DIR", "HOME", "XDG_CONFIG_HOME", "PATH"].includes(name)))
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  );

/** The files a configuration can come from, whether or not they stand: the repository's, the person's and the machine's, with the `HEAD` of the folder's own git directory and the list of a store of refs, which an include on a branch asks. */
function placesOf(repository: Repository | null, env: NodeJS.ProcessEnv): string[] {
  const home = env.HOME;
  const config = env.XDG_CONFIG_HOME || (home === undefined ? undefined : join(home, ".config"));
  return [
    ...(repository === null ? [] : [join(repository.common, "config"), join(repository.own, "config.worktree"), join(repository.own, "HEAD"), join(repository.own, "reftable", "tables.list")]),
    ...(env.GIT_CONFIG_GLOBAL !== undefined ? [env.GIT_CONFIG_GLOBAL] : [...(home === undefined ? [] : [join(home, ".gitconfig")]), ...(config === undefined ? [] : [join(config, "git", "config")])]),
    ...(env.GIT_CONFIG_SYSTEM !== undefined ? [env.GIT_CONFIG_SYSTEM] : SYSTEM_FILES),
  ];
}

/** What a configuration names that git starts: its hooks by their names, the settings of its other programs in their order, and the checkout its `core.worktree` names, with the file that says so. */
interface Named {
  names: string[];
  programs: Setting[];
  checkout: { file: string; folder: string } | null;
}

/** What a listing of a configuration says: what it names, the files it came from with each file it would include, and whether every such file is known by its path. */
function readListing(printed: string, cwd: string, home: string | undefined): Named & { files: string[]; whole: boolean } {
  const names = new Set<string>();
  const programs: Setting[] = [];
  let checkout: Named["checkout"] = null;
  const files = new Set<string>();
  let whole = true;
  const entries = printed.split("\0");
  for (let at = 0; at + 1 < entries.length; at += 2) {
    const origin = entries[at] ?? "";
    const entry = entries[at + 1] ?? "";
    const end = entry.indexOf("\n");
    const key = end === -1 ? entry : entry.slice(0, end);
    const value = end === -1 ? "" : entry.slice(end + 1);
    const file = origin.startsWith("file:") ? resolve(cwd, origin.slice("file:".length)) : null;
    if (file !== null) files.add(file);
    // Git gives the files of a configuration whose folder holds a `.git` file from the root, and a path from elsewhere is not known to be found again.
    if (origin.startsWith("file:") && !isAbsolute(origin.slice("file:".length))) whole = false;
    const name = /^hook\.(.*)\.event$/su.exec(key)?.[1];
    if (name !== undefined) names.add(name);
    if (ofProgram(key)) programs.push([key, end === -1 ? null : value]);
    if (key === "core.worktree" && file !== null) checkout = { file, folder: resolve(dirname(file), value) };
    if (!/^include(?:if\..*)?\.path$/su.test(key)) continue;
    // An included file that does not stand gives no line, and one whose condition does not hold gives none either: each counts once it does.
    if (value.startsWith("~/") && home !== undefined) files.add(join(home, value.slice(2)));
    else if (/^[~%:]/u.test(value) || file === null) whole = false;
    else files.add(resolve(dirname(file), value));
  }
  return { names: [...names], programs, checkout, files: [...files], whole };
}

/** What a configuration names, as it was read, with each file it can come from and what they were, one text for each, or null where the reading does not stand for a later one. */
interface Reading extends Named {
  files: string[];
  stood: string[] | null;
}

/** The last readings, each by the git directories of its repository, null where git has none, and its environment of git. */
const readings = new Map<string, Reading>();

/** What each file is now, as a text that differs wherever it was written, replaced, made or removed. */
const standing = (stats: readonly (BigIntStats | null)[]): string[] => stats.map((is) => (is === null ? "-" : [is.dev, is.ino, is.size, is.mtimeNs, is.ctimeNs].join(":")));

/**
 * What the configuration git reads in the folder names, its hooks and its
 * other programs. It is a
 * function of the git that runs and of what its environment says of the
 * configuration (`configuredBy`), of the repository and the worktree git finds
 * from the folder, of the files that hold the configuration or that an include
 * asks, and of the time each of them is read at. A reading is taken again only
 * where each of these is the same:
 *
 * - the folder's own `.git` file, read each time, names the same git
 *   directories. Where the folder holds no such file, or the environment names
 *   a repository, what git finds is not known here, and each call reads anew.
 *   With the null device as its `GIT_DIR`, git has no repository, wherever the
 *   folder stands;
 * - the environment is the same;
 * - each file is what it was, and was the same after git read as before it
 *   began. A reading that names a file no reading there named before had no
 *   look at it first, so the next one is the first that is kept.
 *
 * A hook or a program that comes into a file after the look, and before the
 * git the reading is for starts, runs at that one git as git has it.
 */
function* namedAt(folder: string, repository: Repository | null, env: NodeJS.ProcessEnv): Steps<Named> {
  const alone = env.GIT_DIR === devNull;
  if (env.GIT_COMMON_DIR !== undefined || (!alone && (env.GIT_DIR !== undefined || repository === null))) return readListing(yield* take(configurationOf(folder, env)), folder, env.HOME);
  const read = alone ? null : repository;
  const key = JSON.stringify([read, configuredBy(env)]);
  const places = placesOf(read, env);
  const held = readings.get(key);
  const known = held?.files ?? places;
  const before = standing(yield* take(statsOf(known)));
  if (held?.stood?.join(" ") === before.join(" ")) return held;
  const listed = readListing(yield* take(configurationOf(folder, env)), folder, env.HOME);
  const files = [...new Set([...places, ...listed.files])];
  const after = standing(yield* take(statsOf(files)));
  const seen = new Map(known.map((file, at) => [file, before[at]]));
  const whole = listed.whole && files.every((file, at) => isAbsolute(file) && seen.get(file) === after[at]);
  readings.delete(key);
  readings.set(key, { names: listed.names, programs: listed.programs, checkout: listed.checkout, files, stood: whole ? after : null });
  for (const oldest of readings.keys()) {
    if (readings.size <= KEPT_READINGS) break;
    readings.delete(oldest);
  }
  return listed;
}

/** The settings by which no hook runs: the hooks folder named as one that holds nothing, and each hook of the names turned off. */
const noHooks = (names: readonly string[]): [string, string][] => [["core.hooksPath", "/dev/null"], ...names.map((name): [string, string] => [`hook.${name}.enabled`, "false"])];

/** What git is given where a configuration names no program. */
const NOTHING: Elsewhere = { settings: [], variables: {} };

/** The environment with the settings, beside those it gives already, and the variables. */
function given(env: NodeJS.ProcessEnv, settings: readonly [string, string][], variables: Record<string, string> = {}): Record<string, string> {
  const before = Number(env.GIT_CONFIG_COUNT ?? 0) || 0;
  const made = { ...env, ...variables, GIT_CONFIG_COUNT: String(before + settings.length) } as Record<string, string>;
  settings.forEach(([key, value], index) => Object.assign(made, { [`GIT_CONFIG_KEY_${String(before + index)}`]: key, [`GIT_CONFIG_VALUE_${String(before + index)}`]: value }));
  return made;
}

/** What git is given so that the programs a configuration names start in the main checkout of the repository the folder stands in. In a main checkout, whose `git worktree add` this is, that is the folder itself. */
function* programsAt({ folder, shares, repository }: Stands, { programs, checkout }: Named, env: NodeJS.ProcessEnv): Steps<Elsewhere> {
  if (programs.length === 0) return NOTHING;
  const common = shares ?? repository?.common ?? join(folder, ".git");
  const main = shares === null ? folder : yield* mainOf(shares, checkout !== null && checkout.file === join(shares, "config") ? checkout.folder : null);
  const worktrees = holdsPath(programs) ? yield* worktreesOf(common) : [];
  try {
    return startedElsewhere(programs, { main, worktrees }, env.HOME);
  } catch (error) {
    throw new HooksUnread(`Owlery could not write the script by which git starts the program that signs: ${error instanceof Error ? error.message : String(error)}`, null);
  }
}

function* ruled(folder: string, env: NodeJS.ProcessEnv | undefined, { hooks, args = [] }: StartsAs): Steps<NodeJS.ProcessEnv | undefined> {
  const stands = yield* standsAt(folder);
  if (stands.shares === null && !makesWorktree(args)) return env;
  const own = env ?? process.env;
  const named = yield* namedAt(folder, stands.repository, own);
  const { settings, variables } = yield* programsAt(stands, named, own);
  const off = stands.shares === null || hooks === "kept" ? [] : noHooks(named.names);
  return off.length + settings.length === 0 ? env : given(own, [...off, ...settings], variables);
}

function* offAt(folder: string, env: NodeJS.ProcessEnv): Steps<Record<string, string>> {
  const stands = yield* standsAt(folder);
  const named = yield* namedAt(folder, stands.repository, env);
  const { settings, variables } = stands.shares === null ? NOTHING : yield* programsAt(stands, named, env);
  return given(env, [...noHooks(named.names), ...settings], variables);
}

/** Takes the steps while the event loop turns. A step that outlasts the signal is given up, since a folder that does not answer holds a read of it with no end. */
async function waited<T>(steps: Steps<T>, bounds: ReadBounds): Promise<T> {
  const { ended } = bounds;
  let give: (() => void) | undefined;
  const over = new Promise<never>((_, reject) => {
    give = () => reject(new HooksUnread("git was ended before it started", null, "signal"));
  });
  // The rejection of a race already over is nobody's.
  over.catch(() => undefined);
  if (ended?.aborted === true) give?.();
  else if (give !== undefined) ended?.addEventListener("abort", give, { once: true });
  try {
    let next = steps.next();
    while (next.done !== true) next = steps.next(await Promise.race([over, next.value.wait(bounds)]));
    return next.value;
  } finally {
    if (give !== undefined) ended?.removeEventListener("abort", give);
  }
}

/** What a start says of its git: `kept` for the one git of an act that runs the repository's hooks in a linked worktree too, and the arguments where they can be those of a `git worktree add`. */
interface StartsAs {
  hooks?: "kept";
  args?: readonly string[];
}

/**
 * The environment a git that starts in `folder` runs with: `env`, the
 * daemon's own where none is given, as it is where the folder stands in no
 * linked worktree and the git makes none. Where it does, the repository's
 * hooks are off, but for an act that keeps them, and the other programs the
 * configuration names start as `git-programs.ts` states. It
 * throws a `HooksUnread` where the configuration cannot be read, and the
 * caller then starts no git.
 */
export const hookEnvironment = (folder: string, env?: NodeJS.ProcessEnv, bounds: ReadBounds = {}, as: StartsAs = {}): Promise<NodeJS.ProcessEnv | undefined> => waited(ruled(folder, env, as), bounds);

/** What `hookEnvironment` gives a git that keeps no hook and makes no worktree, with no turn of the event loop. */
export function hookEnvironmentSync(folder: string, env?: NodeJS.ProcessEnv, limitMs?: number): NodeJS.ProcessEnv | undefined {
  const steps = ruled(folder, env, {});
  let next = steps.next();
  while (next.done !== true) next = steps.next(next.value.now({ limitMs }));
  return next.value;
}

/**
 * The environment of a git that runs no hook wherever its folder stands, for a
 * branch Owlery takes back or puts back in a main checkout, for the making of a
 * settle's worktree, and for the look into a submodule. Where the folder
 * stands in a linked worktree, the other programs start as at any git there.
 * Where the hooks'
 * names cannot be read, the hooks folder alone is off, and git says itself
 * what it cannot read. The same holds where the daemon's close ended a reading
 * that hung.
 */
export async function withoutHooks(folder: string, env: NodeJS.ProcessEnv = process.env): Promise<Record<string, string>> {
  try {
    return await waited(offAt(folder, env), {});
  } catch {
    return given(env, noHooks([]));
  }
}
