// What a work item's view offers for its pull request's merge, read from the
// values of a `WorkItem` alone: the daemon reads it again at a person's press
// of "Merge" over the head, the inspection and the pull request it read then
// (`daemon/daemon-merge-pull-request.ts`), and the window reads it to draw the
// button (`renderer/merge-pull-request.ts`). The press is the person's own
// merge (docs/aicd.md, "What holds for every workflow" 7), so neither the
// routing's `Merge` row, the base the person chose nor the branches the
// person merges change what is offered. A hotfix branch (`WorkItem.hotfix`,
// read from the base's hotfix prefix) merges without a cleared inspection.
// Where the route takes no inspection (`uninspected-route.ts`), the person
// merges on GitHub, and the sentence of the refusal says so (#2064).
// On every branch the merge waits while the branch's head, as the daemon last
// read it (`WorkItem.branchHead`), is not the pull request's head on GitHub,
// as Owlery last read it (#1474): the branch is the person's to push, but for
// marks of steps taken that Owlery pushes itself (`PullRequest.marksUnsent`,
// #2097). At a cleared head the merge waits while the
// work item offers its pull request stage again (`pull-request-retry.ts`), and
// while GitHub's head is not the pull request's stored `pushed`: the commit
// Owlery last sent with its body, which a pull request found open stores as
// `""` until Owlery has written the inspection cleared at its head into the
// body (#1463). There it waits too while the check a base names in
// `Test runner` did not pass at the pull request's head, as the daemon last
// read it (`PullRequest.testRunner`).
import { NO_RECORDS } from "./new-inspection";
import type { MergeState, PullRequest } from "./protocol-github";
import { pullRequestRetry } from "./pull-request-retry";
import { testRunnerHeldSays } from "./test-runner-says";
import type { WorkItem } from "./protocol-work-item";
import { uninspectedRoute } from "./uninspected-route";

/** What GitHub said of the merge at the last read, as the button's sentence says it: a conflict with the base, a merge the base's rules block, a head out of date with the base, or nothing. It disables nothing, since GitHub is the one that refuses. */
export type GitHubSays = "conflict" | "blocked" | "behind" | null;

/** What the merge offers: "Archive" once the pull request merged, "Merge" at a cleared head whose pull request's head is its stored `pushed` and the branch's head and whose named check, where the base names one, passed there, or on a hotfix branch with its prefix where the pull request's head is the branch's head, with what GitHub says of the merge, and "Merge" disabled with why where it does not merge. */
export type MergeOffer = { is: "archive" } | { is: "cleared"; github: GitHubSays } | { is: "hotfix"; prefix: string; github: GitHubSays } | { is: "refused"; why: string };

/** The sentence of a pull request that GitHub holds as a draft. */
export const DRAFT_SAYS = "The pull request is a draft, so it does not merge until it is marked ready on GitHub.";

/** The sentence of a cleared head whose work item's chain stopped where its pull request stage failed: the stage runs again at a press of "Retry pull request", which the view stands above the button. */
export const STAGE_STOPPED_SAYS = "The work item's chain stopped where its pull request stage failed, so the pull request does not merge until that stage runs again. \"Retry pull request\" runs it.";

/** The sentence of a cleared head whose pull request on GitHub is at another commit than the stored `PullRequest.pushed`, the one Owlery last sent with the body, none for a pull request found open whose body Owlery has not written, so the body does not carry the inspection cleared at that head. */
export function bodyStaleSays(head: string): string {
  return `The pull request's head on GitHub, \`${head.slice(0, 7)}\`, is not a commit Owlery sent with the pull request's body, so the body does not carry the inspection cleared there and the pull request does not merge.`;
}

/** The sentence of a branch whose head, as the daemon last read it, is not the pull request's head on GitHub, as Owlery last read it: the branch was not pushed since, and Owlery does not push it, or could not at two tries, so the pull request does not merge until the person pushes it, or brings GitHub's head into it. Each head stands by its first seven characters. */
export function branchNotPushedSays(branchHead: string, github: string): string {
  return `The branch's head, \`${branchHead.slice(0, 7)}\`, is not the pull request's head on GitHub, \`${github.slice(0, 7)}\`, as Owlery last read it, so the pull request does not merge. Push the branch, or bring GitHub's head into it.`;
}

/** The sentence of a branch that marks of steps taken alone part from the pull request, which Owlery pushes itself. What keeps it from the push now, where something does, stands beside it (`PullRequest.held`). */
export const MARKS_UNSENT_SAYS = "The branch holds steps you marked taken that GitHub does not have yet. Owlery pushes them to the pull request once nothing else it judges holds the merge, so the pull request does not merge until then.";

/** The sentence of a branch whose head is not the pull request's head on GitHub: Owlery's push of marks, or the person's of the branch, where none of Owlery's is to come alone (`PullRequest.marksUnsent`), as after two that failed, or where the merge into that base came to be the person's (`PersonHold`'s `into`). */
const unpushedSays = (branchHead: string, { head, marksUnsent, personHold }: PullRequest): string => (marksUnsent === true && personHold !== "into" ? MARKS_UNSENT_SAYS : branchNotPushedSays(branchHead, head));

/** The sentence of a work item whose route takes no inspection (`uninspected-route.ts#uninspectedRoute`), whatever its head holds but a cleared inspection. */
export const UNINSPECTED_SAYS = "The work item's route takes no inspection, so Owlery does not merge its pull request. Merge it on GitHub.";

/** The sentence of a head that holds no cleared or lapsed inspection. */
export const NO_INSPECTION_SAYS = "No inspection is cleared at the branch's head, so the pull request does not merge.";

/** The sentence of a head whose inspection lapsed: the commit that lapsed it where the records name one (`CommitMark` of `by: "lapse"`), and the daemon's sentence of why where it gave one. */
export function lapsedSays(why: string | null, lapsedBy: string | null): string {
  const lead = lapsedBy === null ? "The inspection lapsed, so the pull request does not merge." : `The inspection lapsed at the commit \`${lapsedBy.slice(0, 7)}\`, so the pull request does not merge.`;
  return why === null || why === "" ? lead : `${lead} ${why}`;
}

/**
 * What GitHub says of the merge (`MergeState`): `conflict` where `mergeable`
 * reads `CONFLICTING` or `status` reads `DIRTY`, otherwise `blocked` where
 * `status` reads `BLOCKED`, otherwise `behind` where it reads `BEHIND`, and
 * null otherwise and where no state is stored, as a daemon of an earlier
 * build stores none.
 */
export function githubSays(state: MergeState | undefined): GitHubSays {
  if (state === undefined) return null;
  if (state.mergeable === "CONFLICTING" || state.status === "DIRTY") return "conflict";
  if (state.status === "BLOCKED") return "blocked";
  if (state.status === "BEHIND") return "behind";
  return null;
}

/**
 * What the merge offers for a work item: nothing where it is archived, has
 * no branch, stores no pull request or a closed one, or the daemon holds no
 * reading of its branch (`inspection` absent); `archive` where the pull
 * request merged; and for an open one, `refused` with `UNINSPECTED_SAYS`
 * where the route takes no inspection, the head holds no cleared one and the
 * branch is no hotfix branch, a draft among them, since marking it ready
 * leads to no merge of Owlery's; then `refused` with `DRAFT_SAYS` where it
 * is a draft. Where the inspection is cleared at the head: `refused` with
 * `STAGE_STOPPED_SAYS` where `pullRequestRetry` offers the stage again,
 * otherwise `refused` with `MARKS_UNSENT_SAYS`, where Owlery is to push what
 * parts them, or with `branchNotPushedSays`, where `branchHead` is sent
 * and is not the pull request's `head`, otherwise `refused` with
 * `bodyStaleSays` where the pull request's `head` is not its `pushed`,
 * otherwise `refused` with `testRunnerHeldSays` where the pull request holds
 * a `testRunner` whose state is any but `passed`, and otherwise `cleared`.
 * Otherwise, `refused` with `branchNotPushedSays` on a
 * hotfix branch where `branchHead` is sent and is not the pull request's
 * `head`, `hotfix` with its prefix where the branch is a hotfix branch, and
 * `refused` otherwise, with the sentence of the lapse, which names the
 * commit that lapsed it where the work item's marks name one, or of no
 * inspection at all, which goes on with `NO_RECORDS` where the head holds no
 * records root, since no start of the chain stands beside it there. A pull request stored by a
 * daemon of an earlier build, with no `draft`, reads as no draft, and a work
 * item such a daemon sends with no `pullRequest` as one that stores none, and
 * one it sends with no `hotfix` as one on no hotfix branch, and with no
 * `branchHead` as one whose branch's head the offer does not know, which
 * refuses nothing for it. A pull request with no `testRunner`, as one an
 * earlier build stored or one whose base names no check, is refused nothing
 * for it, and the press reads the base again. The daemon's press passes no `branchHead`, and
 * refuses the unpushed branch itself.
 */
export function mergeOffer(item: Pick<WorkItem, "archivedAt" | "branch" | "pullRequest" | "inspection" | "branchHead" | "reviewed" | "commitMarks" | "hotfix" | "chain"> & Partial<Pick<WorkItem, "noRecords" | "route">>): MergeOffer | null {
  const { inspection } = item;
  // A daemon of an earlier build sends no pull request, which reads as none.
  const pullRequest = (item.pullRequest as WorkItem["pullRequest"] | undefined) ?? null;
  if (item.archivedAt !== null || item.branch === null || pullRequest === null || pullRequest.state === "closed" || inspection === undefined) return null;
  if (pullRequest.state === "merged") return { is: "archive" };
  if (inspection?.state !== "cleared" && item.hotfix == null && uninspectedRoute(item) !== null) return { is: "refused", why: UNINSPECTED_SAYS };
  if (pullRequest.draft === true) return { is: "refused", why: DRAFT_SAYS };
  if (inspection?.state === "cleared") {
    if ("commit" in pullRequestRetry({ ...item, pullRequest, inspection })) return { is: "refused", why: STAGE_STOPPED_SAYS };
    if (item.branchHead !== undefined && item.branchHead !== pullRequest.head) return { is: "refused", why: unpushedSays(item.branchHead, pullRequest) };
    if (pullRequest.head !== pullRequest.pushed) return { is: "refused", why: bodyStaleSays(pullRequest.head) };
    const { testRunner } = pullRequest;
    if (testRunner !== undefined && testRunner.state !== "passed") return { is: "refused", why: testRunnerHeldSays(testRunner.name, testRunner.state) };
    return { is: "cleared", github: githubSays(pullRequest.mergeState) };
  }
  // Owlery sends marks at a cleared head alone, so here the push is the person's whatever parts the two.
  if (item.hotfix != null && item.branchHead !== undefined && item.branchHead !== pullRequest.head) return { is: "refused", why: branchNotPushedSays(item.branchHead, pullRequest.head) };
  if (item.hotfix != null) return { is: "hotfix", prefix: item.hotfix.prefix, github: githubSays(pullRequest.mergeState) };
  if (inspection?.state === "lapsed") return { is: "refused", why: lapsedSays(inspection.why, item.commitMarks?.find((mark) => mark.by === "lapse")?.commit ?? null) };
  return { is: "refused", why: item.noRecords === true ? `${NO_INSPECTION_SAYS} ${NO_RECORDS}` : NO_INSPECTION_SAYS };
}
