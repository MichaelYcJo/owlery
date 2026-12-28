// Which merged pull request of a branch's name is the branch's own merged
// work (#1899). A person can open a pull request of a work item's branch and
// merge it while the daemon looks for none, so the store holds none of it,
// and a name can also be an earlier part's of a work merged in parts, an
// earlier branch's, a stranger's fork's, one that merged into another branch
// than the work item's base (#1953), or a shared branch's that the work item's
// branch was cut from. The list of the merged pull requests of a name, the one
// of a repository's newest merged ones, their reading, and the test, on what a
// list gives and on git's commits, stand here, and so does the test of one
// whose branch the clone no longer holds, by the work item's own records
// (`leftRecords`, #2013).
// Two places ask: `merged-meanwhile.ts#MergedMeanwhile.beforeCreate`, right
// before a pull request is opened, by the branch's names (`mergedOfBranch`),
// and the look, at most once each rest wait, for the work items of a
// repository together (`mergedInRepository`,
// `pull-request-find.ts#PullRequestFind`, #1943). Nothing here stores.
import { ROUTING_FILE } from "./decision-record";
import { type GitHubCli, ghCall, pushTarget } from "./github";
import { branchHead } from "./branch-since-base";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The fields of a merged pull request that the list by a branch's name and the read of one by its address ask for: what names it, whether its branch stands in another repository, the branch it merged into, its head, its commits, of which `gh` gives the first 100, the commit it merged as, and when it merged. */
export const MERGED_FIELDS = "number,url,isCrossRepository,baseRefName,headRefOid,commits,mergeCommit,mergedAt";

/** How many of a repository's merged pull requests the look lists, those opened last first: one page of GitHub's, so the list is one request. */
export const NEWEST_MERGED = 100;

/** The arguments after `gh pr list` of the look's list of merged pull requests: the repository's newest, with each mark of `ownMerged` that needs no commit. The commits are read of the few that bear these marks (`mergedInRepository`), since GitHub's quota counts a list with them many times over. */
export const NEWEST_MERGED_ARGS: readonly string[] = ["--state", "merged", "--limit", String(NEWEST_MERGED), "--json", "url,headRefName,isCrossRepository,baseRefName,mergedAt"];

/** A merged pull request as the list by a branch's name and the read by its address give it: `base` is the branch it merged into, as GitHub names it, `commits` holds its listed commits and its head, `mergeCommit` is null where GitHub names none, and `mergedAt` is GitHub's time of the merge in milliseconds, which GitHub gives to the second. */
export interface ListedMerged {
  number: number;
  url: string;
  fromFork: boolean;
  base: string;
  commits: string[];
  mergeCommit: string | null;
  mergedAt: number;
}

/** A name the branch may have borne on the remote, of which the clone holds no remote-tracking branch: the one its upstream still gives, as after a fetch that prunes (`pull-request-find.ts#BranchRefs.pruned`), or, for a work item something waits for, its own (`pull-request-find.ts#unsigned`); with the work item's directory from the repository's top, joined with `/`, whose `routing.md` a merged pull request of that name has to hold (`ownMerged`). */
export interface PrunedName {
  name: string;
  directory: string;
}

/** What tells the branch's own merged work: the person's `gh`, a folder of the clone git is asked in, the names of the branch on the remote, the name a pruned upstream gives, or null where none does (`pruned`), the head to be sent, the commit the work item starts from, or null where none is recorded, when the work item was made, on the Mac's clock (`made`), and the branch its pull request would merge into, as GitHub names it, or null where none can be told (`base`). */
export interface MergedAsk {
  cli: GitHubCli;
  worktree: string;
  names: readonly string[];
  pruned: PrunedName | null;
  head: string;
  start: string | null;
  made: number;
  base: string | null;
}

/** The id of the commit an `oid` field names, or null where the value holds none. The ids go to git as arguments, so a text that is no id is none. */
function oidOf(value: unknown): string | null {
  const oid = typeof value === "object" && value !== null ? (value as { oid?: unknown }).oid : value;
  return typeof oid === "string" && /^[0-9a-f]{40,64}$/u.test(oid) ? oid : null;
}

/** The value a text of JSON holds, or undefined where it is none. */
function parsed(printed: string): unknown {
  try {
    return JSON.parse(printed);
  } catch {
    return undefined;
  }
}

/** The fields of an entry `gh` printed, none where it is no object. */
const fieldsOf = (entry: unknown): Record<string, unknown> => (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;

/** GitHub's time of a merge in milliseconds, or NaN where the value is no time. */
const timeOf = (value: unknown): number => (typeof value === "string" ? Date.parse(value) : Number.NaN);

/** A merged pull request `gh` printed with `MERGED_FIELDS`, or null where it lacks a field or holds one of another shape, a `mergeCommit` that is null aside. */
function mergedOf(entry: unknown): ListedMerged | null {
  const { number, url, isCrossRepository, baseRefName, headRefOid, commits, mergeCommit, mergedAt } = fieldsOf(entry);
  const held = Array.isArray(commits) ? [...commits.map(oidOf), oidOf(headRefOid)] : [null];
  const merged = mergeCommit === null ? null : oidOf(mergeCommit);
  const at = timeOf(mergedAt);
  if (typeof number !== "number" || typeof url !== "string" || typeof isCrossRepository !== "boolean" || typeof baseRefName !== "string" || held.includes(null) || (mergeCommit !== null && merged === null) || Number.isNaN(at)) return null;
  return { number, url, fromFork: isCrossRepository, base: baseRefName, commits: held.filter((oid) => oid !== null), mergeCommit: merged, mergedAt: at };
}

/** Each entry of the list `gh pr list` printed as `read` gives it, in its order. It throws where the text is no list, and where `read` gives null of an entry. */
function listOf<Entry>(printed: string, read: (entry: unknown) => Entry | null): Entry[] {
  const value = parsed(printed);
  if (!Array.isArray(value)) throw new Error("gh pr list printed no list Owlery reads");
  return value.map((entry: unknown) => {
    const one = read(entry);
    if (one === null) throw new Error("gh pr list printed a merged pull request Owlery does not read");
    return one;
  });
}

/** The merged pull requests `gh pr list` printed with `MERGED_FIELDS` (`mergedOf`, `listOf`). */
export const listedMerged = (printed: string): ListedMerged[] => listOf(printed, mergedOf);

/** A merged pull request as the look's list gives it (`NEWEST_MERGED_ARGS`): its address, the name of its head branch, and whether that branch stands in another repository, the branch it merged into and the time of the merge as `ListedMerged` holds them. */
export interface NewestMerged extends Pick<ListedMerged, "url" | "fromFork" | "base" | "mergedAt"> {
  headBranch: string;
}

/** The merged pull requests `gh pr list` printed for the look (`NEWEST_MERGED_ARGS`, `listOf`), each with every field of it. */
export const newestMerged = (printed: string): NewestMerged[] =>
  listOf(printed, (entry) => {
    const { url, headRefName, isCrossRepository, baseRefName, mergedAt } = fieldsOf(entry);
    const at = timeOf(mergedAt);
    if (typeof url !== "string" || typeof headRefName !== "string" || typeof isCrossRepository !== "boolean" || typeof baseRefName !== "string" || Number.isNaN(at)) return null;
    return { url, headBranch: headRefName, fromFork: isCrossRepository, base: baseRefName, mergedAt: at };
  });

/** The commits `git rev-list` gives for the arguments, in the folder of a clone. `--ignore-missing` passes over an id the clone has no object of, which git otherwise fails on. */
const revisions = async (worktree: string, args: readonly string[]): Promise<string[]> => (await git(worktree, ["rev-list", "--ignore-missing", ...args, "--"], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "");

/** Those of the commits, by their ids, that the clone holds an object of, whether or not a branch reaches them. */
const heldOf = async (worktree: string, commits: readonly string[]): Promise<string[]> => (commits.length === 0 ? [] : revisions(worktree, ["--no-walk", ...new Set(commits)]));

/**
 * The first of the listed pull requests that is the merged work of the branch
 * whose head is `head`, or null where none is. One is where it is this
 * repository's, not a fork's; where it merged into `base`, since a merge into
 * another branch did not bring the work into the base, or where `base` is
 * null; where it did not merge before the work item was made (`made`), since
 * a work item made on the branch of an earlier part that merged by a squash
 * or a rebase starts from before that part, so its branch holds that part's
 * commits past the start and not the merge; where the head holds a commit of
 * it that `start` does not hold; where the head does not hold its merge
 * commit, since a branch that does goes on from the merge, as the next part
 * of a work merged in parts; and, where `directory` is given for a pull
 * request of a pruned upstream's name (`PrunedName`), where one of those
 * commits the head holds and `start` does not holds that directory's
 * `routing.md`, since the upstream can also be a shared branch the work
 * item's branch was cut from, whose commits hold none of its records. With a
 * `directory` of null no record is asked for. A commit the clone does not
 * hold is one the head does not hold. With no `start`, or one the clone does
 * not hold, each commit of a pull request that the head holds counts.
 * GitHub's clock gives the merge and the Mac's `made`, so a merge within
 * their difference of the work item's making can fall on the wrong side. It
 * throws git's words where git fails.
 */
export async function ownMerged(listed: readonly ListedMerged[], { worktree, head, start, made, base }: Pick<MergedAsk, "worktree" | "head" | "start" | "made" | "base">, directory: string | null): Promise<ListedMerged | null> {
  const own = listed.filter(({ fromFork, mergedAt, base: into }) => !fromFork && mergedAt >= made && (base === null || into === base));
  const here = await heldOf(worktree, own.flatMap(({ commits, mergeCommit }) => [...commits, ...(mergeCommit === null ? [] : [mergeCommit])]));
  if (here.length === 0) return null;
  const outsideHead = new Set(await revisions(worktree, [...here, "--not", head]));
  const outsideStart = new Set(start === null ? here : await revisions(worktree, [...here, "--not", start]));
  const held = new Set(here.filter((commit) => !outsideHead.has(commit)));
  for (const each of own) {
    const past = each.commits.filter((commit) => held.has(commit) && outsideStart.has(commit));
    if (past.length === 0 || (each.mergeCommit !== null && held.has(each.mergeCommit))) continue;
    if (directory === null || (await recorded(worktree, past, directory))) return each;
  }
  return null;
}

/** Whether one of the commits holds the `routing.md` of the directory, given from the repository's top. The newest is asked first, since the commits after the one that wrote the records hold them unless one takes them out. It throws git's words where git fails. */
async function recorded(worktree: string, commits: readonly string[], directory: string): Promise<boolean> {
  for (const commit of [...commits].reverse()) if ((await git(worktree, ["ls-tree", "--full-tree", "--name-only", commit, "--", `${directory}/${ROUTING_FILE}`])).trim() !== "") return true;
  return false;
}

/**
 * Whether a merged pull request of the branch's name brought the work item's
 * own records into the base, which tells its merge from that of a later
 * branch of the same name once the clone holds the branch no more (#2013):
 * whether its merge commit, against its first parent, or one of its commits
 * that is no merge changes a path in the directory given from the
 * repository's top. That the directory stands in a commit tells nothing,
 * since every later branch cut from the base holds it too, and a merge among
 * the commits, of which git lists no path here, can bring the base's in. A
 * squash leaves the change in the merge commit, and the commits of a branch
 * that is gone stand in the clone until git collects them. A commit the clone
 * does not hold counts for nothing, and neither does one with no parent
 * there, as the oldest of a shallow clone, whose change git gives as its
 * whole tree. It throws git's words where git fails.
 */
async function leftRecords(worktree: string, { commits, mergeCommit }: Pick<ListedMerged, "commits" | "mergeCommit">, directory: string): Promise<boolean> {
  const changes = async (args: readonly string[], asked: readonly string[]): Promise<boolean> => {
    const here = await heldOf(worktree, asked);
    return here.length > 0 && (await git(worktree, ["log", "--no-walk", "--min-parents=1", ...args, "--no-show-signature", "--format=", "--name-only", ...here, "--", `:(top,literal)${directory}`], BRANCH_OUTPUT_BYTES)).trim() !== "";
  };
  return (mergeCommit !== null && (await changes(["-m", "--first-parent"], [mergeCommit]))) || changes([], commits);
}

/**
 * The merged pull request that is the branch's own merged work, or null where
 * none is: it lists the merged pull requests of each name in turn, and then
 * of the one a pruned upstream gives, each with one
 * `gh pr list`, whose own limit of 30 it keeps, and stops at the first name
 * whose list holds one (`ownMerged`, which asks the work item's record of one
 * of a pruned upstream's name). It throws, with the second half of a
 * sentence, where a list fails or does not read, and git's words where git
 * fails.
 */
export async function mergedOfBranch(ask: MergedAsk): Promise<ListedMerged | null> {
  const asked = [...ask.names.map((name) => ({ name, directory: null })), ...(ask.pruned === null ? [] : [ask.pruned])];
  for (const { name, directory } of asked) {
    const found = await ownMerged(listedMerged(await ghCall(ask.cli, "pr", "list", ["--head", name, "--state", "merged", "--json", MERGED_FIELDS])), ask, directory);
    if (found !== null) return found;
  }
  return null;
}

/** A work item's branch as the look asks for its merged pull request: its name in the clone, the names of it on the remote, the name a pruned upstream gives, or null (`pruned`), the commit the work item starts from, or null where none is recorded, when the work item was made (`made`), its base as `repositories.ts#StoredWorkItem.baseBranch` holds it, and the directory of its records from the repository's top, joined with `/`, or null where none is known. */
export interface LookedBranch extends Pick<MergedAsk, "names" | "pruned" | "start" | "made"> {
  branch: string;
  baseBranch: string | null;
  directory: string | null;
}

/**
 * The look's question for the work items of one repository (#1943), whose
 * folder `cli` calls `gh` and this calls git in: it lists the repository's
 * newest merged pull requests with one `gh pr list`, and gives what tells,
 * for one work item's branch, the address of the listed one that is the
 * branch's own merged work, or null where none is. That reads each listed one
 * that is the repository's own, bears one of the branch's names, did not
 * merge before the work item was made and merged into its base, by its
 * address with its commits, until one passes `ownMerged` against the branch's
 * head in the clone; one a look read is not read again for another work item
 * of it. The base is the one GitHub names (`github.ts#pushTarget`), or the
 * stored name where the clone's remotes do not tell which one is pushed to.
 * Where the clone holds the branch no more, as after a person deleted it, the
 * head is that of the remote-tracking branch of its name on the remote pushed
 * to. Another person can have pushed a branch of that name since, so each
 * pull request then counts only by the work item's `routing.md` in its
 * commits, as one of a pruned upstream's name does. Where the clone holds no
 * such remote-tracking branch either, as after a fetch that prunes, or its
 * remotes do not tell which one is pushed to, no head is left to judge by,
 * and each counts by the change it made of the work item's own directory
 * (`leftRecords`). Nothing is read of a branch the clone holds no more where
 * the work item's directory is not known. The list throws, with the second
 * half of a sentence, where it fails or does not read; what it gives throws
 * so where a read does, and git's words where git fails.
 */
export async function mergedInRepository(cli: GitHubCli): Promise<(ask: LookedBranch) => Promise<string | null>> {
  const listed = newestMerged(await ghCall(cli, "pr", "list", NEWEST_MERGED_ARGS));
  const reads = new Map<string, Promise<ListedMerged>>();
  const read = (url: string): Promise<ListedMerged> => {
    const under = reads.get(url) ?? readMerged(cli, url);
    reads.set(url, under);
    return under;
  };
  return async ({ branch, names, pruned, start, made, baseBranch, directory: records }) => {
    const asked = [...names.map((name) => ({ name, directory: null })), ...(pruned === null ? [] : [pruned])];
    const named = asked.flatMap(({ name, directory }) => listed.filter((each) => !each.fromFork && each.headBranch === name && each.mergedAt >= made).map((each) => ({ ...each, directory })));
    if (named.length === 0) return null;
    const { remote, base } = await pushTarget(cli.cwd, baseBranch).catch(() => ({ remote: null, base: baseBranch }));
    const local = await branchHead(cli.cwd, branch);
    // A pull request of a branch that is gone counts by the work item's records alone.
    if (local === null && records === null) return null;
    const head = local ?? (remote === null ? null : await git(cli.cwd, ["rev-parse", "--verify", "--quiet", `refs/remotes/${remote}/${branch}`]).then((printed) => printed.trim(), () => null));
    for (const { url, base: into, directory } of named) {
      if (base !== null && into !== base) continue;
      const one = await read(url);
      const own = head !== null ? (await ownMerged([one], { worktree: cli.cwd, head, start, made, base }, local === null ? records : directory)) !== null : records !== null && (await leftRecords(cli.cwd, one, records));
      if (own) return url;
    }
    return null;
  };
}

/** Reads a merged pull request by its address, with its commits (`MERGED_FIELDS`). It throws, with the second half of a sentence, where the call fails or its answer does not read. */
async function readMerged(cli: GitHubCli, url: string): Promise<ListedMerged> {
  const one = mergedOf(parsed(await ghCall(cli, "pr", "view", [url, "--json", MERGED_FIELDS])));
  if (one === null) throw new Error("gh pr view printed no merged pull request Owlery reads");
  return one;
}
