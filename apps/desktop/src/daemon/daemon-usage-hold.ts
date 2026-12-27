// The hold's turn on the usage limit, one subject of the daemon: it reads
// again each chain that rests on its account's usage limit (`Chain.waits`
// `usage`) at that chain's `resumesAt`, at each change of the limit values
// the daemon keeps, of the share a person set (`daemon-machine.ts#MachineSubject.usageHold`)
// and of the account a work item takes, and at the daemon's start, and in a
// turn of each repository, one step of its queue of changes, starts each chain
// of that repository nothing holds any more and writes again each that rests
// on another time or sentence (`usage-hold.ts#heldAgain`), so a start that
// waits in one repository is no part of another's turn; and it answers a
// person's "Start now" (`startPastHold`), whose run reads no hold, nor the run after it where the
// first started no session and rested at the end of its route
// (`usage-hold.ts#pastHoldAfter`). A chain whose start the turn asks and that
// is refused is stored as `chain-restart.ts#refusalStored` gives it, not at
// all where the chain runs, and a press
// refused is answered with why. The
// start refuses where the work item's pull request merged while the chain
// rested (`daemon-chain-start.ts#ChainStartSubject.startResting`), and the
// turn asks it for such a chain in place of writing it again. What holds a chain is read as
// the chain's stage reads it before a stage
// (`daemon-chain-stage.ts#ChainStageSubject.usageHoldOf`). The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`UsageHoldUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Chain } from "../shared/protocol-chain";
import { endingMerge } from "../shared/work-item-reads";
import type { AccountStore } from "./accounts";
import type { QueueChange } from "./change-queue";
import type { ChainStageSubject } from "./daemon-chain-stage";
import type { MachineSubject } from "./daemon-machine";
import type { Held, RepositoryStore } from "./repositories";
import { heldAgain, restsOnLimit } from "./usage-hold";

/** How long after a chain's `resumesAt` the turn reads it again, so the clock the turn reads stands past every reset time the chain waited for. */
export const RESET_SLACK_MS = 1_000;

/** The longest wait a timer of Node.js keeps: a longer one fires at once. A chain that waits longer is read again at that bound, and waits again. */
const LONGEST_WAIT_MS = 2 ** 31 - 1;

/** The sentence of a press of "Start now" on a chain that does not rest on its account's usage limit. */
export const NOT_HELD_SAYS = "The chain does not wait for the usage limit, so there is nothing to start now.";

/** The options of the daemon the hold's turn reads, each as `daemon.ts#DaemonOptions` states it. */
export interface UsageHoldOptions {
  now?: () => number;
}

/** The state of the daemon the hold's turn reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface UsageHoldUses {
  /** The repositories and their work items, whose every write the turn is told of (`RepositoryStore#onWrite`). */
  store: RepositoryStore;
  /** The accounts, whose every write the turn is told of (`AccountStore#onWrite`). */
  accounts: Pick<AccountStore, "onWrite">;
  /** The machine, whose change of the share a person set the turn is told of. */
  machine: Pick<MachineSubject, "onUsageHold">;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Queues a step behind every change of its repository's folders and branches, a chain's start among them. */
  queueChange: QueueChange;
  /** Stores a work item's chain and sends every client the lists that carry it (`daemon-chain-start.ts#ChainStartSubject.chainSet`). */
  chainSet: (workItemId: number, chain: Chain) => void;
  /** Starts a chain that rests on a hold, in the step of the queue that asks, and throws the refusal (`daemon-chain-start.ts#ChainStartSubject.startResting`). */
  startResting: (workItemId: number) => Promise<void>;
  /** Stores the refusal of such a start (`daemon-chain-start.ts#ChainStartSubject.storeRefusal`). */
  storeRefusal: (workItemId: number, start: "usage" | "usage-held", refused: unknown) => void;
  /** What holds a stage of a work item's chain, and the work items whose run a person's "Start now" has read no hold (`daemon-chain-stage.ts#ChainStageSubject`). */
  chainStage: Pick<ChainStageSubject, "usageHoldOf" | "pastHold">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
}

export class UsageHoldSubject {
  // The repositories, by their ids, whose turn is asked for and has not begun, so a change meanwhile asks for no second one.
  private readonly queued = new Set<number>();
  // The timer of the read at the earliest `resumesAt` of the chains that rest on the hold, and the time it reads at.
  private timer: NodeJS.Timeout | undefined;
  private timerAt: number | null = null;
  private readonly store: UsageHoldUses["store"];
  private readonly chains: UsageHoldUses["chains"];
  private readonly isClosed: UsageHoldUses["isClosed"];
  private readonly queueChange: UsageHoldUses["queueChange"];
  private readonly chainSet: UsageHoldUses["chainSet"];
  private readonly startResting: UsageHoldUses["startResting"];
  private readonly storeRefusal: UsageHoldUses["storeRefusal"];
  private readonly chainStage: UsageHoldUses["chainStage"];
  private readonly send: UsageHoldUses["send"];

  constructor(
    private readonly options: UsageHoldOptions,
    uses: UsageHoldUses,
  ) {
    this.store = uses.store;
    this.chains = uses.chains;
    this.isClosed = uses.isClosed;
    this.queueChange = uses.queueChange;
    this.chainSet = uses.chainSet;
    this.startResting = uses.startResting;
    this.storeRefusal = uses.storeRefusal;
    this.chainStage = uses.chainStage;
    this.send = uses.send;
    uses.store.onWrite(() => this.changed());
    uses.accounts.onWrite(() => this.changed());
    uses.machine.onUsageHold(() => this.changed());
    // The daemon's start reads each chain that rested on the hold when the daemon before it ended (S12).
    for (const { repository } of this.resting()) this.turnSoon(repository.id);
  }

  /** The daemon's clock. */
  private now(): number {
    return (this.options.now ?? Date.now)();
  }

  /** The work items that are not archived and whose chain rests on the hold and does not run, in the store's order. */
  private resting(): Held[] {
    return this.store.workItems().filter(({ item }) => restsOnHold(item) && !this.chains.has(item.id));
  }

  /**
   * What a change owes the hold: the timer moved to the earliest `resumesAt`
   * of the chains that rest on it (`arm`), and a turn (`turnSoon`) of each
   * repository where the hold read now owes a chain of it a start or a write
   * (`usage-hold.ts#heldAgain`). The read is the daemon's memory alone, so a
   * write of the store, of the accounts or of the share, and the timer, each
   * ask it, and a write the turn makes owes nothing more.
   */
  private changed(): void {
    if (this.isClosed()) return;
    const resting = this.resting();
    this.arm(resting);
    for (const held of resting) if (held.item.chain !== null && heldAgain(held.item.chain, this.chainStage.usageHoldOf(held)) !== null) this.turnSoon(held.repository.id);
  }

  /** Sets the timer at `RESET_SLACK_MS` after the earliest `resumesAt` of the chains given, where it is not set there already, and clears it where none rests. It does not keep the daemon's process alive. */
  private arm(resting: readonly Held[]): void {
    const times = resting.flatMap(({ item }) => (item.chain?.resumesAt === undefined ? [] : [item.chain.resumesAt]));
    const at = times.length === 0 ? null : Math.min(...times);
    if (at === this.timerAt) return;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.timerAt = at;
    if (at === null) return;
    this.timer = setTimeout(
      () => {
        this.timerAt = null;
        this.changed();
      },
      Math.min(Math.max(0, at - this.now() + RESET_SLACK_MS), LONGEST_WAIT_MS),
    );
    this.timer.unref();
  }

  /** Asks for the hold's turn of one repository (`turn`), where none of it is asked for that has not begun, in a step of its own of that repository's queue of changes, so it reads the store after each change of the repository queued before it. */
  private turnSoon(repositoryId: number): void {
    if (this.queued.has(repositoryId)) return;
    this.queued.add(repositoryId);
    void this.queueChange({ repository: repositoryId }, async () => {
      this.queued.delete(repositoryId);
      await this.turn(repositoryId);
    });
  }

  /**
   * The hold's turn of one repository, in one step of its queue of changes:
   * for each chain of that repository that rests on the hold (`resting`) and
   * still does at its place in the turn, it reads what holds it
   * (`daemon-chain-stage.ts#ChainStageSubject.usageHoldOf`)
   * and does what `usage-hold.ts#heldAgain` owes: it starts the chain, one
   * start after another, or writes it again with the sentence and the time
   * the hold gives. A chain whose work item's pull request merged while it
   * rested is not written again: its start is asked, which refuses it. A
   * start refused is stored as
   * `daemon-chain-start.ts#ChainStartSubject.storeRefusal` does: not at all
   * where the chain runs, as a start again where nothing holds the chain any
   * more, and `stopped` with the refusal's sentence alone where a value still holds
   * it. A daemon that closes ends
   * the turn at its next chain. The timer, one for the chains of every
   * repository, is set again at the turn's end.
   */
  private async turn(repositoryId: number): Promise<void> {
    for (const { item } of this.resting().filter(({ repository }) => repository.id === repositoryId)) {
      if (this.isClosed()) return;
      const held = this.store.workItem(item.id);
      const resting = held?.item.chain;
      // A start, a write of the chain, an archive or a delete earlier in the turn leaves it to what moved it.
      if (held === undefined || !resting || !restsOnHold(held.item) || this.chains.has(item.id)) continue;
      const owed = heldAgain(resting, this.chainStage.usageHoldOf(held));
      if (owed === null) continue;
      // A pull request that merged while the chain rested leaves no step to run, so a read that owes the chain anything stops it, and does not rest it again (S6): the start refuses it.
      if (owed !== "starts" && held.item.pullRequest?.state !== "merged") {
        this.chainSet(item.id, { ...resting, says: owed.says, resumesAt: owed.resumesAt });
        continue;
      }
      try {
        await this.startResting(item.id);
      } catch (error) {
        // A read that still holds the chain did not release it, so the stop says the refusal alone, the merged pull request's sentence (S6), and not that the limit let it go.
        this.storeRefusal(item.id, owed === "starts" ? "usage" : "usage-held", error);
      }
    }
    if (!this.isClosed()) this.arm(this.resting());
  }

  /**
   * Answers a client's `startPastHold`, a person's press of "Start now" in
   * the dialog of a chain that rests on its account's usage limit, through
   * its repository's queue of changes: where the work item's chain rests on the hold and
   * does not run, it starts the chain (`daemon-chain-start.ts#ChainStartSubject.startResting`)
   * with the work item among the chain's stage's `pastHold`, so no stage of
   * the run it starts reads the hold, and the run's end takes it out, or
   * keeps it for the next run (`usage-hold.ts#pastHoldAfter`). It answers `done`
   * once the chain is stored `running`, and an `error` with the sentence,
   * nothing started and nothing written, where the work item's pull request
   * merged (`work-item-reads.ts#endingMerge`, the reading the window draws the
   * place of "Start now" by), where the chain does not rest on
   * the hold (`NOT_HELD_SAYS`) and where the start is refused. A press whose
   * turn comes after the daemon's close is answered with nothing.
   */
  startPastHold(socket: WebSocket, message: Extract<ClientMessage, { type: "startPastHold" }>): void {
    const { requestId, workItemId } = message as { requestId: number; workItemId: unknown };
    this.queueChange({ workItem: workItemId }, async () => {
      if (typeof workItemId !== "number") throw new Error("The press names no work item.");
      const item = this.store.workItem(workItemId)?.item;
      const merged = item?.archivedAt === null ? endingMerge(item) : null;
      if (merged !== null) throw new Error(`The work item's pull request #${String(merged.number)} merged, so no step of its route is left to run.`);
      if (item === undefined || !restsOnHold(item) || this.chains.has(workItemId)) throw new Error(NOT_HELD_SAYS);
      this.chainStage.pastHold.set(workItemId, "press");
      try {
        await this.startResting(workItemId);
      } catch (error) {
        this.chainStage.pastHold.delete(workItemId);
        throw error;
      }
      this.send(socket, { type: "done", requestId });
    }).catch((error: unknown) => this.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }
}

/** Whether a work item is not archived and its chain rests on its account's usage limit. */
function restsOnHold(item: Held["item"]): boolean {
  return item.archivedAt === null && restsOnLimit(item.chain);
}
