// The look for a work item's pull request among its repository's open ones and,
// where none of those is the work item's, its newest merged ones, which the watch's subject
// (`daemon-pull-request.ts#PullRequestSubject`) makes and calls at each turn:
// which work items are looked for, whether a work item's branch was pushed and
// under which names the remote holds it (`pushedAs`), and which branch of a remote its upstream names for a push of it (`pushedTo`, which the rule both of Owlery's pushes of a work item's branch read calls, `push-name.ts#pushName`), which listed pull request belongs to
// a work item, for which work items the merged ones are asked, and the look, one
// `gh pr list` of a repository's open pull requests, and one of its merged ones
// where they are asked for, at most once
// each rest wait. A pull request a person opened outside Owlery, with `gh` or
// on GitHub, and one a pane's session opened are found so, and so is one that a
// person opened and merged between two looks (#1943). Which merged one is a
// branch's own is `merged-of-branch.ts`'s to say. The look reads git
// and lists; the subject reads, merges and stores what it found open
// (`PullRequestSubject.adopt`), as it does at each read of the watch, and
// `merged-meanwhile.ts#MergedMeanwhile.adopt` reads and stores what it found
// merged. What it found, open or merged, for an archived work item that a resting chain waits for is read and
// stored by `archived-pull-request.ts#ArchivedPullRequest.adopt`, which merges
// nothing.
import type { PullRequest } from "../shared/protocol-github";
import { ROUTING_FILE } from "./decision-record";
import { type GitHubCli, ghCall, pushTarget } from "./github";
import { holds, namesBefore, pushedWhile } from "./renamed-branch";
import type { LookedBranch, PrunedName } from "./merged-of-branch";
import { type RecordPlace, placePath } from "./record-source";
import type { Held } from "./repositories";
import { BRANCH_OUTPUT_BYTES, git, gitIn } from "./worktree-git";

/** How many of a repository's open pull requests one look lists, the newest first, as `gh pr list --limit` takes it: ten of GitHub's pages of 100. */
export const LISTED_AT_MOST = 1000;

/** The arguments after `gh pr list` of a look: the repository's open pull requests, with what tells which work item each belongs to. */
export const LIST_ARGS: readonly string[] = ["--state", "open", "--limit", String(LISTED_AT_MOST), "--json", "number,url,headRefName,isCrossRepository"];

/** A work item as the look reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface LookedItem {
  id: number;
  archivedAt: number | null;
  branch: string | null;
  pullRequest: Pick<PullRequest, "state"> | null;
}

/**
 * Whether a work item is looked for: it is not archived, it has a branch, it
 * stores no pull request or a closed one, and its chain does not run, since
 * its pull request stage stores the pull request it opens. A work item whose
 * pull request merged is not looked for. Whether its branch was pushed is
 * read from git at the look (`pushedAs`), so a work item whose branch never
 * left the Mac costs no call of `gh`, unless something waits for the work item
 * (`FindUses.waitedFor`). An archived work item is looked for by
 * `archivedLookedFor` alone.
 */
export function lookedFor(item: LookedItem, chainRuns: (id: number) => boolean): boolean {
  return item.archivedAt === null && unopened(item) && !chainRuns(item.id);
}

/** Whether a work item has a branch and stores no pull request or a closed one. */
function unopened(item: Pick<LookedItem, "branch" | "pullRequest">): boolean {
  return item.branch !== null && (item.pullRequest === null || item.pullRequest.state === "closed");
}

/**
 * Whether an archived work item is looked for (#1884): a resting chain waits
 * for it (`waited`, `FindUses.waitedFor`),
 * it has a branch, it stores no pull request or a closed one, and no other of
 * its repository's work items (`beside`), archived or not, holds a branch of
 * the same name, since the branch may be that one's by now.
 */
export function archivedLookedFor(item: LookedItem, waited: ReadonlySet<number>, beside: () => readonly Pick<LookedItem, "id" | "branch">[]): boolean {
  return item.archivedAt !== null && waited.has(item.id) && unopened(item) && !beside().some(({ id, branch }) => id !== item.id && branch === item.branch);
}

/**
 * What git holds of the branches of a repository's work items, as
 * `branchRefs` reads it: the clone's remotes; one line of `git for-each-ref`
 * for each ref read, its name, its upstream's remote and its upstream's ref,
 * split by a tab; the branches whose upstream names another branch than
 * their own on the remote the daemon pushes to (`github.ts#pushTarget`) and
 * whose upstream's remote-tracking branch holds the work item's own
 * `routing.md`, in the directory the caller of `branchRefs` gives. A shared branch the work item's
 * branch was cut from holds none of it, since the work item's records are
 * written on its own branch after the cut, whatever start point and tracking
 * setting cut it. `recordedOwn` holds those of these branches whose own name's
 * remote-tracking branch on that remote holds that `routing.md` too, as a
 * stage's push of a cleared head leaves it: a branch another person pushed
 * under that name holds none, unless they made it from a branch that holds
 * the work item's records, as the work item's own or a base that took it in.
 * It holds, of the branches `bore` gives a name for, those too whose own
 * name's remote-tracking branch holds what this clone pushed under the earlier
 * name and nothing the branch does not hold, as a rename on GitHub leaves it.
 * `pruned` gives, by the branch, the name of an upstream that names another
 * branch than the branch's own, on the remote the daemon pushes to and not
 * the work item's base, of which the clone holds no remote-tracking branch,
 * as after a fetch that prunes a branch GitHub deleted. `pushedAs` and
 * `pushedTo` pass over that name, since it can also be a shared branch's: it
 * is one to ask the merged pull requests of alone, where one counts by the
 * work item's record in its commits (`merged-of-branch.ts#ownMerged`).
 * `bore` gives, by the branch, the remote's branch a push of it goes on with
 * after a rename in git, which renames nothing on the remote (`boreOn`).
 */
export interface BranchRefs {
  remotes: readonly string[];
  lines: readonly string[];
  recorded: ReadonlySet<string>;
  recordedOwn: ReadonlySet<string>;
  pruned: ReadonlyMap<string, string>;
  bore: ReadonlyMap<string, { remote: string; name: string }>;
}

/**
 * The names the remote holds a work item's branch under, as the clone's refs
 * tell them, none where the branch was not pushed: first the name of the
 * branch's upstream on its remote, where `upstreamOf` takes that upstream;
 * and then the branch's own name. Beside an upstream of another name, the own
 * name is given only where its remote-tracking branch holds the work item's
 * records, or, beside a name the branch bore before, what this clone pushed
 * under that one (`BranchRefs.recordedOwn`), since another person's branch can
 * bear it. A sending that pushed a cleared head to the own name and failed before
 * it wrote that name as the upstream (`pull-request-send.ts#sendHead`) leaves
 * both. With no upstream taken, the own name is given where a remote of the
 * clone holds a remote-tracking branch of that name, as a push of the branch
 * by a commit's id leaves it. A branch whose
 * upstream is another local branch has no upstream on a remote. A branch the
 * remote holds under a name it bore before (`BranchRefs.bore`) is given by
 * that name. A branch cut
 * from a remote's branch, which git's defaults have track that branch, was
 * not pushed by that alone, whether it is the base's or another's, and a
 * branch pushed without setting its upstream keeps that branch as its
 * upstream and is read by its remote-tracking branch.
 */
export function pushedAs(branch: string, refs: BranchRefs, base: string | null): string[] {
  const upstream = upstreamOf(branch, refs, base);
  if (upstream !== null) return upstream.name !== branch && refs.recordedOwn.has(branch) ? [upstream.name, branch] : [upstream.name];
  return refs.remotes.some((each) => refs.lines.some((line) => line.split("\t")[0] === `refs/remotes/${each}/${branch}`)) ? [branch] : [];
}

/**
 * The branch of the remote the daemon pushes to that the upstream of a work
 * item's branch names for a push of it: the name of the branch's upstream,
 * where `upstreamOf` takes that upstream, the name the branch bore before
 * where the remote holds it under that one (`BranchRefs.bore`), and otherwise
 * the branch's own name, as an upstream of another name that stands on another remote, or
 * whose remote-tracking branch does not hold the work item's records, as a
 * branch the work item's branch was cut from or one the clone no longer
 * holds, another local branch, the base, or none at all leaves it. An
 * upstream of the branch's own name on another remote names the branch's own
 * name too.
 * A push of the branch goes to a name other than the branch's own only where
 * one open pull request of the repository stands on it
 * (`push-name.ts#pushName`), since a branch the person deleted on GitHub may
 * still be the upstream.
 */
export function pushedTo(branch: string, refs: BranchRefs, base: string | null): string {
  return upstreamOf(branch, refs, base)?.name ?? branch;
}

/**
 * The upstream of a branch on a remote of the clone, which `pushedAs` and
 * `pushedTo` read: its remote and the name of its branch there. Where git's
 * own names none, it is the branch of the remote that bears a name this one
 * bore before (`BranchRefs.bore`). Git's own names none
 * where the branch has none, where its upstream is another local branch,
 * where its upstream is the work item's base, given as
 * `repositories.ts#StoredWorkItem.baseBranch` holds it, a local branch's name
 * or `<remote>/<branch>`, and, for an upstream of another name than the
 * branch's own, where `BranchRefs.recorded` does not hold the branch: its
 * upstream stands on another remote than the one the daemon pushes to, or
 * its upstream's remote-tracking branch does not hold the work item's
 * records.
 */
function upstreamOf(branch: string, refs: BranchRefs, base: string | null): { remote: string; name: string } | null {
  const fields = refs.lines.map((line) => line.split("\t"));
  const [, remote = "", ref = ""] = fields.find(([name]) => name === `refs/heads/${branch}`) ?? [];
  const upstream = ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : "";
  // A branch cut from a shared branch tracks it by git's defaults, or by `inherit`, and that branch holds none of the work item's records, which a person who pushed the work item's branch under another name pushed with it (#1473, round 3).
  const isOthers = upstream !== branch && !refs.recorded.has(branch);
  return remote !== "" && remote !== "." && upstream !== "" && !isBase(remote, upstream, base) && !isOthers ? { remote, name: upstream } : (refs.bore.get(branch) ?? null);
}

/** Whether the remote's branch of the name is the work item's base, given as `repositories.ts#StoredWorkItem.baseBranch` holds it, a local branch's name or `<remote>/<branch>`. */
const isBase = (remote: string, name: string, base: string | null): boolean => base !== null && (name === base || `${remote}/${name}` === base);

/** What tells the names a work item's branch bore before from another's: when the work item was made, in milliseconds, and the branches the repository's other work items store, archived or not. */
export interface Earlier {
  createdAt: number;
  beside: readonly string[];
}

/** What the store tells of the names a work item's branch bore before, `all` being every work item. */
export const earlierOf = ({ repository, item }: Held, all: readonly Held[]): Earlier => ({ createdAt: item.createdAt, beside: all.flatMap((each) => (each.repository.id === repository.id && each.item.id !== item.id && each.item.branch !== null ? [each.item.branch] : [])) });

/** A work item's branch as `branchRefs` reads it: with its base, as `repositories.ts#StoredWorkItem.baseBranch` holds it, the directory of its records from the repository's top, joined with `/`, or null where the caller found none, and what tells the names it bore before. */
export interface RefsItem {
  branch: string;
  baseBranch: string | null;
  directory: string | null;
  earlier: Earlier;
}

/**
 * The branch of the remote that each of the branches given goes on with after
 * a rename in git, by the branch: the latest of the names the branch bore
 * before (`renamed-branch.ts#namesBefore`) that the remote the daemon pushes
 * to holds, and only where this clone pushed no branch of the branch's own
 * name there since the rename, as the log of its remote-tracking branch tells:
 * a branch of that name that another person pushed does not stand in the way.
 * `own` tells that the branch of the branch's own name there is this one's
 * too, as after a rename on GitHub: it holds that push of the earlier name,
 * and the branch holds all of it.
 * A name is passed over where a local branch bears it by now, where another
 * work item stores it, where it is the work item's base, where this clone
 * never pushed to it while the branch bore the name
 * (`renamed-branch.ts#pushedWhile`), where what it pushed is no commit of the
 * branch (`renamed-branch.ts#holds`), and where the remote's branch holds that
 * commit no more. The remote's branch is then another person's, or nothing
 * here tells whose it is, though this branch can hold its commits, as one it
 * merged or was checked out from. It reads git once where no branch bore
 * another name, and reaches no network.
 */
async function boreOn(folder: string, items: readonly RefsItem[]): Promise<Map<string, { remote: string; name: string; own: boolean }>> {
  const before = await namesBefore(folder, items.map(({ branch, earlier }) => ({ branch, createdAt: earlier.createdAt })));
  const bore = new Map<string, { remote: string; name: string; own: boolean }>();
  for (const { branch, baseBranch, earlier } of items) {
    const names = (before.get(branch) ?? []).filter(({ name }) => !earlier.beside.includes(name));
    const remote = names.length === 0 ? null : await pushTarget(folder, baseBranch).then(({ remote: pushed }) => pushed, () => null);
    if (remote === null) continue;
    const tracking = (name: string): string => `refs/remotes/${remote}/${name}`;
    const refs = new Set((await git(folder, ["for-each-ref", "--format=%(refname)", tracking(branch), ...names.flatMap(({ name }) => [`refs/heads/${name}`, tracking(name)])], BRANCH_OUTPUT_BYTES)).split("\n"));
    // A branch of the new name that another person pushed is no push of this one's, so only a push of this clone since the rename tells.
    if (refs.has(tracking(branch)) && (await pushedWhile(folder, tracking(branch), { name: branch, from: before.get(branch)?.[0]?.until ?? 0, until: Infinity })) !== null) continue;
    for (const borne of names) {
      const { name } = borne;
      if (refs.has(`refs/heads/${name}`) || !refs.has(tracking(name)) || isBase(remote, name, baseBranch)) continue;
      const sent = await pushedWhile(folder, tracking(name), borne);
      if (sent === null || (await gitIn(folder, ["merge-base", "--is-ancestor", sent, tracking(name)])).failed || !(await holds(folder, branch, sent))) continue;
      const own = refs.has(tracking(branch)) && !(await gitIn(folder, ["merge-base", "--is-ancestor", sent, tracking(branch)])).failed && (await holds(folder, branch, (await git(folder, ["rev-parse", tracking(branch)])).trim()));
      bore.set(branch, { remote, name, own });
      break;
    }
  }
  return bore;
}

/**
 * Reads from git, in the repository's folder, what `pushedAs` and `pushedTo`
 * read of the work items' branches given:
 * with two calls of git whatever their count. For each branch whose upstream
 * on a remote names another branch than its own and that is given a directory
 * of records, it adds one `git cat-file -e` of
 * that directory's `routing.md` on the upstream's remote-tracking branch,
 * which reaches no network, and, where the record stands there, the reads of
 * git `github.ts#pushTarget` makes for the remote the daemon pushes to. Where
 * that is the upstream's remote and the clone holds a remote-tracking branch
 * of the branch's own name on it, it adds one more `git cat-file -e`, of the
 * same path there. Where the record does not stand on the upstream's
 * remote-tracking branch and that upstream is not the base, it adds one `git
 * show-ref`, which tells whether that branch stands, and, where it does not,
 * those reads of `pushTarget`. For the branches whose upstream is then not
 * taken and is no branch of their own name on a remote, it adds the reads of
 * `boreOn`. It
 * throws where either of the first two calls fails, or that one's. A `git cat-file -e` that
 * exits other than 0 reads as a record that does not stand, since git exits
 * 128 both where the record does not stand and where it fails, a `git
 * show-ref` that fails reads as a branch that does not stand, and a base
 * from which `pushTarget` cannot tell the remote reads as one with no remote.
 */
export async function branchRefs(folder: string, items: readonly RefsItem[]): Promise<BranchRefs> {
  const branches = items.map(({ branch }) => branch);
  const remotes = (await git(folder, ["remote"])).split("\n").filter((name) => name !== "");
  // A pattern also matches the refs under it, so `pushedAs` compares each line's ref whole.
  const patterns = [...branches.map((branch) => `refs/heads/${branch}`), ...remotes.flatMap((remote) => branches.map((branch) => `refs/remotes/${remote}/${branch}`))];
  const lines = (await git(folder, ["for-each-ref", "--format=%(refname)%09%(upstream:remotename)%09%(upstream:remoteref)", ...patterns], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "");
  const fields = lines.map((line) => line.split("\t"));
  const held = await Promise.all(items.map(async ({ branch, baseBranch, directory }): Promise<{ upstream: boolean; own: boolean; pruned: string | null }> => {
    const none = { upstream: false, own: false, pruned: null };
    const [, remote = "", ref = ""] = fields.find(([name]) => name === `refs/heads/${branch}`) ?? [];
    if (remote === "" || remote === "." || !ref.startsWith("refs/heads/") || ref === `refs/heads/${branch}`) return none;
    if (directory === null) return none;
    // The remote-tracking branch is the clone's own, so no call reaches the network.
    const holds = async (tracking: string): Promise<boolean> => !(await gitIn(folder, ["cat-file", "-e", `${tracking}:${directory}/${ROUTING_FILE}`])).failed;
    const name = ref.slice("refs/heads/".length);
    const tracking = `refs/remotes/${remote}/${name}`;
    const recorded = await holds(tracking);
    if (!recorded && (isBase(remote, name, baseBranch) || !(await gitIn(folder, ["show-ref", "--verify", "--quiet", tracking])).failed)) return none;
    if ((await pushTarget(folder, baseBranch).then(({ remote: pushed }) => pushed, () => null)) !== remote) return none;
    if (!recorded) return { ...none, pruned: name };
    const own = `refs/remotes/${remote}/${branch}`;
    return { upstream: true, own: fields.some(([line]) => line === own) && (await holds(own)), pruned: null };
  }));
  const own = new Set(fields.flatMap(([name = "", remote = "", ref = ""]) => (remote !== "" && remote !== "." && name === ref ? [name] : [])));
  // Neither an upstream that is taken nor one of the branch's own name leaves a push to go on with an earlier name.
  const asked = remotes.length === 0 ? [] : items.filter(({ branch }, index) => !held[index]?.upstream && !own.has(`refs/heads/${branch}`) && fields.some(([name]) => name === `refs/heads/${branch}`));
  const bore = await boreOn(folder, asked);
  return { bore, remotes, lines, recorded: new Set(branches.filter((_, index) => held[index]?.upstream)), recordedOwn: new Set(branches.filter((branch, index) => held[index]?.own || bore.get(branch)?.own)), pruned: new Map(branches.flatMap((branch, index) => (held[index]?.pruned ? [[branch, held[index].pruned] as const] : []))) };
}

/** An open pull request of a repository, as a look lists it: its number, its address, the name of its head branch, and whether that branch stands in another repository, as a fork's does. */
export interface ListedOpen {
  number: number;
  url: string;
  headBranch: string;
  fromFork: boolean;
}

/** The open pull requests `gh pr list` printed for a look (`LIST_ARGS`). It throws where the text is no list Owlery reads, or names a pull request with no number, no address or no head branch. */
export function listedOpen(printed: string): ListedOpen[] {
  let value: unknown;
  try {
    value = JSON.parse(printed);
  } catch {
    value = undefined;
  }
  if (!Array.isArray(value)) throw new Error("gh pr list printed no list Owlery reads");
  return value.map((entry: unknown): ListedOpen => {
    const record = typeof entry === "object" && entry !== null ? (entry as Record<string, unknown>) : {};
    if (typeof record.number !== "number" || typeof record.url !== "string" || typeof record.headRefName !== "string") throw new Error("gh pr list printed a pull request with no number, no address or no head branch");
    return { number: record.number, url: record.url, headBranch: record.headRefName, fromFork: record.isCrossRepository === true };
  });
}

/** The one listed pull request that belongs to a work item whose branch the remote holds under the name given: one of the same repository, not a fork's, whose head branch bears that name. Null where none does, and where more than one does, so the work item stores none and is looked for again. */
export function belonging(listed: readonly ListedOpen[], pushed: string): ListedOpen | null {
  const own = listed.filter((each) => !each.fromFork && each.headBranch === pushed);
  return own.length === 1 ? (own[0] ?? null) : null;
}

/** What the look reads of the daemon, its reads of git and `gh`, and the act of the watch's subject it calls. */
export interface FindUses {
  /** Every work item with its repository (`repositories.ts#RepositoryStore.workItems`). */
  workItems: () => Held[];
  /** Whether the daemon's chain of the work item runs. */
  chainRuns: (id: number) => boolean;
  /** The work items something waits for now, by their ids: a resting chain, for each, archived or not, its build is built after and that stores no merged pull request (`daemon-prerequisites.ts#PrerequisitesSubject.waitedFor`), and the close of a release, for each of the release that is not archived (`daemon-release-close.ts#ReleaseCloseSubject.waitedFor`). */
  waitedFor: () => ReadonlySet<number>;
  /** How long a repository waits between two looks, the watch's rest wait. */
  restMs: () => number;
  /** Where a work item's committed records are read, or null where no place gives them (`daemon-record.ts#RecordSubject.placeOf`). */
  placeOf: (held: Held) => RecordPlace | null;
  /** Reads what git holds of the work items' branches in the repository's folder (`branchRefs`). */
  refs: (folder: string, items: readonly RefsItem[]) => Promise<BranchRefs>;
  /** What `gh pr list` printed for a look in the repository's folder (`listOpen`). */
  list: (folder: string) => Promise<string>;
  /** Reads and stores the pull request at the address for the work item, and answers whether it stored it: `daemon-pull-request.ts#PullRequestSubject.adopt`, or `archived-pull-request.ts#ArchivedPullRequest.adopt` for an archived one. */
  adopt: (held: Held, url: string) => Promise<boolean>;
  /** Lists the merged pull requests of the repository whose folder is given, and gives what tells the address of the one that is a branch's own merged work, or null (`merged-of-branch.ts#mergedInRepository`). */
  merged: (folder: string) => Promise<(ask: LookedBranch) => Promise<string | null>>;
  /** Reads and stores the merged pull request at the address for the work item while `stands` holds, and answers whether it stored it: `merged-meanwhile.ts#MergedMeanwhile.adopt`, or `archived-pull-request.ts#ArchivedPullRequest.adopt` for an archived one. */
  adoptMerged: (held: Held, url: string, stands: () => boolean) => Promise<boolean>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
}

/** A work item as one look asks for it: the names of its branch on the remote (`pushedAs`), the name a pruned upstream gives, or the branch's own where nothing else is left (`unsigned`), or null (`pruned`), the directory of its records from the repository's top, or null where none is known, and the address of the pull request it stored as the look began. */
interface Asked {
  held: Held;
  branch: string;
  names: readonly string[];
  pruned: PrunedName | null;
  directory: string | null;
  began: string | undefined;
}

/**
 * The name to ask the merged pull requests of for a work item whose branch the
 * clone holds no sign of a push of (#2013): the branch's own, where something
 * waits for the work item and Owlery knows the directory of its records, by
 * which alone one of that name counts, and null otherwise. A push that set no
 * upstream leaves no sign once GitHub deleted the branch and a fetch pruned it,
 * and neither does any push once the local branch is deleted too. A branch
 * nobody pushed looks the same, so the wait bounds what the look asks. An open
 * pull request of the name is not taken, since nothing tells whose it is.
 */
const unsigned = (branch: string, directory: string | null, waited: boolean): PrunedName | null => (waited && directory !== null ? { name: branch, directory } : null);

/** Whether no listed pull request of the repository itself bears a name of the work item's branch, a pruned upstream's among them. One that does comes before a merged one, and where two do, the look stores none. */
const noneOpen = (listed: readonly ListedOpen[], { names, pruned }: Asked): boolean => !listed.some(({ fromFork, headBranch }) => !fromFork && (names.includes(headBranch) || headBranch === pruned?.name));

/** Lists a repository's open pull requests for a look, with the person's `gh` in the repository's folder (`LIST_ARGS`), and gives what it printed. It throws, with the second half of a sentence, where the call did not end well. */
export function listOpen(cli: GitHubCli): Promise<string> {
  return ghCall(cli, "pr", "list", LIST_ARGS);
}

/**
 * The look of each repository that holds a work item looked for
 * (`lookedFor`, `archivedLookedFor`). A repository is looked in at most once each rest wait,
 * measured on the system's clock from the look's start, whether the look
 * found anything or failed. A look reads git in the repository's folder
 * (`FindUses.refs`), and where a branch of a work item looked for was pushed
 * (`pushedAs`), its pruned upstream gives a name (`BranchRefs.pruned`) or
 * something waits for the work item (`unsigned`), lists the repository's open pull requests with one `gh pr
 * list` there (`FindUses.list`). Each work item that one listed pull request
 * belongs to (`belonging`), under the first of its branch's names where one
 * does, has it adopted. Where such a work item is left of whose names no open
 * pull request bears one (`noneOpen`), the look then lists the merged ones,
 * and has the one that is a branch's own merged work stored (`lookMerged`).
 * A look that fails is logged, and stores nothing; where the merged ones'
 * part of it fails, what it adopted before stands.
 */
export class PullRequestFind {
  // When each repository is next looked in, by its folder, on the system's clock. A repository with no time here is looked in at the next turn.
  private readonly due = new Map<string, number>();

  constructor(private readonly uses: FindUses) {}

  /** The work items looked for, by their repository's folder, in the store's order. */
  private looked(): Map<string, Held[]> {
    const by = new Map<string, Held[]>();
    const all = this.uses.workItems();
    const waited = this.uses.waitedFor();
    const beside = (folder: string): Held["item"][] => all.filter(({ repository }) => repository.folder === folder).map(({ item }) => item);
    for (const held of all) if (lookedFor(held.item, this.uses.chainRuns) || archivedLookedFor(held.item, waited, () => beside(held.repository.folder))) by.set(held.repository.folder, [...(by.get(held.repository.folder) ?? []), held]);
    return by;
  }

  /** When the next look is due, on the system's clock, or null where no work item is looked for. */
  next(): number | null {
    const folders = [...this.looked().keys()];
    return folders.length === 0 ? null : Math.min(...folders.map((folder) => this.due.get(folder) ?? 0));
  }

  /** Looks in each repository whose look is due now, all at once, and answers whether a pull request was stored. */
  async look(): Promise<boolean> {
    const now = Date.now();
    const due = [...this.looked()].filter(([folder]) => (this.due.get(folder) ?? 0) <= now);
    const stored = await Promise.all(due.map(([folder, held]) => this.lookIn(folder, held)));
    return stored.includes(true);
  }

  /** Looks in one repository for the work items given, and answers whether a pull request was stored. */
  private async lookIn(folder: string, held: readonly Held[]): Promise<boolean> {
    this.due.set(folder, Date.now() + this.uses.restMs());
    try {
      // The store changes a work item in place, so what the look began with is read before the first wait.
      const all = this.uses.workItems();
      const waited = this.uses.waitedFor();
      const began = held.map((each) => {
        const place = this.uses.placeOf(each);
        return { held: each, branch: each.item.branch ?? "", baseBranch: each.item.baseBranch, earlier: earlierOf(each, all), directory: place === null ? null : placePath(place), began: each.item.pullRequest?.url };
      });
      const refs = await this.uses.refs(folder, began.map(({ branch, baseBranch, directory, earlier }) => ({ branch, baseBranch, directory, earlier })));
      const pushed = began.flatMap(({ baseBranch, directory, ...each }): Asked[] => {
        const names = pushedAs(each.branch, refs, baseBranch);
        const name = refs.pruned.get(each.branch);
        const pruned = name !== undefined ? (directory === null ? null : { name, directory }) : names.length > 0 ? null : unsigned(each.branch, directory, waited.has(each.held.item.id));
        return names.length === 0 && pruned === null ? [] : [{ ...each, names, pruned, directory }];
      });
      // A branch with no sign of a push has most often never left the Mac, so no call of gh is made for it unless something waits for its work item.
      if (pushed.length === 0) return false;
      const listed = listedOpen(await this.uses.list(folder));
      const adopted = await Promise.all(pushed.map(({ held: each, names }) => {
        const one = names.map((name) => belonging(listed, name)).find((found) => found !== null);
        return one === undefined ? false : this.uses.adopt(each, one.url);
      }));
      const merged = await this.lookMerged(folder, pushed.filter((each) => noneOpen(listed, each)));
      return merged || adopted.includes(true);
    } catch (error) {
      console.error(`the pull requests of ${folder} were not looked for: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  /**
   * Looks among the merged pull requests of one repository for the work items
   * given, and answers whether one was stored. It asks nothing where none is
   * given or the daemon closed. The one found is stored only while the work
   * item is still looked for and stores the pull request it stored as the look
   * began. A list that fails, and a failure of one work item, which leaves the
   * others', are logged unless the daemon closed, and the next look asks again.
   */
  private async lookMerged(folder: string, asked: readonly Asked[]): Promise<boolean> {
    if (asked.length === 0 || this.uses.isClosed()) return false;
    const failed = (what: string, error: unknown): false => {
      if (!this.uses.isClosed()) console.error(`${what}: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    };
    try {
      const own = await this.uses.merged(folder);
      const stored = await Promise.all(asked.map(async ({ held, branch, names, pruned, directory, began }) => {
        const { id, baseCommit, createdAt, baseBranch } = held.item;
        const stands = (): boolean => !this.uses.isClosed() && [...this.looked().values()].flat().some(({ item }) => item.id === id && item.pullRequest?.url === began);
        try {
          const url = await own({ branch, names, pruned, start: baseCommit, made: createdAt, baseBranch, directory });
          return url !== null && stands() && (await this.uses.adoptMerged(held, url, stands));
        } catch (error) {
          return failed(`the merged pull request of work item ${String(id)} was not looked for`, error);
        }
      }));
      return stored.includes(true);
    } catch (error) {
      return failed(`the merged pull requests of ${folder} were not looked for`, error);
    }
  }
}
