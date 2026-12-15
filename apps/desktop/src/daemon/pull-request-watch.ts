// The watch of a work item's pull request, decided from what the watch's
// subject (`daemon-pull-request.ts#PullRequestSubject`) reads: which work
// items a turn of the watch reads, whether a read rewrites the body of an
// open pull request for the head GitHub holds, and, around
// `chain/pull-request.ts#mergeOwed`, whether the person chose the merge, what
// of the record the person has still to read or take before it, and what a
// read does with `mergeOwed`'s answer and the merge it asked before. Each
// function takes what the subject read, and a read it needs only once a check
// passed as a function it calls after that check, so a read the subject
// skipped stays skipped. None of them calls git or `gh`, stores, logs or
// sends a message: the subject keeps each of those acts, and their order.
import type { Decision, LeftStep } from "../shared/protocol-decisions";
import type { PullRequest } from "../shared/protocol-github";
import type { RouteChoice } from "../shared/protocol-route";
import type { MergeMethod, mergeOwed } from "./chain/pull-request";
import type { BranchReading } from "./daemon-work-items";
import { owedWords } from "./decision-record-text";

/** A work item as the watch reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface WatchedItem {
  id: number;
  archivedAt: number | null;
  branch: string | null;
  route: Pick<RouteChoice, "destination"> | null;
  pullRequest: Pick<PullRequest, "state"> | null;
}

/** What the watch reads of the daemon beside the store, by the work item's id. */
export interface WatchReads {
  /** Whether the daemon's chain of the work item runs. */
  chainRuns: (id: number) => boolean;
  /** What the daemon last read of the work item's branch, or undefined where it holds no reading. */
  reading: (id: number) => Pick<BranchReading, "route"> | undefined;
  /** Whether a chain that rests on the hold of the work it is built after waits for the work item's pull request (`daemon-prerequisites.ts#PrerequisitesSubject.awaited`). */
  awaited: (id: number) => boolean;
}

/** Whether the person chose the merge for the work item in Owlery's window: its stored route's destination is the merge (`repositories.ts#StoredWorkItem`'s `route`), which no file of the branch changes. */
export function mergeChosen(item: Pick<WatchedItem, "route">): boolean {
  return item.route?.destination === "merge";
}

/**
 * Whether a work item owes Owlery a merge, as the watch reads it whether or
 * not a client is connected: the person chose the merge (`mergeChosen`), or
 * the last read of its branch found a routing whose `Merge` row answers
 * `Owlery` (`WorkItem.route`). Whether the merge is made is
 * `chain/pull-request.ts#mergeOwed`'s, read at each read of the pull request,
 * which holds a routing's `Owlery` where the stored route is not the merge
 * and says so on the pull request.
 */
export function owesMerge(item: Pick<WatchedItem, "id" | "route">, reads: Pick<WatchReads, "reading">): boolean {
  return mergeChosen(item) || reads.reading(item.id)?.route?.destination === "merge";
}

/**
 * Whether the watch reads a work item: it is not archived and its chain does
 * not run, since its pull request stage stores a newer pull request, and its
 * stored pull request is open, or it owes a merge (`owesMerge`), has a branch
 * and stores no pull request, as one whose pull request a pane's session
 * opened, whose open pull request the watch then looks for
 * (`daemon-pull-request.ts#PullRequestSubject.findPullRequest`).
 */
export function watches(item: WatchedItem, reads: WatchReads): boolean {
  return item.archivedAt === null && !reads.chainRuns(item.id) && (item.pullRequest?.state === "open" || (item.pullRequest === null && item.branch !== null && owesMerge(item, reads)));
}

/** The work items a turn of the watch reads now, of those it watches (`watches`): every one while a client is connected, and while none is, only those that owe a merge (`owesMerge`), since the person delegated the merge in order to walk away, and those whose pull request a chain that rests on the hold of the work it is built after waits for (`WatchReads.awaited`), since the person handed that work over in order to walk away too. Whether a work item is awaited is read only where it owes no merge. */
export function watchedNow<H extends { item: WatchedItem }>(held: readonly H[], connected: boolean, reads: WatchReads): H[] {
  const watched = held.filter(({ item }) => watches(item, reads));
  return connected ? watched : watched.filter(({ item }) => owesMerge(item, reads) || reads.awaited(item.id));
}

/** A rewrite of a pull request's body that failed: the head on GitHub it was for, and the machine's clock when it failed. */
export interface FailedRewrite {
  head: string;
  at: number;
}

/** What a read of the watch takes to judge a rewrite of the body, the directory read as `rewriteOf` asks for it. */
export interface RewriteReads {
  /** What the daemon last read of the branch, or undefined where it holds no reading. */
  reading: Pick<BranchReading, "head" | "inspection"> | undefined;
  /** The rewrite of the work item's body that last failed, or undefined where none did. */
  failed: FailedRewrite | undefined;
  /** The machine's clock, on which the watch's turns are measured. */
  now: number;
  /** How long a rewrite that failed at a head waits before that head is tried again (`prRestPollMs`). */
  restMs: number;
  /** The one directory of the worktree's records that names the branch, or null (`decision-record.ts#workItemDirectory`). */
  directory: (branch: string) => string | null;
}

/**
 * Whether a read of the watch rewrites the body of the pull request it read
 * (`read`) for the head GitHub holds, with the branch and the directory of the
 * records the body is composed from where it does. It rewrites only an open
 * pull request whose head on GitHub is not the commit the daemon sent, as one
 * the person pushed, of a work item with a branch, where the daemon's last
 * read of that branch found that head with a cleared inspection, and, where a
 * rewrite at that head failed, only once `restMs` has passed since it failed,
 * so a failure that holds at every try asks `gh` at most once in each rest
 * wait. It then reads the directory, and rewrites nothing where the worktree
 * holds none.
 */
export function rewriteOf(read: Pick<PullRequest, "state" | "head" | "pushed">, branch: string | null, reads: RewriteReads): { branch: string; directory: string } | null {
  if (read.state !== "open" || read.head === read.pushed || branch === null) return null;
  const { reading, failed } = reads;
  if (reading?.head !== read.head || reading.inspection?.state !== "cleared") return null;
  if (failed?.head === read.head && reads.now - failed.at < reads.restMs) return null;
  const directory = reads.directory(branch);
  return directory === null ? null : { branch, directory };
}

/** What `unreadBeforeMerge` counts from: the record as the daemon last read it in the worktree, the person's last look, and the record's text at the branch's head and in the worktree. */
export interface UnreadReads {
  workItemId: number;
  /** The record of the work item as the daemon last read it in the worktree, or undefined where it holds none (`daemon-record.ts#RecordRead`). */
  read: { decisions: readonly Pick<Decision, "id" | "state" | "heavy">[]; steps: readonly Pick<LeftStep, "state">[] } | undefined;
  /** The person's last look (`last-look.ts`), or null where none is recorded. */
  look: { workItems: readonly { id: number; decisions: readonly Pick<Decision, "id">[] }[] } | null;
  /** The record's text at the branch's head, or null where the head holds none. */
  committed: string | null;
  /** The record's text in the worktree, or null where the worktree holds none. */
  text: string | null;
}

/**
 * What of a work item's record the person has still to read or take before a
 * merge Owlery makes, which `chain/pull-request.ts#mergeOwed` takes as
 * `unread`: how many heavy decisions stand `decided` in the record the daemon
 * last read that the person's last look does not hold for the work item, told
 * by their ids, and how many steps stand `left`, counting as left too each
 * step the worktree's record holds taken and the record at the head does not,
 * as while the commit of a "Mark taken" is still being made
 * (`decision-record-text.ts#owedWords`). Such a step still holds the merge:
 * its commit is still owed, and owes the inspection again
 * (`chain/step.ts#stepOwed`), so no merge goes out at the head before it.
 * Where no look is recorded the person has read none, and where the worktree
 * holds no record no step is counted as marked.
 */
export function unreadBeforeMerge(given: UnreadReads): { heavy: number; steps: number } {
  const looked = given.look?.workItems.find((each) => each.id === given.workItemId);
  const seen = new Set((looked?.decisions ?? []).map((decision) => decision.id));
  const marked = given.text === null ? 0 : owedWords(given.committed, given.text).taken.length;
  return {
    heavy: (given.read?.decisions ?? []).filter((decision) => decision.state === "decided" && (decision.heavy ?? null) !== null && !seen.has(decision.id)).length,
    steps: (given.read?.steps ?? []).filter((step) => step.state === "left").length + marked,
  };
}

/** A merge the watch asked of GitHub: the head and the checks it was asked at, and why it did not go through, or null where it did. */
export interface MergeAsk {
  asked: string;
  held: string | null;
}

/** What a read of the watch does with `mergeOwed`'s answer: gives the pull request with the hold it names, or with none where that is null; or asks the merge with the method, at the head and the checks `asks` names. */
export type MergeTurn = { holds: string | null } | { asks: string; method: MergeMethod };

/**
 * What a read of the watch does with `chain/pull-request.ts#mergeOwed`'s
 * answer (`owed`), at the branch's head it read (`head`) and the checks GitHub
 * listed (`viewed`): where the merge is not owed, the hold `mergeOwed` gives,
 * which is none where nothing was asked of Owlery; where it is owed and a
 * merge was asked before at the same head and checks (`earlier`), the hold
 * that merge left, whether it went through or not, so a merge is asked again
 * only once the head or the checks change; and otherwise it asks the merge,
 * with the method `mergeOwed` gives.
 */
export function mergeTurn(owed: ReturnType<typeof mergeOwed>, head: string, viewed: Pick<PullRequest, "list" | "listCount">, earlier: MergeAsk | undefined): MergeTurn {
  if (!owed.owed) return { holds: owed.why };
  const asks = JSON.stringify([head, viewed.list, viewed.listCount]);
  if (earlier?.asked === asks) return { holds: earlier.held };
  return { asks, method: owed.method };
}

/** The hold a merge that did not go through leaves on the pull request: Owlery's sentence around the first line `gh` gave, with one full stop at its end. */
export function mergeRefusedSays(error: unknown): string {
  return `Owlery's merge did not go through: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`;
}
