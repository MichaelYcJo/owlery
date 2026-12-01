// The words an inspection's state is said in, which a line, the inspection's
// place, the approval line, a notification and the summary say. Like every
// module of this folder, it draws nothing.
import { type WorkItem } from "../../shared/protocol";

/** What a lapsed inspection is called, in two words: on the inspector's place, in a notification, in a line's second row and at the head of the inspection's place. */
export const INSPECTION_LAPSED = "Inspection lapsed";

/** What an inspection that holds says in the second row of a line that holds no pull request. */
export const CLEARED_LINE = "Cleared";

/** What a line's second row and the inspection's place say of a head whose route takes no inspection and whose rounds hold (`WorkItem.reviewed`). */
export const REVIEWED_LINE = "Reviewed: the route takes no inspection";

/** What they say in its place where a routing's rows read direct, as the orchestrator's judgment of direct writes them, which runs no round, so the person's look decides that the work is done. */
export const DIRECT_LINE = "Direct: your look decides it is done";

/** The words of a head that owes the step `reviewed`: `DIRECT_LINE` under a routing's direct, judged or with its block removed, which carries a destination (`ROUTE_PLACES`), and `REVIEWED_LINE` under every other route. */
export function reviewedLine(workItem: WorkItem): string {
  return workItem.route?.route === "direct" && workItem.route.destination !== null ? DIRECT_LINE : REVIEWED_LINE;
}
