// What the watch reads of GitHub for a merge of a work item's pull request in
// its turn of the base (`chain/pull-request.ts#MergeReads`): four reads at
// once, each a module of its own. The merge of a release's close makes the
// same reads in `release-merge.ts`, where a read that throws ends the merge.
import { readBaseTip } from "./base-tip";
import type { MergeReads, RepositoryMethods } from "./chain/pull-request";
import type { GhRead } from "./check-output";
import type { Viewed } from "./github";
import type { HeadRuns } from "./head-runs";
import { readMergeMethod } from "./merge-method";
import { readMergeReviews } from "./merge-reviews";

/** Reads, through `ask`, the pull request's reviews, a call for each page (`merge-reviews.ts#readMergeReviews`), the rules on the base, given the repository's methods (`merge-method.ts#readMergeMethod`), the runs of GitHub's Actions on the head (`runsOf`, `run-checks.ts#RunChecks.forMerge`) and how the head compares with the base (`base-tip.ts#readBaseTip`). None throws: a call that fails gives a hold with its sentence. */
export async function readForMerge(ask: GhRead, { url, number, base }: Pick<Viewed, "url" | "number" | "base">, head: string, methods: RepositoryMethods, runsOf: (head: string) => Promise<HeadRuns>): Promise<MergeReads> {
  const [reviews, method, runs, tip] = await Promise.all([readMergeReviews(ask, url, number), readMergeMethod(ask, base, methods), runsOf(head), readBaseTip(ask, base, head)]);
  return { reviews, method, runs, tip };
}
