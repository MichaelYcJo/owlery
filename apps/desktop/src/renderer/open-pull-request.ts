// The control in a work item's view that opens its pull request (H7 of #64):
// the button `data-pull-request-act="open"`, its sentence in the element
// `data-pull-request-says`, the element `data-way-back` after it, which holds
// a control of #66's of its own (./new-inspection), shown where the work item
// offers a start of its chain, and the daemon's refusal of a press under
// them, all in the view's pull request section. The merge button
// (./merge-pull-request) stands in the same elements, with its own button,
// where the pull request is open or merged, and draws #66's control through
// `drawWayBack`; the two never stand at once, and ./column shows the elements
// where either stands. Its words stand in
// `./view/open-pull-request.ts`; the daemon's press in
// `../daemon/daemon-open-pull-request.ts`.
import type { PullRequestOpened } from "../shared/protocol-open-pull-request";
import type { WorkItem } from "../shared/protocol-work-item";
import { newInspectionIn } from "./new-inspection";
import { byId, held, request, send } from "./shared";
import { openPullRequestWords } from "./view/open-pull-request";

const offer = byId("pull-request-offer");
const says = offer.querySelector<HTMLElement>("[data-pull-request-says]")!;
const button = offer.querySelector<HTMLButtonElement>('[data-pull-request-act="open"]')!;
const refused = byId("pull-request-refused");
// #66's control in the section's place of the way back, drawn with the control or the merge button for the same work item.
const wayBackPlace = offer.querySelector<HTMLElement>("[data-way-back]")!;
const wayBack = newInspectionIn();
wayBackPlace.append(wayBack.element);

/** Draws #66's control in the section's place of the way back for the work item, which hides it where the work item offers no start of its chain, and shows the place where `shown` holds and hides it otherwise. */
export function drawWayBack(workItem: WorkItem, shown: boolean): void {
  wayBackPlace.hidden = !shown;
  wayBack.draw(workItem);
}

// The press under way of each work item, by the work item's id: its request's id.
const pressing = new Map<number, number>();
// The daemon's refusal of the last press of each work item, by the work item's id, until its next press.
const answers = new Map<number, string>();
// The work item the control was last drawn for.
let shownFor: number | undefined;
// Draws the view again, which the root hands over (`initOpenPullRequest`).
let redraw: () => void = () => {};

/** Takes what draws the view again, and wires the button. */
export function initOpenPullRequest(drawView: () => void): void {
  redraw = drawView;
  button.addEventListener("click", () => {
    if (shownFor === undefined || pressing.has(shownFor)) return;
    const requestId = request();
    pressing.set(shownFor, requestId);
    answers.delete(shownFor);
    send({ type: "openPullRequest", requestId, workItemId: shownFor });
    redraw();
  });
}

/** Draws the control for the work item, with #66's control in the place of the way back where its words give it that place, and says whether it is shown: its button is hidden where the press offers nothing and where the words hold no button, and ./column hides the elements it shares with the merge button where neither stands. */
export function showOpenPullRequest(workItem: WorkItem): boolean {
  shownFor = workItem.id;
  const count = held.repositories.find((repository) => repository.id === workItem.repoId)?.hotfixPullRequests ?? 0;
  const words = openPullRequestWords(workItem, count, { pressing: pressing.has(workItem.id), answer: answers.get(workItem.id) ?? null });
  button.hidden = words === null || words.label === null;
  if (words === null) return false;
  if (words.label !== null) button.textContent = words.label;
  button.disabled = !words.enabled;
  says.textContent = words.says;
  refused.textContent = words.answer;
  drawWayBack(workItem, words.wayBack);
  return true;
}

/** Takes the daemon's answer to a press: the press is over, and the lists that follow carry the pull request. */
export function takeOpened(message: PullRequestOpened): void {
  if (pressing.get(message.workItemId) !== message.requestId) return;
  pressing.delete(message.workItemId);
  redraw();
}

/** Takes the daemon's refusal of a request, where it is a press's: the press is over, and its sentence stands under the control. It says whether it was one. */
export function takeOpenRefused(requestId: number, said: string): boolean {
  const entry = [...pressing].find(([, asked]) => asked === requestId);
  if (entry === undefined) return false;
  pressing.delete(entry[0]);
  answers.set(entry[0], said);
  redraw();
  return true;
}
