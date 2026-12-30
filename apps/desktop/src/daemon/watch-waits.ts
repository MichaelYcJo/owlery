// What the watch of the pull requests (`daemon-pull-request.ts`) waits for,
// each wait of which keeps the daemon for a time (`stay.ts`): a followed pull
// request of which a check runs, as the watch last read it; one whose head
// the chain's stage, the press that opens a pull request or the send of the
// marks a merge waits for (`pull-request-follow.ts`) sent with no read
// of the watch answered since; and one the last read
// that answered found with nothing running where a check ran before, whose
// head one of them had just sent or whose head another one took the place of.
// GitHub lists the checks a push starts some seconds after it, and a job that
// needs another once that one has ended, so what such a read found can be
// short of the next check, and one more read says whether it was. It waits,
// too, for each merge a person gave Owlery that Owlery and GitHub bring about
// without them (`merges`), and for none that waits for the person. All of it lives in
// memory alone: a daemon's start reads each followed pull request at once. A
// head the person pushed is told to none of this, so the daemon reads each
// followed pull request once more before it ends by itself
// (`daemon-clients.ts#ClientsSubject.idled`).
import type { Chain } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import type { BranchReading } from "./daemon-work-items";
import { type WatchedItem, mergeChosen } from "./pull-request-watch";
import type { HoldEnds } from "./release-hold";
import type { Wait } from "./stay";

/** Whether a check of the pull request runs or waits to, as the checks it lists say: its `checks` reads `failed` as soon as one failed, whatever the others do. The list holds the failed ones first and then the running ones (`pull-request-checks.ts#CHECKS_KEPT`), so one that runs is missed only where failed ones alone fill it. */
export function checksRun({ list }: Pick<PullRequest, "list">): boolean {
  return list.some(({ state }) => state === "pending");
}

/** What a wait is read from of a pull request as the lists carry it. */
type Read = Pick<PullRequest, "list" | "head" | "failure">;

/** What a wait for a merge is read from of it beside that. */
type MergeRead = Read & Pick<PullRequest, "checks"> & Partial<Pick<PullRequest, "base" | "changesHold" | "draft" | "heldForPerson" | "marksUnsent" | "personHold" | "releaseHold">>;

/** What the daemon last read of a work item's branch of what gives Owlery its merge. Each read of the branch that finds something else gives another object. */
export type BranchFacts = { head: string; inspection: Pick<NonNullable<BranchReading["inspection"]>, "state"> | null; route: Pick<NonNullable<BranchReading["route"]>, "destination"> | null };

/** A work item the watch follows, as a wait is read from it: its repository, the choice of its route, where its chain stands, and its pull request as the lists carry it (`daemon-work-items.ts#WorkItemsSubject.pullRequestShown`), so no wait stands on a hold the lists no longer show, nor beside one they alone show. */
export interface FollowedItem {
  repository: { id: number };
  item: { id: number; route: WatchedItem["route"]; chain: Pick<Chain, "state"> | null; pullRequest: MergeRead | null };
}

/** What a read of a merge learnt before it ended: `given`, that the routing at the head and the person's choice give Owlery the merge into the pull request's base, with the inspection cleared at the head; and `unlisted`, that a check GitHub does not list holds it, whose hold the read marks as the person's before it knows whether GitHub lists the check a moment later (`merge-holds.ts#UnlistedChecks`). */
export interface MergeLearnt {
  given?: true;
  unlisted?: true;
}

/** How a read of the watch ended for a work item's merge: whether it `judged` the merge, what it `learnt`, the pull request it stored, and whether Owlery `asked` GitHub for the merge with no read having said what became of it. */
export interface MergeJudged {
  judged: boolean;
  learnt: MergeLearnt;
  read: Partial<Pick<PullRequest, "changesHold" | "heldForPerson" | "personHold" | "releaseHold">>;
  asked: boolean;
}

/**
 * Whether a read that judged a merge found it on its way without the person:
 * given to Owlery, with no review that requests changes and no hold only a
 * person's act ends. Such a hold with a `personHold` is read from the lists
 * at each ask (`WatchWaits.mergeWait`), and one of a release's close is that
 * close's to end (`HoldEnds`). So it is one without either here, as of what a
 * cut stage left or of a base whose merge into the branch was tried in vain,
 * but not of a check GitHub does not list yet.
 */
function onItsWay({ given, unlisted }: MergeLearnt, { changesHold, heldForPerson, personHold, releaseHold }: MergeJudged["read"]): boolean {
  return given === true && changesHold === undefined && (heldForPerson !== true || personHold !== undefined || releaseHold !== undefined || unlisted === true);
}

export class WatchWaits {
  // The work items, by their ids, whose head was sent with no read of the watch answered since.
  private readonly sentUnread = new Set<number>();
  // The work items, by their ids, whose last answered read owes one more (`ended`).
  private readonly readOnce = new Set<number>();

  // The work items, by their ids, whose merge the last read that judged it found on its way without the person (`onItsWay`), or whose merge Owlery asked of GitHub with its end unread, whether a read has left the merge unjudged since, and what the daemon held of the branch as that last read ended.
  private readonly merges = new Map<number, { unsettled: boolean; branch: BranchFacts | undefined }>();

  /** `followed` gives the work items whose pull request the watch follows (`pull-request-watch.ts#watches`), as the store and the lists hold them when it is asked, and `holdEnds` who ends the hold of a release on the merges into a base, as GitHub names it, in the repository of that id (`daemon-release-close.ts#ReleaseCloseSubject.holdEnds`). `branchOf` gives the daemon's last reading of the work item's branch, or undefined where it holds none, and it asks nothing of git. */
  constructor(
    private readonly followed: () => readonly FollowedItem[],
    private readonly holdEnds: (repositoryId: number, base: string) => HoldEnds,
    private readonly branchOf: (workItemId: number) => BranchFacts | undefined,
  ) {}

  /** The chain's stage, the press that opens a pull request or the send of marks sent the work item's head to its pull request, which is stored. */
  sent(workItemId: number): void {
    this.sentUnread.add(workItemId);
  }

  /** Whether an answered read owes one more before its word stands: it found nothing running, and `before`, the pull request it began from, had a check running, its head was just sent, or it stood at another head. */
  private ended(workItemId: number, before: Read, read: Read): boolean {
    return !checksRun(read) && (checksRun(before) || this.sentUnread.has(workItemId) || before.head !== read.head);
  }

  /** Whether the watch reads the work item's pull request again soon after a read GitHub answered: a check of it runs, or the read owes one more. */
  soon(workItemId: number, before: Read, read: Read): boolean {
    return checksRun(read) || this.ended(workItemId, before, read);
  }

  /** A read of the watch that began from `before` was stored: where GitHub answered it, what it found is what stands from then on, and where not, the wait stands as it was. It answers whether it ended the wait, which the stored pull request does not show where nothing ran before the read either. */
  read(workItemId: number, before: Read, read: Read): boolean {
    if (read.failure !== null) return false;
    const stood = checksRun(before) || this.sentUnread.has(workItemId) || this.readOnce.has(workItemId);
    if (this.ended(workItemId, before, read)) this.readOnce.add(workItemId);
    else this.readOnce.delete(workItemId);
    this.sentUnread.delete(workItemId);
    return stood && !checksRun(read) && !this.readOnce.has(workItemId);
  }

  /** A read of the watch that ended so for the work item's merge was stored. One that did not judge the merge, as where GitHub or git did not answer, leaves its wait as the last one that did left it, or, where none has, as the lists and the branch give it (`comesUnjudged`). */
  judged(workItemId: number, { judged, learnt, read, asked }: MergeJudged): void {
    const kept = this.merges.get(workItemId);
    if (judged && !onItsWay(learnt, read)) this.merges.delete(workItemId);
    else if (judged || asked) this.merges.set(workItemId, { unsettled: !judged, branch: this.branchOf(workItemId) });
    else if (kept !== undefined) this.merges.set(workItemId, { ...kept, unsettled: true });
  }

  /** Forgets a work item that left the lists, or whose id is given to a new one. */
  drop(workItemId: number): void {
    this.sentUnread.delete(workItemId);
    this.readOnce.delete(workItemId);
    this.merges.delete(workItemId);
  }

  /** The waits that stand now, each unsettled where its last read was not answered or did not judge it, or where it stands for a read that is owed. */
  waits(): Wait[] {
    return this.followed().flatMap((held) => [...this.checksWait(held), ...this.mergeWait(held)]);
  }

  /** The wait for the checks of a work item's pull request: one that runs, or a read that is owed where none does. */
  private checksWait({ item: { id, pullRequest } }: FollowedItem): Wait[] {
    const runs = pullRequest !== null && checksRun(pullRequest);
    if (!runs && !this.sentUnread.has(id) && !this.readOnce.has(id)) return [];
    return [{ is: "checks", workItemId: id, ...(runs && pullRequest.failure === null ? {} : { unsettled: true }) }];
  }

  /**
   * Whether a merge that no read of this daemon found on its way is so by
   * what the daemon holds, as on a Mac with no network since the daemon
   * started, or where the person ended the hold the last read found while
   * GitHub does not answer: the branch, at the head the store holds or past
   * it by marks Owlery has still to push (`PullRequest.marksUnsent`), gives
   * Owlery the merge with a cleared inspection, and the lists show no hold of
   * the person's and no draft, which a daemon can store with no read that
   * came to judge it. A read that judged the merge and found it not on its
   * way leaves the hold in the store, or the branch does not give the merge,
   * read anew where that read found no cleared inspection
   * (`daemon-pull-request.ts#PullRequestSubject.mergeRead`).
   * A check GitHub did not list at the read of an earlier daemon is stored as
   * the person's hold, which nothing in the store tells apart, so it keeps no
   * daemon here.
   */
  private comesUnjudged(branch: BranchFacts | undefined, pullRequest: MergeRead): boolean {
    if (branch?.inspection?.state !== "cleared" || branch.route?.destination !== "merge") return false;
    return (branch.head === pullRequest.head || pullRequest.marksUnsent === true) && pullRequest.draft !== true && onItsWay({ given: true }, pullRequest);
  }

  /**
   * The wait for a work item's merge that comes without the person: one the
   * reads found on its way (`judged`), but where the branch was read since
   * and no longer gives Owlery the merge or a cleared inspection, as once a
   * decision they reversed is committed, or one that is on its way by what
   * the daemon holds (`comesUnjudged`); and which nothing the lists show now
   * leaves to them, neither their choice of the route, a chain that is
   * stopped or parked, a check that failed, a hold that waits for them
   * (`personHold`), nor a release whose close does not go on
   * (`release-hold.ts#HoldEnds`). The hold `unread` says only that the reads
   * have failed for an hour, so it leaves the wait to the stay's limit. Where
   * a release held the merge at the last read and none holds it now, the next
   * read makes the merge.
   */
  private mergeWait({ repository, item }: FollowedItem): Wait[] {
    const { pullRequest } = item;
    if (pullRequest === null || !mergeChosen(item)) return [];
    const [kept, branch] = [this.merges.get(item.id), this.branchOf(item.id)];
    // A reading git failed holds no inspection and no route, and says nothing against the merge.
    const lapsed = branch !== undefined && branch !== kept?.branch && ((branch.inspection !== null && branch.inspection.state !== "cleared") || (branch.route !== null && branch.route.destination !== "merge"));
    if (kept === undefined ? !this.comesUnjudged(branch, pullRequest) : lapsed) return [];
    if (item.chain?.state === "stopped" || item.chain?.state === "parked" || pullRequest.checks === "failed") return [];
    if (pullRequest.personHold !== undefined && pullRequest.personHold !== "unread") return [];
    const ends = pullRequest.base === undefined ? "none" : this.holdEnds(repository.id, pullRequest.base);
    if (ends === "stops") return [];
    const unsettled = kept?.unsettled !== false || pullRequest.failure !== null || (ends === "none" && pullRequest.releaseHold !== undefined);
    return [{ is: "merge", workItemId: item.id, ...(unsettled ? { unsettled } : {}) }];
  }
}
