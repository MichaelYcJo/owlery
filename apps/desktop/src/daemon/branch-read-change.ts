// What a new read of a work item's branch changes against what the daemon
// holds of it (`daemon-reads.ts#ReadsSubject.readBranch`): whether how far
// the branch stands from its base branch changed, and whether nothing else
// changed, the count of its commits alone changed while its head stayed,
// the branch is gone, or the facts at its head are read, since its head moved
// or the caller holds none of them. The read calls this module, which starts no process, reads no file
// and holds no state: the reads of git and the writes of what is kept stay
// in the read.
import type { BranchRead } from "./branch-since-base";

/** What the daemon holds of a work item's branch, or what a read of it just gave: its head, the count of its commits after the base commit, and how far it stands from its base branch. */
export interface BranchFacts {
  head: string | null;
  count: number | null;
  distance: BranchRead["distance"];
}

/**
 * What a read changes of the branch beside its distance from the base:
 * `same`, the head and the count both stayed; `count`, the head stayed and
 * the count changed, so the count is kept and the facts at the head stay;
 * `gone`, the read found no head where one was held, so what was read of the branch goes with it; and
 * `moved`, the head is another commit than the one held, or the caller gives
 * none as held, as where it has the facts of the same head read again, so the
 * facts at it are read, and the count read at it is kept only with them.
 */
export type HeadChange = { kind: "same" } | { kind: "count" } | { kind: "gone" } | { kind: "moved"; head: string };

/** What a read of a branch changes: whether its distance from the base changed, which the read keeps and tells every client of, and what changed beside it. */
export interface BranchReadChange {
  distance: boolean;
  head: HeadChange;
}

/**
 * What `read` changes against `held`. The distance is compared by its count
 * ahead and its count behind, so a distance that is none on one side and a
 * count on the other changed, and none on both did not, since the base moves
 * by itself while the head stays. The head is compared first: a head that
 * stayed, none on both sides among it, changes the count or nothing, and a
 * head that is none only where the read gave it is a branch that is gone.
 */
export function branchReadChange(held: BranchFacts, read: BranchFacts): BranchReadChange {
  const distance = read.distance?.ahead !== held.distance?.ahead || read.distance?.behind !== held.distance?.behind;
  if (read.head === held.head) return { distance, head: { kind: read.count === held.count ? "same" : "count" } };
  if (read.head === null) return { distance, head: { kind: "gone" } };
  return { distance, head: { kind: "moved", head: read.head } };
}
