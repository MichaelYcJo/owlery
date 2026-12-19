// Whether the daemon's reading of a work item's inspection and GitHub's check
// `inspection` stand apart at its pull request's head (#1387, `frame/design.md`
// *Scope* item 4), and the sentence a view's foot says of it under the
// daemon's answer, from the values the daemon sends alone: the inspection at
// the branch's head (`WorkItem.inspection`), that head (`WorkItem.branchHead`),
// and what the last read of the pull request found of the newest run of the
// check (`PullRequest.inspectionCheck`) and of its output's title
// (`FailedCheck.title`). The two programs read the same records, so they stand
// apart only where something is wrong. Like every module of this folder, it
// draws nothing.
import { INSPECTION_CHECK } from "../../shared/protocol-github";
import type { WorkItem } from "../../shared/protocol-work-item";

/** The sentence of the check `inspection` that failed at the pull request's head, with the title GitHub gives that run's output, or the description of its commit status, where Owlery holds one, and saying it holds none otherwise. */
export function checkFailedSays(title: string | null): string {
  const said = `The check "${INSPECTION_CHECK}" failed on GitHub at the pull request's head`;
  return title === null ? `${said}, and Owlery holds no title of that run.` : `${said}: ${title}`;
}

/**
 * The sentence that stands under the head of a view's foot where the daemon
 * reads the inspection cleared at the branch's head, that head is the head of
 * the work item's open pull request on GitHub as Owlery last read it, and the
 * newest run of the check `inspection` there failed; or null in every other
 * case, as where the daemon reads the inspection lapsed or none, holds no
 * reading of the branch or sends no head of it, as a daemon of an earlier
 * build does, where the run passed, is pending, is neutral or was skipped,
 * where the read listed no run of the check, and where the pull request is
 * merged or closed or none. The title is the one the failed-check event of
 * `inspection` at that head and at the newest run's address holds, where it
 * holds one with more than white space; an event at another address, one
 * whose output is unread and one whose read gave no title give none.
 */
export function inspectionApartSays(workItem: Pick<WorkItem, "inspection" | "branchHead" | "pullRequest">): string | null {
  const { pullRequest } = workItem;
  if (workItem.inspection?.state !== "cleared" || pullRequest == null || pullRequest.state !== "open" || workItem.branchHead !== pullRequest.head) return null;
  const check = pullRequest.inspectionCheck;
  if (check?.state !== "failed") return null;
  const title = pullRequest.failedChecks?.find((event) => event.name === INSPECTION_CHECK && event.head === pullRequest.head && event.link === check.link)?.title;
  return checkFailedSays(typeof title === "string" && title.trim() !== "" ? title : null);
}
