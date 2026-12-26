// The control that starts a work item's chain: a button, "New inspection",
// "First inspection" or "Continue chain", where the work item offers a start,
// and the sentence of a refused press under it. It stands after the words of
// the inspection's place at a work item's view's foot, which ./column places
// and draws again with the foot, in the commit bar's place of the way back,
// which ./commit-bar draws with the bar, in that of a file's head in the Files
// tab, which ./file-edit draws with the head, and in the pull request
// section's, which ./open-pull-request draws with its control. A press of
// any of them sends the daemon a `startInspection`, which starts the work item's
// chain, and the window's one press is drawn in every place. The daemon's
// answer is taken as every answer the Changes tab waits for is (./draws), since
// a refusal under the button moves what stands below the commit bar. What it says is
// a function of ./view/new-inspection.
import type { WorkItem } from "../shared/protocol-work-item";
import { tabDraws } from "./draws";
import { part, request, send } from "./shared";
import { type InspectionPress, newInspectionShown } from "./view/new-inspection";

// The window's last press, which waits for the daemon's answer or holds its refusal, for the work item it was made for.
let press: InspectionPress | null = null;

/** One place's control: its element, its button, the line of a refused press under it, and the work item it was last drawn for. */
interface Drawing {
  element: HTMLElement;
  button: HTMLButtonElement;
  refusal: HTMLElement;
  workItem: WorkItem | null;
}

/** Every control made, each drawn again after a press and after the daemon's answer to it. */
const drawings: Drawing[] = [];

/** Makes a control, hidden until it is drawn for a work item that offers a start of its chain. */
function made(): Drawing {
  const element = document.createElement("span");
  element.className = "new-inspection";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  const refusal = part("refusal", "");
  element.append(button, refusal);
  element.hidden = true;
  const drawing: Drawing = { element, button, refusal, workItem: null };
  button.addEventListener("click", () => pressed(drawing.workItem));
  drawings.push(drawing);
  return drawing;
}

/** Sends the press of a control for the work item it was drawn for, and draws every control again. */
function pressed(workItem: WorkItem | null): void {
  // One request a press: a second press before the daemon has answered is let go.
  if (!workItem || (press !== null && press.workItemId === workItem.id && press.requestId !== null)) return;
  const requestId = request();
  press = { workItemId: workItem.id, requestId, refusal: null };
  send({ type: "startInspection", requestId, workItemId: workItem.id });
  drawAll();
}

/**
 * Draws a control for the work item (./view/new-inspection,
 * `newInspectionShown`): hidden where the work item offers nothing, and
 * otherwise the button's words and title, off while a press of it waits for
 * the daemon's answer, and the refusal of the last press of it under it, as
 * plain text.
 */
function drawn(drawing: Drawing, workItem: WorkItem): void {
  drawing.workItem = workItem;
  const shown = newInspectionShown(workItem, press);
  drawing.element.hidden = shown === null;
  if (shown === null) return;
  drawing.button.textContent = shown.words;
  drawing.button.title = shown.title;
  drawing.button.dataset.offered = shown.offered;
  drawing.button.disabled = shown.waiting;
  // The daemon's sentence is plain text, never markup.
  drawing.refusal.textContent = shown.refusal;
}

/** Draws every control again for the work item it was last drawn for: the press, the answer and the refusal change what a control shows, and the drawings of the foot and the bar give each control its work item as the window's lists hold it. */
function drawAll(): void {
  for (const drawing of drawings) if (drawing.workItem !== null) drawn(drawing, drawing.workItem);
}

/** The foot's control. */
const foot = made();

/** The foot's control, which ./column puts after the words of the inspection's place at the view's foot once. */
export function newInspectionControl(): HTMLElement {
  return foot.element;
}

/** Draws the foot's control for the view's work item. */
export function drawNewInspection(workItem: WorkItem): void {
  drawn(foot, workItem);
}

/** A control of its own for a place of the way back, the commit bar's, a file's head's or the pull request section's, and what draws it for that place's work item. */
export function newInspectionIn(): { element: HTMLElement; draw: (workItem: WorkItem) => void } {
  const drawing = made();
  return { element: drawing.element, draw: (workItem) => drawn(drawing, workItem) };
}

/** Takes the daemon's answer that the chain of a press started, and answers whether the request was the control's. The `inbox` that follows carries the chain as running, which takes the button away. */
export function takeInspectionStarted(requestId: number): boolean {
  return takeHeld(requestId, () => null);
}

/** Has the press waiting on the request become what `next` gives once no press of the mouse is held and no menu of the tab stands open, where it still waits then, and draws every control again. It answers at once whether the request was the control's. */
function takeHeld(requestId: number, next: (waiting: InspectionPress) => InspectionPress | null): boolean {
  if (press === null || requestId !== press.requestId) return false;
  tabDraws.draw(() => {
    if (press === null || requestId !== press.requestId) return;
    press = next(press);
    drawAll();
  });
  return true;
}

/** Takes the daemon's refusal of a request, and answers whether it was the control's: the sentence stands under the button, which is on again. */
export function takeInspectionRefusal(requestId: number, said: string): boolean {
  return takeHeld(requestId, (waiting) => ({ ...waiting, requestId: null, refusal: said }));
}
