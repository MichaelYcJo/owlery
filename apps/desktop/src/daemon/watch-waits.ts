// What the watch of the pull requests (`daemon-pull-request.ts`) waits for,
// each wait of which keeps the daemon for a time (`stay.ts`): a followed pull
// request whose checks run, as the watch last read it, and one whose head
// Owlery sent with no read of the watch answered since. GitHub lists the
// checks a push starts some seconds after it, so what the sending itself read
// says nothing of them yet. It lives in memory alone: a daemon's start reads
// each followed pull request at once.
import type { PullRequest } from "../shared/protocol-github";
import type { Wait } from "./stay";

export class WatchWaits {
  // The work items, by their ids, whose head was sent with no read of the watch answered since.
  private readonly sentUnread = new Set<number>();

  /** `followed` gives the work items whose pull request the watch follows (`pull-request-watch.ts#watches`), as the store holds them when it is asked. */
  constructor(private readonly followed: () => readonly { item: { id: number; pullRequest: Pick<PullRequest, "checks"> | null } }[]) {}

  /** The chain's stage or a person's press sent the work item's head to its pull request, which is stored. */
  sent(workItemId: number): void {
    this.sentUnread.add(workItemId);
  }

  /** A read of the watch was stored: where GitHub answered it, what it found is what stands from then on, and where not, the wait stands as it was. */
  read(workItemId: number, { failure }: Pick<PullRequest, "failure">): void {
    if (failure === null) this.sentUnread.delete(workItemId);
  }

  /** The waits that stand now. */
  waits(): Wait[] {
    return this.followed().flatMap(({ item }) => (item.pullRequest?.checks === "pending" || this.sentUnread.has(item.id) ? [{ is: "checks" as const, workItemId: item.id }] : []));
  }
}
