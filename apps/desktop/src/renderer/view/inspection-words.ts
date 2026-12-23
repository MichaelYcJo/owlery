// The words an inspection's state is said in, which a line, the inspection's
// place, the approval line, a notification and the summary say, and the
// inspection's place for an inspection, which the approval line, the preview
// and a view's foot show. Like every module of this folder, it draws nothing.
import type { Inspection } from "../../shared/protocol-chain";
import type { WorkItem } from "../../shared/protocol-work-item";
import { APART_PLACE } from "./inspection-apart";
import { shortCommit } from "./words";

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

/** What the inspection's place shows: the form its drawing takes, its words, and the sentence of a lapse, or empty. */
export interface InspectionShown {
  state: "none" | "untaken" | Inspection["state"];
  words: string;
  why: string;
}

/**
 * The inspection's place for a work item's inspection, which the daemon read from the
 * branch's head commit: the state its drawing takes, `none`, `untaken`,
 * `cleared` or `lapsed`, the words it says to a pointer and to a screen
 * reader, which the preview and the head of the view's foot also show
 * beside it, and `why`, the inspection's sentence that the line under that
 * head says where the inspection lapsed, and empty otherwise. No
 * inspection, an inspection the daemon has not read and a daemon of an
 * earlier build, which sends none, all say "No inspection yet", but where
 * `untaken` gives the words of a route that takes no inspection
 * (`untakenSays`): the place is then `untaken` and says those words. A
 * cleared commit is shown in short. Where `apart` says that GitHub's check
 * `inspection` failed at the head of an open pull request where the inspection holds,
 * which may be a commit of closing records after the cleared one (`inspection-apart.ts`), the
 * words of a cleared inspection go on to say so, and the state stays
 * `cleared`, since the drawing is the daemon's answer.
 */
export function inspectionShown(inspection: Inspection | null | undefined, untaken: string | null = null, apart = false): InspectionShown {
  if (!inspection) return untaken === null ? { state: "none", words: "No inspection yet", why: "" } : { state: "untaken", words: untaken, why: "" };
  const commit = shortCommit(inspection.commit);
  return inspection.state === "lapsed" ? { state: inspection.state, words: `${INSPECTION_LAPSED}, cleared at ${commit}`, why: inspection.why ?? "" } : { state: inspection.state, words: `Cleared at ${commit}${apart ? APART_PLACE : ""}`, why: "" };
}
