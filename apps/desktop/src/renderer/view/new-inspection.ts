// The words and values of the control that starts a work item's chain, which
// stands after the words of the inspection's place at the work item's view's
// foot and in the places of the way back of the commit bar, of a file's head
// and of the pull request section (../new-inspection): what its button says
// for the start the work item offers (shared/new-inspection.ts), whether a
// press waits for the daemon's answer, the refusal that stands under it, and
// whether the place of the way back of the bar and of the file's head stands.
// Like every module of this folder, it draws nothing.
import { type InspectionOffer, inspectionOffer } from "../../shared/new-inspection";
import type { WorkItem } from "../../shared/protocol-work-item";
import { wayBackSays } from "./hand-git";

/** The button's words where the work item offers a new inspection. */
export const NEW_INSPECTION = "New inspection";

/** The button's words where it offers a first inspection. */
export const FIRST_INSPECTION = "First inspection";

/** The button's words where it offers to go on with the chain. */
export const CONTINUE_CHAIN = "Continue chain";

/** The button's words for each start of the chain it offers. */
const WORDS: Record<InspectionOffer, string> = { new: NEW_INSPECTION, first: FIRST_INSPECTION, chain: CONTINUE_CHAIN };

/** What the button says to a pointer, for each start of the chain it offers. */
const TITLES: Record<InspectionOffer, string> = {
  new: "Start the work item's chain for a new inspection of its branch's head: a review round over what changed where one is owed, each check owed on this machine and the inspector",
  first: "Start the work item's chain for its branch's first inspection: each step its records owe, as a review round over the branch since its base, then each check owed on this machine and the inspector",
  chain: "Start the work item's chain at the step its records owe: what they hold as done does not run again",
};

/** The window's last press of the control: the work item pressed for, the request that waits for the daemon's answer, null once it answered, and the sentence it refused the press with, null where it did not. */
export interface InspectionPress {
  workItemId: number;
  requestId: number | null;
  refusal: string | null;
}

/** What the control shows for a work item: the start offered, the button's words and title, whether a press of it waits for the daemon's answer, and the refusal under it, empty where none stands. */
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
  return { offered: offer.offers, words: WORDS[offer.offers], title: TITLES[offer.offers], waiting: own !== null && own.requestId !== null, refusal: own?.refusal ?? "" };
}

/** Whether the place of the way back of the commit bar and of a file's head stands for the work item: where it says that the inspection lapsed, or where the work item offers a start of its chain, whose control it then holds, alone where no lapse is said. */
export function wayBackStands(workItem: WorkItem): boolean {
  return wayBackSays(workItem.inspection) !== null || !("refused" in inspectionOffer(workItem));
}
