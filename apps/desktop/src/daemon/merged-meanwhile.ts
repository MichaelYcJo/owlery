// Whether the pull request a work item stores has merged on GitHub since the
// daemon last read it, whether one its store holds nothing of merged from its
// branch (#1899), and what is said of each (#1892). The watch reads no pull
// request of a work item whose chain runs, so the daemon looks for a merge a
// person makes on GitHub meanwhile with these reads: the one the chain's run
// makes at the top of each turn (`daemon-chain-run.ts#ChainRunSubject.runChain`),
// the one a stage makes before it starts where an earlier stage of its turn
// ran, as a session (`daemon-chain-stage.ts#ChainStageSubject.runStage`) or as
// a run of a check (`daemon-gate.ts#GateSubject.gateRun`), and the one the sending of the pull request stage and of a person's press
// makes right before it opens a pull request (`pull-request-send.ts#sendHead`).
// That last one also lists the merged pull requests of the branch's name, and
// of the branch its upstream names where that is another. Which of them is the
// branch's own is `merged-of-branch.ts`'s to say.
// Which stored pull requests are read, the reads, what a read that fails gives
// and the sentences stand here. A merge a read finds is stored through the
// store the stage, the look and the press use
// (`daemon-pull-request.ts#PullRequestSubject.storeRead`), and a read that
// finds none stores nothing. A merge of an archived work item is not stored
// here: `archived-pull-request.ts` finds one while a resting chain waits for
// it. The look for a repository's pull requests has the merged one it found of
// a work item's branch read and stored here too (`MergedMeanwhile.adopt`,
// `pull-request-find.ts#PullRequestFind`, #1943). The pull request's subject
// (`daemon-pull-request.ts#PullRequestSubject`) builds it once.
import type { PullRequest } from "../shared/protocol-github";
import { ChainStop } from "./chain/says";
import { type GitHubCli, viewPullRequest } from "./github";
import { type PrunedName, mergedOfBranch } from "./merged-of-branch";
import type { Held, RepositoryStore } from "./repositories";
import type { RunsKept } from "./run-checks";
import { baseTestRunner } from "./test-runner";

/** What the reads take of the daemon, each by name. */
export interface MergedMeanwhileUses {
  store: Pick<RepositoryStore, "workItem">;
  /** The person's `gh` for the work item, whose calls the daemon's close ends. It throws where none stands. */
  cli: (held: Held) => Promise<GitHubCli>;
  /** The workflow runs of each head, asked for where a read found the pull request merged (`run-checks.ts#RunChecks.atMerge`). */
  runs: Pick<RunsKept, "reader">;
  /** Stores a pull request read for the work item (`daemon-pull-request.ts#PullRequestSubject.storeRead`). */
  storeRead: (workItemId: number, read: PullRequest) => void;
  /** Sends every client the lists, after a merge was stored. */
  broadcastInbox: () => void;
  now: () => number;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
}

/** The branch a pull request is about to be opened of: the head sent, by its id, the names the remote may hold its merged pull requests under, the one the head was pushed to first, the name its upstream still gives though the clone pruned that name's remote-tracking branch, or null where it gives none (`pruned`), and the branch the pull request would merge into, as GitHub names it, or null where the work item has no base branch (`base`). */
export interface SentBranch {
  head: string;
  names: readonly string[];
  pruned: PrunedName | null;
  base: string | null;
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
   * What is asked right before a pull request is opened for the work item:
   * the stored one (`storedUnmerged`), and then, whether or not one is stored,
   * the merged pull requests of the branch's names into the branch the new one
   * would merge into (`merged-of-branch.ts#mergedOfBranch`), since a person can open one and
   * merge it while the daemon looks for none. The one that is the branch's own
   * is read by its address and stored (`readFound`). It throws, with the
   * second half of a sentence, where either merged, where a list or a read
   * failed, where the daemon no longer keeps the work item, and where the
   * daemon closed, so the caller opens none.
   */
  async beforeCreate(workItemId: number, sent: SentBranch): Promise<void> {
    await this.storedUnmerged(workItemId);
    const held = this.uses.store.workItem(workItemId);
    if (held === undefined) throw new Error("the daemon no longer keeps the work item");
    const { worktree, baseCommit, createdAt, pullRequest } = held.item;
    let found: Awaited<ReturnType<typeof mergedOfBranch>>;
    try {
      found = await mergedOfBranch({ cli: await this.uses.cli(held), worktree, names: sent.names, pruned: sent.pruned, head: sent.head, start: baseCommit, made: createdAt, base: sent.base });
    } catch (error) {
      throw new Error(`Owlery could not tell whether a pull request of the branch merged already, so it opens none: ${whyOf(error)}`);
    }
    if (this.uses.isClosed()) throw new Error("the daemon closed");
    if (found === null) return;
    const began = pullRequest?.url;
    try {
      const stored = await this.readFound(held, found.url, () => {
        const item = this.uses.store.workItem(workItemId)?.item;
        return item?.archivedAt === null && item.pullRequest?.url === began;
      });
      if (stored) this.uses.broadcastInbox();
    } catch (error) {
      throw new Error(`the branch's pull request ${mergedSays(found)} and was not read, so Owlery opens no other: ${whyOf(error)}`);
    }
    if (this.uses.isClosed()) throw new Error("the daemon closed");
    throw new Error(`the branch's pull request ${mergedSays(found)}, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand`);
  }

  /**
   * The read of the stored pull request right before one is opened
   * (`read`). Where the work item stores none, it asks nothing. It throws,
   * with the second half of a sentence, where the stored one merged, where it
   * could not be read, and where the daemon closed. Where the work item
   * stores a pull request of another address once GitHub answered, as one the
   * look found, it reads that one too.
   */
  private async storedUnmerged(workItemId: number): Promise<void> {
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
    if (merged) throw new Error(`the work item's pull request ${mergedSays(merged)}, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand`);
    if (now !== null && now.url !== stored.url) await this.storedUnmerged(workItemId);
  }

  /** The pull request the work item stores now, or null where it stores none or the daemon no longer keeps the work item. */
  private stored(workItemId: number): PullRequest | null {
    return this.uses.store.workItem(workItemId)?.item.pullRequest ?? null;
  }

  /**
   * Reads the pull request the work item stores, open or closed, from GitHub
   * by its address (`github.ts#viewPullRequest`), and gives it as read. It
   * asks nothing, and gives what is stored, where the work item stores none or
   * a merged one, and where the daemon closed. Of one merged it also asks how
   * often the workflows ran again at its head (`run-checks.ts#RunChecks.atMerge`),
   * whose call may fail with nothing thrown. A read that gives it merged is
   * stored, with the commit last sent as it stands, and the lists are sent,
   * unless the daemon closed, or the work item was archived, deleted or
   * stores another pull request or a merged one by then. It throws where the
   * call fails or its answer does not read.
   */
  private async read(workItemId: number): Promise<PullRequest | null> {
    const held = this.uses.store.workItem(workItemId);
    const stored = held?.item.pullRequest ?? null;
    if (held === undefined || stored === null || stored.state === "merged" || this.uses.isClosed()) return stored;
    const cli = await this.uses.cli(held);
    const { inspected: _, ...viewed } = await this.uses.runs.reader(cli, workItemId).atMerge(await viewPullRequest(cli, stored.url, (base) => baseTestRunner(held.item, base)));
    const read: PullRequest = { ...viewed, pushed: stored.pushed, readAt: this.uses.now(), failure: null };
    const item = this.uses.store.workItem(workItemId)?.item;
    const current = item?.pullRequest;
    if (read.state !== "merged" || this.uses.isClosed() || item?.archivedAt !== null || current?.url !== stored.url || current.state === "merged") return read;
    this.uses.storeRead(workItemId, { ...read, pushed: current.pushed });
    this.uses.broadcastInbox();
    return read;
  }

  /**
   * Reads and stores the merged pull request at the address that the look
   * found for a work item that is not archived, and answers whether it stored
   * it (`readFound`): the look's turn sends the lists after one was. It asks
   * nothing where `stands` does not hold, as where the work item left the
   * look. It throws nothing: where the read fails, the log says why unless the
   * daemon closed, and nothing is stored.
   */
  async adopt(held: Held, url: string, stands: () => boolean): Promise<boolean> {
    if (!stands()) return false;
    try {
      return await this.readFound(held, url, stands);
    } catch (error) {
      if (!this.uses.isClosed()) console.error(`the merged pull request of work item ${String(held.item.id)} was not read: ${whyOf(error)}`);
      return false;
    }
  }

  /**
   * Reads the merged pull request at the address, which a list found of the
   * work item's branch, from GitHub, with how often the workflows ran again at
   * its head as `read` asks it, stores it with the work item, and answers
   * whether it did. The commit pushed is the empty string, as the look stores one
   * Owlery sent nothing to, and the stored one's where that is at the same
   * address. It stores nothing where, by then, the daemon closed, the work
   * item was deleted or stores a merged pull request, or `stands`, which says
   * whether the work item is as it was when the list was asked, does not hold.
   * It throws where the call fails, its answer does not read or gives a pull
   * request that is not merged.
   */
  private async readFound(held: Held, url: string, stands: () => boolean): Promise<boolean> {
    const { id } = held.item;
    const cli = await this.uses.cli(held);
    const { inspected: _, ...viewed } = await this.uses.runs.reader(cli, id).atMerge(await viewPullRequest(cli, url, (base) => baseTestRunner(held.item, base)));
    if (viewed.state !== "merged") throw new Error(`gh pr view gave it ${viewed.state}`);
    const item = this.uses.store.workItem(id)?.item;
    const current = item?.pullRequest;
    if (this.uses.isClosed() || item === undefined || current?.state === "merged" || !stands()) return false;
    this.uses.storeRead(id, { ...viewed, pushed: current?.url === url ? current.pushed : "", readAt: this.uses.now(), failure: null });
    return true;
  }
}

/** A merged pull request by its number and the branch it merged into, which a store an earlier build wrote may not give: the work item's own can have merged elsewhere than its base, and a person who reads why Owlery opens no other then reads where it went (#1953). */
const mergedSays = ({ number, base }: Pick<PullRequest, "number" | "base">): string => `#${String(number)} merged${base === undefined ? "" : ` into \`${base}\``}`;

/** Why a read failed, with no full stop. */
const whyOf = (error: unknown): string => (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
