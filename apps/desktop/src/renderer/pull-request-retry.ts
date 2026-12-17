// The control in a work item's view that retries its stopped pull request
// stage (#1374): the element `pull-request-retry` of the view's pull request
// section, after the pull request's rows and before the elements of the
// control that opens a pull request and of the merge button
// (./open-pull-request, ./merge-pull-request), holding its sentence in the
// element `data-retry-says`, the main button "Retry pull request" and the
// daemon's refusal of a press in the element `data-retry-refused`. A press
// sends the daemon a `startPullRequestStage`, which starts the work item's
// chain for that stage alone
// (`../daemon/daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`),
// and the `inbox` that follows its `done` carries the chain running, which
// takes the control away. What it says is ./view/pull-request-retry's, and
// ./column draws it with the section.
import type { WorkItem } from "../shared/protocol-work-item";
import { byId, held, request, send } from "./shared";
import { pullRequestRetryShown } from "./view/pull-request-retry";

const place = byId("pull-request-retry");
const says = place.querySelector<HTMLElement>("[data-retry-says]")!;
const button = byId<HTMLButtonElement>("pull-request-retry-act");
const refusedLine = place.querySelector<HTMLElement>("[data-retry-refused]")!;

// The work item the control was last drawn for, where it stood.
let shownFor: number | undefined;
// The presses the daemon has not answered yet: the work item of each, by the press's request.
const pressed = new Map<number, number>();
// The daemon's refusal of each work item's last press, by the work item's id, until that work item's next press.
const refusals = new Map<number, string>();

/** Draws the control for the work item the view shows (./view/pull-request-retry, `pullRequestRetryShown`), or hides it where the work item offers no retry, and says whether it stands. The button is the same element at each draw, so the keyboard stays on it. */
export function showPullRequestRetry(workItem: WorkItem): boolean {
  const shown = pullRequestRetryShown(workItem, { pressing: [...pressed.values()].includes(workItem.id), answer: refusals.get(workItem.id) ?? null });
  place.hidden = shown === null;
  shownFor = shown === null ? undefined : workItem.id;
  if (shown === null) return false;
  button.textContent = shown.label;
  button.disabled = !shown.enabled;
  // The daemon's sentences are plain text, never markup.
  says.textContent = shown.says;
  refusedLine.textContent = shown.answer;
  return true;
}

/** Draws the control again for the work item it was drawn for, as the window's lists hold it now. */
function drawAgain(): void {
  const workItem = held.workItems.find((known) => known.id === shownFor);
  if (workItem !== undefined) showPullRequestRetry(workItem);
}

/** Wires the button: a press asks the daemon for the pull request stage of the work item it was last drawn for. */
export function initPullRequestRetry(): void {
  button.addEventListener("click", () => {
    if (shownFor === undefined || button.disabled) return;
    const workItemId = shownFor;
    const requestId = request();
    pressed.set(requestId, workItemId);
    refusals.delete(workItemId);
    send({ type: "startPullRequestStage", requestId, workItemId });
    drawAgain();
  });
}

/** Takes the daemon's `done`, and answers whether it answered a press of this control: the press is over, and the `inbox` that follows carries the chain running. */
export function takePullRequestRetryDone(requestId: number): boolean {
  if (!pressed.delete(requestId)) return false;
  drawAgain();
  return true;
}

/** Takes the daemon's refusal of a request, and answers whether it refused a press of this control, whose sentence then stands under the button of that press's work item, whichever work item the view draws meanwhile. */
export function takePullRequestRetryRefusal(requestId: number, said: string): boolean {
  const workItemId = pressed.get(requestId);
  if (workItemId === undefined) return false;
  pressed.delete(requestId);
  refusals.set(workItemId, said);
  drawAgain();
  return true;
}
