// The words of a work item's pull request that both a line of the lists and the
// end of its path say (`renderer/view/line.ts#lineText`, `path-live.ts`), and
// the facts of its view: its state, the result of its checks and who wrote on
// it. Each has one home, so the places say one thing at one moment. Like every
// module of this folder, it draws nothing.
import { writerOf } from "./came-back";
import { counted } from "./path-words";
import type { CommentEvent, PullRequest, PullRequestCheck } from "./protocol-github";
import type { WorkItem } from "./protocol-work-item";
import { checkFailedSays } from "./words";

/**
 * The words a line's second row says where a person's writing on the pull
 * request holds the line (`line-state.ts#commentsHolding`), `holding` being
 * those events, oldest first: the author of the oldest and "wrote on the
 * pull request", followed by how many other people wrote such events, as in
 * "dana wrote on the pull request (and 2 more people)". An author GitHub
 * gives none for counts as one person.
 */
export function wroteSays(holding: readonly Pick<CommentEvent, "author">[]): string {
  const first = holding[0]?.author ?? null;
  const others = new Set(holding.map(({ author }) => author).filter((author) => author !== first)).size;
  return `${writerOf(first)} wrote on the pull request${others > 0 ? ` (and ${String(others)} more ${others === 1 ? "person" : "people"})` : ""}`;
}

/**
 * What a result `passed` says of the kept checks, `listCount` being how many
 * GitHub listed, N the kept checks that concluded neutral and M the skipped
 * ones. Where N is 0: "Checks passed" where none is skipped, "Checks passed, 2
 * skipped" where some are and one passed, "Checks skipped" where every check
 * GitHub listed was kept and skipped, and "50 or more checks skipped" where
 * every kept check is skipped but the daemon kept fewer than GitHub listed,
 * since a check it left out may have passed. Where N is above 0 and a kept
 * check passed: "Checks passed, 1 neutral", followed by ", 3 skipped" where M
 * is above 0. Where N is above 0 and none passed: "1 check neutral" or "2
 * checks neutral", followed by ", 3 skipped" where M is above 0, and where the
 * daemon kept fewer than GitHub listed the count of the kind listed last among
 * the kept takes "or more", as "2 or more checks neutral" and "1 check
 * neutral, 3 or more skipped". A job GitHub left out ran nothing and a check
 * that concluded neutral judged nothing, so neither is said to have passed.
 */
export function checksPassedSays(list: readonly PullRequestCheck[], listCount: number): string {
  const count = (state: PullRequestCheck["state"]): number => list.filter((check) => check.state === state).length;
  const neutral = count("neutral");
  const skipped = count("skipped");
  const whole = list.length === listCount;
  if (neutral === 0) {
    if (skipped === 0) return "Checks passed";
    if (skipped < list.length) return `Checks passed, ${String(skipped)} skipped`;
    return whole ? "Checks skipped" : `${String(skipped)} or more checks skipped`;
  }
  if (count("passed") > 0) return `Checks passed, ${String(neutral)} neutral${skipped > 0 ? `, ${String(skipped)} skipped` : ""}`;
  if (skipped > 0) return `${String(neutral)} ${neutral === 1 ? "check" : "checks"} neutral, ${String(skipped)}${whole ? "" : " or more"} skipped`;
  return whole ? `${String(neutral)} ${neutral === 1 ? "check" : "checks"} neutral` : `${String(neutral)} or more checks neutral`;
}

/**
 * The words a pull request gives a line's second row: "Closed"; "Merged",
 * and where `since` counts commits the branch holds past it
 * (`WorkItem.sinceMerge`), how many, as in "Merged, 2 commits since"; for an open one "Checks running" while its checks run, "Check
 * failed:" with the first failed check's name where one failed
 * (`checkFailedSays`), "Checks passed" where they passed (`checksPassedSays`), and "Pull request
 * open" where it has none. The state it gives the line is the rule's
 * (`line-state.ts#pullRequestRow`).
 */
export function pullRequestSays(pullRequest: PullRequest, since?: WorkItem["sinceMerge"]): string {
  if (pullRequest.state === "closed") return "Closed";
  if (pullRequest.state === "merged") return since?.commits ? `Merged, ${counted(since.commits, "commit")} since` : "Merged";
  if (pullRequest.checks === "pending") return "Checks running";
  if (pullRequest.checks === "failed") return checkFailedSays(pullRequest.list.find((check) => check.state === "failed")?.name ?? "");
  return pullRequest.checks === "passed" ? checksPassedSays(pullRequest.list, pullRequest.listCount) : "Pull request open";
}
