// What a delegated merge held on its base's tip owes (`frame/design.md` H2 of
// #683), from values alone: whether the daemon merges the base into the work
// item's branch now, or which sentence the pull request carries in `held`.
// The daemon's subject that reads the values and acts on the answer is
// `daemon-bring-up.ts`; the test of the merge is `merge-tree.ts`.
import type { MergeTest } from "./merge-tree";

/**
 * What the daemon read for a merge held on its base's tip: `base`, the base
 * as GitHub names it; `tipSays`, the tip's sentence (`base-tip.ts#baseTipOf`);
 * `local`, whether the work item's base is a branch of the clone, which
 * Owlery does not move; `fetchFailed`, git's reason where the fetch of a
 * remote's base failed, or null; `lacks`, whether the clone's ref of the base
 * holds a commit the branch's head lacks; and `test`, what the test of the
 * merge of that commit into the head answered (`merge-tree.ts#testMerge`), or
 * null where the daemon did not ask it, since one of the others already
 * answers.
 */
export interface TipReads {
  base: string;
  tipSays: string;
  local: boolean;
  fetchFailed: string | null;
  lacks: boolean;
  test: MergeTest | null;
}

/** What a merge held on the base's tip owes: the merge of the base into the branch, or none; and the sentence the pull request carries in `held` meanwhile. */
export type BringUp = { merges: boolean; held: string };

/** The sentence of a merge of the base git cannot make alone, naming the base and each path in conflict (H2's second case). */
export function conflictSays(base: string, paths: readonly string[]): string {
  const at = paths.length === 0 ? "" : ` at ${paths.map((path) => `\`${path}\``).join(", ")}`;
  return `Git cannot merge ${base} into the branch alone, as it stops in conflict${at}, so Owlery merged nothing and the merge of the base is yours.`;
}

/** The sentence of a test of the merge git gave no answer to, with git's line (H2's third case). */
export function untestedSays(base: string, why: string): string {
  return `Owlery could not test whether git can merge ${base} into the branch, so it merged nothing: ${why.replace(/\.+$/u, "")}.`;
}

/** The sentence after the tip's where the work item's base is a branch of the clone (H2's fourth case). */
export function localBaseSays(base: string): string {
  return `The work item's base ${base} is a branch of this clone, which Owlery does not move, so Owlery merges nothing into the branch.`;
}

/** The sentence after the tip's where the fetch of the base failed, with git's reason (H2's fourth case). */
export function fetchFailedSays(base: string, why: string): string {
  return `Owlery merges nothing into the branch, since its fetch of ${base} failed: ${why.replace(/\.+$/u, "")}.`;
}

/**
 * What a merge held on the base's tip owes, the first case that holds in the
 * order of H2: git cannot merge the base, with the paths in conflict; the test
 * gave no answer; the base is a local branch, or its fetch failed, each after
 * the tip's sentence; the clone's ref of the base holds no commit the head
 * lacks, with the tip's sentence alone; and otherwise the merge, with the
 * tip's sentence until it is made. Where the test was not asked and none of
 * the others holds, nothing is merged.
 */
export function bringUpOf(reads: TipReads): BringUp {
  const { base, tipSays, test } = reads;
  if (test?.merges === false) return { merges: false, held: conflictSays(base, test.paths) };
  if (test?.merges === null) return { merges: false, held: untestedSays(base, test.why) };
  if (reads.local) return { merges: false, held: `${tipSays} ${localBaseSays(base)}` };
  if (reads.fetchFailed !== null) return { merges: false, held: `${tipSays} ${fetchFailedSays(base, reads.fetchFailed)}` };
  return { merges: reads.lacks && test?.merges === true, held: tipSays };
}
