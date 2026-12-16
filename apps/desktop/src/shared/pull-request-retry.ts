// Whether a work item offers its pull request stage again, a press of "Retry
// pull request" in its view (#1374, H2): where its chain stopped because that
// stage failed at a cleared head whose pull request has not merged. It reads
// the values of the work item as the daemon sends it alone, so the daemon
// judges a press (`daemon/daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`)
// by the rule the window draws the control by.
import type { WorkItem } from "./protocol-work-item";

/** What a work item offers: the stage again at the cleared commit, or the sentence a press is refused with, which the window shows as it is. */
export type RetryOffer = { commit: string } | { refused: string };

/** Why nothing is offered where the chain does not stand stopped at a failed pull request stage. */
export const NO_STAGE_TO_RETRY = "The work item's chain did not stop where its pull request stage failed, so there is no pull request stage to run again.";

/**
 * What a work item offers, read from its values alone. The stage again,
 * naming the cleared commit (`inspection.commit`), where all of these hold:
 * the work item is not archived; it has a branch; the daemon holds a reading
 * of the branch whose head holds a cleared inspection; its pull request is
 * none or has not merged; and its chain is `stopped`, with a newest stage
 * of the kind `pull-request` that `failed`. Otherwise nothing, with the
 * sentence of the first of those that does not hold, a running chain named
 * as one.
 */
export function pullRequestRetry(workItem: Pick<WorkItem, "archivedAt" | "branch" | "chain" | "pullRequest"> & Partial<Pick<WorkItem, "inspection">>): RetryOffer {
  const { archivedAt, branch, chain, pullRequest, inspection } = workItem;
  if (archivedAt !== null) return { refused: "The work item is archived, so its pull request stage does not run again." };
  if (branch === null) return { refused: "The work item has no branch, so it has no pull request stage to run again." };
  if (inspection === undefined) return { refused: "Owlery has not read the work item's branch yet, so it offers no retry of the pull request stage." };
  if (pullRequest?.state === "merged") return { refused: `The work item's pull request #${String(pullRequest.number)} merged, so no step of its route is left to run.` };
  if (chain?.state === "running") return { refused: "The work item's chain is running already." };
  const newest = chain?.state === "stopped" ? chain.stages.at(-1) : undefined;
  if (newest?.kind !== "pull-request" || newest.state !== "failed") return { refused: NO_STAGE_TO_RETRY };
  if (inspection?.state !== "cleared") return { refused: "The work item's inspection is not cleared at its branch's head, so its pull request stage does not run again." };
  return { commit: inspection.commit };
}
