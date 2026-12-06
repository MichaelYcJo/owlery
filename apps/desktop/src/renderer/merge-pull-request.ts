// The merge button of a work item's pull request section, after its rows, in
// the elements of the control that opens a pull request (./open-pull-request,
// H7 of #64): its sentence in the element `data-pull-request-says`, #66's
// control in the element `data-way-back` where the merge is refused or
// offered on a hotfix branch, and the daemon's refusal of a press under the
// button, which the two controls never show at once. "Merge" sends the
// daemon a `mergePullRequest`, the person's own merge, and "Archive", which
// stands in its place once the pull request merged, opens the archive as the
// work item's menu's "Archive" opens it (./removal, `archive`). What it says is
// ./view/merge-pull-request's, and ./column draws it with the section.
import type { WorkItem } from "../shared/protocol-work-item";
import { drawWayBack } from "./open-pull-request";
import { archive } from "./removal";
import { byId, held, request, send } from "./shared";
import { type MergeAct, mergeShown } from "./view/merge-pull-request";

const place = byId("pull-request-offer");
const button = byId<HTMLButtonElement>("pull-request-act");
const says = place.querySelector<HTMLElement>("[data-pull-request-says]")!;
const refusedLine = byId("pull-request-refused");

// The work item the button was last drawn for, and what its press does.
let shownFor: { workItemId: number; act: MergeAct } | undefined;
// The presses the daemon has not answered yet: the work item of each, by the press's request.
const pressed = new Map<number, number>();
// The daemon's refusal of each work item's last press, with the work item's pull request as it stood then: it stands until that work item's next press, or until the daemon stores another pull request for the work item.
const refusals = new Map<number, { pullRequest: string; said: string }>();

/** The pull request of a work item, as text that changes where any of its facts the daemon stores changes. */
const pullRequestKey = (workItem: WorkItem): string => JSON.stringify({ ...workItem.pullRequest, readAt: 0 });

/** Draws the button for the work item the view shows (./view/merge-pull-request, `mergeShown`), with #66's control beside it where the merge is refused or offered on a hotfix branch, or hides the button where the merge offers nothing, and says whether it is shown. The button is the same element at each draw, so the keyboard stays on it. */
export function showMerge(workItem: WorkItem): boolean {
  const refusal = refusals.get(workItem.id);
  if (refusal !== undefined && refusal.pullRequest !== pullRequestKey(workItem)) refusals.delete(workItem.id);
  const hotfixMerges = held.repositories.find((repository) => repository.id === workItem.repoId)?.hotfixMerges ?? 0;
  const shown = mergeShown(workItem, { pressing: [...pressed.values()].includes(workItem.id), refusal: refusals.get(workItem.id)?.said ?? null }, hotfixMerges);
  button.hidden = shown === null;
  shownFor = shown === null ? undefined : { workItemId: workItem.id, act: shown.act };
  if (shown === null) return false;
  place.hidden = false;
  button.dataset.pullRequestAct = shown.act;
  button.textContent = shown.label;
  button.disabled = shown.disabled;
  // The daemon's sentences are plain text, never markup.
  says.textContent = shown.says;
  refusedLine.textContent = shown.refused;
  drawWayBack(workItem, shown.wayBack);
  return true;
}

/** Draws the button again for the work item it was drawn for, as the window's lists hold it now. */
function drawAgain(): void {
  const workItem = held.workItems.find((known) => known.id === shownFor?.workItemId);
  if (workItem !== undefined) showMerge(workItem);
}

/** Takes the daemon's `pullRequestMerged`, and answers whether it answered this button's press. The `inbox` that follows carries the merged pull request, which turns the button into "Archive". */
export function takeMerged(requestId: number): boolean {
  if (!pressed.delete(requestId)) return false;
  drawAgain();
  return true;
}

/** Takes the daemon's refusal of a request, and answers whether it refused a press of this button, which then stands under the button of that press's work item, whichever work item the view draws meanwhile. */
export function takeMergeRefusal(requestId: number, said: string): boolean {
  const workItemId = pressed.get(requestId);
  if (workItemId === undefined) return false;
  pressed.delete(requestId);
  const workItem = held.workItems.find((known) => known.id === workItemId);
  refusals.set(workItemId, { pullRequest: workItem === undefined ? "" : pullRequestKey(workItem), said });
  drawAgain();
  return true;
}

/** Wires the button: a press merges or opens the archive, by what it was last drawn for. */
export function initMerge(): void {
  button.addEventListener("click", () => {
    if (shownFor === undefined || button.disabled) return;
    const { workItemId, act } = shownFor;
    if (act === "archive") {
      archive(workItemId);
      return;
    }
    const requestId = request();
    pressed.set(requestId, workItemId);
    refusals.delete(workItemId);
    send({ type: "mergePullRequest", requestId, workItemId });
    drawAgain();
  });
}
