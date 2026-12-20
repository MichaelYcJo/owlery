// The listing of a base (`frame/design.md` H1 of #684): of the cleared pull
// requests whose merge Owlery is given into one base, the order of merges
// that leaves the fewest merges of the base that git cannot make alone, how
// many it leaves, which candidates those are and at which paths, and how many
// the order they were made in leaves. A candidate needs a merge git cannot
// make alone exactly where git cannot merge the base's commit into its head,
// or where it conflicts with a candidate merged before it, so the order puts
// first the largest set of candidates of which no two conflict. It asks git
// through the acts it is given (`ListingAsks`), one after the other, and
// stops at the first that gives no answer. It reads no store and keeps
// nothing.
import type { MergeTest } from "./merge-tree";
import { mergeOrder } from "./merge-turns";

/** A candidate of a base: its work item's id, by which the lowest was made first (`merge-turns.ts#mergeOrder`), and its branch's head. */
export interface ListingCandidate {
  id: number;
  head: string;
}

/** The acts of git the listing asks, each of two commits. */
export interface ListingAsks {
  /** Whether the commit `holder` holds the commit `held`; it throws git's words where git could not say (`commit-reads.ts#holdsCommit`). */
  holds: (holder: string, held: string) => Promise<boolean>;
  /** Whether git can merge `commit` into `into` with no conflict (`merge-tree.ts#testMerge`). */
  merges: (into: string, commit: string) => Promise<MergeTest>;
}

/** A candidate the order leaves a merge git cannot make alone, with each path git named in conflict, once: with the base's commit, where git cannot merge it into the candidate's head, and with each candidate before it in the order. */
export interface ByHand<T extends ListingCandidate> {
  candidate: T;
  paths: string[];
}

/**
 * The listing: the order, the number of merges git cannot make alone it
 * leaves, the candidates it leaves one, in the order, and the number the
 * order the candidates were made in leaves; or, where a test gave no answer,
 * no order and why.
 */
export type Listing<T extends ListingCandidate> = { order: T[]; leaves: number; byHand: ByHand<T>[]; madeOrderLeaves: number } | { order: null; why: string };

/** The paths of a test that git could not merge, or none for one it could. */
function conflictPaths(test: MergeTest): string[] {
  return test.merges === false ? test.paths : [];
}

/**
 * The largest set of the candidates, given in the order they were made, of
 * which no two conflict, in that order, and of several such sets the one that
 * holds the candidate made earlier at the first place where they differ: each
 * set is reached with an earlier candidate taken before it is reached without
 * it, and only a larger set replaces the one reached first.
 */
function firstSet<T>(made: readonly T[], conflicts: (one: T, other: T) => boolean): Set<T> {
  let best: T[] = [];
  const taken: T[] = [];
  const reach = (at: number): void => {
    // A set that cannot grow past the best one reached cannot replace it.
    if (taken.length + (made.length - at) <= best.length) return;
    const next = made[at];
    if (next === undefined) {
      best = [...taken];
      return;
    }
    if (taken.every((member) => !conflicts(member, next))) {
      taken.push(next);
      reach(at + 1);
      taken.pop();
    }
    reach(at + 1);
  };
  reach(0);
  return new Set(best);
}

/**
 * The listing of the candidates of one base whose commit is `commit`, as
 * H1 states it. For each candidate, in the order they were made, whose head
 * does not hold the commit, it asks whether git can merge the commit into the
 * head; a candidate git cannot merge it into needs a merge git cannot make
 * alone in every order and stands in no first set. Then, for each two
 * candidates, the one made earlier first, it asks whether git can merge the
 * later's head into the earlier's. The first set is chosen among the
 * candidates git can merge the commit into, or whose heads hold it, and every
 * answer counts toward the order they were made in and names the paths of the
 * later candidate in the order. Fewer than two candidates ask nothing and
 * leave nothing. A test that gives no answer, or a read of whether a head holds the commit
 * that throws, ends the listing there with its reason, and nothing is asked
 * after it.
 */
export async function listingOf<T extends ListingCandidate>(candidates: readonly T[], commit: string, asks: ListingAsks): Promise<Listing<T>> {
  const made = mergeOrder(candidates, (candidate) => candidate.id);
  if (made.length < 2) return { order: made, leaves: 0, byHand: [], madeOrderLeaves: 0 };
  // The paths git named in conflict with the base's commit, for each candidate git cannot merge it into.
  const withBase = new Map<T, string[]>();
  // The candidates git can merge the base's commit into, or whose heads hold it, in the order they were made: those the first set is chosen among.
  const paired: T[] = [];
  // The paths each two candidates conflict at, the earlier first, empty where git can merge them.
  const clash = new Map<T, Map<T, string[]>>();
  try {
    for (const candidate of made) {
      if (await asks.holds(candidate.head, commit)) {
        paired.push(candidate);
        continue;
      }
      const test = await asks.merges(candidate.head, commit);
      if (test.merges === null) return { order: null, why: test.why };
      if (test.merges) paired.push(candidate);
      else withBase.set(candidate, test.paths);
    }
    for (const [at, earlier] of made.entries()) {
      const tested = new Map<T, string[]>();
      clash.set(earlier, tested);
      for (const later of made.slice(at + 1)) {
        const test = await asks.merges(earlier.head, later.head);
        if (test.merges === null) return { order: null, why: test.why };
        tested.set(later, conflictPaths(test));
      }
    }
  } catch (error) {
    return { order: null, why: error instanceof Error ? error.message : String(error) };
  }
  const between = (one: T, other: T): string[] => clash.get(one)?.get(other) ?? clash.get(other)?.get(one) ?? [];
  const first = firstSet(paired, (one, other) => between(one, other).length > 0);
  const order = [...first, ...made.filter((candidate) => !first.has(candidate))];
  const byHand = order.flatMap((candidate, at): ByHand<T>[] => {
    if (first.has(candidate)) return [];
    const before = order.slice(0, at).flatMap((one) => between(one, candidate));
    return [{ candidate, paths: [...new Set([...(withBase.get(candidate) ?? []), ...before])] }];
  });
  const madeOrderLeaves = made.filter((candidate, at) => withBase.has(candidate) || made.slice(0, at).some((before) => between(before, candidate).length > 0)).length;
  return { order, leaves: byHand.length, byHand, madeOrderLeaves };
}
