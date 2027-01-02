// Which hooks of a repository the daemon's git runs (#314). A role session
// writes in linked worktrees alone, a work item's and a settle's. A hook there
// is a file the session can write, or runs one, and no list says which files
// a hook will load. So a git Owlery starts for a linked worktree runs none of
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
// (`worktree-making.ts#runAdd`). Each start is given its environment here with
// the folder it starts in, which is the main checkout for a linked worktree
// (`worktree-starts.ts`), so "in a linked worktree" says of a git here which
// folder it works in. The starts are `bounded-git.ts#startingOf`,
// `github.ts#runProcess`, whose `gh` starts in the main checkout too, with the
// same environment for the git it starts, `worktree-snapshot.ts#run`,
// `worktree-bases.ts#askRemote`, `source-reads.ts#SourceReads.git` and
// `record-at-commit.ts#printed`, and, with no turn of the event loop,
// `worktree-repository.ts#repositoryOfSync`.
//
// Four acts keep the hooks, each at its one git. Three are the person's own
// git in a linked worktree: the commit a person makes from the window
// (`hand-commit.ts#commitStaged`), the commit of a person's save
// (`hand-save.ts#commitOne`), and the push a person makes from the window
// (`hand-push.ts#pushWorkItem`). The fourth is Owlery's push of a pull
// request's branch (`pull-request-push.ts#pushFrom`), with the work or with a
// person's later marks. A push with no hook sends no object that a hook of the
// push uploads, so a pull request could hold files with no content. That push
// starts at `ownPlace`, in the environment `apartFrom` gives, and so does each
// ask of the remote before it. So neither its hook nor another program the
// configuration names is a file of a linked worktree, but for what
// `git-programs.ts` says it does not know.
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
// The launch of a role whose commands write the worktree asks here for the
// files the configuration comes from and those its values name, which it
// refuses that role (`configurationSources`).
//
// The same reading and the same starts serve the rule on the other programs a
// configuration names (`git-programs.ts`), which states where they run. That
// rule holds at each git in a linked worktree, those of the four acts that
// keep the hooks among them, and at a `git worktree add`, which each start tells by the
// git's arguments and which writes the new worktree's files through a filter.
import { execFile, spawnSync } from "node:child_process";
import type { BigIntStats } from "node:fs";
import { devNull } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { asMade, KEEPS_JOINED } from "./as-made";
import { type ConfiguredFile, filesNamed, settingShown } from "./configured-files";
import { type Elsewhere, holdsPath, leadingNowhere, makesWorktree, namesMissing, namesProgram, namesRelative, ofProgram, pathsNamed, type ProgramPlace, type Setting, startedElsewhere } from "./git-programs";
import { type EndedBy, boundRead } from "./read-bound";
import { namesIn, orNull, realOf, statsOf, type Step, type Steps, take, textsOf, together } from "./read-steps";
import { checkoutOf, ghFolder, ledInto, mainOf, outside, outsideWorktrees, type Repository, type Stands, standsAt, startFor, type StartsIn, upFrom } from "./worktree-starts";

/** The most bytes a repository's configuration is read from git with. */
const CONFIGURATION_BYTES = 64 * 1024 * 1024;

/** What git is asked for the names of the hooks a configuration names and for its other programs: every setting it reads in the folder, each after the file that holds it. */
export const CONFIG_OF_HOOKS = ["config", "--null", "--show-origin", "--list"];

/** How many readings of a configuration are kept, the oldest given up first. One is kept for each repository or worktree a `.git` file names, and each environment of git. */
const KEPT_READINGS = 256;

/** How many files of a configuration are asked of git together: a repository can have a worktree for each of its work items, each with a file of its own, and a Mac runs about this many programs side by side. */
const ASKED_AT_ONCE = 8;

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

/** What git prints for `CONFIG_OF_HOOKS` where it starts, or for the one file `file` of a configuration. It throws a `HooksUnread` where git failed. */
const configurationOf = (start: StartsIn, env: NodeJS.ProcessEnv, file?: string): Step<string> => {
  const args = [...start.first, ...CONFIG_OF_HOOKS, ...(file === undefined ? [] : ["--file", file])];
  // `git config` takes no lock and starts no program, so nothing of it is left by a SIGKILL.
  const how = { cwd: start.cwd, env, encoding: "utf8" as const, maxBuffer: CONFIGURATION_BYTES, killSignal: "SIGKILL" as const };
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

/** What a configuration names that git starts: its hooks by their names, the settings of its other programs in their order, and the checkout its `core.worktree` names, with the file that says so. `holds` is each file that gives a setting here. `sources` is each of those and each one it would include, whether or not that one stands or its condition holds, but for a path that git alone can read. `byWorktree` says that it holds an include that asks for the branch or the git directory, whether or not it holds here, so another worktree's configuration can name others. */
interface Named {
  names: string[];
  holds: string[];
  sources: string[];
  byWorktree: boolean;
  programs: Setting[];
  checkout: { file: string; folder: string } | null;
}

/** A path from a folder, as the system reads it: a `..` in it is left as written, since after a link it goes up from where the link leads. */
const pathFrom = (folder: string, path: string): string => (isAbsolute(path) ? path : `${folder}/${path}`);

/** What a listing of a configuration says: what it names, whether every file of its `sources` is known by its path, each of its settings, and for each of those files that one of them includes, the setting's key. */
function readListing(printed: string, cwd: string, home: string | undefined): Named & { whole: boolean; settings: Setting[]; includedBy: Map<string, string> } {
  const names = new Set<string>();
  const programs: Setting[] = [];
  const settings: Setting[] = [];
  const includedBy = new Map<string, string>();
  let checkout: Named["checkout"] = null;
  const files = new Set<string>();
  const holds = new Set<string>();
  let [whole, byWorktree] = [true, false];
  const entries = printed.split("\0");
  for (let at = 0; at + 1 < entries.length; at += 2) {
    const origin = entries[at] ?? "";
    const entry = entries[at + 1] ?? "";
    const end = entry.indexOf("\n");
    const key = end === -1 ? entry : entry.slice(0, end);
    const value = end === -1 ? "" : entry.slice(end + 1);
    const file = origin.startsWith("file:") ? pathFrom(cwd, origin.slice("file:".length)) : null;
    if (file !== null) files.add(file) && holds.add(file);
    // Git gives the files of a configuration whose folder holds a `.git` file from the root, and a path from elsewhere is not known to be found again.
    if (origin.startsWith("file:") && !isAbsolute(origin.slice("file:".length))) whole = false;
    const name = /^hook\.(.*)\.event$/su.exec(key)?.[1];
    if (name !== undefined) names.add(name);
    settings.push([key, end === -1 ? null : value]);
    if (ofProgram(key)) programs.push([key, end === -1 ? null : value]);
    if (key === "core.worktree" && file !== null) checkout = { file, folder: resolve(dirname(file), value) };
    if (!/^include(?:if\..*)?\.path$/su.test(key)) continue;
    if (/^includeif\.(?:onbranch|gitdir(?:\/i)?):/su.test(key)) byWorktree = true;
    // Git asks for the branch by the ref that `HEAD` ends at, and the ref `HEAD` names can name another in a file that is not among those looked at.
    if (key.startsWith("includeif.onbranch:")) whole = false;
    // An included file that does not stand gives no line, and one whose condition does not hold gives none either: each counts once it does.
    const included = value.startsWith("~/") && home !== undefined ? pathFrom(cwd, `${home}/${value.slice(2)}`) : /^[~%:]/u.test(value) || file === null ? null : pathFrom(dirname(file), value);
    if (included === null) whole = false;
    else files.add(included) && includedBy.set(included, settingShown(key));
  }
  return { names: [...names], holds: [...holds], sources: [...files], byWorktree, programs, checkout, whole, settings, includedBy };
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
 * other programs, as the git that starts at `start` gives it. It is a function
 * of the git that runs and of what its environment says of the configuration
 * (`configuredBy`), of the repository and the worktree git finds from the
 * folder, of the files that hold the configuration or that an include asks,
 * and of the time each of them is read at. A reading is taken again only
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
function* namedAt(folder: string, repository: Repository | null, env: NodeJS.ProcessEnv, start: StartsIn): Steps<Named> {
  const alone = env.GIT_DIR === devNull;
  if (env.GIT_COMMON_DIR !== undefined || (!alone && (env.GIT_DIR !== undefined || repository === null))) return readListing(yield* take(configurationOf(start, env)), folder, env.HOME);
  const read = alone ? null : repository;
  const key = JSON.stringify([read, configuredBy(env)]);
  const places = placesOf(read, env);
  const held = readings.get(key);
  const known = held?.files ?? places;
  const before = standing(yield* take(statsOf(known)));
  if (held?.stood?.join(" ") === before.join(" ")) return held;
  const listed = readListing(yield* take(configurationOf(start, env)), folder, env.HOME);
  const files = [...new Set([...places, ...listed.sources])];
  const after = standing(yield* take(statsOf(files)));
  const seen = new Map(known.map((file, at) => [file, before[at]]));
  const whole = listed.whole && files.every((file, at) => isAbsolute(file) && seen.get(file) === after[at]);
  readings.delete(key);
  readings.set(key, { names: listed.names, holds: listed.holds, sources: listed.sources, byWorktree: listed.byWorktree, programs: listed.programs, checkout: listed.checkout, files, stood: whole ? after : null });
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

/** The folder that the configuration of the repository the folder stands in names as its main checkout, or null. */
const checkoutIn = ({ shares }: Stands, checkout: Named["checkout"]): string | null => (shares !== null && checkout?.file === join(shares, "config") ? checkout.folder : null);

/** The main checkout that no session writes and that a git for the folder starts in: the one of the first linked worktree on the way to the folder (`Stands`), or the folder itself where there is none. `checkout` is what the configuration of the folder's own repository names as one, and names none for another repository. */
function* mainFor(stands: Stands, checkout: Named["checkout"]): Steps<string> {
  const { first, shares } = stands;
  return first === null ? stands.folder : yield* mainOf(first.shares, first.shares === shares ? checkoutIn(stands, checkout) : null);
}

/** What git is given so that the programs a configuration and the environment name start in `main`, the main checkout of the repository the folder stands in. */
function* programsAt(stands: Stands, { programs }: Named, env: NodeJS.ProcessEnv, main: string): Steps<Elsewhere> {
  if (!namesProgram(programs, env)) return NOTHING;
  const worktrees = holdsPath(programs, env) ? yield* worktreesOf(stands.shares ?? stands.repository?.common ?? join(stands.folder, ".git")) : [];
  return startedAt(programs, { main, worktrees }, env);
}

/** What `startedElsewhere` gives. It throws a `HooksUnread` where a script it needs could not be written. */
function startedAt(programs: readonly Setting[], place: ProgramPlace, env: NodeJS.ProcessEnv): Elsewhere {
  try {
    return startedElsewhere(programs, place, env);
  } catch (error) {
    throw new HooksUnread(`Owlery could not write the script by which git starts a program that signs or asks for a password: ${error instanceof Error ? error.message : String(error)}`, null);
  }
}

/** What a git Owlery starts is started with: where (`worktree-starts.ts`), and its environment. */
export interface GitStart extends StartsIn {
  env: NodeJS.ProcessEnv;
}

/** The environment in which git and what it starts are found: as `leadingNowhere` leaves it with `main`, and as `outsideWorktrees` does. */
function* found(env: NodeJS.ProcessEnv, main: string): Steps<NodeJS.ProcessEnv> {
  return yield* outsideWorktrees(leadingNowhere(env, main), main);
}

/**
 * The environment in which git reads each object as it was made
 * (`as-made.ts`), for a folder. Where a grafts file stands, for the repository
 * or named by the environment, a git that reads past it does not see the
 * history it joins, and its cleaning would remove what no branch holds. So that
 * git cleans nothing away there (`KEEPS_JOINED`).
 */
function* madeIn({ folder, shares, repository }: Stands, env: NodeJS.ProcessEnv): Steps<NodeJS.ProcessEnv> {
  const own = asMade(env);
  const common = [repository?.common, shares].filter((at) => at !== undefined && at !== null);
  // A folder that names no repository can stand below a checkout's top, or be a git directory itself.
  const folders = common.length > 0 ? common : [folder, ...upFrom(folder).map((at) => join(at, ".git"))];
  const named = env.GIT_GRAFT_FILE ?? "";
  const files = [...folders.map((at) => join(at, "info", "grafts")), ...(named === "" ? [] : [resolve(folder, named)])];
  return (yield* take(statsOf(files))).some((file) => file !== null) ? given(own, KEEPS_JOINED) : own;
}

/** What the configuration names at a folder in a linked worktree, or at one whose git makes one, with the main checkout and with git's environment as `found` and `madeIn` give it. The git that reads the configuration starts in the main checkout and is found in that environment too. */
function* readAt(folder: string, stands: Stands, env: NodeJS.ProcessEnv): Steps<{ named: Named; own: NodeJS.ProcessEnv; main: string }> {
  const before = yield* mainFor(stands, null);
  const own = yield* madeIn(stands, yield* found(env, before));
  const named = yield* namedAt(folder, stands.repository, own, startFor(folder, stands.shares === null ? null : before));
  const main = named.checkout === null ? before : yield* mainFor(stands, named.checkout);
  return { named, own: main === before ? own : yield* madeIn(stands, yield* found(env, main)), main };
}

function* ruled(folder: string, env: NodeJS.ProcessEnv | undefined, { hooks, args = [], gh = false }: StartsAs): Steps<GitStart> {
  const stands = yield* standsAt(folder);
  const before = env ?? process.env;
  if (stands.shares === null && !makesWorktree(args)) return { ...startFor(folder, null), env: yield* madeIn(stands, yield* outsideWorktrees(before, folder)) };
  const { named, own, main } = yield* readAt(folder, stands, before);
  const { settings, variables } = yield* programsAt(stands, named, own, main);
  const off = stands.shares === null || hooks === "kept" ? [] : noHooks(named.names);
  const start = gh ? startFor(yield* ghFolder(stands, checkoutIn(stands, named.checkout)), null) : startFor(folder, stands.shares === null ? null : main);
  if (off.length + settings.length + Object.keys(variables).length > 0) return { ...start, env: given(own, [...off, ...settings], variables) };
  return { ...start, env: own };
}

function* offAt(folder: string, env: NodeJS.ProcessEnv, args: readonly string[]): Steps<GitStart> {
  const stands = yield* standsAt(folder);
  if (stands.shares === null && !makesWorktree(args)) {
    const own = yield* madeIn(stands, yield* outsideWorktrees(env, folder));
    const start = startFor(folder, null);
    return { ...start, env: given(own, noHooks((yield* namedAt(folder, stands.repository, own, start)).names)) };
  }
  const { named, own, main } = yield* readAt(folder, stands, env);
  const { settings, variables } = yield* programsAt(stands, named, own, main);
  return { ...startFor(folder, stands.shares === null ? null : main), env: given(own, [...noHooks(named.names), ...settings], variables) };
}

/** Where a git for the folder starts, by no more than the folder itself and the checkouts Owlery keeps. */
function* placeOf(folder: string): Steps<StartsIn> {
  const stands = yield* standsAt(folder);
  return startFor(folder, stands.shares === null ? null : yield* mainFor(stands, null));
}

/** A folder of a repository that is none of its linked worktrees: the folder given, where it is none, or the repository's main checkout, or the git directory its worktrees share, where no main checkout stands or is known. `shares` is that git directory, or null where the folder given is no linked worktree. */
export interface OwnPlace {
  folder: string;
  is: "the folder" | "the main checkout" | "the git directory";
  shares: string | null;
}

function* ownAt(folder: string, env: NodeJS.ProcessEnv): Steps<OwnPlace> {
  const stands = yield* standsAt(folder);
  if (stands.shares === null) return { folder, is: "the folder", shares: null };
  const main = yield* checkoutOf(stands.shares, checkoutIn(stands, (yield* readAt(folder, stands, env)).named.checkout));
  return main === null ? { folder: stands.shares, is: "the git directory", shares: stands.shares } : { folder: main, is: "the main checkout", shares: stands.shares };
}

/** That git's configuration holds a file of a linked worktree at a place where nothing of one is to count. The message names the file, as the second half of a sentence. */
export class ConfigurationLed extends Error {}

/** For each of the full paths that comes to a linked worktree of the repository of the place, the one that stands for it in the main checkout, as `worktree-starts.ts#ledInto` gives them. */
function* ledAt({ folder, is, shares }: OwnPlace, paths: readonly string[]): Steps<Map<string, string | null>> {
  return shares === null ? new Map() : yield* ledInto(paths, yield* worktreesOf(shares), is === "the main checkout" ? folder : null);
}

function* apartAt(place: OwnPlace, env: NodeJS.ProcessEnv): Steps<NodeJS.ProcessEnv> {
  const { folder } = place;
  const stands = yield* standsAt(folder);
  const own = yield* madeIn(stands, yield* found(env, folder));
  const { programs, holds } = yield* namedAt(folder, stands.repository, own, startFor(folder, null));
  const [file] = (yield* ledAt(place, holds)).keys();
  if (file !== undefined) throw new ConfigurationLed(`git's configuration takes settings from \`${file}\`, a file of a linked worktree, which a session writes`);
  const led = yield* ledAt(place, pathsNamed(programs, own, folder));
  if (led.size === 0) return own;
  const stats = yield* take(statsOf([...led.values()].map((place) => place ?? "")));
  const at: ProgramPlace = { main: folder, worktrees: [], led: new Map([...led].map(([path, place], index) => [path, { at: place, stands: place !== null && stats[index] !== null }])) };
  // A hook whose file the main checkout does not hold would refuse every push.
  const off = [...new Map(programs)].flatMap(([key, command]): [string, string][] => {
    const name = /^hook\.(.*)\.command$/su.exec(key)?.[1];
    return name !== undefined && namesMissing(command ?? "", at, own.HOME) ? [[`hook.${name}.enabled`, "false"]] : [];
  });
  const { settings, variables } = startedAt(programs, at, own);
  return given(own, [...settings, ...off], variables);
}

function* asksWhich(folder: string, env: NodeJS.ProcessEnv): Steps<boolean> {
  const stands = yield* standsAt(folder);
  return (yield* readAt(folder, stands, env)).named.byWorktree;
}

/**
 * Each file that the configuration of the repository the folder stands in
 * comes from or would include, for each of its worktrees, and after them each
 * that a value of it names (`configured-files.ts#filesNamed`). A worktree can
 * have a configuration beside the shared one, and git's listing for this folder
 * says nothing of another's, nor of what a file includes that is not included
 * here. So each file that holds the word, and each that gives no setting here,
 * is asked by itself, `ASKED_AT_ONCE` of them together, and one git cannot read
 * says of none. A file is asked
 * once in each folder it is reached in, whatever path names it, since a `..` in
 * what files include of each other can make a new path at each turn.
 */
function* sourcesAt(folder: string, env: NodeJS.ProcessEnv): Steps<ConfiguredFile[]> {
  const stands = yield* standsAt(folder);
  const { own, main } = yield* readAt(folder, stands, env);
  const start = startFor(folder, stands.shares === null ? null : main);
  const common = stands.shares ?? stands.repository?.common ?? join(stands.folder, ".git");
  const entries = join(common, "worktrees");
  // Asked anew, since the readings that are kept hold no setting but those of programs: another can hold a login.
  const { holds, sources, settings, includedBy } = readListing(yield* take(configurationOf(start, own)), folder, own.HOME);
  const found = new Set([...sources, ...[common, ...(yield* take(namesIn(entries))).map((name) => join(entries, name))].map((at) => join(at, "config.worktree"))]);
  const asked = new Set<string>();
  const ask = (file: string): Step<string | null> => {
    const { wait, now } = configurationOf(start, own, file);
    return { wait: (ended) => wait(ended).catch(() => null), now: (limitMs) => orNull(() => now(limitMs)) };
  };
  // Each round asks the files that the round before it found.
  for (let round = [...found]; round.length > 0; ) {
    const texts = yield* take(textsOf(round));
    const unasked = round.filter((file, at) => texts[at] !== null && (!holds.includes(file) || /include/iu.test(texts[at] ?? "")));
    const places = yield* take(together(unasked.flatMap((file) => [realOf(dirname(file)), realOf(file)]), ASKED_AT_ONCE));
    const files = unasked.filter((_, at) => {
      const stood = JSON.stringify(places.slice(2 * at, 2 * at + 2));
      return !asked.has(stood) && asked.add(stood);
    });
    round = [];
    for (const printed of yield* take(together(files.map(ask), ASKED_AT_ONCE))) {
      if (printed === null) continue;
      const listed = readListing(printed, folder, own.HOME);
      for (const source of listed.sources) if (!found.has(source)) found.add(source) && round.push(source);
      for (const [included, key] of listed.includedBy) if (!includedBy.has(included)) includedBy.set(included, key);
      settings.push(...listed.settings);
    }
  }
  const named = filesNamed(settings, { main, worktrees: yield* worktreesOf(common) }, own.HOME);
  return [...[...found].map((file) => ({ file, setting: includedBy.get(file) ?? null, whole: false })), ...named];
}

function* pathOf(folder: string, env: NodeJS.ProcessEnv): Steps<string | undefined> {
  return (yield* found(env, namesRelative(env) ? yield* mainFor(yield* standsAt(folder), null) : "/")).PATH;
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

/** What a start says of itself: `kept` for the one git of an act that runs the repository's hooks in a linked worktree too, the arguments where they can be those of a `git worktree add`, and `gh` where it is a `gh`, which starts a git of its own. */
interface StartsAs {
  hooks?: "kept";
  args?: readonly string[];
  gh?: boolean;
}

/**
 * What a git for `folder` starts with, or a `gh`: where, as
 * `worktree-starts.ts` states, and its environment. That is `env`, the
 * daemon's own where none is given, with its `PATH` as
 * `worktree-starts.ts#outsideWorktrees` gives it, and with git's replacements
 * and grafts off (`madeIn`). Where the folder stands in a linked
 * worktree, or the git makes one, the repository's hooks are off too, but for
 * an act that keeps them, the other programs the configuration and the
 * environment name start as `git-programs.ts` states, and what of the
 * environment would lead git past either is out of it
 * (`git-programs.ts#leadingNowhere`). It throws a `HooksUnread` where the
 * configuration cannot be read, and the caller then starts no git. For a `gh`
 * it throws as `worktree-starts.ts#ghFolder` does.
 */
export const gitStart = (folder: string, env?: NodeJS.ProcessEnv, bounds: ReadBounds = {}, as: StartsAs = {}): Promise<GitStart> => waited(ruled(folder, env, as), bounds);

/** The environment `gitStart` gives, for what looks at it or hands it to a git that starts elsewhere. */
export const hookEnvironment = async (folder: string, env?: NodeJS.ProcessEnv, bounds: ReadBounds = {}, as: StartsAs = {}): Promise<NodeJS.ProcessEnv> => (await gitStart(folder, env, bounds, as)).env;

/** Where a git for the folder starts whose environment the caller has already. It throws as `gitStart` does at its limit. */
export const startOf = (folder: string, bounds: ReadBounds = {}): Promise<StartsIn> => waited(placeOf(folder), bounds);

/** Where an act of the repository of a folder starts that is to run no file of a linked worktree (`OwnPlace`). It throws as `gitStart` does. */
export const ownPlace = (folder: string, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}): Promise<OwnPlace> => waited(ownAt(folder, env), bounds);

/**
 * The environment of a git that starts at a repository's own place and is to
 * start no file of a linked worktree of that repository. Each program the
 * configuration or the environment names by a path that comes to one is the
 * main checkout's, as `git-programs.ts` reads a path (at its head).
 * A hook the configuration names so is turned off where the main checkout
 * does not hold its file. The hooks of the hooks folder are the caller's
 * (`pull-request-push.ts#withHooks`). It throws a `ConfigurationLed` where a
 * file of a linked worktree gives a setting, since git has no way to pass over
 * one file of its configuration, and otherwise as `gitStart` does.
 */
export const apartFrom = (place: OwnPlace, env: NodeJS.ProcessEnv, bounds: ReadBounds = {}): Promise<NodeJS.ProcessEnv> => waited(apartAt(place, env), bounds);

/** What `ledAt` gives of the paths. */
export const ledFrom = (place: OwnPlace, paths: readonly string[], bounds: ReadBounds = {}): Promise<Map<string, string | null>> => waited(ledAt(place, paths), bounds);

/** The environment with a setting that stands over each file of git's configuration. */
export const withSetting = (env: NodeJS.ProcessEnv, key: string, value: string): Record<string, string> => given(env, [[key, value]]);

/** A file's full path by the rule on a folder of `PATH` (`worktree-starts.ts#outside`): itself where it leads into no linked worktree, its place in a main checkout where it does, or null where Owlery knows none. */
export const fileOutside = (file: string, bounds: ReadBounds = {}): Promise<string | null> => waited(outside(file), bounds);

/** Takes the steps with no turn of the event loop. */
function atOnce<T>(steps: Steps<T>, limitMs?: number): T {
  let next = steps.next();
  while (next.done !== true) next = steps.next(next.value.now(limitMs));
  return next.value;
}

/** What `gitStart` gives a git that keeps no hook and makes no worktree, with no turn of the event loop. */
export function gitStartSync(folder: string, env?: NodeJS.ProcessEnv, limitMs?: number): GitStart {
  return atOnce(ruled(folder, env, {}), limitMs);
}

/** Whether the configuration that git reads in a main checkout holds an include that can hold for one worktree and not for another, by the branch or the git directory it asks for. It throws as `gitStart` does. */
export const includesByWorktree = (folder: string, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}): Promise<boolean> => waited(asksWhich(folder, env), bounds);

/** Each file that git's configuration comes from in the repository a folder stands in, or in a worktree of it, each file it would include, as `Named.sources` has them, and each that its values name. It throws as `gitStart` does. */
export const configurationSources = (folder: string, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}): Promise<ConfiguredFile[]> => waited(sourcesAt(folder, env), bounds);

/** The `PATH` by which a program that starts in the folder is found, with each folder it names by a relative path as `git-programs.ts#leadingNowhere` has it and each in a linked worktree as `worktree-starts.ts#outsideWorktrees` does, read with no turn of the event loop. */
export const pathAt = (folder: string, env: NodeJS.ProcessEnv): string | undefined => atOnce(pathOf(folder, env));

/**
 * What a git starts with that runs no hook wherever its folder stands, for a
 * branch Owlery takes back or puts back in a main checkout, for the making and
 * the removal of a worktree for one session (`session-worktrees.ts`), and for
 * the look into a submodule. Where the folder stands in a linked worktree, or
 * `args` make one, the other programs start as at any git there. Where the
 * hooks' names cannot be read, the hooks folder alone is off, and git says itself
 * what it cannot read. The same holds where the daemon's close ended the
 * reading. At the limit and at the caller's signal it throws the
 * `HooksUnread` that says so, and the caller then starts no git. Where the
 * names cannot be read git starts in `/`, goes to the folder from there and cleans
 * nothing away.
 */
export async function startWithoutHooks(folder: string, bounds: ReadBounds & { limitMs: number }, env: NodeJS.ProcessEnv = process.env, args: readonly string[] = []): Promise<GitStart> {
  try {
    return await waited(offAt(folder, env, args), bounds);
  } catch (error) {
    if (error instanceof HooksUnread && (error.by === "limit" || error.by === "signal")) throw error;
    return { ...startFor(folder, "/"), env: given(asMade(atOnce(found(env, "/"))), [...KEEPS_JOINED, ...noHooks([])]) };
  }
}

/** The environment `startWithoutHooks` gives, for a git that starts elsewhere. */
export const withoutHooks = async (folder: string, bounds: ReadBounds & { limitMs: number }, env?: NodeJS.ProcessEnv): Promise<NodeJS.ProcessEnv> => (await startWithoutHooks(folder, bounds, env)).env;
