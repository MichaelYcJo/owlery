// The rings of work items that wait for each other, one subject of the daemon
// (#1004, H8 of `frame/design.md`): what the lists say of each work item's ring
// (`WorkItem.ring`), judged by `prerequisite-rings.ts#ringsOf` each time the
// lists are made, from what the daemon holds by then: the issues the plan at
// each branch's head names (`daemon-reads.ts#ReadsSubject.readBranch`), the
// issue of each work item's record, its base, its chain and its pull request.
// So it starts no process, and a ring ends in the lists that carry the merge,
// the archive or the commit that ended it. The hold of a build reads the same
// work items (`items`) and judges them by the same function, and is read again
// once a ring of its repository came or went, so the sentence of a chain that
// waits names a ring where the lists do. It alone asks GitHub: where an issue
// was done outside Owlery, its sentence leaves the ring out while the lists can
// still name it. The root (`daemon.ts#Daemon`) builds it once.
//
// A work item that stood on a ring and whose plan is not known keeps each wait
// the rings gave its issue before: at the daemon's start, where the store holds
// the ring a person was told of last
// (`repositories.ts#StoredWorkItem.ringTold`), until its branch was read, and
// where git failed at that read. One whose record names no issue keeps the
// ring's. So neither ends a ring, and the same ring is told once
// (`daemon-notices.ts#NoticesSubject`), but where the work items of one issue
// did not all stand on one ring: one that stood on a ring then keeps the waits
// of each of them, and one that stood on none keeps none, so a ring can change
// or end until the branches are read, and be told once more.
import type { Chain } from "../shared/protocol-chain";
import { sameBase } from "../shared/protocol-release";
import type { BranchFollowSubject } from "./daemon-branch-follow";
import type { RecordRead } from "./daemon-record";
import type { BranchReading } from "./daemon-work-items";
import { type RingItem, ringsOf } from "./prerequisite-rings";
import type { Held, RepositoryStore } from "./repositories";

/** The state of the daemon the rings are read from, each by name. */
export interface RingsUses {
  store: Pick<RepositoryStore, "workItems">;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: ReadonlyMap<number, Pick<BranchReading, "buildAfter" | "roles">>;
  /** What the lists carry of each work item's record, by the work item's id. */
  recordsRead: ReadonlyMap<number, Pick<RecordRead, "issue">>;
  /** Whether the work item's branch is gone, and not only unread (`daemon-branch-follow.ts#BranchFollowSubject.isGone`). */
  branchFollow: Pick<BranchFollowSubject, "isGone">;
  /** Has the hold of a repository's chains that wait for other work read again, where a ring of it came or went (`daemon-prerequisites.ts#PrerequisitesSubject.readAgain`). */
  moved: (repositoryId: number) => void;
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
    const before = this.held;
    this.held = ringsOf(this.items());
    const moved = this.uses.store.workItems().filter(({ item: { id } }) => before.get(id)?.join() !== this.held.get(id)?.join());
    for (const id of new Set(moved.map(({ repository }) => repository.id))) this.uses.moved(id);
    return this.held;
  }

  /** Every work item as the rings are judged by it (`prerequisite-rings.ts#ringsOf`). The hold of a build gives the work item it reads, with the issues its plan names at the head it read, which then stand for what was read of its branch. */
  items(reads?: { id: number; named: readonly number[] }): RingItem[] {
    const all = this.uses.store.workItems();
    return all.map((held) => this.itemOf(held, all, held.item.id === reads?.id ? reads.named : undefined));
  }

  private itemOf(held: Held, all: readonly Held[], named?: readonly number[]): RingItem {
    const { item, repository } = held;
    const { id, baseBranch, chain, pullRequest } = item;
    const reading = this.uses.branches.get(id);
    const read = reading === undefined ? (this.uses.branchFollow.isGone(item) ? [] : null) : reading.buildAfter;
    // The issue a work item was picked from never changes, and a record that could not be read names none.
    const issue = this.uses.recordsRead.get(id)?.issue?.number ?? this.held.get(id)?.[0] ?? null;
    const waits = named ?? stillWaited(read ?? this.waitedBefore(held, all), chain);
    // No hold stands before a build the routing gives to the session: the person starts it in a pane at any time.
    const bySession = reading?.roles?.implementation === "the session";
    // A plan that names its own issue does not read, which the hold of its build says.
    const waitsFor = issue === null || bySession || waits.includes(issue) ? [] : waits;
    return { id, repoId: repository.id, issue, baseBranch, archived: item.archivedAt !== null, merged: pullRequest?.state === "merged", waitsFor };
  }

  /** The issues the rings held before have the work item wait for: on each ring of its repository and base that goes through its issue, the issue after it, since a ring of another work item can go through it beside its own. None where it stood on no ring. */
  private waitedBefore({ item, repository }: Held, all: readonly Held[]): number[] {
    const own = this.held.get(item.id)?.[0];
    const beside = own === undefined ? [] : all.filter((other) => other.repository.id === repository.id && sameBase(other.item.baseBranch, item.baseBranch));
    return beside.flatMap((other) => (this.held.get(other.item.id) ?? []).filter((_issue, at, ring) => ring.at(at - 1) === own));
  }
}
