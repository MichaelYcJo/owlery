// What a work item offers at its inspection's place, the way back to a
// cleared inspection: a new inspection, a first one or nothing, with the
// sentence a press is refused with where it offers nothing. It reads the
// values of the work item as the daemon sends it alone, so the daemon judges
// a press (`daemon/daemon-chain-start.ts#ChainStartSubject.startInspection`)
// by the rule the window draws the control by (`renderer/new-inspection.ts`).
import type { WorkItem } from "./protocol-work-item";

/** What a press of the inspection's place asks for: `new`, an inspection again where the newest one lapsed or cleared nothing, and `first`, the first inspection of a branch whose pull request is open. */
export type InspectionOffer = "new" | "first";

/** What a work item offers: an inspection, or the sentence a press is refused with, which the window shows as it is. */
export type Offered = { offers: InspectionOffer } | { refused: string };

/** Why nothing is offered where the branch holds neither a lapsed inspection, nor a verdict that clears nothing, nor an open pull request. */
const NOTHING_TO_OFFER = "The branch holds no lapsed inspection, no verdict that withholds or stays undecided, and no open pull request, so Owlery offers no inspection: the chain of a pane's session gives one.";

/**
 * What a work item offers, read from its values alone. Nothing, with its
 * sentence, where the daemon holds no reading of the branch (`inspection`
 * absent), where the work item is archived, where its route takes no
 * inspection (`reviewed` holds a commit, or the route is the review alone,
 * which takes no inspection at any step), where its chain is `running` or
 * `parked`, and where its pull request merged, which leaves no step of its
 * route to run. Otherwise `new` where the inspection lapsed, or where the
 * head holds no inspection and the newest verdict block reads `withheld` or
 * `undecided`; `first` where the head holds no inspection, the records hold
 * no verdict and the pull request is open; and nothing otherwise, as where
 * the inspection is cleared.
 */
export function inspectionOffer(workItem: Pick<WorkItem, "archivedAt" | "chain" | "pullRequest"> & Partial<Pick<WorkItem, "inspection" | "recorded" | "reviewed" | "route">>): Offered {
  const { inspection, recorded, reviewed, archivedAt, chain, pullRequest, route } = workItem;
  if (inspection === undefined) return { refused: "Owlery has not read the work item's branch yet, so it offers no inspection." };
  if (archivedAt !== null) return { refused: "The work item is archived, so it takes no inspection." };
  // `reviewed` holds the head only where the rounds hold, so the review alone is read from its route as well.
  if ((reviewed !== undefined && reviewed !== null) || route?.route === "review") return { refused: "The work item's route takes no inspection." };
  if (chain?.state === "running") return { refused: "The work item's chain is running already." };
  if (chain?.state === "parked") return { refused: "The work item's chain waits for the answers to its questions. Answer them first." };
  if (pullRequest?.state === "merged") return { refused: `The work item's pull request #${String(pullRequest.number)} merged, so no step of its route is left to run.` };
  if (inspection?.state === "lapsed") return { offers: "new" };
  if (inspection?.state === "cleared") return { refused: "The work item's inspection is cleared at its branch's head, so there is nothing to inspect again." };
  const verdict = recorded?.verdict ?? null;
  if (verdict !== null && (verdict.is === "withheld" || verdict.is === "undecided")) return { offers: "new" };
  if (verdict === null && pullRequest?.state === "open") return { offers: "first" };
  return { refused: NOTHING_TO_OFFER };
}
