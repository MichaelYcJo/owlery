// The reads of what GitHub gives of a failed check, one subject of the daemon:
// which failed-check events of a pull request stand after a read
// (`check-failures.ts`) and which of them owe a read of their output, the
// reads at most a few at once, each through the person's `gh`
// (`check-output.ts#readCheckOutput`), the store of what each gave with its
// text in the run folder, and the answers from those texts. The watch's subject
// (`daemon-pull-request.ts#PullRequestSubject`) makes it, has it judge the
// failures of each read before the store and settle them after it, and starts
// the reads owed at its turn's end; the root reaches it through that subject
// alone.
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { FailedCheck, PullRequest, PullRequestCheck } from "../shared/protocol-github";
import { eventKey, failuresAfter, sameEvent, withFailures, withOutput } from "./check-failures";
import { type CheckOutputRead, type HandedFailure, KeptOutputs, checkOutputAnswer, handedFailure, readCheckOutput } from "./check-output";
import { type GitHubCli, ghCall } from "./github";
import type { RepositoryStore, StoredRepository, StoredWorkItem } from "./repositories";
import type { RunsKept } from "./run-checks";

/** The failed-check events a read owes a read of the output of, and the machine's clock they were judged at. */
export interface OwedOutputs {
  events: readonly FailedCheck[];
  clock: number;
}

/** The state of the daemon the reads of outputs read and write that other subjects share, and the acts they call, each by name. */
export interface CheckOutputUses {
  /** The repositories and their work items, whose pull request holds the events. */
  store: Pick<RepositoryStore, "workItem" | "setWorkItem">;
  /** The person's `gh` for a work item as the watch asks it, whose calls the daemon's close ends. */
  cli: (held: { repository: StoredRepository; item: StoredWorkItem }) => Promise<GitHubCli>;
  /** How long an output whose read did not succeed waits before it is owed again (`prRestPollMs`). */
  restMs: () => number;
  /** The workflow runs GitHub last gave of each pull request's head (`run-checks.ts#RunsKept`). */
  runs: Pick<RunsKept, "at">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
}

export class CheckOutputSubject {
  // The texts of the failed-check events, in the run folder, or in memory for a daemon given none.
  private readonly outputs: KeptOutputs;
  // When this daemon last began a read of each event's output, on the machine's clock, by the work item's id and the event's name, head, address and start (`check-failures.ts#eventKey`), so a read that did not succeed is tried again only once `prRestPollMs` has passed.
  private readonly outputTries = new Map<number, Map<string, number>>();
  // The outputs the turns' reads owe whose read has not started, keyed as `outputReads` is, in the order each was first owed, with the machine's clock it was judged owed at, which are read a few at once (`readOutputs`). An output owed again while it waits keeps its place and takes the newer event and clock, so it is read once.
  private readonly owedOutputs = new Map<string, { workItemId: number; event: FailedCheck; clock: number }>();
  // The reads of outputs under way, by the work item's id and the event's name, head, address and start (`check-failures.ts#eventKey`), which no turn waits for and the close does (`reading`).
  private readonly outputReads = new Map<string, Promise<void>>();

  constructor(runDir: string | undefined, private readonly uses: CheckOutputUses) {
    this.outputs = new KeptOutputs(runDir);
  }

  /** The read with the failed-check events that stand after it, given those the work item stored, and those of them that owe a read of their output (`check-failures.ts#failuresAfter`) with the machine's clock they were judged at, a new event's `since` being the read's time. `ofRuns` names the checks of the read that are workflow runs, whose failure has no text (`run-checks.ts`), and `runs` what GitHub last gave of its head's. */
  judgeFailures(workItemId: number, stored: readonly FailedCheck[] | undefined, read: PullRequest, ofRuns: readonly PullRequestCheck[]): { read: PullRequest; owed: OwedOutputs } {
    const tries = this.outputTries.get(workItemId);
    const clock = Date.now();
    const { events, owed } = failuresAfter(read, stored, { at: read.readAt, clock, restMs: this.uses.restMs(), tried: (event) => tries?.get(eventKey(event)), ofRuns, ofHead: this.uses.runs.at(workItemId, read.head) ?? [] });
    return { read: withFailures(read, events), owed: { events: owed, clock } };
  }

  /**
   * After the store of a read: removes the text kept of each event of the
   * work item that does not stand with its output `kept`
   * (`check-output.ts#KeptOutputs.keepOnly`), as one that cleared, one of an
   * earlier run of a check a later run's event replaced, and one of a pull
   * request a stage or the press that opens a pull request replaced, and forgets its tries; and notes each output owed, with the
   * clock it was judged owed at, for its read (`readOutputs`), once: an
   * output that already waits for its read keeps its place.
   */
  settleFailures(workItemId: number, standing: readonly FailedCheck[], owed: OwedOutputs): void {
    // The text of an event whose output is not `kept` goes too: the file of a later run of a check at the same head is named as the earlier run's was, and holds the earlier run's text until it goes here.
    this.outputs.keepOnly(workItemId, standing.filter((event) => event.output === "kept"));
    const kept = new Set(standing.map(eventKey));
    const tries = this.outputTries.get(workItemId);
    for (const file of tries?.keys() ?? []) if (!kept.has(file)) tries?.delete(file);
    if (tries?.size === 0) this.outputTries.delete(workItemId);
    for (const event of owed.events) this.owedOutputs.set(JSON.stringify([workItemId, eventKey(event)]), { workItemId, event, clock: owed.clock });
  }

  /**
   * Starts a read of each output the turns' reads owe (`readOutput`), in the
   * order each was first owed, while fewer than 4 reads run, and notes for
   * each a try at the clock it was last judged owed at, which comes before
   * the next read of its pull request is due, so a read that does not succeed
   * is owed again at the first read `prRestPollMs` after it. An output whose
   * read is under way already is not read twice, and an output whose event no
   * longer stands unread in the stored pull request is not read: one a later
   * read cleared, one a store replaced with its pull request, one whose
   * output a read already gave, and one of a work item removed. The outputs
   * left wait for a read to end, which starts the next. A daemon that closed
   * starts none. Each read that changed the stored pull request sends every
   * client the lists.
   */
  readOutputs(): void {
    // A read makes up to three calls of gh in a row, and a turn's reads owe up to `pull-request-checks.ts#CHECKS_KEPT` outputs of each pull request they read. Unbounded, they could ask GitHub more than the 100 requests at once its secondary limit allows, beside the watch's own reads, each through a process of gh that holds tens of megabytes.
    const atOnce = 4;
    for (const [key, { workItemId, event, clock }] of this.owedOutputs) {
      if (this.uses.isClosed() || this.outputReads.size >= atOnce) return;
      this.owedOutputs.delete(key);
      const stands = this.uses.store.workItem(workItemId)?.item.pullRequest?.failedChecks?.some((each) => sameEvent(each, event) && each.output === "unread") === true;
      if (!stands || this.outputReads.has(key)) continue;
      const tries = this.outputTries.get(workItemId) ?? new Map<string, number>();
      tries.set(eventKey(event), clock);
      this.outputTries.set(workItemId, tries);
      const reading = this.readOutput(workItemId, event).then((changed) => {
        if (changed) this.uses.broadcastInbox();
      });
      this.outputReads.set(
        key,
        reading.finally(() => {
          this.outputReads.delete(key);
          this.readOutputs();
        }),
      );
    }
  }

  /**
   * Reads what GitHub gives of an event's failure through the person's `gh`
   * (`check-output.ts#readCheckOutput`), with calls the daemon's close ends,
   * keeps its text in the run folder, and stores the event's output as `kept`,
   * or as `none` where GitHub gave no text, with the title of the check run the
   * read matched in the same write (`FailedCheck.title`). Where a call fails, passes its time
   * limit or is ended by the close, or the text's write fails, which the log
   * says, the event stays `unread` and nothing is kept, and a later read of the
   * pull request owes the output again once `prRestPollMs` has passed since
   * the read that owed this one (`readOutputs`). Where the event no longer
   * stands unread once `gh` has answered, as after a later read cleared it,
   * nothing is kept. The close waits for the read (`reading`), so a text kept
   * after the close began is written before it ends. It answers whether the
   * stored pull request changed.
   */
  private async readOutput(workItemId: number, event: FailedCheck): Promise<boolean> {
    const held = this.uses.store.workItem(workItemId);
    const url = held?.item.pullRequest?.url;
    if (held === undefined || url === undefined) return false;
    let read: CheckOutputRead;
    try {
      const cli = await this.uses.cli(held);
      read = await readCheckOutput((group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd), url, event);
    } catch (error) {
      console.error(`the output of the failed check "${event.name}" of work item ${String(workItemId)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
    const pullRequest = withOutput(this.uses.store.workItem(workItemId)?.item.pullRequest, event, read.text === "" ? "none" : "kept", read.title);
    if (pullRequest === null || this.outputs.keep(workItemId, event, read.text) === null) return false;
    return this.uses.store.setWorkItem(workItemId, { pullRequest }) === true;
  }

  /** The reads of outputs under way, which the daemon's close waits for (`daemon-pull-request.ts#PullRequestSubject.watching`). */
  get reading(): readonly Promise<void>[] {
    return [...this.outputReads.values()];
  }

  /** The answer to a client's `readCheckOutput` (`check-output.ts#checkOutputAnswer`), from the work item's stored pull request and the text kept of its event. */
  answer(message: Extract<ClientMessage, { type: "readCheckOutput" }>): ServerMessage {
    const held = this.uses.store.workItem(message.workItemId);
    return checkOutputAnswer(message, held === undefined ? undefined : held.item.pullRequest, (event) => this.outputs.read(message.workItemId, event));
  }

  /** What the daemon holds of the failure of a check the batch `batch` of the work item handed at the head given (`check-output.ts#handedFailure`). */
  handed(workItemId: number, check: { name: string; head: string }, batch: number): HandedFailure {
    return handedFailure(this.uses.store.workItem(workItemId)?.item.pullRequest, check, batch, (event) => this.outputs.read(workItemId, event));
  }

  /** Removes every text kept of a work item's failed checks, and its tries. */
  drop(workItemId: number): void {
    this.outputs.drop(workItemId);
    this.outputTries.delete(workItemId);
  }
}
