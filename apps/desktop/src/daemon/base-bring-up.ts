// What a delegated merge held on its base's tip owes (`frame/design.md` H2 of
// #683), from values alone: whether the daemon merges the base into the work
// item's branch now, or which sentence the pull request carries in `held`;
// and the turn of each base (H4), which one work item holds at a time, whether
// a work item takes it at the end of its pull request stage (H2 of #1081),
// and when its holder has freed it. The daemon's subject that reads the values
// and acts on the answer is `daemon-bring-up.ts`; the test of the merge is
// `merge-tree.ts`.
import type { Chain } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import { OPEN_PULL_REQUEST } from "./chain/pull-request";
import type { MergeTest } from "./merge-tree";

/**
 * What the daemon read for a merge held on its base's tip: `base`, the base
 * as GitHub names it; `tipSays`, the tip's sentence (`base-tip.ts#baseTipOf`);
 * `local`, whether the work item's base is a branch of the clone, which
 * Owlery does not move; `fetchFailed`, git's reason where the fetch of a
 * remote's base failed, or null; `lacks`, whether the clone's ref of the base
 * holds a commit the branch's head lacks; `test`, what the test of the
 * merge of that commit into the head answered (`merge-tree.ts#testMerge`), or
 * null where the daemon did not ask it, since one of the others already
 * answers; `hands`, whether the work item's chain hands a merge git
 * cannot make to its crafter (`daemon-merge-pass.ts#handsMergeAt`), read only
 * where the test found a conflict, and false otherwise; and `rests`, whether
 * the store holds that chain resting on its account's usage limit
 * (`usage-hold.ts#restsOnLimit`).
 */
export interface TipReads {
  base: string;
  tipSays: string;
  local: boolean;
  fetchFailed: string | null;
  lacks: boolean;
  test: MergeTest | null;
  hands: boolean;
  rests: boolean;
}

/** What a merge held on the base's tip owes: the merge of the base into the branch, or none; and the sentence the pull request carries in `held` meanwhile. */
export type BringUp = { merges: boolean; held: string };

/** What the two sentences of a merge of the base git cannot make alone open with, naming the base and each path in conflict, where git names one. */
function stopsInConflict(base: string, paths: readonly string[]): string {
  const at = paths.length === 0 ? "" : ` at ${paths.map((path) => `\`${path}\``).join(", ")}`;
  return `Git cannot merge ${base} into the branch alone, as it stops in conflict${at}`;
}

/** The sentence of a merge of the base git cannot make alone and that is the person's (H2's second case). */
export function conflictSays(base: string, paths: readonly string[]): string {
  return `${stopsInConflict(base, paths)}, so Owlery merged nothing and the merge of the base is yours.`;
}

/** The sentence of a merge of the base git cannot make alone while the chain that hands it to the crafter rests on its account's usage limit (H1 of #1738). It names no time, since the chain's own sentence does. */
export function limitHoldsSays(base: string, paths: readonly string[]): string {
  return `${stopsInConflict(base, paths)}. The merge goes to the work item's crafter once the usage limit its chain waits for lets the chain go on.`;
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

/** The sentence after the tip's where another work item holds the base's turn, naming it by its title (H2's sixth case). */
export function behindSays(base: string, ahead: string): string {
  return `Owlery brings one work item of ${base} up to its tip at a time, so it merges ${base} into this branch after the work item ahead of it, ${ahead}.`;
}

/**
 * What a read of the watch found of the merge of the work item that holds a
 * base's turn (`daemon-pull-request.ts#PullRequestSubject.mergeRead`):
 * `given`, whether the read could judge the merge and found that the routing
 * at the branch's head and the person's choice in the window still give
 * Owlery the merge into that base; and where it did, `cleared`, whether the
 * inspection is cleared at the head, and `checks`, the checks GitHub gave for
 * the pull request.
 */
export type TurnRead = { given: false } | { given: true; cleared: boolean; checks: PullRequest["checks"] };

/**
 * What the daemon holds of the work item that holds a base's turn: `stands`,
 * whether the store holds it and it is not archived; `chain`, the state its
 * chain is stored in, or null; `pullRequest`, the state of the pull request
 * it stores, or null; `chosen`, whether the person's choice in the window
 * still gives Owlery its merge (`pull-request-watch.ts#mergeChosen`); and
 * `read`, what a read of the watch just found of it, or null where the turn
 * is judged at another work item's read.
 */
export interface TurnHolder {
  stands: boolean;
  chain: Chain["state"] | null;
  pullRequest: PullRequest["state"] | null;
  chosen: boolean;
  read: TurnRead | null;
}

/**
 * Whether the work item that holds a base's turn has freed it (H4): it is
 * archived or deleted, its chain stopped, its pull request reads merged or
 * closed, or the person's choice no longer gives Owlery its merge; or the
 * read given could not judge its merge, or found that its routing or that
 * choice no longer gives Owlery the merge, that the inspection is not cleared
 * at its head, that a check failed, or that the checks passed, so the read
 * merges it or holds it. A chain that runs keeps the turn, and so does a read
 * that could judge the merge and found the inspection cleared and the checks
 * still running or none listed yet. A holder whose checks passed and whose
 * read holds the merge on the base's tip again frees the turn in that read's
 * turn of the base, and takes it back there where the bring-up starts its
 * chain again (`daemon-bring-up.ts#BringUpSubject.onTip`), so no other work
 * item takes it between the two. One whose pull request conflicts with its
 * base and lists no check keeps the turn at such a read, and frees it where the
 * bring-up starts nothing.
 */
export function turnFreed(holder: TurnHolder): boolean {
  if (!holder.stands || holder.chain === "stopped" || holder.pullRequest !== "open" || !holder.chosen) return true;
  const { read } = holder;
  if (read === null) return false;
  if (!read.given) return true;
  return !read.cleared || read.checks === "failed" || read.checks === "passed";
}

/**
 * What the daemon read at the end of a work item's pull request stage at
 * `cleared` that ended well (`daemon-pull-request.ts#PullRequestSubject.runPullRequest`, H2
 * of #1081), since a stage that failed takes no turn: `merge` and
 * `destination`, the `Merge` and `Destination` rows of the work item's
 * `routing.md` at the head the stage sent, or null where the routing does not
 * read; `remote`, whether the work item's stored base is a remote's branch, as
 * `worktree-bases.ts#baseRef` reads it; and `ahead`, whether another work
 * item holds the turn of the base of the pull request the stage stored, which
 * the store does not show it freed (`turnFreed`).
 */
export interface StageReads {
  merge: string | null;
  destination: string | null;
  remote: boolean;
  ahead: boolean;
}

/**
 * Whether a work item takes the turn of its pull request's base at the end of
 * its pull request stage that ended well (H2 of #1081): its routing answers
 * `Merge` with `Owlery` and `Destination` with `open the pull request`, its
 * stored base is a remote's branch, and no other work item holds the turn. A
 * holder that takes it again holds it still, so the turn of a work item
 * brought up, whose stage pushes the merged head, stays one turn. What the
 * store holds of the work item, whether the person's choice gives Owlery its
 * merge and whether its pull request is open among it, is `turnFreed`'s,
 * which every read of a turn judges first: a work item the store shows
 * freeing a turn holds none, whenever it took it.
 */
export function takesAtStage(reads: StageReads): boolean {
  return reads.merge === "Owlery" && reads.destination === OPEN_PULL_REQUEST && reads.remote && !reads.ahead;
}

/**
 * The turns of the bring-up of branches to their bases (H4): for each base,
 * as GitHub names it, of each repository, by its folder, the one work item
 * that holds it, if any. They are kept in memory alone, so a daemon that
 * starts again holds no turn (A14, and A9 of #1081). Who takes a turn, and
 * when it is freed, is the caller's (`daemon-bring-up.ts#BringUpSubject`,
 * `takesAtStage`, `turnFreed`).
 */
export class BaseTurns {
  // The work item that holds each turn, by the repository's folder and the base.
  private readonly holders = new Map<string, number>();

  /** The id of the work item that holds the turn of `base` in the repository whose folder is `repository`, or null where none does. */
  holder(repository: string, base: string): number | null {
    return this.holders.get(JSON.stringify([repository, base])) ?? null;
  }

  /** Gives the turn of `base` in the repository whose folder is `repository` to the work item. */
  take(repository: string, base: string, workItemId: number): void {
    this.holders.set(JSON.stringify([repository, base]), workItemId);
  }

  /** Whether the work item holds a turn of any base. */
  holds(workItemId: number): boolean {
    return [...this.holders.values()].includes(workItemId);
  }

  /** Frees each turn the work item holds. */
  free(workItemId: number): void {
    for (const [key, holder] of [...this.holders]) if (holder === workItemId) this.holders.delete(key);
  }
}

/**
 * What a merge held on the base's tip owes, the first case that holds in the
 * order of H2: git cannot merge the base, with the paths in conflict, where
 * the work item's chain hands no such merge over, and otherwise the merge,
 * which the chain leaves under way for the crafter's pass on it (#920), with
 * the tip's sentence until it is made, but for a chain that rests on its
 * account's usage limit, whose merge waits for the limit with
 * `limitHoldsSays` (#1738); the test
 * gave no answer; the base is a local branch, or its fetch failed, each after
 * the tip's sentence; the clone's ref of the base holds no commit the head
 * lacks, with the tip's sentence alone; and otherwise the merge, with the
 * tip's sentence until it is made. Where the test was not asked and none of
 * the others holds, nothing is merged.
 */
export function bringUpOf(reads: TipReads): BringUp {
  const { base, tipSays, test } = reads;
  if (test?.merges === false) {
    if (!reads.hands) return { merges: false, held: conflictSays(base, test.paths) };
    return reads.rests ? { merges: false, held: limitHoldsSays(base, test.paths) } : { merges: true, held: tipSays };
  }
  if (test?.merges === null) return { merges: false, held: untestedSays(base, test.why) };
  if (reads.local) return { merges: false, held: `${tipSays} ${localBaseSays(base)}` };
  if (reads.fetchFailed !== null) return { merges: false, held: `${tipSays} ${fetchFailedSays(base, reads.fetchFailed)}` };
  return { merges: reads.lacks && test?.merges === true, held: tipSays };
}
