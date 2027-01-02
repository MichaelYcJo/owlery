// The folder in which Owlery starts a `git` or a `gh` for a folder of a
// repository (#2201). A version manager puts a shim in the place of a program,
// which asks the folder it starts in which program to run, and a role session
// writes in linked worktrees. So a program Owlery started in such a worktree
// could be one that a file of the worktree chose, with nobody having read it.
// No session writes the main checkout its worktree was made from, and nothing
// tells a shim from a program. So the rule holds at every start, whatever stands there:
//
// - A `git` for a folder in a linked worktree starts in the main checkout of
//   the repository, or in `/` where Owlery knows none that stands, and is told
//   the folder by `-C`, before every other argument. Git then goes there by
//   itself, so what it does and what it gives are as they were.
// - A `gh` for one starts in the main checkout of the folder's own repository,
//   with no such argument, since it takes the repository from the folder it
//   starts in, and the branch or the pull request from its arguments. Where
//   Owlery knows no main checkout that stands, the call fails and says so.
// - A folder that `PATH` or `GIT_EXEC_PATH` names in a linked worktree, by a
//   full path, a relative one or a link, is the one at its place in the main
//   checkout of that worktree's repository. Where Owlery knows no such
//   checkout, the folder is left out. So is one that holds a `git` or a `gh`
//   which is a link into a linked worktree, with every other program in it.
//   This holds at each start, also for a main checkout.
// - For a folder in no linked worktree `git-hooks.ts#gitStart` gives the folder
//   itself.
//
// A session can put in its worktree a link that leads out, or a linked worktree
// of a repository it made elsewhere, whose main checkout it writes. So where a
// path leads is read one folder at a time, and the first linked worktree on the
// way, not the one the path ends in, decides where a `git` starts and what a
// folder of `PATH` stands for.
//
// What a folder is to git is read here, by the files git itself goes by, with
// no git started. `git-hooks.ts` reads it for a start, gives each start
// its folder beside its environment, and states which hooks it runs. Where a
// program that the configuration names starts is `git-programs.ts`'s.
import type { BigIntStats } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { FOLDERS, folderNamed } from "./git-programs";
import { realOf, statsOf, type Steps, take, textsOf, type Way, waysOf } from "./read-steps";

/** Where a program starts: its working folder, and the arguments it is given before its own. */
export interface StartsIn {
  cwd: string;
  first: readonly string[];
}

/** Where a git for the folder starts: in `main`, told the folder, or in the folder itself where `main` is null. */
export const startFor = (folder: string, main: string | null): StartsIn => (main === null ? { cwd: folder, first: [] } : { cwd: main, first: ["-C", resolve(folder)] });

/** Where the repository of a folder's `.git` file stands: the git directory of the folder's own, and the one every worktree shares, which is the same where the folder is no linked worktree. */
export interface Repository {
  own: string;
  common: string;
}

/** A linked worktree: its top, and the git directory it shares with the repository's others. */
export interface Linked {
  worktree: string;
  shares: string;
}

/**
 * What a folder is to git: the folder with every link resolved; the linked
 * worktree it stands in, the innermost where worktrees stand in each other;
 * the first one the way to it comes to (`read-steps.ts#Way`), which is the
 * outermost, or one that holds a link on the way; and the repository its own
 * `.git` file names, null where it holds no such file. `worktree` and `shares`
 * are the first one's where the way passes through one and ends outside, and
 * the three are null together.
 */
export interface Stands {
  folder: string;
  worktree: string | null;
  shares: string | null;
  first: Linked | null;
  repository: Repository | null;
}

/** The repository whose git directory a folder has, and whether that directory is a linked worktree's, by its `commondir`. */
function* repositoryAt(own: string): Steps<{ linked: boolean; repository: Repository }> {
  const [common = null] = yield* take(textsOf([join(own, "commondir")]));
  return { linked: common !== null, repository: { own, common: common === null ? own : resolve(own, common.replace(/[\r\n]+$/u, "")) } };
}

/** The folder and each one above it, the folder first. */
export function upFrom(folder: string): string[] {
  const above: string[] = [];
  for (let at = folder; ; at = dirname(at)) {
    above.push(at);
    if (dirname(at) === at) return above;
  }
}

/** The repository of each folder the ways come to that holds a `.git` which names one, and whether the folder is a linked worktree. */
function* repositoriesOn(ways: readonly Way[]): Steps<Map<string, { linked: boolean; repository: Repository }>> {
  const folders = [...new Set(ways.flatMap(({ passed }) => passed.map(({ at }) => at)))];
  // Most folders hold no `.git`, so one look for it is all they cost.
  const marks = yield* take(statsOf(folders.map((at) => join(at, ".git"))));
  const marked = folders.filter((_, index) => marks[index] !== null);
  const pointers = yield* take(textsOf(marked.map((at) => join(at, ".git"))));
  const links = yield* take(textsOf(marked.map((at) => join(at, ".git", "commondir"))));
  const found = new Map<string, { linked: boolean; repository: Repository }>();
  for (const [index, at] of marked.entries()) {
    const named = /^gitdir: (.*?)[\r\n]*$/su.exec(pointers[index] ?? "")?.[1] ?? (links[index] === null ? undefined : ((yield* take(realOf(join(at, ".git")))) ?? undefined));
    if (named !== undefined) found.set(at, yield* repositoryAt(resolve(at, named)));
  }
  return found;
}

/** A linked worktree a way comes to, with the parts of the way still to go there. */
type Met = Linked & { rest: readonly string[] };

/**
 * The first linked worktree the way comes to, or null where it comes to none.
 * A session can change what stands below the top of a worktree, and not the
 * top, which its sandbox refuses to have moved away
 * (`test/role-session-submodules.ts`), so the first one is none it put there. What it can put there is met
 * after: a link that leads out again, or a linked worktree of a repository of
 * its own. A way that turns back at the top by `..` has come to nothing a
 * session writes.
 */
function firstOn({ passed }: Way, repositories: ReadonlyMap<string, { linked: boolean; repository: Repository }>): Met | null {
  for (const { at, rest } of passed) {
    const here = repositories.get(at);
    if (here?.linked === true && rest[0] !== "..") return { worktree: at, shares: here.repository.common, rest };
  }
  return null;
}

/** The first linked worktree along each full path (`firstOn`). */
function* firstAlong(paths: readonly string[]): Steps<(Met | null)[]> {
  const ways = yield* take(waysOf(paths));
  const repositories = yield* repositoriesOn(ways);
  return ways.map((way) => firstOn(way, repositories));
}

/**
 * What a folder is to git. Each folder the way to it comes to is asked whether
 * it is a linked worktree, so a submodule and any other repository inside a
 * linked worktree count as in it, since a session writes there. Git marks a
 * linked worktree by a `.git` file that names a git directory with a
 * `commondir`; a submodule's names one without. A `.git` that is a link to
 * such a directory marks one too, which `git-annex` puts in the file's place.
 */
export function* standsAt(folder: string): Steps<Stands> {
  const ways = yield* take(waysOf([resolve(folder)]));
  const repositories = yield* repositoriesOn(ways);
  const [way = { passed: [], place: folder, stands: false }] = ways;
  const { place } = way;
  const met = firstOn(way, repositories);
  if (!way.stands && met === null) return { folder, worktree: null, shares: null, first: null, repository: null };
  const first = met === null ? null : { worktree: met.worktree, shares: met.shares };
  const inner = upFrom(place).find((at) => repositories.get(at)?.linked === true);
  return { folder: place, worktree: inner ?? first?.worktree ?? null, shares: (inner === undefined ? undefined : repositories.get(inner)?.repository.common) ?? first?.shares ?? null, first, repository: repositories.get(place)?.repository ?? null };
}

/** The main checkouts Owlery keeps, none in a process that keeps no repository. */
let keptCheckouts: () => readonly string[] = () => [];

/** Has `checkoutOf` ask `folders` for the main checkouts Owlery keeps. */
export function checkoutsFrom(folders: () => readonly string[]): void {
  keptCheckouts = folders;
}

/** How many linked worktrees may stand in each other's main checkouts before no main checkout is named. */
const NESTED = 8;

/**
 * The main checkout of the repository whose shared git directory is `common`:
 * the folder its own configuration names as `core.worktree`, as a submodule's
 * does, and otherwise the folder that holds a `common` named `.git`. Where
 * neither says one that stands, it is the one of the checkouts Owlery keeps
 * (`checkoutsFrom`) that is that repository's, as one made with
 * `--separate-git-dir` is, and null where none is.
 */
export function* checkoutOf(common: string, named: string | null): Steps<string | null> {
  const main = named ?? (basename(common) === ".git" ? dirname(common) : null);
  if (main !== null && (yield* take(realOf(main))) !== null) return main;
  for (const kept of keptCheckouts()) if ((yield* standsAt(kept)).repository?.common === common) return kept;
  return null;
}

/**
 * The main checkout no session writes, for the repository whose shared git
 * directory is `common`: its own (`checkoutOf`), or `/` where it has none. A
 * checkout that stands in a linked worktree itself is a repository a session
 * could have made there, so the main checkout of that worktree is given in its
 * place.
 */
export function* mainOf(common: string, named: string | null, left = NESTED): Steps<string> {
  const main = yield* checkoutOf(common, named);
  if (main === null || left === 0) return "/";
  const { first } = yield* standsAt(main);
  return first === null ? main : yield* mainOf(first.shares, null, left - 1);
}

/**
 * Where a `gh` for the folder starts: the main checkout of the folder's own
 * repository, with `named` as `checkoutOf` takes it, or the folder itself
 * where that is one. A main checkout that a person keeps inside a linked
 * worktree of another repository is its own too, since any other folder would
 * name another repository on GitHub. A session of that worktree can write it,
 * and its git directory with it. It throws a sentence where no main checkout
 * that stands is known.
 */
export function* ghFolder({ folder, worktree, shares }: Stands, named: string | null): Steps<string> {
  if (shares === null) return folder;
  const [own = null] = folder === worktree ? [] : yield* take(statsOf([join(folder, ".git")]));
  const main = own === null ? yield* checkoutOf(shares, named) : folder;
  if (main === null) throw new Error(`Owlery finds no main checkout of the repository that the worktree ${folder} belongs to, and does not start gh in a worktree, where a file a session wrote can say which program runs`);
  return main;
}

/** The full path itself where the way along it comes to no linked worktree, the place in a main checkout that stands for it where it does, or null where no such checkout is known. */
export function* outside(path: string, left = NESTED): Steps<string | null> {
  const [met = null] = yield* firstAlong([path]);
  if (met === null) return path;
  const main = left === 0 ? null : yield* checkoutOf(met.shares, null);
  return main === null ? null : yield* outside([main, ...met.rest].join("/"), left - 1);
}

/**
 * Of the full paths, each whose way comes to one of the folders `worktrees`,
 * in whatever spelling, with the place that stands for it in the main
 * checkout `main`, or null where `main` is null or that place comes to one of
 * them again. A folder is told by what the system says it is, since macOS
 * finds one under other letters' cases too.
 */
export function* ledInto(paths: readonly string[], worktrees: readonly string[], main: string | null): Steps<Map<string, string | null>> {
  const led = new Map<string, string | null>();
  const is = (stat: BigIntStats | null | undefined): string => (stat == null ? "" : `${String(stat.dev)}:${String(stat.ino)}`);
  const tops = new Set((yield* take(statsOf(worktrees))).map(is).filter((top) => top !== ""));
  let asked = new Map(paths.map((path) => [path, path]));
  for (let turn = 0; turn < NESTED && tops.size > 0 && asked.size > 0; turn += 1) {
    const ways = yield* take(waysOf([...asked.values()]));
    const folders = [...new Set(ways.flatMap(({ passed }) => passed.map(({ at }) => at)))];
    const stats = yield* take(statsOf(folders));
    const inside = new Set(folders.filter((_, at) => tops.has(is(stats[at]))));
    const next = new Map<string, string>();
    for (const [at, [path, place]] of [...asked].entries()) {
      // A way that turns back at the top by `..` has come to nothing of the worktree, as `firstOn` states.
      const met = ways[at]?.passed.find((folder) => inside.has(folder.at) && folder.rest[0] !== "..");
      if (met === undefined) {
        if (turn > 0) led.set(path, place);
        continue;
      }
      led.set(path, null);
      if (main !== null) next.set(path, [main, ...met.rest].join("/"));
    }
    asked = next;
  }
  return led;
}

/** The programs Owlery starts by the rule at the head of this file. */
const PROGRAMS = ["git", "gh"] as const;

/** A folder, and the place of each program of `PROGRAMS` in it, whether or not one stands there. */
const withPrograms = (folder: string): string[] => [folder, ...PROGRAMS.map((name) => `${folder}/${name}`)];

/**
 * The environment in which a program that starts in `from` is looked for, with
 * each folder of `FOLDERS` that stands in a linked worktree as the head of this
 * file states, and without each that holds a program of `PROGRAMS` which is a
 * link into one. It is `env` itself where neither holds of any.
 */
export function* outsideWorktrees(env: NodeJS.ProcessEnv, from: string): Steps<NodeJS.ProcessEnv> {
  const named = FOLDERS.flatMap((name) => (env[name]?.split(":") ?? []).map((folder) => folderNamed(env, name, folder, from)));
  const folders = [...new Set(named)];
  const met = yield* firstAlong(folders.flatMap(withPrograms));
  const places = new Map<string, string | null>();
  for (const [at, folder] of folders.entries()) {
    const [inside, ...programs] = met.slice(at * (PROGRAMS.length + 1), (at + 1) * (PROGRAMS.length + 1)).map((first) => first !== null);
    const place = inside === true ? yield* outside(folder) : folder;
    const links = inside === true && place !== null ? (yield* firstAlong(withPrograms(place))).map((first) => first !== null) : programs;
    places.set(folder, links.includes(true) ? null : place);
  }
  if (folders.every((folder) => places.get(folder) === folder)) return env;
  const made = { ...env };
  for (const name of FOLDERS) {
    if (env[name] === undefined) continue;
    const kept = env[name].split(":").flatMap((folder) => {
      const full = folderNamed(env, name, folder, from);
      const place = places.get(full) ?? null;
      return place === null ? [] : [place === full ? folder : place];
    });
    if (kept.length > 0) made[name] = kept.join(":");
    // An empty `PATH` names the folder a program starts in, and no `GIT_EXEC_PATH` names git's own.
    else if (name === "PATH") made[name] = "/dev/null";
    else delete made[name];
  }
  return made;
}
