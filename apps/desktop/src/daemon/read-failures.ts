// How long the reads that judge a merge have failed (H7 of #2016), counted in
// memory alone for each work item, or for each release where its close keeps a
// count of its own. An hour of failed reads makes the merge the person's to
// look at (`protocol-github.ts#PullRequest.unreadSince`), and one read that
// judged the merge, whatever it answered, ends the count. What a caller stores
// of that hour is the caller's: a work item's is
// `pull-request-watch.ts#withFailedRead`.

/** How many failed reads in a row, each at least the watch's rest wait after the last one counted, make the hour: thirteen of them span twelve waits of five minutes (`github.ts#PR_REST_POLL_MS`). */
export const READS_FAILED = 13;

/** The failed reads of one merge counted in a row: how many, the clock at the last one counted, and at the first, which tells this hour from another. */
interface Counted {
  failed: number;
  last: number;
  since: number;
}

export class ReadFailures {
  private readonly counted = new Map<number, Counted>();

  /**
   * Counts a read of the merge that failed at `now`, on the machine's clock,
   * where it comes at least `restMs` after the last counted one, and gives the
   * time of the first counted failure once the hour has passed, or null before
   * that. So reads made close together, as at a window that connects or while
   * checks run, count once, and a Mac that slept through the hour has counted
   * the one failed read it woke to. A clock set back counts from where it
   * stands now.
   */
  failed(id: number, now: number, restMs: number): number | null {
    const before = this.counted.get(id);
    if (before === undefined) this.counted.set(id, { failed: 1, last: now, since: now });
    else if (now < before.last) before.last = now;
    else if (now - before.last >= restMs) {
      before.failed += 1;
      before.last = now;
    }
    const { failed, since } = this.counted.get(id) as Counted;
    return failed >= READS_FAILED ? since : null;
  }

  /** Forgets the failed reads of the merge: a read judged it, or nothing is left to merge. */
  ended(id: number): void {
    this.counted.delete(id);
  }
}
