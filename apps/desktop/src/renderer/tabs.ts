// The tabs of a work item's view and the dialogs of a pane: a pane's tab
// with its menu and its close, the tabs of the back, the Changes tab and the
// Files tab, the dialog that asks before a close of panes that are at work,
// and the dialogs that change a pane's account and rename its tab, with their
// waits on the daemon's answer.
// What a tab and its menu say is ./view/stage and ../shared/words, and what
// a close and a change of account say is ./view/pane and ./view/accounts.
import { PANE_NAME_CHARS, type SessionInfo } from "../shared/protocol-sessions";
import { openMenu as openItemMenu } from "./menu";
import { byId, held, part, request, send, stateIcon } from "./shared";
import { paneAccountChange, tabAccount } from "./view/accounts";
import { BACK_TAB } from "./view/inspection";
import { agentLeft, closeAsks, closeSays } from "./view/pane";
import { tabMenu, tabSays } from "./view/stage";
import { paneAtWork } from "../shared/pane-at-work";
import { tabLabel } from "../shared/words";
import { paneTabs } from "./view/work-item";
import { front, viewed, screenOf, broughtToFront, putInFront, showView, type Place } from "./screens";
import { CHANGES_TAB } from "./view/diff";
import { FILES_TAB } from "./view/files";
import { unsavedMark } from "./file-edit";

// The panes the dialog that asks before a close of panes asked about last, in the tabs' order, which its main button closes. Once that dialog has closed they decide nothing, since a close of a dialog that is not open does nothing.
export let asking: number[] = [];
export const closeDialog = byId<HTMLDialogElement>("close-pane-dialog");
export const paneAccountDialog = byId<HTMLDialogElement>("pane-account-dialog");
const paneAccountMenu = byId<HTMLSelectElement>("pane-account-menu");
const paneAccountError = byId("pane-account-error");
const paneAccountSubmit = byId<HTMLButtonElement>("pane-account-submit");
/** The pane whose account the dialog changes, while it is open, and the request it sent, until the daemon answers it. */
export let accountChange: { pane: number; requestId: number | undefined } | undefined;
export const paneNameDialog = byId<HTMLDialogElement>("pane-name-dialog");
const paneNameField = byId<HTMLInputElement>("pane-name-field");
const paneNameError = byId("pane-name-error");
const paneNameSubmit = byId<HTMLButtonElement>("pane-name-submit");
/** The pane the rename dialog names, while it is open, and the request it sent, until the daemon answers it. */
export let paneNaming: { pane: number; requestId: number | undefined } | undefined;
const closeSentence = byId("close-pane-sentence");
const closeConfirm = byId("close-pane-confirm");

/**
 * Closes panes of one work item, `sessions` in the tabs' order, as a press of
 * a tab's "×", ⌘W, "Close Pane" of a pane's menu and each close item of a
 * tab's menu ask. The daemon ends each process and takes its session off its
 * lists, and each tab goes at the `inbox` that follows. Where any of them is
 * at work (./view/pane, `closeAsks`), as the lists stand now or as they stood
 * when the pressed tab was drawn, none is closed here: a dialog says what is
 * at work and what the close ends (`showClosing`), with the keyboard on
 * "Cancel", and only its main button sends the closes, one for each pane.
 */
export function closePanes(sessions: readonly SessionInfo[]): void {
  const ids = sessions.map((session) => session.id);
  // The lists can move while the button of a press is held, and the tab under it is drawn once the press ends (./draws). A pane that began to work meanwhile is not closed unasked, and neither is one whose tab still carried the mark.
  if (![...sessions, ...listedAs(ids)].some((session) => closeAsks(session))) {
    for (const id of ids) send({ type: "close", id });
    return;
  }
  asking = ids;
  showClosing();
  // The keyboard starts on "Cancel", the dialog's first button.
  closeDialog.showModal();
}

/** The sessions of the panes `ids` as the daemon lists them now, in that order. */
function listedAs(ids: readonly number[]): SessionInfo[] {
  return ids.flatMap((id) => held.sessions.filter((session) => session.id === id));
}

/** Draws the dialog that asks before a close of panes from the daemon's lists as they are now: it names by its tab's label each pane of the close at work, and says how many panes the close ends (./view/pane, `closeSays`). */
export function showClosing(): void {
  const sessions = listedAs(asking);
  const workItem = held.workItems.find((item) => item.id === sessions[0]?.workItemId);
  const tabs = workItem ? paneTabs(workItem, held.sessions) : sessions;
  const { says, confirm } = closeSays(
    sessions.filter((session) => closeAsks(session)).map((session) => ({ label: tabLabel(session, tabs, held.paneKinds, workItem?.setup?.paneId ?? null), agent: agentLeft(session) })),
    asking.length,
  );
  closeSentence.textContent = says;
  closeConfirm.textContent = confirm;
}

/** What the window offers before a pane's account changes (./view/accounts, `paneAccountChange`), the pane named as its tab names it. */
export function accountOffer(session: SessionInfo): ReturnType<typeof paneAccountChange> {
  const workItem = held.workItems.find((item) => item.id === session.workItemId);
  const label = tabLabel(session, workItem ? paneTabs(workItem, held.sessions) : [session], held.paneKinds, workItem?.setup?.paneId ?? null);
  return paneAccountChange(session, label, held.paneKinds, held.accounts);
}

/** Opens the dialog that changes a running pane's account, which says before the change that a turn or an agent under way is cut, with the first account the pane can change to chosen. */
export function openAccountChange(session: SessionInfo): void {
  const offer = accountOffer(session);
  if (!offer || paneAccountDialog.open) return;
  accountChange = { pane: session.id, requestId: undefined };
  byId("pane-account-head").textContent = offer.heading;
  byId("pane-account-says").textContent = offer.says;
  paneAccountMenu.replaceChildren(...offer.choices.map(({ value, label }) => new Option(label, value)));
  paneAccountError.textContent = "";
  paneAccountSubmit.disabled = false;
  paneAccountDialog.showModal();
  paneAccountMenu.focus();
}

/** Sends the change the dialog chose. One request per answer: the dialog's button stays off until the daemon answers. */
function sendAccountChange(): void {
  if (!accountChange || paneAccountMenu.value === "") return;
  const requestId = request();
  accountChange.requestId = requestId;
  paneAccountError.textContent = "";
  paneAccountSubmit.disabled = true;
  send({ type: "changeAccount", requestId, id: accountChange.pane, accountId: Number(paneAccountMenu.value) });
}

/** Takes the daemon's answer to the dialog's change, `refusal` being its refusal or null for `done`, and answers whether the dialog took it: `done` closes it, and a refusal is shown in it with its button on again. A closed dialog takes no refusal, also before the event of its close came, so the status line says it. */
export function takeAccountChange(requestId: number, refusal: string | null): boolean {
  if (accountChange === undefined || accountChange.requestId !== requestId) return false;
  accountChange.requestId = undefined;
  if (!paneAccountDialog.open) return refusal === null;
  if (refusal === null) paneAccountDialog.close();
  else {
    paneAccountError.textContent = refusal;
    paneAccountSubmit.disabled = false;
  }
  return true;
}

/** Opens the dialog that renames a pane's tab, headed by its label, with the label in its field and all of it selected. */
function openPaneName(session: SessionInfo): void {
  const workItem = held.workItems.find((item) => item.id === session.workItemId);
  if (!workItem || paneNameDialog.open) return;
  const label = tabLabel(session, paneTabs(workItem, held.sessions), held.paneKinds, workItem.setup?.paneId ?? null);
  paneNaming = { pane: session.id, requestId: undefined };
  byId("pane-name-head").textContent = `Rename ${label}`;
  paneNameField.value = label;
  paneNameError.textContent = "";
  paneNameSubmit.disabled = false;
  paneNameDialog.showModal();
  paneNameField.select();
}

/**
 * Sends the name the dialog holds, which the daemon trims. An empty name
 * takes the pane's name off, and so does the label the pane's kind gives it
 * among its tabs (../shared/words, `tabLabel` of the pane with no name), which the
 * field holds at the opening of a pane with no name: a Save of the
 * untouched field would otherwise keep that label as a name, and the number
 * in it would stay when a pane before it closes. One request per answer:
 * "Save" stays off until the daemon answers.
 */
function sendPaneName(): void {
  if (!paneNaming || paneNaming.requestId !== undefined) return;
  const pane = paneNaming.pane;
  const session = held.sessions.find((listed) => listed.id === pane);
  const workItem = held.workItems.find((item) => item.id === session?.workItemId);
  const byKind = session && workItem ? tabLabel({ ...session, name: null }, paneTabs(workItem, held.sessions), held.paneKinds, workItem.setup?.paneId ?? null) : "";
  const trimmed = paneNameField.value.trim();
  const requestId = request();
  paneNaming.requestId = requestId;
  paneNameError.textContent = "";
  paneNameSubmit.disabled = true;
  send({ type: "setPane", requestId, id: pane, name: trimmed === "" || trimmed === byKind ? null : paneNameField.value });
}

/** Takes the daemon's answer to the rename dialog's name, `refusal` being its refusal or null for `done`, and answers whether the dialog took it: `done` closes it, and a refusal is shown in it under the field with "Save" on again. A closed dialog takes no refusal, also before the event of its close came, so the status line says it. */
export function takePaneName(requestId: number, refusal: string | null): boolean {
  if (paneNaming === undefined || paneNaming.requestId !== requestId) return false;
  paneNaming.requestId = undefined;
  if (!paneNameDialog.open) return refusal === null;
  if (refusal === null) paneNameDialog.close();
  else {
    paneNameError.textContent = refusal;
    paneNameSubmit.disabled = false;
  }
  return true;
}

/** Closes the pane in front, as a press of its tab's "×" does. Where no pane is in front, which is so on every screen but a work item's view and in a view whose back is in front, it does nothing. */
export function closeFront(): void {
  const session = held.sessions.find((listed) => listed.id === front);
  if (session) closePanes([session]);
}

/**
 * Opens the menu of a pane's tab with its corner at `at`, named to a screen
 * reader for the tab's label (./view/stage, `tabMenu`). Its items act on the panes
 * the daemon lists at the press, by their ids, since the strip of tabs is
 * drawn anew at each `inbox`. "Rename…" opens the rename dialog, and a
 * swatch of the row sends the tab's colour, which the next `inbox` draws,
 * leaving the keyboard on the pane in front; a refusal of it is told as the
 * window tells a refusal no dialog shows. A close that asks nothing leaves
 * the keyboard on the pane in front, and a close that takes that pane hands
 * it to the pane that comes in front after it. Where the menu closes with no press,
 * the keyboard returns to where it was when the menu opened, and to the pane
 * in front where that element has been drawn anew.
 */
function openTabMenu(pane: number, at: { x: number; y: number }): void {
  const workItem = viewed();
  const session = held.sessions.find((listed) => listed.id === pane);
  if (!workItem || !session) return;
  const listed = paneTabs(workItem, held.sessions);
  const label = tabLabel(session, listed, held.paneKinds, workItem.setup?.paneId ?? null);
  openItemMenu(
    `Menu of ${label}`,
    tabMenu(session, listed),
    at,
    (action) => {
      if (action.do === "renamePane") {
        const named = held.sessions.find((known) => known.id === action.id);
        if (named) openPaneName(named);
        return;
      }
      if (action.do === "colourPane") {
        if (held.sessions.some((known) => known.id === action.id)) send({ type: "setPane", requestId: request(), id: action.id, colour: action.colour });
        screenOf(front)?.term.focus();
        return;
      }
      if (action.do !== "closePanes") return;
      closePanes(action.ids.flatMap((id) => held.sessions.filter((known) => known.id === id)));
      if (!closeDialog.open) screenOf(front)?.term.focus();
    },
    () => screenOf(front)?.term.textarea ?? null,
  );
}

/** A pane's tab among `listed`, its work item's tabs, marked where its pane is on the stage, `shown`, and where it is the one in front, `active`, carrying the working mark before its label where its pane is at work, and the bar of the colour a person gave it. Its label's tooltip and its name to a screen reader say both (./view/stage, `tabSays`). `setupPane` is the pane the work item's setup names, whose tab reads "Setup". */
export function tabElement(session: SessionInfo, listed: readonly SessionInfo[], active: boolean, shown: boolean, setupPane: number | null): HTMLElement {
  const tab = document.createElement("span");
  tab.className = `tab${shown ? " shown" : ""}${active ? " active" : ""}`;
  const label = document.createElement("button");
  label.className = "label";
  label.textContent = tabLabel(session, listed, held.paneKinds, setupPane);
  const colour = session.colour ?? null;
  const atWork = paneAtWork(session);
  if (colour !== null) tab.dataset.colour = colour;
  if (colour !== null || atWork) {
    label.title = tabSays(label.textContent, colour, atWork);
    label.setAttribute("aria-label", label.title);
  }
  if (atWork) label.prepend(stateIcon("working"));
  // The pane's account, where it is another than the one its work item gives, stands after its label.
  const workItem = held.workItems.find((item) => item.id === session.workItemId);
  const accountName = workItem ? tabAccount(session, workItem, held.repositories.find((listed) => listed.id === workItem.repoId), held.accounts) : "";
  const close = document.createElement("button");
  close.className = "close";
  close.textContent = "×";
  // The button shows a mark alone: a screen reader is told its name, and a pointer that rests on it what a press does.
  close.setAttribute("aria-label", `Close ${label.textContent}`);
  close.title = `End ${label.textContent} and close its tab.`;
  label.dataset.keyboard = `pane ${String(session.id)}`;
  close.dataset.keyboard = `close-pane ${String(session.id)}`;
  label.addEventListener("click", () => {
    if (held.viewing === undefined) return;
    putInFront(null);
    broughtToFront(held.viewing, session.id);
    showView();
  });
  close.addEventListener("click", () => closePanes([session]));
  // A press of the right button anywhere on the tab opens the tab's menu, and not the system's.
  tab.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    openTabMenu(session.id, { x: event.clientX, y: event.clientY });
  });
  tab.append(label, ...(accountName === "" ? [] : [part("account", accountName)]), close);
  return tab;
}

/** The words of each place's tab. */
const PLACE_TABS: Record<Place, string> = { back: BACK_TAB, changes: CHANGES_TAB, files: FILES_TAB };

/** The tab of a place in the stage's place, in the view of the work item `workItemId`, in the places' strip before the panes' tabs and with no close mark: the back's first where the work item has one, then the Changes tab, then the Files tab. It is marked where its place is in front, `active`, it carries the unsaved mark after its label where its place holds an unsaved edit, `unsaved`, and a press puts its place in front. */
export function placeTab(workItemId: number, place: Place, active: boolean, unsaved = false): HTMLElement {
  const tab = document.createElement("span");
  tab.className = `tab ${place}${active ? " active" : ""}`;
  const label = document.createElement("button");
  label.className = "label";
  label.textContent = PLACE_TABS[place];
  label.dataset.keyboard = `place ${String(workItemId)} ${place}`;
  label.addEventListener("click", () => {
    if (held.viewing === undefined) return;
    putInFront(place);
    showView();
  });
  // The place has no pane, so a press of the right button on its tab opens no menu, and not the system's either.
  tab.addEventListener("contextmenu", (event) => event.preventDefault());
  tab.append(label, ...(unsaved ? [unsavedMark()] : []));
  return tab;
}

/** Wires the buttons and the close of the dialog that asks before a close of panes, of the dialog that changes a pane's account and of the dialog that renames a pane's tab. */
export function initTabs(): void {
  byId("close-pane-cancel").addEventListener("click", () => closeDialog.close());
  byId("close-pane-confirm").addEventListener("click", () => {
    for (const pane of asking) send({ type: "close", id: pane });
    closeDialog.close();
  });
  // However the dialog closed, by a button, by Escape or because its pane is gone, the keyboard goes back to the pane in front.
  closeDialog.addEventListener("close", () => screenOf(front)?.term.focus());
  byId("pane-account-cancel").addEventListener("click", () => paneAccountDialog.close());
  byId<HTMLFormElement>("pane-account-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendAccountChange();
  });
  // The event of a close can arrive after the dialog opened again, on another pane, and that opening's change is not this close's to forget (issue #672).
  paneAccountDialog.addEventListener("close", () => {
    if (paneAccountDialog.open) return;
    accountChange = undefined;
    screenOf(front)?.term.focus();
  });
  paneNameField.maxLength = PANE_NAME_CHARS;
  byId("pane-name-cancel").addEventListener("click", () => paneNameDialog.close());
  byId<HTMLFormElement>("pane-name-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendPaneName();
  });
  // However the dialog closed, by a button, by Escape or because its pane is gone, the keyboard goes back to the pane in front, and a later answer of the daemon is no longer the dialog's. The event of a close can arrive after the dialog opened again and sent its name, and that opening's name is not this close's to forget (issue #672).
  paneNameDialog.addEventListener("close", () => {
    if (paneNameDialog.open) return;
    paneNaming = undefined;
    screenOf(front)?.term.focus();
  });
}
