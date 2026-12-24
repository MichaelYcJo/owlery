// The git side of a work item: its branch and its worktree, a separate folder
// checked out from the same repository. Git runs with arguments, never
// through a shell, because titles and folders come from the person.
//
// This module holds the worktree a creation makes, with the bases it
// chooses among, and the naming and the making of its branch. The one git
// command that makes a worktree, with what takes a half-made one back, stands
// in `worktree-making.ts`. How this module runs git, with the read of a local
// branch several subjects share, stands in `worktree-git.ts`; the repository of a folder in `worktree-repository.ts`;
// the bases' refs and their fetch in `worktree-bases.ts`; what a branch
// holds since its base in `branch-since-base.ts`; the rename of a branch in
// `branch-rename.ts`; what a delete would lose,
// with the removal, in `worktree-loss.ts`; where a worktree stands, with the
// bounded commit, in `worktree-stands.ts`; and the reads of commits a chain
// makes in `commit-reads.ts`.
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { generateName } from "../shared/names";
import { commitRunner, endedAtClose } from "./bounded-git";
import { holdsCommit } from "./commit-reads";
import { CONFIG_LIMIT_MS, inConfigTurn } from "./config-turns";
import { type BaseFetches, baseRef, fetchRef, noBase, remoteOf } from "./worktree-bases";
import { BRANCH_OUTPUT_BYTES, branchExists, git, withoutHooks } from "./worktree-git";
import { listedWorktrees, removeBranch } from "./worktree-loss";
import { addWorktree } from "./worktree-making";
import { MAIN_CHECKOUT, repositoryOf } from "./worktree-repository";
import { underWay } from "./worktree-stands";

const SLUG_LENGTH = 40;

/** Where worktrees are made: OWLERY_WORKTREES when set, and ~/.owlery/worktrees otherwise. */
export function worktreesRoot(env: NodeJS.ProcessEnv): string {
  return env.OWLERY_WORKTREES || join(homedir(), ".owlery", "worktrees");
}

/**
 * The name a title gives its branch and its folder: lower case, each run of
 * characters outside a-z0-9 one dash, at most 40 characters, no dash at either
 * end, and an empty string where the title leaves nothing.
 */
export function slugFor(title: string): string {
  const trim = (text: string): string => text.replace(/^-+|-+$/g, "");
  return trim(trim(title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).slice(0, SLUG_LENGTH));
}

export interface Worktree {
  /** The top-level folder of the repository's main checkout. */
  repo: string;
  /** The local branch the worktree has checked out, or null where it stands detached at its base and has no branch yet. */
  branch: string | null;
  /** True where the creation made the branch, the local branch that tracks a remote's branch the person picked, and false where it made none. */
  ownsBranch: boolean;
  /** The worktree's folder, `<root>/<repo name>/<slug>`. */
  worktree: string;
  /** The commit the work starts from: the base's commit where the worktree stands detached at it, and for a picked branch the commit it shares with the base, or the branch's tip where it shares none or there is no base. */
  baseCommit: string;
  /** The base the work item starts from, a local branch or a remote's, by its name, or null where the repository had no default base and the worktree starts at the checkout's commit. */
  baseBranch: string | null;
}

/** A local branch a worktree of the repository has checked out, the main checkout among them, and that worktree's folder. */
export interface HeldBranch {
  branch: string;
  folder: string;
}

/** What a creation in a repository would give, and the bases a person can choose among. */
export interface WorktreePlan {
  /** The branch Owlery would make for the work item if its first commit or a rename made it now (`branchName`). The creation itself makes none. */
  branch: string;
  worktree: string;
  /** The local branches a creation cannot check out, since a worktree has each checked out. */
  held: HeldBranch[];
  /** The local branches by name: the one the checkout stands on first, then the others, the newest commit first, without a local branch that names another ref, such as an alias `main` of `master`. */
  localBases: string[];
  /** The remotes' branches, named `<remote>/<branch>`, the newest commit first, without a remote's `HEAD` entry and without a name a local branch bears. */
  remoteBases: string[];
  /** The base a creation without one starts from, a name of one of the two lists, or null where the repository has none. */
  defaultBase: string | null;
  /** The branch a remote's `HEAD` names, the remote `origin` first and the others in the order of their names, without the remote's name, such as `main`; null where the clone holds no remote's `HEAD`. */
  defaultBranch: string | null;
}

/** What names a work item: its title, the name its client made for it, the source of randomness a name is drawn from where neither leaves a slug, and whether a folder that does not stand is taken all the same, as the folder an archive removed is held for its restore. */
interface Naming {
  title: string;
  name?: string;
  random?: () => number;
  taken?: (folder: string) => boolean;
}

/** The base a person chose for a repository's new work items, given the repository's top-level folder, or null where they chose none. */
type ChosenBase = (repo: string) => string | null;

/**
 * The folder a work item gets: `<root>/<repository's folder name>/<name>`.
 * The name is the first of these that is not empty: the slug of the title,
 * the slug of the name sent, a generated name. Where the folder exists, or
 * `taken` says it is taken, -2, -3 and so on are appended until it is
 * neither.
 */
function folderFor(repo: string, root: string, naming: Naming): string {
  const name = slugFor(naming.title) || slugFor(naming.name ?? "") || generateName(naming.random);
  const parent = join(root, basename(repo));
  for (let n = 1; ; n++) {
    const worktree = join(parent, n === 1 ? name : `${name}-${n}`);
    if (!existsSync(worktree) && !(naming.taken?.(worktree) ?? false)) return worktree;
  }
}

/** The name of the branch HEAD is on in the folder, or null where it is on none. */
async function branchOfHead(folder: string): Promise<string | null> {
  try {
    const ref = (await git(folder, ["symbolic-ref", "--quiet", "HEAD"])).trim();
    return ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : null;
  } catch {
    return null;
  }
}

/** The first of the names that is in the set, or undefined where none is. */
function firstIn(names: string[], held: Set<string>): string | undefined {
  return names.find((name) => held.has(name));
}

/**
 * The repository's bases, as `WorktreePlan` orders them, its default
 * base and its default branch. All of it is read from the refs and the configuration of the person's
 * clone: nothing is fetched and no remote is asked.
 *
 * With the candidate names `init.defaultBranch`'s value, `main` and `master`,
 * in that order, the default base is the first of these that the lists hold:
 * the base `chosenBase` gives for the repository, which a person chose in
 * its settings; the branch a remote's `HEAD` names, the remote `origin` first and the other
 * remotes in the order of their names; a remote's branch of a candidate name,
 * the remotes in the same order and, within one remote, the names in theirs;
 * the local branch of a candidate name; the local branch the checkout stands
 * on.
 */
async function basesOf(repo: string, chosenBase?: ChosenBase): Promise<Pick<WorktreePlan, "localBases" | "remoteBases" | "defaultBase" | "defaultBranch">> {
  const [refs, configured, remoteNames] = await Promise.all([
    // `%(HEAD)` is `*` on the line of the branch the checkout's `HEAD` names and a space on every other line, so this list also says which branch the checkout stands on.
    git(repo, ["for-each-ref", "--sort=-committerdate", "--format=%(HEAD) %(refname) %(symref)", "refs/heads", "refs/remotes"], BRANCH_OUTPUT_BYTES),
    git(repo, ["config", "--get", "init.defaultBranch"]).then((value) => value.trim(), () => ""),
    git(repo, ["remote"]).then((names) => names.split("\n").filter((name) => name !== ""), () => []),
  ]);
  const local: string[] = [];
  const remote: string[] = [];
  // What each remote's `HEAD` names, by the entry's own name, such as `origin/HEAD`.
  const heads = new Map<string, string>();
  // The branch the checkout stands on, which no line marks before its first commit.
  let checkout: string | null = null;
  for (const line of refs.split("\n")) {
    const [ref = "", symref = ""] = line.slice(2).split(" ");
    if (line.startsWith("* ") && ref.startsWith("refs/heads/")) checkout = ref.slice("refs/heads/".length);
    if (ref.startsWith("refs/heads/")) {
      // A local branch that names another ref, as an alias `main` of `master` does, is no base: `worktree-bases.ts#baseRef` reads a base's name as a branch of its own, and the alias's target stands in the list.
      if (symref === "") local.push(ref.slice("refs/heads/".length));
    } else if (!ref.startsWith("refs/remotes/")) continue;
    else if (symref === "") remote.push(ref.slice("refs/remotes/".length));
    else if (symref.startsWith("refs/remotes/")) heads.set(ref.slice("refs/remotes/".length), symref.slice("refs/remotes/".length));
  }
  const locals = new Set(local);
  // A base's name is read as the local branch first, so a remote's branch of a local branch's name cannot be named.
  const remoteBases = remote.filter((name) => !locals.has(name));
  const remotes = new Set(remoteBases);
  // The branch the checkout stands on is no local base before its first commit.
  const standsOn = checkout !== null && locals.has(checkout) ? [checkout] : [];
  const localBases = [...standsOn, ...local.filter((name) => name !== checkout)];
  const candidates = [configured, "main", "master"].filter((name) => name !== "");
  const ordered = [...remoteNames.filter((name) => name === "origin"), ...remoteNames.filter((name) => name !== "origin").sort()];
  const chosen = chosenBase?.(repo) ?? null;
  const defaultBase =
    (chosen !== null && (locals.has(chosen) || remotes.has(chosen)) ? chosen : undefined) ??
    firstIn(ordered.flatMap((name) => heads.get(`${name}/HEAD`) ?? []), remotes) ??
    firstIn(ordered.flatMap((name) => candidates.map((candidate) => `${name}/${candidate}`)), remotes) ??
    firstIn(candidates, locals) ??
    standsOn[0] ??
    null;
  const named = ordered.find((name) => heads.has(`${name}/HEAD`));
  const defaultBranch = named === undefined ? null : (heads.get(`${named}/HEAD`) ?? "").slice(named.length + 1) || null;
  return { localBases, remoteBases, defaultBase, defaultBranch };
}

/**
 * What a creation in the folder with this title and name would give, and the
 * repository's bases. Nothing is created. A folder that names no repository
 * is refused, as a creation in it is.
 */
export async function planWorktree(options: Naming & { folder: string; root: string; chosenBase?: ChosenBase }): Promise<WorktreePlan> {
  const repo = await repositoryOf(options.folder);
  const worktree = folderFor(repo, options.root, options);
  const [branch, bases, listed] = await Promise.all([branchName(repo, options.title, worktree), basesOf(repo, options.chosenBase), git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES)]);
  return { branch, worktree, held: heldBranches(listed), ...bases };
}

/**
 * The commit a creation that names no base and no branch starts from, read
 * from the clone as it stands, with no fetch: the commit of the
 * repository's default base, as `createWorktree` chooses it, or of the
 * checkout's `HEAD` where the repository has no default base, with that
 * base's name. The keeper of ready worktrees reads it (`ready-worktree.ts`).
 */
export async function defaultStart(repo: string, chosenBase?: ChosenBase): Promise<{ baseBranch: string | null; commit: string }> {
  const { defaultBase } = await basesOf(repo, chosenBase);
  let start = "HEAD";
  if (defaultBase !== null) {
    const ref = await baseRef(repo, defaultBase);
    if (ref === null) throw noBase(repo, defaultBase);
    start = ref;
  }
  return { baseBranch: defaultBase, commit: (await git(repo, ["rev-parse", "--verify", `${start}^{commit}`])).trim() };
}

/** Each local branch a worktree has checked out, among what `git worktree list --porcelain` printed, with that worktree's folder. */
function heldBranches(listed: string): HeldBranch[] {
  return listedWorktrees(listed).flatMap(({ branch, folder }) => (branch === null ? [] : [{ branch, folder }]));
}

/** The fetch of a base, or of a remote's branch a person picked, through the daemon's keeper where one is given, and by one fetch of its own otherwise. */
async function fetchFor(repo: string, name: string, ref: string, fetches?: BaseFetches): Promise<void> {
  await (fetches?.fetch(repo, name, { reuse: true }) ?? fetchRef(repo, name, ref, {}));
}

/**
 * The local branch a creation checks out for the branch a person picked,
 * named as a base is (`worktree-bases.ts#baseRef`), and the remote's branch it is made to
 * track, or null where it stands already. A local branch is checked out as
 * it stands. A remote's branch is fetched first, as a base is, and is
 * checked out as git's `git worktree add <folder> <name>` checks it out:
 * the local branch of its name where one stands, and otherwise a local
 * branch of that name made to track it. A name that is no branch of the
 * repository is refused, and so is a local branch a worktree has checked
 * out, naming that worktree's folder. Nothing is made.
 */
async function pickedBranch(repo: string, name: string, fetches?: BaseFetches): Promise<{ local: string; tracks: string | null }> {
  const ref = await baseRef(repo, name);
  if (ref === null) throw new Error(`${repo} has no branch ${name} to check out`);
  let local = name;
  let tracks: string | null = null;
  if (ref !== `refs/heads/${name}`) {
    await fetchFor(repo, name, ref, fetches);
    const from = await remoteOf(repo, name);
    if (from === null) throw new Error(`${repo} has no remote for ${name}`);
    local = from.branch;
    if (!(await branchExists(repo, local))) tracks = ref;
  }
  const holder = heldBranches(await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES)).find(({ branch }) => branch === local);
  if (holder !== undefined) throw new Error(`The branch ${local} is checked out in ${holder.folder}, so a new work item cannot check it out.`);
  return { local, tracks };
}

/**
 * Makes the local branch `local` at the remote's branch `tracks`, a ref by
 * its full name, and writes that branch as its upstream, by two commands of
 * one turn of the repository's `config` (`config-turns.ts#inConfigTurn`),
 * which share `limitMs` and which `ended`, the signal of the daemon's close,
 * ends. Where git makes no branch, or was ended before it exited 0, it throws
 * git's words, or that git was ended and whether the branch stands, and
 * removes nothing: another process may have made it. Where the upstream is
 * not written, it removes the branch it made, with the hooks off, and throws
 * git's words. The signal does not end that removal. Where it did not end
 * well, it adds why, and whether the branch still stands.
 */
async function trackingBranch(repo: string, local: string, tracks: string, limitMs: number, ended?: AbortSignal): Promise<void> {
  await inConfigTurn(
    repo,
    async (run) => {
      const made = await run(repo, ["branch", "--quiet", "--no-track", local, tracks]);
      if (made.code !== 0) throw new Error(made.ended === null ? made.said || "git branch failed" : `${made.ended}.${(await branchExists(repo, local)) ? ` The branch ${local} stands, with no upstream.` : ""}`);
      const set = await run(repo, ["branch", "--quiet", `--set-upstream-to=${tracks}`, local]);
      if (set.code === 0) return;
      const removed = await commitRunner({ limitMs, env: await withoutHooks(repo) })(repo, ["branch", "--quiet", "-D", local]);
      // Git's hints name the branch that is removed here.
      const words = set.ended ?? (set.said.split("\n").filter((line) => !line.startsWith("hint:")).join("\n") || "git branch --set-upstream-to failed");
      if (removed.code === 0) throw new Error(words);
      const why = removed.ended ?? removed.said;
      // Git can end with an error, or be ended, after it took the branch away, so what stands says which it is.
      const refs = await git(repo, ["for-each-ref", "--format=%(refname)", `refs/heads/${local}`]).catch(() => null);
      const stands = refs === null || refs.split("\n").includes(`refs/heads/${local}`);
      throw new Error(`${words}\n${stands ? `The branch ${local} was not removed again: ${why}` : `The branch ${local} is gone, but git did not say that it finished: ${why}`}`);
    },
    limitMs,
    { ended, aborted: endedAtClose },
  );
}

/**
 * Makes a new worktree under `root`, in the folder `folderFor` names, for
 * a work item that starts from a base. The base is the one `base` names,
 * read as `worktree-bases.ts#baseRef` reads it, or the repository's default base where none
 * is sent, which is the base a person chose for the repository where it
 * still lists it. Where the repository has no default base, the work starts
 * at the checkout's commit. A remote's branch is fetched first, so the work
 * starts at the commit the remote holds: through `fetches` where the
 * daemon's keeper is given, which joins a fetch under way and reuses a fresh
 * result, and by one fetch of its own otherwise. Where the fetch fails, the
 * work starts at the commit the clone holds, and the creation is not
 * refused. A local branch asks no remote.
 *
 * Where no `branch` is sent, the worktree stands detached at the base, and
 * the repository gains no branch: the work item's branch is made later, at
 * its first commit or a rename (`makeBranch`). Where `branch` names one of
 * the repository's branches, the worktree has it checked out, as
 * `pickedBranch` states, and only a local branch made to track a remote's
 * is Owlery's.
 *
 * Where no `branch` is sent and `take` is given, it is asked first with the
 * base's commit after the fetch and the folder, and where it took a
 * worktree there, as the keeper of ready worktrees moves its own
 * (`ready-worktree.ts#ReadyKeeper.take`), that worktree is the creation's
 * and git adds none.
 *
 * A folder that names no repository, as `worktree-repository.ts#repositoryOf` reads it, a `base`
 * that is none of the repository's, and a `branch` that `pickedBranch`
 * refuses, are refused before anything is created. The branch made to track a
 * remote's is made as `trackingBranch` states, under `configLimitMs`, and git
 * is asked to remove it, with the hooks off, where it makes no worktree on
 * it.
 *
 * Git makes the worktree as `worktree-making.ts#addWorktree` states: one it
 * did not finish making, ended by its limit or by `ended`, the signal of the
 * daemon's close, or refused by a hook, is taken back, and the creation is
 * refused with git's words.
 */
export async function createWorktree(options: Naming & { folder: string; root: string; base?: string; branch?: string; chosenBase?: ChosenBase; fetches?: BaseFetches; configLimitMs?: number; ended?: AbortSignal; take?: (repo: string, commit: string, folder: string) => Promise<boolean> }): Promise<Worktree> {
  const repo = await repositoryOf(options.folder);
  const baseBranch = options.base ?? (await basesOf(repo, options.chosenBase)).defaultBase;
  let start = "HEAD";
  if (baseBranch !== null) {
    const ref = await baseRef(repo, baseBranch);
    if (ref === null) throw noBase(repo, baseBranch);
    await fetchFor(repo, baseBranch, ref, options.fetches);
    start = ref;
  }
  const picked = options.branch === undefined ? null : await pickedBranch(repo, options.branch, options.fetches);
  const worktree = folderFor(repo, options.root, options);
  mkdirSync(dirname(worktree), { recursive: true });
  if (picked === null) {
    if (options.take !== undefined) {
      const commit = (await git(repo, ["rev-parse", "--verify", `${start}^{commit}`])).trim();
      if (await options.take(repo, commit, worktree)) return { repo, branch: null, ownsBranch: false, worktree, baseCommit: commit, baseBranch };
    }
    await addWorktree(repo, worktree, ["--detach"], start, options.ended);
    const baseCommit = (await git(worktree, ["rev-parse", "--verify", "HEAD"])).trim();
    return { repo, branch: null, ownsBranch: false, worktree, baseCommit, baseBranch };
  }
  const { local, tracks } = picked;
  if (tracks !== null) await trackingBranch(repo, local, tracks, options.configLimitMs ?? CONFIG_LIMIT_MS, options.ended);
  try {
    // A name a local branch bears is checked out as that branch, never read as another ref.
    await addWorktree(repo, worktree, [], local, options.ended);
  } catch (error) {
    // The branch made for this creation goes with it. Why one was not removed is the log's, and the creation answers with why git made no worktree.
    if (tracks !== null) await removeBranch(repo, local, options.configLimitMs, await withoutHooks(repo)).then((said) => said !== null && console.error(said), (undo: unknown) => console.error(`the branch ${local} of a refused creation was not removed: ${undo instanceof Error ? undo.message : String(undo)}`));
    throw error;
  }
  const tip = (await git(repo, ["rev-parse", "--verify", `refs/heads/${local}`])).trim();
  const shared = baseBranch === null ? "" : await git(repo, ["merge-base", start, tip]).then((printed) => printed.trim(), () => "");
  return { repo, branch: local, ownsBranch: tracks !== null, worktree, baseCommit: shared || tip, baseBranch };
}

/** What a rename of a work item's branch would give: the branch, or null where the name names none, and why the rename cannot run, or null where it can. */
export interface RenamePlan {
  branch: string | null;
  blocked: string | null;
}

/** `owlery/<slug>`, with -2, -3 and so on appended while a local branch of the repository other than `own` bears the name. */
async function numberedBranch(repo: string, slug: string, own: string | null): Promise<string> {
  let named = `owlery/${slug}`;
  for (let n = 2; named !== own && (await branchExists(repo, named)); n++) named = `owlery/${slug}-${n}`;
  return named;
}

/**
 * The branch Owlery makes for a work item with no branch yet, read in the
 * repository: `owlery/<slug of the title>`, or `owlery/<slug of the
 * worktree's folder name>` where the title leaves no slug, with -2, -3 and
 * so on appended while a local branch bears the name. Nothing is made.
 */
export async function branchName(repo: string, title: string, folder: string): Promise<string> {
  return numberedBranch(repo, slugFor(title) || slugFor(basename(folder)), null);
}

/**
 * What renaming `branch` after a work item's new name would give, read in the
 * repository. Nothing is renamed. The branch is `owlery/<slug of the name>`,
 * with -2, -3 and so on appended while another local branch bears the name.
 * The rename can run where the name leaves a slug, Owlery made the branch
 * (`owned`), the branch exists, that branch is not the one the name gives,
 * it has no upstream, and no remote of the clone holds a branch of its name:
 * a branch that was pushed without an upstream has none, and its rename
 * would leave the remote's branch under the old name. A branch the person
 * picked, or one the worktree took up by itself, is theirs, and keeps its
 * name. `blocked` says the first of these that does not hold. Nothing is
 * fetched: a remote's branches are read as the clone holds them.
 */
export async function planBranchRename(repo: string, branch: string, title: string, owned: boolean): Promise<RenamePlan> {
  const slug = slugFor(title);
  if (slug === "") return { branch: null, blocked: "The name leaves no letter or digit to name a branch by." };
  // The work item's own branch does not stand in the way of its own name.
  const named = await numberedBranch(repo, slug, branch);
  const blocked = (sentence: string): RenamePlan => ({ branch: named, blocked: sentence });
  if (!owned) return blocked(`The branch ${branch} is not one Owlery made, so it keeps its name.`);
  const local = `refs/heads/${branch}`;
  let refs: string[];
  let remotes: string[];
  try {
    // A pattern also matches the refs under it, so each line's ref is compared whole.
    refs = (await git(repo, ["for-each-ref", "--format=%(refname) %(upstream:short)", local])).split("\n");
    remotes = (await git(repo, ["remote"])).split("\n").filter((name) => name !== "");
  } catch {
    return blocked(`The branch ${branch} is gone.`);
  }
  const own = refs.find((line) => line.startsWith(`${local} `));
  if (own === undefined) return blocked(`The branch ${branch} is gone.`);
  if (named === branch) return blocked(`The branch is already ${branch}.`);
  const upstream = own.slice(local.length + 1);
  if (upstream !== "") return blocked(`The branch ${branch} has an upstream, ${upstream}, so it keeps its name.`);
  if (remotes.length > 0) {
    // With no pattern git would list every ref, so it is asked only where the clone has a remote.
    const held = (await git(repo, ["for-each-ref", "--format=%(refname)", ...remotes.map((remote) => `refs/remotes/${remote}/${branch}`)], BRANCH_OUTPUT_BYTES)).split("\n");
    const holder = remotes.find((remote) => held.includes(`refs/remotes/${remote}/${branch}`));
    if (holder !== undefined) return blocked(`The remote ${holder} holds a branch ${branch}, so the branch keeps its name.`);
  }
  return { branch: named, blocked: null };
}

/**
 * What the worktree of a work item with no branch yet holds for one: the
 * branch its `HEAD` names, where it names one, which the work item takes up;
 * the commit `HEAD` is detached at, where no local branch, no remote's branch
 * and no tag holds it and it is not `baseCommit`, the commit the worktree was
 * checked out at, which is a commit made in the worktree and the one Owlery
 * makes the branch at; and null where `HEAD` stands at a commit one of those
 * holds, where it stands at `baseCommit` though its base branch was deleted
 * or rewritten since, and where git cannot say.
 */
export async function headStands(worktree: string, baseCommit: string | null): Promise<{ branch: string } | { commit: string } | null> {
  const branch = await branchOfHead(worktree);
  if (branch !== null) return { branch };
  try {
    // `rev-list -1 HEAD` prints HEAD itself where nothing named after `--not` holds it.
    const unheld = (await git(worktree, ["rev-list", "-1", "HEAD", "--not", "--branches", "--remotes", "--tags", "--"])).trim();
    return unheld === "" || unheld === baseCommit ? null : { commit: unheld };
  } catch {
    return null;
  }
}

/**
 * Makes the branch `name` at the commit the worktree's `HEAD` is detached at,
 * and puts the worktree on it, with `git switch --quiet -c` in the worktree:
 * one command, which git refuses where a rebase, a merge, a cherry-pick, a
 * revert or a `git am` is under way, and where a branch bears the name. It
 * throws git's words then, and nothing is made. The worktree's files are
 * untouched. Git's switch reads `HEAD`, makes the branch at it, and points
 * `HEAD` at the branch without checking that `HEAD` still names the commit
 * it read, so a commit made in the worktree in between is left off the
 * branch, its files standing as changes staged on it, as git 2.54 does.
 * `HEAD@{1}`, where `HEAD`'s reflog says it stood before the switch, then
 * names that commit, so the branch is moved on to it where it descends from
 * the commit the branch was made at and the branch still stands there. Where
 * git keeps no reflog of `HEAD`, the branch stays where the switch made it.
 */
export async function makeBranch(worktree: string, name: string): Promise<void> {
  await git(worktree, ["switch", "--quiet", "-c", name]);
  const ref = `refs/heads/${name}`;
  try {
    const [made, before] = (await Promise.all([git(worktree, ["rev-parse", "--verify", ref]), git(worktree, ["rev-parse", "--verify", "HEAD@{1}"])])).map((line) => line.trim());
    if (made === undefined || before === undefined || before === made || !(await holdsCommit(worktree, before, made))) return;
    // The old value is checked, so a commit made on the branch since moves nothing back.
    await git(worktree, ["update-ref", "-m", "owlery: take the commit made while the branch was made", ref, before, made]);
  } catch {
    // The branch stands, and the worktree is on it.
  }
}

/**
 * What a rename of a work item with no branch yet would make, read in the
 * repository and its worktree: the branch `branchName` gives, and why none
 * can be made now, or null where it can. None can where a rebase, a merge, a
 * cherry-pick, a revert or a `git am` is under way in the worktree, and where
 * the worktree's `HEAD` names a branch, which the work item takes up at the
 * next read instead. Where git cannot read the worktree, its words are why.
 * Nothing is made.
 */
export async function planBranchMaking(repo: string, worktree: string, title: string): Promise<RenamePlan> {
  const named = await branchName(repo, title, worktree);
  let under: string | null;
  try {
    under = await underWay(worktree);
  } catch (error) {
    return { branch: named, blocked: error instanceof Error ? error.message : String(error) };
  }
  if (under !== null) return { branch: named, blocked: `The branch cannot be made while ${under} is under way in the worktree.` };
  const taken = await branchOfHead(worktree);
  if (taken !== null) return { branch: named, blocked: `The worktree is on the branch ${taken}, which becomes the work item's at Owlery's next read.` };
  return { branch: named, blocked: null };
}
