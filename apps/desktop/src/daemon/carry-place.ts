// Where a carry to an issue is made (issue #1842): the folder its
// record is read and committed in, the branch that folder must stand on, the
// trailer of the commit, what holds the carry there, and the turn it waits
// for. A message that names no work item is carried in its repository's main
// checkout, in the queue of that checkout's changes, on whichever branch it
// stands, with the settle's trailer (issue #139), and so is each carry of a row
// that is no decision (issue #2023). A message that names one is
// carried in that work item's worktree, for a reversal the merged commit does
// not hold: no settle reads the branch such a reversal is committed on.
//
// A carry in a worktree takes the turn of that worktree's commits, inside it
// the order a person's word is written in, so no word is written into the
// record between the carry's read and its commit. It waits in no other queue,
// so a delete of the work item can run meanwhile, and the commit then fails.
// This module calls no `gh` and writes nothing in a checkout:
// `decision-carry-checkout.ts` reads the checkout and commits, and
// `daemon-carry.ts` keeps the order of the carries and their answers.
import { basename } from "node:path";
import type { CarryOf } from "../shared/protocol-carry";
import { ROUTING_TRAILER } from "./chain/record-names";
import type { QueueChange } from "./change-queue";
import type { RecordSubject } from "./daemon-record";
import type { InWorktree } from "./decision-carry-checkout";
import { handHeldWhy, sentenceOf } from "./hand-git-act";
import type { LateReversalsSubject } from "./late-reversals";
import { directoryFromTop } from "./record-source";
import type { Held, RepositoryStore } from "./repositories";
import type { WhatRuns } from "./word-tries";
import { whyNoCommit } from "./worktree-stands";

/** Where a carry is made: the folder, and what a work item's worktree adds, or null for a repository's main checkout. */
export interface CarryPlace {
  folder: string;
  worktree: InWorktree | null;
}

/** What a message of a carry names its place by, each as a client of any build sent it: the repository, and the work item whose worktree it is made in, which a carry in the main checkout leaves out. */
export interface PlaceNamed {
  id: number;
  workItemId?: unknown;
}

/** The state of the daemon the places read, and the acts of other subjects they call, each by name. */
export interface CarryPlacesUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "repository" | "workItem">;
  /** Reads what the merged commit of a work item holds of its record. */
  lateReversals: Pick<LateReversalsSubject, "atMerge" | "holds">;
  /** Why nothing runs in a work item now, or null where something can (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: (workItemId: number) => string | null;
  /** What runs in a work item (`daemon-work-items.ts#WorkItemsSubject.whatRuns`). */
  whatRuns: (item: Held["item"]) => WhatRuns;
  /** Queues a step behind the creations, the renames of a branch and the deletes, which change the main checkout too. */
  queueChange: QueueChange;
  /** Runs an act in the turn of a worktree's commits and, where `stagesRecord`, in the order a person's word is written in (`daemon-word.ts#WordSubject.inWorktree`). */
  inWorktree: (worktree: string, act: () => Promise<void>, stagesRecord: boolean) => Promise<void>;
  /** Reads a work item's record again for the lists. */
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  /** Sends every client the lists. */
  broadcastInbox: () => void;
}

export class CarryPlaces {
  constructor(private readonly uses: CarryPlacesUses) {}

  /** Runs a carry in the turn of its place, and gives the promise of its end. One that names a work item the store does not hold has no turn to wait for, and `of` refuses it. A step of the queue does not start after the daemon's close, and one of a worktree's turn does, so the carry itself reads whether the daemon closed. */
  turn({ id, workItemId }: PlaceNamed, carry: () => Promise<void>): Promise<void> {
    if (workItemId === undefined) return this.uses.queueChange({ repository: id }, carry);
    const held = typeof workItemId === "number" ? this.uses.store.workItem(workItemId) : undefined;
    return held === undefined ? carry() : this.uses.inWorktree(held.item.worktree, carry, true);
  }

  /**
   * The place of a carry. For a work item's worktree it throws one sentence,
   * with no `gh` called, for the first of these that holds: the message carries
   * a row and no decision, since the settle that row keeps a directory at reads
   * the main checkout; it names no work item of the repository; the work item has no branch; its stored
   * pull request does not read merged; nothing runs in it, as where it is
   * archived or its folder is gone; the directory is not its own, where the
   * reason is the branch the worktree stands on where that is another one;
   * and the merged commit holds the reversal, in the same words where it still
   * stands (`late-reversals.ts#LateReversalsSubject.holds`), since a settle
   * reads that one. A decision that is late no more, or never was reversed, is
   * `decision-carry-checkout.ts`'s to refuse.
   */
  async of({ id, workItemId }: PlaceNamed, { directory, decision }: { directory: string } & CarryOf): Promise<CarryPlace> {
    const repository = this.uses.store.repository(id);
    if (!repository) throw new Error(`no repository ${String(id)}`);
    if (workItemId === undefined) return { folder: repository.folder, worktree: null };
    if (decision === undefined) throw new Error("A row that keeps a directory is carried in the repository's main checkout, so its carry names no work item.");
    const held = typeof workItemId === "number" ? this.uses.store.workItem(workItemId) : undefined;
    if (held?.repository.id !== id) throw new Error(`The repository ${String(id)} holds no work item ${String(workItemId)}.`);
    const { item } = held;
    const { branch, worktree } = item;
    if (branch === null) throw new Error("The work item has no branch yet, so the commit of a carry has no branch to land on.");
    if (item.pullRequest?.state !== "merged") throw new Error("The work item's pull request does not read merged, and a decision is carried from its worktree only once it does.");
    const gone = this.uses.whyNoRun(item.id);
    if (gone !== null) throw new Error(sentenceOf(gone));
    const own = directoryFromTop(item);
    if (own === null || own !== directory) {
      const why = await whyNoCommit(worktree, branch);
      if (why !== null) throw new Error(sentenceOf(why));
      throw new Error(own === null ? "The work item's worktree holds no directory of its own, so it holds no decision to carry." : `${directory} is not the work item's directory, which is ${own}.`);
    }
    const merged = await this.uses.lateReversals.atMerge(item, own);
    if (this.uses.lateReversals.holds(merged, item.id, decision)) throw new Error("The commit GitHub merged holds this reversal, so a settle of the repository's records reads it. Carry the decision from the settle's dialog.");
    const holds = (): string | null => handHeldWhy(this.uses.whyNoRun(item.id), () => this.uses.whatRuns(item));
    return { folder: worktree, worktree: { branch, trailer: `${ROUTING_TRAILER}: ${basename(own)}`, held: holds, merged: merged.reversed === null ? "unknown" : "without" } };
  }

  /** After a carry's commit in a work item's worktree: reads the record again, from which the work item's late reversals follow, and sends every client the lists. A carry in the main checkout changes no work item's record. */
  carried({ workItemId }: PlaceNamed): void {
    const held = typeof workItemId === "number" ? this.uses.store.workItem(workItemId) : undefined;
    if (held === undefined) return;
    this.uses.record.readRecord(held);
    this.uses.record.flushTimes();
    this.uses.broadcastInbox();
  }
}
