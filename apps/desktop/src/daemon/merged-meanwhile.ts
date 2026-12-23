// Whether the pull request a work item stores has merged on GitHub since the
// daemon last read it, and what is said of it (#1892). The watch reads no pull
// request of a work item whose chain runs, so the daemon looks for a merge a
// person makes on GitHub meanwhile with these reads: the one the chain's run
// makes at the top of each turn (`daemon-chain-run.ts#ChainRunSubject.runChain`),
// the one a stage makes before it starts where an earlier stage of its turn
// ran, as a session (`daemon-chain-stage.ts#ChainStageSubject.runStage`) or as
// a run of a check (`daemon-gate.ts#GateSubject.gateRun`), and the one the sending of the pull request stage and of a person's press
// makes right before it opens a pull request (`pull-request-send.ts#sendHead`).
// Which stored pull requests are read, the read, what a read that fails gives
// and the sentences stand here. A merge a read finds is stored through the
// store the stage, the look and the press use
// (`daemon-pull-request.ts#PullRequestSubject.storeRead`), and a read that
// finds none stores nothing. A merge of an archived work item is not stored
// here: `archived-pull-request.ts` finds one while a resting chain waits for
// it. The pull request's subject
// (`daemon-pull-request.ts#PullRequestSubject`) builds it once.
import type { PullRequest } from "../shared/protocol-github";
import { ChainStop } from "./chain/says";
import { type GitHubCli, viewPullRequest } from "./github";
import type { Held, RepositoryStore } from "./repositories";
import { baseTestRunner } from "./test-runner";

/** What the reads take of the daemon, each by name. */
export interface MergedMeanwhileUses {
  store: Pick<RepositoryStore, "workItem">;
  /** The person's `gh` for the work item, whose calls the daemon's close ends. It throws where none stands. */
  cli: (held: Held) => Promise<GitHubCli>;
  /** Stores a pull request read for the work item (`daemon-pull-request.ts#PullRequestSubject.storeRead`). */
  storeRead: (workItemId: number, read: PullRequest) => void;
  /** Sends every client the lists, after a merge was stored. */
  broadcastInbox: () => void;
  now: () => number;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
}

export class MergedMeanwhile {
  /** The work items whose chain's newest turn read at its top, and that asked the read of no stage since (`atTurn`), so the first stage that asks it is served by the turn's. */
  private readonly unstaged = new Set<number>();

  constructor(private readonly uses: MergedMeanwhileUses) {}

  /**
   * The read of the work item's chain (`read`) at the top of a turn, and
   * before a stage of the turn starts. The turn's read serves the first of its
   * stages, which asks nothing, and each later one, as the ruling on a stage's
   * questions, reads again. It throws nothing: where the read fails, the log
   * says why, nothing is stored and the chain goes on. A read the daemon's
   * close ended is not logged.
   */
  async atTurn(workItemId: number, before: "turn" | "stage" = "turn"): Promise<void> {
    if (before === "turn") this.unstaged.add(workItemId);
    else if (this.unstaged.delete(workItemId)) return;
    try {
      await this.read(workItemId);
    } catch (error) {
      if (!this.uses.isClosed()) console.error(`the pull request of work item ${String(workItemId)} was not read before the next step of its chain: ${whyOf(error)}`);
    }
  }

  /** Throws the stop of a chain whose work item stores a merged pull request, as the store holds it now, and does nothing where it stores none or one that has not merged. */
  stopsMerged(workItemId: number): void {
    const stored = this.stored(workItemId);
    if (stored?.state === "merged") throw new ChainStop(`the work item's pull request #${String(stored.number)} merged, so no step of its route is left to run`);
  }

  /**
   * The read right before a pull request is opened for the work item
   * (`read`). Where the work item stores none, it asks nothing. It throws,
   * with the second half of a sentence, where the stored one merged, where it
   * could not be read, and where the daemon closed, so the caller opens none.
   * Where the work item stores a pull request of another address once GitHub
   * answered, as one the look found, it reads that one too.
   */
  async beforeCreate(workItemId: number): Promise<void> {
    const stored = this.stored(workItemId);
    if (stored === null) return;
    let read: PullRequest | null;
    try {
      read = await this.read(workItemId);
    } catch (error) {
      throw new Error(`the work item's pull request #${String(stored.number)} was not read again, so Owlery opens no other: ${whyOf(error)}`);
    }
    if (this.uses.isClosed()) throw new Error("the daemon closed");
    const now = this.stored(workItemId);
    const merged = [read, now].find((each) => each?.state === "merged");
    if (merged) throw new Error(`the work item's pull request #${String(merged.number)} merged, so Owlery opens no other`);
    if (now !== null && now.url !== stored.url) await this.beforeCreate(workItemId);
  }

  /** The pull request the work item stores now, or null where it stores none or the daemon no longer keeps the work item. */
  private stored(workItemId: number): PullRequest | null {
    return this.uses.store.workItem(workItemId)?.item.pullRequest ?? null;
  }

  /**
   * Reads the pull request the work item stores, open or closed, from GitHub
   * by its address (`github.ts#viewPullRequest`), and gives it as read. It
   * asks nothing, and gives what is stored, where the work item stores none or
   * a merged one, and where the daemon closed. A read that gives it merged is
   * stored, with the commit last sent as it stands, and the lists are sent,
   * unless the daemon closed, or the work item was archived, deleted or
   * stores another pull request or a merged one by then. It throws where the
   * call fails or its answer does not read.
   */
  private async read(workItemId: number): Promise<PullRequest | null> {
    const held = this.uses.store.workItem(workItemId);
    const stored = held?.item.pullRequest ?? null;
    if (held === undefined || stored === null || stored.state === "merged" || this.uses.isClosed()) return stored;
    const { inspected: _, ...viewed } = await viewPullRequest(await this.uses.cli(held), stored.url, (base) => baseTestRunner(held.item, base));
    const read: PullRequest = { ...viewed, pushed: stored.pushed, readAt: this.uses.now(), failure: null };
    const item = this.uses.store.workItem(workItemId)?.item;
    const current = item?.pullRequest;
    if (read.state !== "merged" || this.uses.isClosed() || item?.archivedAt !== null || current?.url !== stored.url || current.state === "merged") return read;
    this.uses.storeRead(workItemId, { ...read, pushed: current.pushed });
    this.uses.broadcastInbox();
    return read;
  }
}

/** Why a read failed, with no full stop. */
const whyOf = (error: unknown): string => (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
