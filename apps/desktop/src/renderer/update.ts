// The window's part of the update: what the main process holds of a newer
// release, the notice the status line ends in, which this module draws and
// the sidebar takes through its actions (./sidebar, `showStatus`), and the
// update's dialog, which that notice and the menu's "Check for Updates…"
// open. Opened from the menu, the dialog asks the main process for a
// look and says its answer once the look ends; opened from the notice, it says
// what the main process holds, and says each change of it while it stays
// open. Where it offers the download, its press is the person's word, and the
// dialog then says the download's states as the main process tells them.
// Where it offers the restart into a downloaded release, it names the
// sessions the daemon holds, which keep running, and its press is the second
// word: each unsaved edit is handed to the daemon first, then the app quits,
// or the dialog says why it keeps running. Under its
// sentence it names the releases page, whose press opens it outside Owlery.
// What the notice and the dialog say is ./view/update's.
import type { UpdateState } from "../shared/ipc";
import { RELEASES_PAGE } from "../shared/releases";
import { dialogOpen } from "./dialog";
import { drawSections } from "./dialog-lists";
import { handedOverBeforeEnd } from "./file-edit";
import { byId, held } from "./shared";
import { showStatus } from "./sidebar";
import { runningSessions } from "./view/removal";
import { keptSessions, RELEASES_PAGE_OPENS, RELEASES_PAGE_SAYS, shownOf, UPDATE_NOTICE_OPENS, updateDialog, updateNotice, type UpdateShown } from "./view/update";

const updateDialogElement = byId<HTMLDialogElement>("update-dialog");
const downloadButton = byId<HTMLButtonElement>("update-download");
const restartButton = byId<HTMLButtonElement>("update-restart");
const closeButton = byId<HTMLButtonElement>("update-close");
// The number of the dialog's last opening, so the answer to a look an earlier opening asked for draws nothing in a later one.
let opening = 0;
// Whether the open dialog says what the main process holds, and so each change it tells, rather than the answer to an ask.
let saysHeld = false;

function show(shown: UpdateShown | null): void {
  const { head, says, download, restart } = updateDialog(shown);
  byId("update-head").textContent = head;
  byId("update-says").textContent = says;
  downloadButton.hidden = download === null;
  downloadButton.textContent = download ?? "";
  restartButton.hidden = restart === null;
  restartButton.textContent = restart ?? "";
  // The sessions the daemon holds as the window lists them now, named where the dialog offers the restart they keep running through.
  drawSections("update-sessions", restart === null ? [] : keptSessions(runningSessions(held.workItems, held.archived, held.sessions, held.headless, held.paneKinds)));
  // A dialog holds one main button at most: the download or the restart where one is offered, and "Done" otherwise.
  closeButton.className = download === null && restart === null ? "primary" : "quiet";
}

/** Opens the dialog from the status line's notice, on what the main process holds. Nothing opens over another dialog. */
function openUpdate(): void {
  const shown = shownOf(held.update);
  if (shown === null || dialogOpen()) return;
  opening += 1;
  saysHeld = true;
  show(shown);
  updateDialogElement.showModal();
}

/** The status line's notice of what the main process holds of a newer release: a button that opens the update's dialog, or null where the line names nothing of it. */
export function noticeButton(): HTMLButtonElement | null {
  const says = updateNotice(held.update);
  if (says === "") return null;
  const button = document.createElement("button");
  button.id = "update-notice";
  button.dataset.keyboard = "update";
  button.type = "button";
  button.textContent = says;
  button.title = UPDATE_NOTICE_OPENS;
  button.addEventListener("click", openUpdate);
  return button;
}

/** Opens the dialog at the menu's click while the look runs, and says the look's answer where the dialog is still open from that click. Nothing opens over another dialog, and then no look is asked. */
async function checkForUpdates(): Promise<void> {
  if (dialogOpen()) return;
  opening += 1;
  saysHeld = false;
  const mine = opening;
  show(null);
  updateDialogElement.showModal();
  const answer = await window.owlery.checkForUpdates();
  if (mine === opening && updateDialogElement.open) show(answer);
}

/** The person's word to download: from here on the dialog says what the main process holds, which it tells at each step of the download and its check. */
function download(): void {
  saysHeld = true;
  void window.owlery.downloadUpdate();
}

/** The person's second word: once the daemon answered the hand-over of each unsaved edit the page holds, or the wait for it passed (./file-edit, `handedOverBeforeEnd`), the app quits into the downloaded release, or the main process answers why it keeps running, which the dialog says where no later opening followed. Until then, and where the answer is that nothing was offered, the dialog says what the main process holds. */
async function restart(): Promise<void> {
  saysHeld = true;
  const mine = opening;
  await handedOverBeforeEnd();
  const answer = await window.owlery.restartUpdate();
  if (answer === null || mine !== opening) return;
  saysHeld = false;
  show(answer);
}

/** Takes what the main process tells, and says it in the dialog where the dialog says what the main process holds. A state the status line names nothing of leaves the dialog's words as they stand. */
function takeState(state: UpdateState): void {
  held.update = state;
  showStatus();
  const shown = shownOf(state);
  if (saysHeld && shown !== null) show(shown);
}

/** Asks the main process what it holds, takes each change it tells, and wires the menu's entry, the releases page's link and the dialog's buttons. */
export function initUpdate(): void {
  window.owlery.onUpdateState(takeState);
  void window.owlery.updateState().then(takeState);
  window.owlery.onUpdateMenu(() => void checkForUpdates());
  const page = byId<HTMLButtonElement>("update-page");
  page.textContent = RELEASES_PAGE_SAYS;
  page.title = RELEASES_PAGE_OPENS;
  // The main process opens an `http` or `https` address alone, and none in an app started in the background.
  page.addEventListener("click", () => void window.owlery.openLink(RELEASES_PAGE));
  downloadButton.addEventListener("click", download);
  restartButton.addEventListener("click", () => void restart());
  closeButton.addEventListener("click", () => updateDialogElement.close());
}
