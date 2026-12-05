// The control of the way back to a cleared inspection: a button, "New
// inspection" or "First inspection", that stands after the words of the
// inspection's place at a work item's view's foot, where the work item
// offers one, and the sentence of a refused press under it. A press sends
// the daemon a `startInspection`, which starts the work item's chain. What
// it says is a function of ./view/new-inspection; ./column places it at the
// foot and draws it again with the foot.
import type { WorkItem } from "../shared/protocol-work-item";
import { part, request, send } from "./shared";
import { viewed } from "./screens";
import { type InspectionPress, newInspectionShown } from "./view/new-inspection";

// The window's last press, which waits for the daemon's answer or holds its refusal, for the work item it was made for.
let press: InspectionPress | null = null;
// The control is made once, and drawn again for each work item the view shows.
const control = document.createElement("span");
control.className = "new-inspection";
const button = document.createElement("button");
button.type = "button";
button.className = "quiet";
const refusal = part("refusal", "");
control.append(button, refusal);
control.hidden = true;
button.addEventListener("click", () => {
  const workItem = viewed();
  // One request a press: a second press before the daemon has answered is let go.
  if (!workItem || (press !== null && press.workItemId === workItem.id && press.requestId !== null)) return;
  const requestId = request();
  press = { workItemId: workItem.id, requestId, refusal: null };
  send({ type: "startInspection", requestId, workItemId: workItem.id });
  drawNewInspection(workItem);
});

/** The control, which ./column puts after the words of the inspection's place at the view's foot once. */
export function newInspectionControl(): HTMLElement {
  return control;
}

/**
 * Draws the control for the view's work item (./view/new-inspection,
 * `newInspectionShown`): hidden where the work item offers nothing, and
 * otherwise the button's words and title, off while a press of it waits for
 * the daemon's answer, and the refusal of the last press of it under it, as
 * plain text.
 */
export function drawNewInspection(workItem: WorkItem): void {
  const shown = newInspectionShown(workItem, press);
  control.hidden = shown === null;
  if (shown === null) return;
  button.textContent = shown.words;
  button.title = shown.title;
  button.dataset.offered = shown.offered;
  button.disabled = shown.waiting;
  // The daemon's sentence is plain text, never markup.
  refusal.textContent = shown.refusal;
}

/** Takes the daemon's answer that the chain of a press started, and answers whether the request was the control's. The `inbox` that follows carries the chain as running, which takes the button away. */
export function takeInspectionStarted(requestId: number): boolean {
  if (press === null || requestId !== press.requestId) return false;
  press = null;
  const workItem = viewed();
  if (workItem) drawNewInspection(workItem);
  return true;
}

/** Takes the daemon's refusal of a request, and answers whether it was the control's: the sentence stands under the button, which is on again. */
export function takeInspectionRefusal(requestId: number, said: string): boolean {
  if (press === null || requestId !== press.requestId) return false;
  press = { ...press, requestId: null, refusal: said };
  const workItem = viewed();
  if (workItem) drawNewInspection(workItem);
  return true;
}
