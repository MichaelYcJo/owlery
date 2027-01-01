// The rings of work items that wait for each other, one subject of the daemon
// (#1004, H8 of `frame/design.md`): what the lists say of each work item's ring
// (`WorkItem.ring`), judged by `prerequisite-rings.ts#ringsOf` each time the
// lists are made, from what the daemon holds by then: the issues the plan at
// each branch's head names (`daemon-reads.ts#ReadsSubject.readBranch`), the
// issue of each work item's record, its base, its chain and its pull request.
// So it starts no process, and a ring ends in the lists that carry the merge,
// the archive or the commit that ended it. The root (`daemon.ts#Daemon`)
// builds it once.
//
// A work item whose plan is not known keeps the wait its ring gave before: at
// the daemon's start, where the store holds the ring a person was told of last
// (`repositories.ts#StoredWorkItem.ringTold`), until its branch was read, and
// where git failed at that read. One whose record names no issue keeps the
// ring's. So neither ends a ring, and the same ring is
// told once (`daemon-notices.ts#NoticesSubject`).
import type { Chain } from "../shared/protocol-chain";
import type { BranchFollowSubject } from "./daemon-branch-follow";
import type { RecordRead } from "./daemon-record";
import type { BranchReading } from "./daemon-work-items";
import { type RingItem, ringsOf } from "./prerequisite-rings";
import type { Held, RepositoryStore } from "./repositories";

/** The state of the daemon the rings are read from, each by name. */
export interface RingsUses {
  store: Pick<RepositoryStore, "workItems">;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: ReadonlyMap<number, Pick<BranchReading, "buildAfter">>;
  /** What the lists carry of each work item's record, by the work item's id. */
  recordsRead: ReadonlyMap<number, Pick<RecordRead, "issue">>;
  /** Whether the work item's branch is gone, and not only unread (`daemon-branch-follow.ts#BranchFollowSubject.isGone`). */
  branchFollow: Pick<BranchFollowSubject, "isGone">;
}

/**
 * The issues of the plan a build still waits for. A chain that rests on the
 * hold of that build says which hold it, and the others have passed, as one
 * whose work is in the base though its work item here did not merge. Any other
 * chain that ran a build passed the hold, so it waits for none.
 */
export function stillWaited(named: readonly number[], chain: Pick<Chain, "state" | "waits" | "waitsFor" | "stages"> | null): readonly number[] {
  if (chain?.state === "rested" && chain.waits === "prerequisites") {
    const { waitsFor } = chain;
    return waitsFor === undefined ? named : named.filter((issue) => waitsFor.some((waited) => waited.issue === issue));
  }
  return chain?.stages.some(({ kind }) => kind === "build") ? [] : named;
}

export class RingsSubject {
  /** The ring each work item stood on when the lists were last made, by its id. */
  private held: ReadonlyMap<number, readonly number[]>;

  constructor(private readonly uses: RingsUses) {
    this.held = new Map(uses.store.workItems().flatMap(({ item }) => (item.ringTold === undefined ? [] : [[item.id, item.ringTold] as const])));
  }

  /** The ring each work item stands on now, by its id, which the lists about to be sent carry. */
  now(): ReadonlyMap<number, readonly number[]> {
    this.held = ringsOf(this.uses.store.workItems().map((held) => this.itemOf(held)));
    return this.held;
  }

  private itemOf({ item, repository }: Held): RingItem {
    const { id, baseBranch, chain, pullRequest } = item;
    const [ownBefore = null, waitedBefore] = this.held.get(id) ?? [];
    const reading = this.uses.branches.get(id);
    const read = reading === undefined ? (this.uses.branchFollow.isGone(item) ? [] : null) : reading.buildAfter;
    // The issue a work item was picked from never changes, and a record that could not be read names none.
    const issue = this.uses.recordsRead.get(id)?.issue?.number ?? ownBefore;
    const named = read ?? (waitedBefore === undefined ? [] : [waitedBefore]);
    // A plan that names its own issue does not read, which the hold of its build says.
    const waitsFor = issue === null || named.includes(issue) ? [] : stillWaited(named, chain);
    return { id, repoId: repository.id, issue, baseBranch, archived: item.archivedAt !== null, merged: pullRequest?.state === "merged", waitsFor };
  }
}
