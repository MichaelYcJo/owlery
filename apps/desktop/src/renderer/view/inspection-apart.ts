// The one judgment of whether the daemon's reading of a work item's inspection
// and GitHub's check `inspection` stand apart at its pull request's head
// (#1387, H1 of #1542), and the words each surface says of it: a line's second
// row and the failed check's notification, the inspection's place, the
// inspector's place of the approval line, a change on the summary, a view's
// foot and the merge button. It reads the values the daemon sends alone: the
// inspection at the branch's head (`WorkItem.inspection`), that head
// (`WorkItem.branchHead`), what the last read of the pull request found of the
// newest run of the check (`PullRequest.inspectionCheck`), how it lists that
// run among the pull request's checks (`PullRequest.list`) and that output's
// title (`FailedCheck.title`). The two programs read the same records, so they stand
// apart only where something is wrong. Like every module of this folder, it
// draws nothing.
import { INSPECTION_CHECK } from "../../shared/protocol-github";
import type { WorkItem } from "../../shared/protocol-work-item";

/** What the check did, as each sentence of it below opens. */
const FAILED_AT_HEAD = `The check "${INSPECTION_CHECK}" failed on GitHub at the pull request's head`;

/** What a line's second row and the notification of the failed check `inspection` say where the two answers stand apart. */
export const APART_LINE = `Check failed: ${INSPECTION_CHECK}, though Owlery reads it cleared`;

/** What the words of a cleared inspection's place end with where the two answers stand apart (`inspection-words.ts#inspectionShown`). */
export const APART_PLACE = `, but the check "${INSPECTION_CHECK}" failed on GitHub`;

/** The note of the inspector's place of the approval line where the two answers stand apart. */
export const APART_NOTE = "Check failed";

/** The sentence a change on the summary says after its inspection cleared where the two answers stand apart. */
export const APART_CHANGE = `${FAILED_AT_HEAD}.`;

/** The sentence of the check `inspection` that failed at the pull request's head, with the title GitHub gives that run's output, or the description of its commit status, where Owlery holds one, and saying it holds none otherwise. */
export function checkFailedSays(title: string | null): string {
  return title === null ? `${FAILED_AT_HEAD}, and Owlery holds no title of that run.` : `${FAILED_AT_HEAD}: ${title}`;
}

/**
 * Whether the two answers stand apart, with the title of the failed run, or
 * null where they do not. They stand apart where the daemon reads the
 * inspection cleared at the branch's head, that head is the head of the work
 * item's open pull request on GitHub as Owlery last read it, the newest run of
 * the check `inspection` there failed, and that run, found in the pull
 * request's list by its name and its address, reads failed there, whatever the
 * other checks read. The list is cut, with its failed checks first, so where
 * it does not hold the run, the last check it holds reads failed in its place.
 * One state stays untold: where every check of a cut list failed, a run left
 * out of it that waits for a rerun is taken as failed. But for that state, the
 * two do not stand apart where the daemon reads the inspection lapsed or
 * none, holds no reading of the branch or sends no head of it, as a daemon of
 * an earlier build does, where the run passed, is pending, is neutral or was
 * skipped, where the read listed no run of the check, where the pull request
 * is merged or closed or none, and where Owlery reads the failed run as still
 * running while it waits for a rerun, as after a hosted runner took no job of
 * it. The title is the one the failed-check event of `inspection` at that head
 * and at the newest run's address holds, where it holds one with more than
 * white space, and null otherwise: an event at another address, one whose
 * output is unread and one whose read gave no title give none.
 */
export function inspectionApart(workItem: Pick<WorkItem, "inspection" | "branchHead" | "pullRequest">): { title: string | null } | null {
  const { pullRequest } = workItem;
  if (workItem.inspection?.state !== "cleared" || pullRequest == null || pullRequest.state !== "open" || workItem.branchHead !== pullRequest.head) return null;
  const check = pullRequest.inspectionCheck;
  if (check?.state !== "failed") return null;
  // A failed run that waits for a rerun reads failed in `inspectionCheck` and pending in the list. The list holds the failed checks first, so a run cut from it can have failed only where the last check it holds did.
  const listed = pullRequest.list.find((each) => each.name === INSPECTION_CHECK && each.link === check.link);
  if ((listed ?? pullRequest.list.at(-1))?.state !== "failed") return null;
  const title = pullRequest.failedChecks?.find((event) => event.name === INSPECTION_CHECK && event.head === pullRequest.head && event.link === check.link)?.title;
  return { title: typeof title === "string" && title.trim() !== "" ? title : null };
}

/** The sentence of the failed check with its title (`checkFailedSays`), which stands under the head of a view's foot and under the places of the approval line where the two answers stand apart, or null where they do not (`inspectionApart`). */
export function inspectionApartSays(workItem: Pick<WorkItem, "inspection" | "branchHead" | "pullRequest">): string | null {
  const apart = inspectionApart(workItem);
  return apart === null ? null : checkFailedSays(apart.title);
}

/** The same sentence as the merge button's says it among its other sentences: ended with a full stop where the title ends with no `.`, `?` or `!`, or null where the two answers do not stand apart. */
export function mergeApartSays(workItem: Pick<WorkItem, "inspection" | "branchHead" | "pullRequest">): string | null {
  const says = inspectionApartSays(workItem)?.trimEnd() ?? null;
  return says === null || /[.?!]$/u.test(says) ? says : `${says}.`;
}
