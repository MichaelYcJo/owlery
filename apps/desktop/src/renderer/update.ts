// The window's part of the update: what the main process holds of a newer
// release, which the status line ends in as a notice (./sidebar, `showStatus`),
// and the update's dialog, which that notice and the menu's "Check for
// Updates…" open. Opened from the menu, the dialog asks the main process for a
// look and says its answer once the look ends; opened from the notice, it says
// the version the main process holds. Under its sentence it names the
// releases page, whose press opens it outside Owlery. What the notice and the
// dialog say is ./view/update's.
import type { UpdateAnswer, UpdateState } from "../shared/ipc";
import { RELEASES_PAGE } from "../shared/releases";
import { dialogOpen } from "./dialog";
import { byId, held } from "./shared";
import { showStatus } from "./sidebar";
import { RELEASES_PAGE_OPENS, RELEASES_PAGE_SAYS, updateDialog } from "./view/update";

const updateDialogElement = byId<HTMLDialogElement>("update-dialog");
// The number of the dialog's last opening, so the answer to a look an earlier opening asked for draws nothing in a later one.
let opening = 0;

function showAnswer(answer: UpdateAnswer | null): void {
  const { head, says } = updateDialog(answer);
  byId("update-head").textContent = head;
  byId("update-says").textContent = says;
}

/** Opens the dialog from the status line's notice, on the version the main process holds. Nothing opens over another dialog. */
export function openUpdate(): void {
  if (held.update.kind !== "available" || dialogOpen()) return;
  opening += 1;
  showAnswer({ kind: "available", version: held.update.version });
  updateDialogElement.showModal();
}

/** Opens the dialog at the menu's click while the look runs, and says the look's answer where the dialog is still open from that click. Nothing opens over another dialog, and then no look is asked. */
async function checkForUpdates(): Promise<void> {
  if (dialogOpen()) return;
  opening += 1;
  const mine = opening;
  showAnswer(null);
  updateDialogElement.showModal();
  const answer = await window.owlery.checkForUpdates();
  if (mine === opening && updateDialogElement.open) showAnswer(answer);
}

function takeState(state: UpdateState): void {
  held.update = state;
  showStatus();
}

/** Asks the main process what it holds, takes each change it tells, and wires the menu's entry, the releases page's link and the dialog's button. */
export function initUpdate(): void {
  window.owlery.onUpdateState(takeState);
  void window.owlery.updateState().then(takeState);
  window.owlery.onUpdateMenu(() => void checkForUpdates());
  const page = byId<HTMLButtonElement>("update-page");
  page.textContent = RELEASES_PAGE_SAYS;
  page.title = RELEASES_PAGE_OPENS;
  // The main process opens an `http` or `https` address alone, and none in an app started in the background.
  page.addEventListener("click", () => void window.owlery.openLink(RELEASES_PAGE));
  byId("update-close").addEventListener("click", () => updateDialogElement.close());
}
