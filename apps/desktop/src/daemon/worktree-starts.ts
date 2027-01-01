// The folder in which Owlery starts a `git` or a `gh` for a folder of a
// repository (#2201). A version manager puts a shim in the place of a program,
// which asks the folder it starts in which program to run, and a role session
// writes in linked worktrees. So a program Owlery started in such a worktree
// could be one that a file of the worktree chose, with nobody having read it.
// No session writes a repository's main checkout, and nothing tells a shim
// from a program. So the rule holds at every start, whatever stands there:
//
// - A `git` for a folder in a linked worktree starts in the main checkout of
//   the repository, or in `/` where Owlery knows none that stands, and is told
//   the folder by `-C`, before every other argument. Git then goes there by
//   itself, so what it does and what it gives are as they were.
// - A `gh` for one starts in the main checkout of the folder's own repository,
//   with no such argument, since it takes the repository from the folder it
//   starts in and every call names its branch or its pull request. Where Owlery
//   knows no main checkout that stands, the call fails and says so.
// - A folder that `PATH` or `GIT_EXEC_PATH` names in a linked worktree, by its
//   full path or through a link, is the one at its place in the main checkout
//   of that worktree's repository. Where Owlery knows no such checkout, the
//   folder is left out. This holds at each start, also for a main checkout.
// - For a folder in no linked worktree either starts in the folder itself.
//
// What a folder is to git is read here, by the files git itself goes by, with
// no git started. `git-hooks.ts` reads it once for a start, gives each start
// its folder beside its environment, and states which hooks it runs. Where a
// program that the configuration names starts is `git-programs.ts`'s.
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { FOLDERS } from "./git-programs";
import { placesAt, realOf, statsOf, type Steps, take, textsOf } from "./read-steps";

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

/** What a folder is to git: the folder with every link resolved; the top of the linked worktree it stands in, and the git directory which that worktree shares with the others, both null where it stands in none; and the repository its own `.git` file names, null where it holds no such file. */
export interface Stands {
  folder: string;
  worktree: string | null;
  shares: string | null;
  repository: Repository | null;
}

/** The repository whose git directory a folder has, and whether that directory is a linked worktree's, by its `commondir`. */
function* repositoryAt(own: string): Steps<{ linked: boolean; repository: Repository }> {
  const [common = null] = yield* take(textsOf([join(own, "commondir")]));
  return { linked: common !== null, repository: { own, common: common === null ? own : resolve(own, common.replace(/[\r\n]+$/u, "")) } };
}

/** The folder and each one above it, the folder first. */
function upFrom(folder: string): string[] {
  const above: string[] = [];
  for (let at = folder; ; at = dirname(at)) {
    above.push(at);
    if (dirname(at) === at) return above;
  }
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
export function* standsAt(folder: string): Steps<Stands> {
  const real = yield* take(realOf(folder));
  return real === null ? { folder, worktree: null, shares: null, repository: null } : yield* standsIn(real);
}

/** What `standsAt` gives of a folder whose every link is resolved, or of a place where none stands yet. */
function* standsIn(real: string): Steps<Stands> {
  const above = upFrom(real);
  const pointers = yield* take(textsOf(above.map((at) => join(at, ".git"))));
  const links = yield* take(textsOf(above.map((at) => join(at, ".git", "commondir"))));
  let own: Repository | null = null;
  for (const [index, text] of pointers.entries()) {
    const at = above[index] ?? real;
    const named = /^gitdir: (.*?)[\r\n]*$/su.exec(text ?? "")?.[1] ?? (links[index] === null ? undefined : ((yield* take(realOf(join(at, ".git")))) ?? undefined));
    if (named === undefined) continue;
    const { linked, repository } = yield* repositoryAt(resolve(at, named));
    if (index === 0) own = repository;
    if (linked) return { folder: real, worktree: at, shares: repository.common, repository: own };
  }
  return { folder: real, worktree: null, shares: null, repository: own };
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
  const { shares } = yield* standsAt(main);
  return shares === null ? main : yield* mainOf(shares, null, left - 1);
}

/**
 * Where a `gh` for the folder starts, whose every call is about the folder's
 * own repository: the main checkout of it, with `named` as `checkoutOf` takes
 * it, or the folder itself where that is one. A main checkout that a person
 * keeps inside a linked worktree of another repository is its own too, since
 * any other folder would name another repository on GitHub. A session of that
 * worktree can write it, and its git directory with it. It throws a sentence
 * where no main checkout that stands is known.
 */
export function* ghFolder({ folder, worktree, shares }: Stands, named: string | null): Steps<string> {
  if (shares === null) return folder;
  const [own = null] = folder === worktree ? [] : yield* take(statsOf([join(folder, ".git")]));
  const main = own === null ? yield* checkoutOf(shares, named) : folder;
  if (main === null) throw new Error(`Owlery finds no main checkout of the repository that the worktree ${folder} belongs to, and does not start gh in a worktree, where a file a session wrote can say which program runs`);
  return main;
}

/** The place in a main checkout of a folder that stands in a linked worktree, the folder itself where it stands in none, or null where no such checkout is known. */
function* outside(folder: string, left = NESTED): Steps<string | null> {
  const { worktree, shares } = yield* standsIn(folder);
  if (worktree === null || shares === null) return folder;
  const main = left === 0 ? null : yield* checkoutOf(shares, null);
  if (main === null) return null;
  const [place = folder] = yield* take(placesAt([join(main, relative(worktree, folder))]));
  return yield* outside(place, left - 1);
}

/** The environment in which a program is looked for, with each folder of `FOLDERS` that stands in a linked worktree as the head of this file states. It is `env` itself where none does. A folder named by a relative path is left to `git-programs.ts#leadingNowhere`. */
export function* outsideWorktrees(env: NodeJS.ProcessEnv): Steps<NodeJS.ProcessEnv> {
  const named = [...new Set(FOLDERS.flatMap((name) => env[name]?.split(":") ?? []).filter((folder) => isAbsolute(folder)))];
  const places = yield* take(placesAt(named));
  // Most folders of a `PATH` stand in no checkout at all, so one look for a `.git` above each of them is all they cost.
  const above = [...new Set(places.flatMap(upFrom))];
  const marks = yield* take(statsOf(above.map((at) => join(at, ".git"))));
  const marked = new Set(above.filter((_, at) => marks[at] !== null));
  const moved = new Map<string, string | null>();
  for (const [at, place] of places.entries()) {
    if (!upFrom(place).some((folder) => marked.has(folder))) continue;
    const now = yield* outside(place);
    if (now !== place) moved.set(named[at] ?? "", now);
  }
  if (moved.size === 0) return env;
  const made = { ...env };
  for (const name of FOLDERS) {
    if (env[name] === undefined) continue;
    const kept = env[name].split(":").flatMap((folder) => (moved.has(folder) ? (moved.get(folder) ?? []) : [folder]));
    if (kept.length > 0) made[name] = kept.join(":");
    // An empty `PATH` names the folder a program starts in, and no `GIT_EXEC_PATH` names git's own.
    else if (name === "PATH") made[name] = "/dev/null";
    else delete made[name];
  }
  return made;
}
