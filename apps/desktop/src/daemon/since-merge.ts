// How far the branch of a merged work item goes past what merged (issue
// #2013): how many commits of code its head holds that neither its merged
// pull request, as far as the clone shows it, nor the base holds
// (`sinceMerge`), and when that is read (`SinceMergeSubject`). The commits
// are the ones `commit-reads.ts#commitsOutside` gives, which also counts a
// build's (`branch-since-base.ts#buildCommits`): no merge, and none that
// changes the work item's records alone. Where the work item's directory is not
// known at the head, the records are those of every work item (`sinceMerge`).
//
// The read of a work item's branch (`daemon-reads.ts#ReadsSubject.readBranch`)
// asks for it, and keeps it with the other facts of the head, so the lists
// carry the count of one head beside that head's facts. Nothing is stored: a
// daemon that starts reads it again.
import type { WorkItem } from "../shared/protocol-work-item";
import type { PullRequest } from "../shared/protocol-github";
import type { BaseStands } from "./branch-since-base";
import { commitsNamed, commitsOutside, holdsCommit } from "./commit-reads";
import { gitHubRepositoryOf, remotesOf } from "./daemon-publish-draft";
import type { Held } from "./repositories";
import { THREADS } from "./record-at-commit";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** How long, in milliseconds, a count the clone could not give is not asked for again while nothing it is read by moved: only a fetch that brings the merged head can change it. */
export const UNKNOWN_REST_MS = 60_000;

/** The head of a work item's branch the count is read at, as the read of the branch gave it: the commit the work item starts from, the head, the base's commit and how far the head stands from it, and the directory of the work item's records from the repository's top, or null where none is known there. */
export interface SinceMergeAt extends BaseStands {
  baseCommit: string;
  head: string;
  directory: string | null;
}

/** What the count was read by and when, the pull request's head it was read against, and the count, null where the clone could not give it. */
export interface SinceMergeReading {
  by: string;
  at: number;
  merged: string;
  commits: number | null;
}

/** The facts of a merged pull request the count is read against, as the daemon stored them. */
type Merged = Pick<PullRequest, "url" | "head" | "pushed" | "mergeCommit" | "base">;

/** The remotes of the clone whose address names the repository on GitHub that the pull request at `url` stands in, as the clone's configuration holds each address, before any `insteadOf`. None where no address does, as where each names a host alias of the person's SSH configuration, a repository that was renamed since, or a fork. */
async function remotesOfPullRequest(repo: string, url: string): Promise<string[]> {
  const wanted = gitHubRepositoryOf(url.replace(/\/pull\/\d+\/?$/u, ""))?.toLowerCase();
  if (wanted === undefined) return [];
  // git config exits 1 where no remote stands.
  const remotes = await git(repo, ["config", "--get-regexp", "^remote\\..*\\.url$"], BRANCH_OUTPUT_BYTES).then(remotesOf, () => []);
  return remotes.filter(({ url: address }) => gitHubRepositoryOf(address)?.toLowerCase() === wanted).map(({ remote }) => remote);
}

/**
 * How many commits of code `head` holds that neither the merged pull request
 * nor the base does. The pull request holds what its head holds, what the
 * commit Owlery last pushed holds, as where GitHub rewrote or brought up the
 * branch before the merge, and what its merge commit holds. A push that
 * reached GitHub after the merge goes past the merged head, so the commits it
 * sent count. The base is the commit the work item's stored base stands at,
 * and the branch under the name of the base the pull request merged into, as
 * the clone holds it of each remote whose address names the pull request's
 * repository (`remotesOfPullRequest`), since a stored local base can lag
 * behind it, a work item can store none, and a stored base can be gone.
 * Another remote's branch of that name, as one the person deploys from, is no
 * base. Where no address names the repository, each remote's branch of that
 * name stands for the base: `github.ts#pushTarget` tells where Owlery pushes,
 * which in a fork's clone is not where the pull request merged, and a base
 * left out would have others' commits counted as the branch's. Null where the
 * clone does not hold the merged head and such commits are left, which that
 * head may hold.
 *
 * With no directory, a commit that changes nothing outside the folder of all
 * the work items' records is left out. The branch loses the directory once it
 * took a base in that a settle took it off, and the work item's routing can
 * name an earlier name of the branch, while the commits of its records stay
 * on the branch. So the count is read by what stands at the head and by no
 * directory an earlier read knew, and a daemon that starts gives the same.
 *
 * No git is asked where the head is the merged one or the base holds it, and
 * otherwise three processes are, one more where no remote's address names the
 * repository, and one more where the commit last pushed is another than the
 * merged head and the clone holds both. It throws git's
 * words where git fails.
 */
export async function sinceMerge(repo: string, { baseCommit, head, base, distance, directory }: SinceMergeAt, merged: Merged): Promise<number | null> {
  if (head === merged.head || distance?.ahead === 0) return 0;
  const { base: into } = merged;
  const tracked = into === undefined ? [] : (await remotesOfPullRequest(repo, merged.url)).map((remote) => `refs/remotes/${remote}/${into}`);
  const [named, every] = await Promise.all([
    commitsNamed(repo, [merged.head, merged.pushed, merged.mergeCommit ?? "", ...tracked]),
    // One `*` matches one part of a ref's name, a remote's.
    into === undefined || tracked.length > 0 ? "" : git(repo, ["for-each-ref", "--format=%(objectname)", `refs/remotes/*/${into}`], BRANCH_OUTPUT_BYTES),
  ]);
  const [ofHead, pushed, mergeCommit] = [merged.head, merged.pushed, merged.mergeCommit ?? ""].map((commit) => named.get(commit) ?? null) as [string | null, string | null, string | null];
  const late = ofHead !== null && pushed !== null && pushed !== ofHead && (await holdsCommit(repo, pushed, ofHead));
  const outside = [ofHead, late ? null : pushed, mergeCommit, base, ...tracked.map((ref) => named.get(ref) ?? null), ...every.split("\n")].filter((commit) => commit !== null && commit !== "") as string[];
  const { length } = await commitsOutside(repo, baseCommit, head, outside, directory ?? THREADS);
  return length > 0 && ofHead === null ? null : length;
}

export class SinceMergeSubject {
  // What the last failed read of each work item threw, by its id, so the log says a failure that stays once.
  private readonly failed = new Map<number, string>();

  constructor(private readonly now: () => number) {}

  /**
   * The count at a head of the work item's branch, or null where its stored
   * pull request does not read merged. `kept` is the reading the daemon holds
   * of it, which stays with no git asked where nothing it was read by moved:
   * the head, the pull request, the base and the records' directory. One the
   * clone could not give is asked for again after `UNKNOWN_REST_MS`. Where
   * git fails, `kept` stays and the log says why.
   */
  async read({ repository, item }: Held, at: SinceMergeAt, kept: SinceMergeReading | null): Promise<SinceMergeReading | null> {
    const { pullRequest } = item;
    if (pullRequest?.state !== "merged") return null;
    const { head, pushed, mergeCommit, base } = pullRequest;
    const by = JSON.stringify([at.head, at.base, at.directory, head, pushed, mergeCommit, base]);
    const now = this.now();
    if (kept?.by === by && (kept.commits !== null || now - kept.at < UNKNOWN_REST_MS)) return kept;
    try {
      const commits = await sinceMerge(repository.folder, at, pullRequest);
      this.failed.delete(item.id);
      return { by, at: now, merged: head, commits };
    } catch (error) {
      const said = error instanceof Error ? error.message : String(error);
      if (this.failed.get(item.id) !== said) console.error(`the commits since the merge of work item ${String(item.id)} were not read: ${said}`);
      this.failed.set(item.id, said);
      return kept;
    }
  }

  /** What the lists carry of a reading (`WorkItem.sinceMerge`), or null where they carry none: where none was read, where it was read against another pull request than the one stored, where no commit is left, and for an archived work item, whose branch the daemon reads no more. */
  of(item: Held["item"], reading: SinceMergeReading | null | undefined): Required<WorkItem>["sinceMerge"] | null {
    if (reading == null || item.archivedAt !== null || item.pullRequest?.state !== "merged" || reading.merged !== item.pullRequest.head || reading.commits === 0) return null;
    return { commits: reading.commits };
  }

  /** Lets go of what is kept of a work item the daemon no longer keeps. */
  drop(workItemId: number): void {
    this.failed.delete(workItemId);
  }
}
