// The look for a work item's open pull request among its repository's open
// pull requests, which the watch's subject
// (`daemon-pull-request.ts#PullRequestSubject`) makes and calls at each turn:
// which work items are looked for, whether a work item's branch was pushed and
// under which name the remote holds it, and which branch of a remote its upstream names for a push of it (`pushedTo`, which the sending calls), which listed pull request belongs to
// a work item, and the look, one `gh pr list` of a repository at most once
// each rest wait. A pull request a person opened outside Owlery, with `gh` or
// on GitHub, and one a pane's session opened are found so. The look reads git
// and lists; the subject reads, merges and stores what it found
// (`PullRequestSubject.adopt`), as it does at each read of the watch.
import type { PullRequest } from "../shared/protocol-github";
import { type GitHubCli, ghCall } from "./github";
import type { Held } from "./repositories";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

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
 * left the Mac costs no call of `gh`.
 */
export function lookedFor(item: LookedItem, chainRuns: (id: number) => boolean): boolean {
  return item.archivedAt === null && item.branch !== null && (item.pullRequest === null || item.pullRequest.state === "closed") && !chainRuns(item.id);
}

/**
 * What git holds of the branches of a repository's work items, as
 * `branchRefs` reads it: the clone's remotes; one line of `git for-each-ref`
 * for each ref read, its name, its upstream's remote and its upstream's ref,
 * split by a tab; and, by branch, the start point the oldest entry of the
 * branch's reflog names where that entry is the one git writes as it cuts a
 * branch (`branch: Created from <start point>`), read only for a branch whose
 * upstream on a remote names another branch than its own. A branch read so
 * whose oldest entry is no such entry, or whose reflog git pruned or never
 * wrote, has no start point here.
 */
export interface BranchRefs {
  remotes: readonly string[];
  lines: readonly string[];
  cutFrom: ReadonlyMap<string, string>;
}

/**
 * The name the remote holds a work item's branch under, or null where the
 * branch was not pushed: the name of the branch's upstream on its remote,
 * where `upstreamOf` takes that upstream; and otherwise the branch's own
 * name, where a remote of the clone holds a remote-tracking branch of that
 * name, as a push of the branch by a commit's id leaves it. A branch whose
 * upstream is another local branch has no upstream on a remote. A branch cut
 * from a remote's branch, which git's defaults have track that branch, was
 * not pushed by that alone, whether it is the base's or another's, and a
 * branch pushed without setting its upstream keeps that branch as its
 * upstream and is read by its remote-tracking branch.
 */
export function pushedAs(branch: string, refs: BranchRefs, base: string | null): string | null {
  const upstream = upstreamOf(branch, refs, base);
  if (upstream !== null) return upstream.name;
  return refs.remotes.some((each) => refs.lines.some((line) => line.split("\t")[0] === `refs/remotes/${each}/${branch}`)) ? branch : null;
}

/**
 * The branch of `remote` that the upstream of a work item's branch names for
 * a push of it: the name of the branch's upstream, where that upstream stands
 * on `remote` and `upstreamOf` takes it, and otherwise the branch's own name,
 * as an upstream on another remote, another local branch, the base, a branch
 * the work item's branch was cut from, an upstream of another name whose
 * reflog shows no start point, or none at all leaves it. An upstream whose
 * branch the remote no longer holds is still the name. The sending pushes to
 * a name other than the branch's own only where one open pull request of the
 * repository stands on it (`pull-request-send.ts#sendHead`), since a branch
 * the person deleted on GitHub may still be the upstream.
 */
export function pushedTo(branch: string, refs: BranchRefs, base: string | null, remote: string): string {
  const upstream = upstreamOf(branch, refs, base);
  return upstream !== null && upstream.remote === remote ? upstream.name : branch;
}

/**
 * The upstream of a branch on a remote of the clone, which `pushedAs` and
 * `pushedTo` read: its remote and the name of its branch there. It is null
 * where the branch has none, where its upstream is another local branch,
 * where its upstream is the work item's base, given as
 * `repositories.ts#StoredWorkItem.baseBranch` holds it, a local branch's name
 * or `<remote>/<branch>`, and, for an upstream of another name than the
 * branch's own, where the start point the oldest entry of the branch's reflog
 * names (`BranchRefs.cutFrom`) is that upstream, by its remote's name, its
 * ref's or its local branch's, or where the reflog names no start point.
 */
function upstreamOf(branch: string, refs: BranchRefs, base: string | null): { remote: string; name: string } | null {
  const fields = refs.lines.map((line) => line.split("\t"));
  const [, remote = "", ref = ""] = fields.find(([name]) => name === `refs/heads/${branch}`) ?? [];
  const upstream = ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : "";
  const isBase = base !== null && (upstream === base || `${remote}/${upstream}` === base);
  // A branch cut from a remote's branch, as `git switch -c <branch> origin/<name>` cuts one from the release branch or from another person's, tracks that branch by git's defaults, and the remote holds nothing of the work item there; a branch whose reflog shows no start point may be one (#1473, round 2).
  const cut = refs.cutFrom.get(branch);
  const isCut = upstream !== branch && (cut === undefined || [`${remote}/${upstream}`, `remotes/${remote}/${upstream}`, `refs/remotes/${remote}/${upstream}`, upstream, `refs/heads/${upstream}`].includes(cut));
  return remote !== "" && remote !== "." && upstream !== "" && !isBase && !isCut ? { remote, name: upstream } : null;
}

/** Reads from git, in the repository's folder, what `pushedAs` reads of the branches given: with two calls of git whatever their count, and one more for each branch whose upstream on a remote names another branch than its own. It throws where git fails. */
export async function branchRefs(folder: string, branches: readonly string[]): Promise<BranchRefs> {
  const remotes = (await git(folder, ["remote"])).split("\n").filter((name) => name !== "");
  // A pattern also matches the refs under it, so `pushedAs` compares each line's ref whole.
  const patterns = [...branches.map((branch) => `refs/heads/${branch}`), ...remotes.flatMap((remote) => branches.map((branch) => `refs/remotes/${remote}/${branch}`))];
  const lines = (await git(folder, ["for-each-ref", "--format=%(refname)%09%(upstream:remotename)%09%(upstream:remoteref)", ...patterns], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "");
  const fields = lines.map((line) => line.split("\t"));
  const named = branches.filter((branch) => {
    const [, remote = "", ref = ""] = fields.find(([name]) => name === `refs/heads/${branch}`) ?? [];
    return remote !== "" && remote !== "." && ref !== "" && ref !== `refs/heads/${branch}`;
  });
  // git writes this entry, untranslated, where `git branch`, `git switch -c`, `git checkout -b` or `git worktree add -b` cuts a branch, and its reflog lists the newest entry first.
  const created = "branch: Created from ";
  const oldest = await Promise.all(named.map(async (branch) => (await git(folder, ["reflog", "show", "--format=%gs", `refs/heads/${branch}`, "--"], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "").at(-1) ?? ""));
  const cutFrom = new Map(named.flatMap((branch, index) => (oldest[index]?.startsWith(created) === true ? [[branch, (oldest[index] ?? "").slice(created.length)] as const] : [])));
  return { remotes, lines, cutFrom };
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
  /** How long a repository waits between two looks, the watch's rest wait. */
  restMs: () => number;
  /** Reads what git holds of the branches in the repository's folder (`branchRefs`). */
  refs: (folder: string, branches: readonly string[]) => Promise<BranchRefs>;
  /** What `gh pr list` printed for a look in the repository's folder (`listOpen`). */
  list: (folder: string) => Promise<string>;
  /** Reads and stores the pull request at the address for the work item, and answers whether it stored it (`daemon-pull-request.ts#PullRequestSubject.adopt`). */
  adopt: (held: Held, url: string) => Promise<boolean>;
}

/** Lists a repository's open pull requests for a look, with the person's `gh` in the repository's folder (`LIST_ARGS`), and gives what it printed. It throws, with the second half of a sentence, where the call did not end well. */
export function listOpen(cli: GitHubCli): Promise<string> {
  return ghCall(cli, "pr", "list", LIST_ARGS);
}

/**
 * The look of each repository that holds a work item looked for
 * (`lookedFor`). A repository is looked in at most once each rest wait,
 * measured on the system's clock from the look's start, whether the look
 * found anything or failed. A look reads git in the repository's folder
 * (`FindUses.refs`), and where a branch of a work item looked for was pushed
 * (`pushedAs`), lists the repository's open pull requests with one `gh pr
 * list` there (`FindUses.list`). Each work item that one listed pull request
 * belongs to (`belonging`) has it adopted. A look that fails is logged, and
 * stores nothing.
 */
export class PullRequestFind {
  // When each repository is next looked in, by its folder, on the system's clock. A repository with no time here is looked in at the next turn.
  private readonly due = new Map<string, number>();

  constructor(private readonly uses: FindUses) {}

  /** The work items looked for, by their repository's folder, in the store's order. */
  private looked(): Map<string, Held[]> {
    const by = new Map<string, Held[]>();
    for (const held of this.uses.workItems()) if (lookedFor(held.item, this.uses.chainRuns)) by.set(held.repository.folder, [...(by.get(held.repository.folder) ?? []), held]);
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
      const refs = await this.uses.refs(folder, held.map(({ item }) => item.branch ?? ""));
      const pushed = held.flatMap((each) => {
        const as = pushedAs(each.item.branch ?? "", refs, each.item.baseBranch);
        return as === null ? [] : [{ each, as }];
      });
      // A branch that never left the Mac has no pull request, so no call of gh is made for it.
      if (pushed.length === 0) return false;
      const listed = listedOpen(await this.uses.list(folder));
      const adopted = await Promise.all(pushed.map(({ each, as }) => {
        const one = belonging(listed, as);
        return one === null ? false : this.uses.adopt(each, one.url);
      }));
      return adopted.includes(true);
    } catch (error) {
      console.error(`the pull requests of ${folder} were not looked for: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }
}
