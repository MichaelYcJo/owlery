// The holds of a merge a person gave Owlery that take more than the values of
// one read (*Scope* item 1 of #2016): whether anything here can still bring
// the pull request's head and the branch's to one commit, whether the branch
// has more than one open pull request, whether a workflow of the head waits
// for a person's approval, whether a check GitHub does not list has stayed
// unlisted, whether the commit Owlery last sent was sent without a cleared
// inspection, and whether a hold ended here while a read of GitHub fails.
// `chain/pull-request.ts#mergeOwed` judges the merge, and the watch
// (`daemon-pull-request.ts#PullRequestSubject.mergeRead`) asks these for it.
// What was first read of an unlisted check, and the checks at which no run
// waited for an approval, are kept in memory alone.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { heldBefore } from "../shared/merge-left";
import type { Chain, Inspection } from "../shared/protocol-chain";
import type { PersonHold, PullRequest } from "../shared/protocol-github";
import { type HeadRecord, headRecord } from "./branch-record";
import { UNNAMED_BASE_SAYS } from "./chain/pull-request";
import { type UnreadCounts, recordHoldOf } from "./chain/says";
import { commitNamed } from "./commit-reads";
import type { GhRead } from "./check-output";
import { NoRemoteNamed, pushTarget } from "./github";
import { readHeadRuns, saysApproval } from "./head-runs";
import type { RefusalEnds } from "./chain-start-refusal";
import type { RecordPlace } from "./record-source";
import type { Held } from "./repositories";
import { routeRows } from "./routing-declaration";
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

/** What the daemon asks of this Mac about a stored hold while the reads of GitHub fail, each asked only for the hold it decides. */
export interface HereReads {
  /** Whether the folder of the worktree stands. */
  folder: () => boolean;
  /** The branch's commit, or null where the clone holds no such branch. */
  head: () => Promise<string | null>;
  /** Whether the record holds the merge for the person at the commit given, as the merge would judge it there. */
  record: (head: string) => Promise<boolean>;
  /** Whether git names a remote to tell the base's name on GitHub by, and otherwise throws. */
  named: () => Promise<unknown>;
  /** What ends the refusal the start of the chain for the merge of the base would meet now, or null where nothing would refuse it (`daemon-chain-start.ts#ChainStartSubject.bringUpRefused`). */
  start: () => Promise<RefusalEnds | null>;
}

/**
 * The stored hold of the person's, where what it waits for has come about on
 * this Mac, which no read of GitHub has to say, and otherwise none: the
 * worktree's folder or the branch stands again, the branch stands at GitHub's
 * head, git names a remote for the base, the chain's start for the merge of
 * the base is refused for nothing that only the person ends, as once they
 * removed a loose file, or the record holds nothing more for
 * the person, as once they read the decision, marked the step taken or put
 * the file right, or once a fix pass took their reversal in. So a read that failed does not leave the line on a hold the
 * person ended, and the hour of failed reads is told
 * (`pull-request-watch.ts#withFailedRead`). Where what is asked here fails
 * too, the hold stands.
 */
export async function endedHere({ personHold, head, held }: Pick<PullRequest, "personHold" | "head" | "held">, now: HereReads): Promise<readonly PersonHold[]> {
  /** Whether the hold has ended. */
  const ended = async (): Promise<boolean> => {
    if (personHold === "folder") return now.folder();
    if (personHold === "start") return !["person", "read"].includes((await now.start()) ?? "");
    if (personHold === "local") return held?.startsWith(UNNAMED_BASE_SAYS) === true && (await now.named().then(() => true));
    if (personHold !== "branch" && personHold !== "head" && personHold !== "read" && personHold !== "record" && personHold !== "reversal" && personHold !== "step") return false;
    const at = await now.head();
    return at !== null && (personHold === "branch" || (personHold === "head" ? at === head : !(await now.record(at))));
  };
  return personHold !== undefined && (await ended().catch(() => false)) ? [personHold] : [];
}

/** What `endedHere` asks of a work item: its record holds the merge where the commit given holds no one directory of it, or a routing that names another party for the merge, and otherwise where `counted`, which counts the record as the merge does, leaves the person something. `head` follows a rename of the branch first (`daemon-branch-follow.ts#BranchFollowSubject.headOf`), so the item is asked for its branch only after it. */
export function hereReads({ repository, item }: { repository: Pick<Held["repository"], "folder">; item: Pick<Held["item"], "worktree" | "branch" | "baseBranch"> }, head: HereReads["head"], counted: (recorded: HeadRecord) => UnreadCounts, start: HereReads["start"]): HereReads {
  return {
    folder: () => existsSync(item.worktree),
    head,
    record: async (at) => {
      const recorded = await headRecord({ repo: repository.folder, branch: item.branch ?? "" }, at);
      return recorded === null || routeRows(recorded.routing ?? "")?.merge !== "Owlery" || recordHoldOf(counted(recorded))?.personHold !== undefined;
    },
    named: () => pushTarget(item.worktree, item.baseBranch),
    start,
  };
}

/**
 * What the watch asks of the workflow runs of a head whose merge waits for a
 * check: a run that GitHub starts only once a person approved it lists no
 * check, or one that does not end. While a check runs the watch reads every
 * half minute, so the runs are asked for there only where the checks changed
 * since an answer that held no such run, which is kept in memory alone.
 */
export class Approvals {
  private readonly none = new Map<number, string>();

  /**
   * The sentence of a run of `head` that waits for an approval, or null where
   * none does. A read that did not say ends no such wait: it gives the hold on
   * a check that the store keeps at this head (`stood`, or null) where that is
   * one, and null otherwise. `at` names the checks as they stand
   * (`merge-end.ts#asksAt`), or is null where each read asks.
   */
  async waits(workItemId: number, read: GhRead, head: string, at: string | null, stood: string | null): Promise<string | null> {
    if (at !== null && this.none.get(workItemId) === at) return null;
    const runs = await readHeadRuns(read, head);
    if (!runs.ended && runs.reason === "unread") return stood !== null && saysApproval(stood) ? heldBefore(stood) : null;
    if (!runs.ended && runs.approval === true) {
      // The list can come back to the checks that had none.
      this.none.delete(workItemId);
      return runs.why;
    }
    if (at !== null) this.none.set(workItemId, at);
    return null;
  }

  /** Forgets what was found of the work item. */
  drop(workItemId: number): void {
    this.none.delete(workItemId);
  }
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

/** The chosen base of a merge where git names no remote to tell its name on GitHub by, as `mergeOwed` takes it. Every other failure is thrown on. */
export function unnamedBase(error: unknown): { chosenBase: null; unnamedBase: string } {
  if (error instanceof NoRemoteNamed) return { chosenBase: null, unnamedBase: error.message };
  throw error;
}
