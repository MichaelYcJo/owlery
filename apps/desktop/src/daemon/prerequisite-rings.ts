// The rings of work items that wait for each other (#1004, H8 of
// `frame/design.md`): which work items stand on one, decided from values
// alone, so a ring is named once the plan that closes it is read and not
// first at the step of a build. The hold of a build
// (`prerequisite-hold.ts#prerequisiteHold`) names a ring by the same judgment,
// with the issues GitHub gave as done counted as merged, which the lists do not
// know, so the lists can name a ring its sentence leaves out. It reads no file
// and starts nothing: `daemon-rings.ts` gives it what the daemon holds.
import { sameBase } from "../shared/protocol-release";

/** A work item as the judgment of a ring reads it: its repository, the issue it was picked from, its base, whether it was archived, whether its pull request merged, and the issues its build still waits for by its plan, its own issue never among them. */
export interface RingItem {
  id: number;
  repoId: number;
  issue: number | null;
  baseBranch: string | null;
  archived: boolean;
  merged: boolean;
  waitsFor: readonly number[];
}

/** The issues of a ring of plans the issue given stands on, from it through the issues each is built after back to it, or null where it stands on none. `after` gives the issues the work items of an issue wait for. Where it stands on several, each step takes the issue itself where the work waits for it, and else the lowest issue that leads to it, so a work item that waits for it straight is named on no ring through others, and a plan's order, and a wait that stands on no ring, change no ring. */
function ringOf(issue: number, after: (issue: number) => readonly number[]): number[] | null {
  const seen = new Set<number>();
  const walk = (at: number, path: readonly number[]): number[] | null => {
    for (const next of [...after(at)].sort((a, b) => Number(b === issue) - Number(a === issue) || a - b)) {
      if (next === issue) return [...path];
      if (seen.has(next)) continue;
      seen.add(next);
      const ring = walk(next, [...path, next]);
      if (ring !== null) return ring;
    }
    return null;
  };
  return walk(issue, [issue]);
}

/**
 * The ring each of the work items given stands on, by its id: the issues from
 * its own to the one whose work is built after it. A work item that stands on
 * none is left out, one that only waits for a ring among them.
 *
 * A wait for an issue counts for a ring only where no work item of that issue
 * can still start, by what is given here. It ends once one of them merges, in the same
 * repository and on the same base (`protocol-release.ts#sameBase`), the ones
 * the hold of a build looks an issue up in. So an issue one of whose work
 * items merged, archived since or not, holds nobody, and an issue with a work
 * item that can still start closes no ring. Work done outside Owlery ends a wait
 * too, and it is given here only where the caller marks it merged. An archived work item that did
 * not merge was put away and waits for nothing.
 */
export function ringsOf(items: readonly RingItem[]): Map<number, number[]> {
  const beside = (item: RingItem, issue: number): RingItem[] => items.filter((other) => other.issue === issue && other.repoId === item.repoId && sameBase(other.baseBranch, item.baseBranch));
  let stuck = new Set(items.filter(({ archived, merged, issue, waitsFor }) => !archived && !merged && issue !== null && waitsFor.length > 0));
  /** Whether a wait of the work item for the issue stands on work items that all wait themselves. */
  const holds = (item: RingItem, issue: number): boolean => {
    const its = beside(item, issue);
    const open = its.filter(({ archived }) => !archived);
    return !its.some(({ merged }) => merged) && open.length > 0 && open.every((other) => stuck.has(other));
  };
  // A work item that can start frees those that wait for it alone, so the set shrinks until each that is left waits for another that is left.
  for (;;) {
    const left = new Set([...stuck].filter((item) => item.waitsFor.some((issue) => holds(item, issue))));
    if (left.size === stuck.size) break;
    stuck = left;
  }
  const rings = new Map<number, number[]>();
  for (const item of stuck) {
    if (item.issue === null) continue;
    const held = (one: RingItem): number[] => one.waitsFor.filter((issue) => holds(one, issue));
    const ring = ringOf(item.issue, (issue) => (issue === item.issue ? held(item) : beside(item, issue).filter((other) => stuck.has(other)).flatMap(held)));
    if (ring !== null) rings.set(item.id, ring);
  }
  return rings;
}
