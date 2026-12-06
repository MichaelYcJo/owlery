// The control in a work item's view that opens its pull request (H7 of #64):
// the button `data-pull-request-act="open"`, its sentence in the element
// `data-pull-request-says`, the element `data-way-back` after it, which holds
// a control of #66's way back of its own (./new-inspection), shown where the
// work item offers an inspection, and the daemon's refusal of a press under
// them, all in the view's pull request section. Its words stand in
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
// #66's control in the section's place of the way back, drawn with the control for the same work item.
const wayBack = newInspectionIn();
offer.querySelector<HTMLElement>("[data-way-back]")!.append(wayBack.element);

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

/** Draws the control for the work item, with #66's control in the place of the way back, and says whether it is shown: it is hidden where the press offers nothing. */
export function showOpenPullRequest(workItem: WorkItem): boolean {
  shownFor = workItem.id;
  const count = held.repositories.find((repository) => repository.id === workItem.repoId)?.hotfixPullRequests ?? 0;
  const words = openPullRequestWords(workItem, count, { pressing: pressing.has(workItem.id), answer: answers.get(workItem.id) ?? null });
  offer.hidden = words === null;
  if (words === null) return false;
  button.textContent = words.label;
  button.disabled = !words.enabled;
  says.textContent = words.says;
  refused.textContent = words.answer;
  wayBack.draw(workItem);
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
