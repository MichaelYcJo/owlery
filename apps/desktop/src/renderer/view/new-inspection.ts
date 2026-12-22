// The words and values of the control of the way back to a cleared
// inspection, which stands after the words of the inspection's place at a
// work item's view's foot and in the places of the way back of the commit bar
// and of the pull request section (../new-inspection): what its button says
// for the inspection the work item offers (shared/new-inspection.ts),
// whether a press waits for the daemon's
// answer, the refusal that stands under it, and whether the bar's place
// stands. Like every module of this folder, it draws nothing.
import { type InspectionOffer, inspectionOffer } from "../../shared/new-inspection";
import type { WorkItem } from "../../shared/protocol-work-item";
import { wayBackSays } from "./hand-git";

/** The button's words where the work item offers a new inspection. */
export const NEW_INSPECTION = "New inspection";

/** The button's words where it offers a first inspection. */
export const FIRST_INSPECTION = "First inspection";

/** What the button says to a pointer, for each inspection it offers. */
const TITLES: Record<InspectionOffer, string> = {
  new: "Start the work item's chain for a new inspection of its branch's head: a review round over what changed where one is owed, each check owed on this machine and the inspector",
  first: "Start the work item's chain for its branch's first inspection: round 1 over the branch since its base, each check owed on this machine and the inspector",
};

/** The window's last press of the control: the work item pressed for, the request that waits for the daemon's answer, null once it answered, and the sentence it refused the press with, null where it did not. */
export interface InspectionPress {
  workItemId: number;
  requestId: number | null;
  refusal: string | null;
}

/** What the control shows for a work item: the inspection offered, the button's words and title, whether a press of it waits for the daemon's answer, and the refusal under it, empty where none stands. */
export interface NewInspectionShown {
  offered: InspectionOffer;
  words: string;
  title: string;
  waiting: boolean;
  refusal: string;
}

/**
 * What the control shows for the work item, given the window's last press,
 * or null where the work item offers nothing, so the foot holds no button.
 * A press waits, and its refusal stands, for the work item it was made for
 * alone, until the next press.
 */
export function newInspectionShown(workItem: WorkItem, press: InspectionPress | null): NewInspectionShown | null {
  const offer = inspectionOffer(workItem);
  if ("refused" in offer) return null;
  const own = press !== null && press.workItemId === workItem.id ? press : null;
  return { offered: offer.offers, words: offer.offers === "new" ? NEW_INSPECTION : FIRST_INSPECTION, title: TITLES[offer.offers], waiting: own !== null && own.requestId !== null, refusal: own?.refusal ?? "" };
}

/** Whether the commit bar's place of the way back stands for the work item: where it says that a commit lapsed the inspection, or where the work item offers an inspection, whose control it then holds, alone where no lapse is said. */
export function wayBackStands(workItem: WorkItem): boolean {
  return wayBackSays(workItem.inspection) !== null || !("refused" in inspectionOffer(workItem));
}
