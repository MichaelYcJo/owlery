// The pull request of an archived work item that a resting chain waits for
// (#1884): the watch follows no archived work item
// (`pull-request-watch.ts#watches`), so these reads find the merge a person
// makes on GitHub after the archive, and the build that waits for it starts.
// Which archived work items are waited for is the hold's to say
// (`daemon-prerequisites.ts#PrerequisitesSubject.waitedFor`): a release's
// close waits for none. Which stored
// pull requests are due, the read of one, the read of one the look found for
// such a work item (`pull-request-find.ts#PullRequestFind`), and the store of
// what either gave stand here. Neither read writes to GitHub: an archive is
// the person's word that the work is put away, so Owlery neither merges the
// pull request nor rewrites its body here, and neither read owes a read of
// its comments or of the output of its failed checks. The pull request's
// subject (`daemon-pull-request.ts#PullRequestSubject`) builds it once, and
// runs the reads in the watch's turn, which the daemon's close waits for.
import type { FailedCheck, PullRequest } from "../shared/protocol-github";
import { failuresCarried, sameEvent, withFailures } from "./check-failures";
import { commentsCarried } from "./comment-events";
import { type GitHubCli, type Viewed, viewPullRequest } from "./github";
import type { Held, RepositoryStore } from "./repositories";
import type { Counted, RunsKept } from "./run-checks";
import { baseTestRunner } from "./test-runner";
import { withAttempts } from "./workflow-attempts";

/** What the reads take of the daemon, each by name. */
export interface ArchivedPullRequestUses {
  store: Pick<RepositoryStore, "workItem" | "workItems" | "setWorkItem">;
  /** The work items something waits for now, by their ids (`pull-request-find.ts#FindUses.waitedFor`), of which the archived are a resting chain's. */
  waitedFor: () => ReadonlySet<number>;
  /** The person's `gh` for the work item, whose calls the daemon's close ends. It throws where none stands. */
  cli: (held: Held) => Promise<GitHubCli>;
  /** The workflow runs of each head, asked for where a read found the pull request merged (`run-checks.ts#RunChecks.atMerge`). */
  runs: Pick<RunsKept, "reader">;
  /** Removes the text kept of each failed check's event of the work item that is not among those given (`daemon-check-output.ts#CheckOutputSubject.settleFailures`). */
  settle: (workItemId: number, standing: readonly FailedCheck[]) => void;
  /** How many times every watched pull request was made due at once, as where a window connects or a person has the lists read again. */
  asks: () => number;
  /** How long a pull request waits between two reads, the watch's rest wait. */
  restMs: () => number;
  /** The daemon's clock, which a stored read's `readAt` takes. */
  now: () => number;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
}

export class ArchivedPullRequest {
  // When each work item's pull request is next read, by the work item's id, on the system's clock, with the count of `asks` its last read began at. A work item with no time here, or with one from before the newest ask, is read at the next turn.
  private readonly due = new Map<number, { at: number; asks: number }>();

  constructor(private readonly uses: ArchivedPullRequestUses) {}

  /** The work items read here: archived, waited for, and storing an open pull request. */
  private followed(): Held[] {
    const waited = this.uses.waitedFor();
    return this.uses.store.workItems().filter(({ item }) => item.archivedAt !== null && item.pullRequest?.state === "open" && waited.has(item.id));
  }

  /** When the work item's pull request is due, on the system's clock. */
  private dueAt(workItemId: number): number {
    const due = this.due.get(workItemId);
    return due === undefined || due.asks !== this.uses.asks() ? 0 : due.at;
  }

  /** Has the work item's pull request rest from now until its next read. */
  private rest(workItemId: number): void {
    this.due.set(workItemId, { at: Date.now() + this.uses.restMs(), asks: this.uses.asks() });
  }

  /** When the next read is due, on the system's clock, or null where no work item is read here. */
  next(): number | null {
    const followed = this.followed();
    return followed.length === 0 ? null : Math.min(...followed.map(({ item }) => this.dueAt(item.id)));
  }

  /** Reads each pull request that is due now, all at once, and answers whether one was stored. */
  async read(): Promise<boolean> {
    const now = Date.now();
    const due = this.followed().filter(({ item }) => this.dueAt(item.id) <= now);
    return (await Promise.all(due.map((held) => this.readOne(held)))).includes(true);
  }

  /**
   * Reads the open pull request an archived work item stores from GitHub by
   * its address, and stores it where it merged or was closed (`store`). One
   * still open is not stored. The next read is due the rest wait after this
   * one began, whatever it gave, or at once where the lists are asked for by
   * then (`ArchivedPullRequestUses.asks`).
   */
  private async readOne(held: Held): Promise<boolean> {
    const before = held.item.pullRequest;
    if (before === null) return false;
    const viewed = await this.view(held, before.url);
    return viewed !== null && viewed.state !== "open" && this.store(held.item.id, before, viewed, before.pushed);
  }

  /**
   * Reads and stores the pull request at the address that the look found, open
   * or merged, for an archived work item, in place of none or of a closed one, with the
   * commit pushed as the empty string, as the watch's own adoption first
   * holds it (`daemon-pull-request.ts#PullRequestSubject.adopt`): a restore
   * has the watch judge the body. It reads nothing where the work item is no
   * longer archived and waited for, and answers whether a pull request was
   * stored. One stored open is read next as after `readOne`.
   */
  async adopt(held: Held, url: string): Promise<boolean> {
    const { id, pullRequest: before } = held.item;
    if (!this.waits(id)) return false;
    const viewed = await this.view(held, url);
    return viewed !== null && this.store(id, before, viewed, "");
  }

  /** Whether the work item stands archived and waited for in a daemon that has not closed. */
  private waits(workItemId: number): boolean {
    return !this.uses.isClosed() && (this.uses.store.workItem(workItemId)?.item.archivedAt ?? null) !== null && this.uses.waitedFor().has(workItemId);
  }

  /** What GitHub gives of the pull request at the address, with how often the workflows ran again where it merged, or null where the call fails or its answer does not read, which the log says unless the daemon closed. */
  private async view(held: Held, url: string): Promise<Counted<Viewed> | null> {
    this.rest(held.item.id);
    try {
      const cli = await this.uses.cli(held);
      return await this.uses.runs.reader(cli, held.item.id).atMerge(await viewPullRequest(cli, url, (base) => baseTestRunner(held.item, base)));
    } catch (error) {
      if (!this.uses.isClosed()) console.error(`the pull request of archived work item ${String(held.item.id)} was not read: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}`);
      return null;
    }
  }

  /**
   * Stores what a read gave, and answers whether it did. It stores nothing
   * where, while GitHub was asked, the daemon closed, the work item was
   * restored or deleted or is waited for no more, or it stores another pull
   * request, or the same in another state, than the read began from
   * (`before`). Of the failed checks' events of the pull request stored at
   * the read's address, each stands that the read still lists failed as its
   * run (`check-failures.ts#sameEvent`), and the text of every other goes
   * (`ArchivedPullRequestUses.settle`). No event is added: where the person
   * restores the work item, the watch's read of an open one adds them. The
   * comments' events at that address stand as they were, and how often a workflow
   * ran again as `workflow-attempts.ts#withAttempts` has it.
   */
  private store(workItemId: number, before: PullRequest | null, viewed: Counted<Viewed>, pushed: string): boolean {
    if (!this.waits(workItemId)) return false;
    const stored = this.uses.store.workItem(workItemId)?.item.pullRequest ?? null;
    if (stored?.url !== before?.url || stored?.state !== before?.state) return false;
    const { inspected: _, ...shown } = viewed;
    const failed = shown.list.filter(({ state }) => state === "failed");
    const standing = (failuresCarried(stored, shown.url) ?? []).filter((event) => failed.some(({ name, link, startedAt }) => sameEvent(event, { name, head: shown.head, link, ...(startedAt === undefined ? {} : { startedAt }) })));
    this.uses.store.setWorkItem(workItemId, { pullRequest: withAttempts(withFailures({ ...shown, pushed, readAt: this.uses.now(), failure: null, ...commentsCarried(stored, shown.url) }, standing), stored) });
    this.uses.settle(workItemId, standing);
    return true;
  }
}
