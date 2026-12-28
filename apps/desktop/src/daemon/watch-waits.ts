// What the watch of the pull requests (`daemon-pull-request.ts`) waits for,
// each wait of which keeps the daemon for a time (`stay.ts`): a followed pull
// request of which a check runs, as the watch last read it; one whose head
// the chain's stage or the press that opens a pull request sent with no read
// of the watch answered since; and one the last read
// that answered found with nothing running where a check ran before, whose
// head one of them had just sent or whose head another one took the place of.
// GitHub lists the checks a push starts some seconds after it, and a job that
// needs another once that one has ended, so what such a read found can be
// short of the next check, and one more read says whether it was. It lives in
// memory alone: a daemon's start reads each followed pull request at once.
import type { PullRequest } from "../shared/protocol-github";
import type { Wait } from "./stay";

/** Whether a check of the pull request runs or waits to, as the checks it lists say: its `checks` reads `failed` as soon as one failed, whatever the others do. The list holds the failed ones first and then the running ones (`pull-request-checks.ts#CHECKS_KEPT`), so one that runs is missed only where failed ones alone fill it. */
export function checksRun({ list }: Pick<PullRequest, "list">): boolean {
  return list.some(({ state }) => state === "pending");
}

/** What a wait is read from of a stored pull request. */
type Read = Pick<PullRequest, "list" | "head" | "failure">;

export class WatchWaits {
  // The work items, by their ids, whose head was sent with no read of the watch answered since.
  private readonly sentUnread = new Set<number>();
  // The work items, by their ids, whose last answered read owes one more (`ended`).
  private readonly readOnce = new Set<number>();

  /** `followed` gives the work items whose pull request the watch follows (`pull-request-watch.ts#watches`), as the store holds them when it is asked. */
  constructor(private readonly followed: () => readonly { item: { id: number; pullRequest: Read | null } }[]) {}

  /** Whether the watch follows a pull request, each of which the daemon reads once more before it ends by itself: a head pushed since the last read, by the person's push in Owlery or outside it, has checks that no read found (`daemon-clients.ts#ClientsSubject.idled`). */
  follows(): boolean {
    return this.followed().length > 0;
  }

  /** The chain's stage or the press that opens a pull request sent the work item's head to its pull request, which is stored. */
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

  /** The waits that stand now, each unsettled where its last read was not answered or nothing runs, so that it stands for a read that is owed. */
  waits(): Wait[] {
    return this.followed().flatMap(({ item: { id, pullRequest } }) => {
      const runs = pullRequest !== null && checksRun(pullRequest);
      if (!runs && !this.sentUnread.has(id) && !this.readOnce.has(id)) return [];
      return [{ is: "checks" as const, workItemId: id, ...(runs && pullRequest.failure === null ? {} : { unsettled: true as const }) }];
    });
  }
}
