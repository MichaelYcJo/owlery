// The holds of a merge a person gave Owlery that take more than the values of
// one read (*Scope* item 1 of #2016): whether anything here can still bring the
// pull request's head and the branch's to one commit, whether the branch has
// more than one open pull request, whether a check GitHub does not list has
// stayed unlisted, and whether the commit Owlery last sent was sent without a
// cleared inspection. `chain/pull-request.ts#mergeOwed` judges the merge, and
// the watch (`daemon-pull-request.ts#PullRequestSubject.mergeRead`) asks these
// for it. What was first read of an unlisted check is kept in memory alone.
import { join } from "node:path";
import type { Chain, Inspection } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import { headRecord } from "./branch-record";
import { commitNamed } from "./commit-reads";
import type { RecordPlace } from "./record-source";
import type { Held } from "./repositories";
import type { WhatRuns } from "./word-tries";

/** Whether nothing of the work item runs that can still move its branch or push it, and its chain does not stand stopped, which its line says first: only then is a head on GitHub that is not the branch's left to the person. */
export function standsStill({ chain, works, paneStage }: WhatRuns, stood: Pick<Chain, "state"> | null): boolean {
  return !chain && !works && paneStage === null && stood?.state !== "stopped";
}

/** Whether the branch has more than one open pull request, by how many this read listed (`listed`), or, where it listed none of them, as where `gh pr list` failed, by the hold the stored pull request carries from the last read that did. */
export function severalOpen(listed: number | undefined, stored: Pick<PullRequest, "state" | "personHold"> | null): boolean {
  return listed === undefined ? stored?.state === "open" && stored.personHold === "several" : listed > 1;
}

/** Whether the commit Owlery last sent with the pull request went out by a hotfix press with no inspection cleared at it, so a branch whose head holds no directory of the work item lost none that a cleared inspection stood in. `inspection` reads the inspection a commit holds in the place given, and throws where git fails. */
export async function sentUncleared({ repository, item }: { repository: Pick<Held["repository"], "folder" | "hotfixPullRequests">; item: Pick<Held["item"], "worktree"> }, branch: string, { url, pushed }: Pick<PullRequest, "url" | "pushed">, inspection: (commit: string, place: RecordPlace) => Promise<Inspection | null>): Promise<boolean> {
  if (pushed === "" || !(repository.hotfixPullRequests ?? []).some((pressed) => pressed.url === url)) return false;
  const sent = (await commitNamed(repository.folder, pushed)) === null ? null : await headRecord({ repo: repository.folder, branch }, pushed);
  return sent === null || (await inspection(pushed, { folder: item.worktree, directory: join(item.worktree, sent.directory) }))?.state !== "cleared";
}

/** A check GitHub did not list at a head, and the machine's clock at the first read that found it so. */
interface Unlisted {
  head: string;
  check: string;
  at: number;
}

/** What a read of the watch found of a check the merge needs that GitHub does not list. */
export interface UnlistedRead {
  head: string;
  check: string;
  /** Whether the stored pull request carries the hold of the same check at the same head already, as after the daemon started again. */
  stood: boolean;
  /** The machine's clock at this read, and the least time between two reads that tell a check stays unlisted. */
  now: number;
  restMs: number;
  /** Whether a workflow run of the head has still to end, which may list the check, or null where the read did not say (`head-runs.ts#runUnended`). */
  unended: () => Promise<boolean | null>;
}

/** The checks the watch found unlisted, by the work item's id, in memory alone. */
export class UnlistedChecks {
  private readonly first = new Map<number, Unlisted>();

  /**
   * Whether the check waits for the person: a read at least `restMs` before
   * this one found it unlisted at the same head too, and no workflow run of
   * that head has still to end. GitHub lists a check some seconds after a
   * push, so one read says nothing yet. Where GitHub does not say whether a
   * run has still to end, a wait that stood stands on, and otherwise it gives
   * null, a read that failed. A clock set back counts from where it stands
   * now.
   */
  async waits(workItemId: number, { head, check, stood, now, restMs, unended }: UnlistedRead): Promise<boolean | null> {
    const before = this.first.get(workItemId);
    const same = before?.head === head && before.check === check && before.at <= now;
    if (!same) this.first.set(workItemId, { head, check, at: now });
    if (!stood && !(same && now - before.at >= restMs)) return false;
    const runs = await unended();
    if (runs === null) return stood ? true : null;
    return !runs;
  }

  /** Forgets what was found of the work item. */
  drop(workItemId: number): void {
    this.first.delete(workItemId);
  }
}
