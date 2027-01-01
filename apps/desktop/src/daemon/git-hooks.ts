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
// `git worktree add` keeps the hooks, but for a worktree made for one session
// (`session-worktrees.ts`), which no person works in: a repository's `post-checkout` prepares a new worktree.
// A hook a configuration names by a relative command can then be a file of the
// commit the worktree is made from. One of a hooks folder named by a relative
// path is the main checkout's. No other git Owlery starts in a main checkout
// starts one in a linked worktree.
//
// The rule stands here alone, and each start of git in the daemon asks it, so
// no caller of a start passes it, but for that removal, which names the
// worktree its git enters, and the making of a worktree whose configuration
// can name other programs, which names the folder of one it made without files
// (`worktree-making.ts#runAdd`). The starts are `bounded-git.ts#environmentOf`,
// `github.ts#runProcess`, whose `gh` starts a git of its own and is given the
// same environment, `worktree-snapshot.ts#run`,
// `worktree-bases.ts#askRemote`, `source-reads.ts#SourceReads.git` and
// `record-at-commit.ts#printed`, and, with no turn of the event loop,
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
// and the caller is given git's words. A reading that is waited for ends at
// one limit, its files and its `git config` together, and is under way for
// the daemon's stop (`under-way.ts`), which ends it with the reads
// (`waited`).
//
// The launch of a role whose commands write the worktree asks the same reading
// for the files the configuration comes from, which it refuses those commands
// (`configurationSources`).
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
import { type Elsewhere, holdsPath, leadingNowhere, makesWorktree, namesProgram, namesRelative, ofProgram, type Setting, startedElsewhere } from "./git-programs";
import { type EndedBy, boundRead } from "./read-bound";

/** The most bytes a repository's configuration is read from git with. */
const CONFIGURATION_BYTES = 64 * 1024 * 1024;

/** What git is asked for the names of the hooks a configuration names and for its other programs: every setting it reads in the folder, each after the file that holds it. */
export const CONFIG_OF_HOOKS = ["config", "--null", "--show-origin", "--list"];

/** How many readings of a configuration are kept, the oldest given up first. One is kept for each repository or worktree a `.git` file names, and each environment of git. */
const KEPT_READINGS = 256;

/** The files git's configuration of the machine stands in, by where git was installed. One that stands elsewhere is watched from the first reading that takes a setting from it. */
const SYSTEM_FILES = ["/etc/gitconfig", "/opt/homebrew/etc/gitconfig", "/usr/local/etc/gitconfig"];

/** How a reading of the hooks' names is named to the daemon's stop and to a person: by the one git it runs. */
const READING = "git config";

/** How long the reading of the hooks' names may take, and a signal that ends it. */
interface ReadBounds {
  limitMs?: number;
  ended?: AbortSignal;
}

/** That what a repository's configuration names could not be read, or that the script a program starts by could not be written, so no git was started. The message is git's words, or says the second. `code` is git's exit code, or the name of the error of a git that did not start, and null where git was ended: `by` then says whether the limit, the signal or the daemon's close ended it. */
export class HooksUnread extends Error {
  constructor(message: string, readonly code: number | string | null, readonly by: EndedBy | null = null) {
    super(message);
  }
}

/** One step of the reading, taken while the event loop turns, where `ended` ends what it started, or with no turn of it, under a limit. */
interface Step<T> {
  wait: (ended: AbortSignal) => Promise<T>;
  now: (limitMs?: number) => T;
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

/** What git prints for `CONFIG_OF_HOOKS` in the folder, or for the one file `file` of a configuration. It throws a `HooksUnread` where git failed. */
const configurationOf = (cwd: string, env: NodeJS.ProcessEnv, file?: string): Step<string> => {
  const args = [...CONFIG_OF_HOOKS, ...(file === undefined ? [] : ["--file", file])];
  // `git config` takes no lock and starts no program, so nothing of it is left by a SIGKILL.
  const how = { cwd, env, encoding: "utf8" as const, maxBuffer: CONFIGURATION_BYTES, killSignal: "SIGKILL" as const };
  return {
    wait: (ended) =>
      new Promise((done, failed) => {
        execFile("git", args, { ...how, signal: ended }, (error, stdout, stderr) => {
          if (error === null) done(stdout);
          else failed(new HooksUnread(stderr.trim() || error.message, error.code ?? null));
        });
      }),
    now: (limitMs) => {
      const ran = spawnSync("git", args, { ...how, ...(limitMs === undefined ? {} : { timeout: Math.max(1, Math.ceil(limitMs)) }) });
      if (ran.status === 0) return ran.stdout;
      const code = (ran.error as NodeJS.ErrnoException | undefined)?.code;
      if (code === "ETIMEDOUT") throw new HooksUnread(`${READING} did not end in time and was ended`, null, "limit");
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

/** What a configuration names that git starts: its hooks by their names, the settings of its other programs in their order, and the checkout its `core.worktree` names, with the file that says so. `sources` is each file the configuration comes from and each one it would include, whether or not that one stands or its condition holds, but for a path that git alone can read. `byWorktree` says that it holds an include that asks for the branch or the git directory, whether or not it holds here, so another worktree's configuration can name others. */
interface Named {
  names: string[];
  sources: string[];
  byWorktree: boolean;
  programs: Setting[];
  checkout: { file: string; folder: string } | null;
}

/** A path from a folder, as the system reads it: a `..` in it is left as written, since after a link it goes up from where the link leads. */
const pathFrom = (folder: string, path: string): string => (isAbsolute(path) ? path : `${folder}/${path}`);

/** What a listing of a configuration says: what it names, and whether every file of its `sources` is known by its path. */
function readListing(printed: string, cwd: string, home: string | undefined): Named & { whole: boolean } {
  const names = new Set<string>();
  const programs: Setting[] = [];
  let checkout: Named["checkout"] = null;
  const files = new Set<string>();
  let [whole, byWorktree] = [true, false];
  const entries = printed.split("\0");
  for (let at = 0; at + 1 < entries.length; at += 2) {
    const origin = entries[at] ?? "";
    const entry = entries[at + 1] ?? "";
    const end = entry.indexOf("\n");
    const key = end === -1 ? entry : entry.slice(0, end);
    const value = end === -1 ? "" : entry.slice(end + 1);
    const file = origin.startsWith("file:") ? pathFrom(cwd, origin.slice("file:".length)) : null;
    if (file !== null) files.add(file);
    // Git gives the files of a configuration whose folder holds a `.git` file from the root, and a path from elsewhere is not known to be found again.
    if (origin.startsWith("file:") && !isAbsolute(origin.slice("file:".length))) whole = false;
    const name = /^hook\.(.*)\.event$/su.exec(key)?.[1];
    if (name !== undefined) names.add(name);
    if (ofProgram(key)) programs.push([key, end === -1 ? null : value]);
    if (key === "core.worktree" && file !== null) checkout = { file, folder: resolve(dirname(file), value) };
    if (!/^include(?:if\..*)?\.path$/su.test(key)) continue;
    if (/^includeif\.(?:onbranch|gitdir(?:\/i)?):/su.test(key)) byWorktree = true;
    // Git asks for the branch by the ref that `HEAD` ends at, and the ref `HEAD` names can name another in a file that is not among those looked at.
    if (key.startsWith("includeif.onbranch:")) whole = false;
    // An included file that does not stand gives no line, and one whose condition does not hold gives none either: each counts once it does.
    if (value.startsWith("~/") && home !== undefined) files.add(pathFrom(cwd, `${home}/${value.slice(2)}`));
    else if (/^[~%:]/u.test(value) || file === null) whole = false;
    else files.add(pathFrom(dirname(file), value));
  }
  return { names: [...names], sources: [...files], byWorktree, programs, checkout, whole };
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
 *   look at it first, so the next one is the first that is kept, and one
 *   that names an include on the branch is never kept.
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
  const files = [...new Set([...places, ...listed.sources])];
  const after = standing(yield* take(statsOf(files)));
  const seen = new Map(known.map((file, at) => [file, before[at]]));
  const whole = listed.whole && files.every((file, at) => isAbsolute(file) && seen.get(file) === after[at]);
  readings.delete(key);
  readings.set(key, { names: listed.names, sources: listed.sources, byWorktree: listed.byWorktree, programs: listed.programs, checkout: listed.checkout, files, stood: whole ? after : null });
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

/** The main checkout of the repository the folder stands in, which is the folder itself where it stands in no linked worktree. `checkout` is what its configuration names as one. */
function* mainFor({ folder, shares }: Stands, checkout: Named["checkout"]): Steps<string> {
  return shares === null ? folder : yield* mainOf(shares, checkout !== null && checkout.file === join(shares, "config") ? checkout.folder : null);
}

/** What git is given so that the programs a configuration and the environment name start in the main checkout of the repository the folder stands in. */
function* programsAt(stands: Stands, { programs, checkout }: Named, env: NodeJS.ProcessEnv): Steps<Elsewhere> {
  if (!namesProgram(programs, env)) return NOTHING;
  const main = yield* mainFor(stands, checkout);
  const worktrees = holdsPath(programs, env) ? yield* worktreesOf(stands.shares ?? stands.repository?.common ?? join(stands.folder, ".git")) : [];
  try {
    return startedElsewhere(programs, { main, worktrees }, env);
  } catch (error) {
    throw new HooksUnread(`Owlery could not write the script by which git starts a program that signs or asks for a password: ${error instanceof Error ? error.message : String(error)}`, null);
  }
}

/** What the configuration names at a folder in a linked worktree, or at one whose git makes one, with git's environment as `leadingNowhere` leaves it. The git that reads the configuration is found in that environment too. */
function* readAt(folder: string, stands: Stands, env: NodeJS.ProcessEnv): Steps<{ named: Named; own: NodeJS.ProcessEnv }> {
  const relative = namesRelative(env);
  const named = yield* namedAt(folder, stands.repository, leadingNowhere(env, relative ? yield* mainFor(stands, null) : "/"));
  return { named, own: leadingNowhere(env, relative ? yield* mainFor(stands, named.checkout) : "/") };
}

function* ruled(folder: string, env: NodeJS.ProcessEnv | undefined, { hooks, args = [] }: StartsAs): Steps<NodeJS.ProcessEnv | undefined> {
  const stands = yield* standsAt(folder);
  if (stands.shares === null && !makesWorktree(args)) return env;
  const before = env ?? process.env;
  const { named, own } = yield* readAt(folder, stands, before);
  const { settings, variables } = yield* programsAt(stands, named, own);
  const off = stands.shares === null || hooks === "kept" ? [] : noHooks(named.names);
  if (off.length + settings.length + Object.keys(variables).length > 0) return given(own, [...off, ...settings], variables);
  return own === before ? env : own;
}

function* offAt(folder: string, env: NodeJS.ProcessEnv, args: readonly string[]): Steps<Record<string, string>> {
  const stands = yield* standsAt(folder);
  if (stands.shares === null && !makesWorktree(args)) return given(env, noHooks((yield* namedAt(folder, stands.repository, env)).names));
  const { named, own } = yield* readAt(folder, stands, env);
  const { settings, variables } = yield* programsAt(stands, named, own);
  return given(own, [...noHooks(named.names), ...settings], variables);
}

function* asksWhich(folder: string, env: NodeJS.ProcessEnv): Steps<boolean> {
  const stands = yield* standsAt(folder);
  return (yield* readAt(folder, stands, env)).named.byWorktree;
}

/**
 * Each file that the configuration of the repository the folder stands in
 * comes from or would include, for each of its worktrees. A worktree can have
 * a configuration beside the shared one, and git's listing for this folder
 * says nothing of another's, nor of what a file includes that is not included
 * here. So each file that holds the word is asked by itself, and one git
 * cannot read says of none. A file is asked once in each folder it is reached
 * in, whatever path names it, since a `..` in what files include of each other
 * can make a new path at each turn.
 */
function* sourcesAt(folder: string, env: NodeJS.ProcessEnv): Steps<string[]> {
  const stands = yield* standsAt(folder);
  const { named, own } = yield* readAt(folder, stands, env);
  const common = stands.shares ?? stands.repository?.common ?? join(stands.folder, ".git");
  const entries = join(common, "worktrees");
  const found = new Set([...named.sources, ...[common, ...(yield* take(namesIn(entries))).map((name) => join(entries, name))].map((at) => join(at, "config.worktree"))]);
  const asked = new Set<string>();
  // A set also gives what is added to it while it is walked.
  for (const file of found) {
    const [text = null] = yield* take(textsOf([file]));
    if (text === null || !/include/iu.test(text)) continue;
    const stood = JSON.stringify([yield* take(realOf(dirname(file))), yield* take(realOf(file))]);
    if (asked.has(stood)) continue;
    asked.add(stood);
    const { wait, now } = configurationOf(folder, own, file);
    const printed = yield* take<string | null>({ wait: (ended) => wait(ended).catch(() => null), now: (limitMs) => orNull(() => now(limitMs)) });
    for (const source of printed === null ? [] : readListing(printed, folder, own.HOME).sources) found.add(source);
  }
  return [...found];
}

function* pathOf(folder: string, env: NodeJS.ProcessEnv): Steps<string | undefined> {
  return namesRelative(env) ? leadingNowhere(env, yield* mainFor(yield* standsAt(folder), null)).PATH : env.PATH;
}

/**
 * Takes the steps while the event loop turns, under one bound for all of them,
 * the files and the `git config` together (`read-bound.ts`). At its end it
 * kills the `git config` and throws a `HooksUnread` that says what ended it. A
 * read of a file is given up then and not ended, since a folder that does not
 * answer holds it with no end.
 */
async function waited<T>(steps: Steps<T>, bounds: ReadBounds): Promise<T> {
  const bound = boundRead(READING, bounds);
  const why = { limit: `did not end in ${String((bounds.limitMs ?? 0) / 1000)} seconds and was ended`, signal: "was ended", close: "was ended as Owlery's daemon closed" };
  const cut = new Promise<never>((_, reject) => {
    const refuse = (): void => {
      const by = bound.by() ?? "signal";
      reject(new HooksUnread(`${READING} ${why[by]}`, null, by));
    };
    if (bound.signal.aborted) refuse();
    else bound.signal.addEventListener("abort", refuse, { once: true });
  });
  // The rejection of a race already over is nobody's.
  cut.catch(() => undefined);
  try {
    let next = steps.next();
    while (next.done !== true) next = steps.next(await Promise.race([cut, next.value.wait(bound.signal)]));
    return next.value;
  } finally {
    bound.over();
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
 * hooks are off, but for an act that keeps them, the other programs the
 * configuration and the environment name start as `git-programs.ts` states,
 * and what of the environment would lead git past either is out of it
 * (`git-programs.ts#leadingNowhere`). It
 * throws a `HooksUnread` where the configuration cannot be read, and the
 * caller then starts no git.
 */
export const hookEnvironment = (folder: string, env?: NodeJS.ProcessEnv, bounds: ReadBounds = {}, as: StartsAs = {}): Promise<NodeJS.ProcessEnv | undefined> => waited(ruled(folder, env, as), bounds);

/** Takes the steps with no turn of the event loop. */
function atOnce<T>(steps: Steps<T>, limitMs?: number): T {
  let next = steps.next();
  while (next.done !== true) next = steps.next(next.value.now(limitMs));
  return next.value;
}

/** What `hookEnvironment` gives a git that keeps no hook and makes no worktree, with no turn of the event loop. */
export function hookEnvironmentSync(folder: string, env?: NodeJS.ProcessEnv, limitMs?: number): NodeJS.ProcessEnv | undefined {
  return atOnce(ruled(folder, env, {}), limitMs);
}

/** Whether the configuration that git reads in a main checkout holds an include that can hold for one worktree and not for another, by the branch or the git directory it asks for. It throws as `hookEnvironment` does. */
export const includesByWorktree = (folder: string, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}): Promise<boolean> => waited(asksWhich(folder, env), bounds);

/** Each file that git's configuration comes from in the repository a folder stands in, or in a worktree of it, and each file it would include, as `Named.sources` has them. It throws as `hookEnvironment` does. */
export const configurationSources = (folder: string, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}): Promise<string[]> => waited(sourcesAt(folder, env), bounds);

/** The `PATH` by which a program that starts in the folder is found, with each folder it names by a relative path as `git-programs.ts#leadingNowhere` has it, read with no turn of the event loop. */
export const pathAt = (folder: string, env: NodeJS.ProcessEnv): string | undefined => atOnce(pathOf(folder, env));

/**
 * The environment of a git that runs no hook wherever its folder stands, for a
 * branch Owlery takes back or puts back in a main checkout, for the making and
 * the removal of a worktree for one session (`session-worktrees.ts`), and for
 * the look into a submodule. Where the folder stands in a linked worktree, or `args` make
 * one, the other programs start as at any git there. Where the hooks' names
 * cannot be read, the hooks folder alone is off, and git says itself
 * what it cannot read. The same holds where the daemon's close ended the
 * reading. At the limit and at the caller's signal it throws the
 * `HooksUnread` that says so, and the caller then starts no git.
 */
export async function withoutHooks(folder: string, bounds: ReadBounds & { limitMs: number }, env: NodeJS.ProcessEnv = process.env, args: readonly string[] = []): Promise<Record<string, string>> {
  try {
    return await waited(offAt(folder, env, args), bounds);
  } catch (error) {
    if (error instanceof HooksUnread && (error.by === "limit" || error.by === "signal")) throw error;
    return given(env, noHooks([]));
  }
}
