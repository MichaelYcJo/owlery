// The hold on a work item's chain near its account's usage limit, at its
// view's foot above the list of the daemon's chain: the chain's sentence and
// "Start now" while the chain rests on the limit, and the dialog a press
// opens, which says what a start before the reset does, lists the accounts
// with room, each leading to the work item's account dialog with that
// account chosen (./work-item-dialogs), and sends the daemon a
// `startPastHold` at its own "Start now". The dialog's wait on the daemon's
// answer is `USAGE_HOLD` (./dialog): `done` closes it, and a refusal stands
// in it in the daemon's words. What each says is a function of
// ./view/usage-hold.
import { ask, type Asking, opened, repositoryOf } from "./dialog";
import { byId, held } from "./shared";
import { START_NOW, START_NOW_TITLE, usageHoldDialog, usageHoldPlace } from "./view/usage-hold";
import { openAccount } from "./work-item-dialogs";

const place = byId("view-usage-hold");
const placeSays = byId("usage-hold-says");
const placeButton = byId<HTMLButtonElement>("usage-hold-start");
const dialog = byId<HTMLDialogElement>("usage-hold-dialog");
const room = byId<HTMLUListElement>("usage-hold-room");
export const USAGE_HOLD: Asking = { dialog, error: byId("usage-hold-error"), button: byId<HTMLButtonElement>("usage-hold-submit") };

/** The work item the place was last drawn for, and the one the open dialog starts. */
let drawnFor: number | null = null;
let dialogFor: number | null = null;

/** Draws the place for the view's work item: the chain's sentence, as plain text, and "Start now" while its chain rests on its account's usage limit, and nothing otherwise. */
export function drawUsageHold(workItemId: number): void {
  const workItem = held.workItems.find((listed) => listed.id === workItemId);
  const shown = workItem === undefined ? null : usageHoldPlace(workItem);
  drawnFor = workItemId;
  place.hidden = shown === null;
  placeSays.textContent = shown?.says ?? "";
}

/** Opens the dialog for the work item the place was drawn for, where its chain still rests on the limit: the chain's sentence, what a start before the reset does, and the accounts with room, whose head stands only where one is listed. Nothing opens over another dialog. */
function openDialog(): void {
  const workItem = held.workItems.find((listed) => listed.id === drawnFor);
  const shown = workItem === undefined ? null : usageHoldDialog(workItem, repositoryOf(workItem.repoId), held.accounts, held.machine, Date.now());
  if (workItem === undefined || shown === null || !opened(USAGE_HOLD)) return;
  dialogFor = workItem.id;
  byId("usage-hold-head").textContent = shown.head;
  // The daemon's sentence is plain text, never markup.
  byId("usage-hold-dialog-says").textContent = shown.says;
  byId("usage-hold-past").textContent = shown.past;
  byId("usage-hold-room-part").hidden = shown.room.length === 0;
  room.replaceChildren(
    ...shown.room.map((account) => {
      const name = document.createElement("span");
      // An account's name is plain text, never markup.
      name.textContent = `${account.name}, ${account.fullest}`;
      const choose = document.createElement("button");
      choose.type = "button";
      choose.className = "quiet";
      choose.textContent = "Choose";
      choose.title = `Choose ${account.name} for this work item`;
      choose.dataset.account = String(account.id);
      // The press sets nothing: the account dialog opens with the account chosen, and the person saves there.
      choose.addEventListener("click", () => {
        dialog.close();
        openAccount(workItem.id, account.id);
      });
      const item = document.createElement("li");
      item.append(name, choose);
      return item;
    }),
  );
  USAGE_HOLD.button.focus();
}

/** Wires the place's button, which opens the dialog, and the dialog's two buttons: "Start now" sends `startPastHold` for the work item the dialog opened for, and "Cancel" closes it and sends nothing. */
export function initUsageHold(): void {
  placeButton.textContent = START_NOW;
  placeButton.title = START_NOW_TITLE;
  USAGE_HOLD.button.textContent = START_NOW;
  placeButton.addEventListener("click", openDialog);
  byId("usage-hold-cancel").addEventListener("click", () => dialog.close());
  byId<HTMLFormElement>("usage-hold-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const workItemId = dialogFor;
    if (workItemId !== null) ask(USAGE_HOLD, (requestId) => ({ type: "startPastHold", requestId, workItemId }));
  });
}
