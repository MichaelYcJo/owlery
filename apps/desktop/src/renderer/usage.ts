// The usage meter in the sidebar's foot, before the Accounts entry, and the
// usage panel its press opens above it: the panel's blocks, its refresh of an
// account's usage with the refusal said in it, a press on an account, which
// opens the account dialog of the work item whose view is on screen with that
// account chosen, or the Accounts dialog where no work item's view is, and
// its last item, "Accounts…". The meter follows the account in front, so it
// is drawn again at each message that changes what it reads and at each
// change of the screen, the pane or the place in front. What the meter and
// the panel say is ./view/usage's.
import { openAccounts } from "./accounts";
import type { DrawHold } from "./press";
import { byId, held, request, send } from "./shared";
import { front, viewed, whenFrontMoves } from "./screens";
import { shareWords } from "../shared/protocol-accounts";
import { frontAccount, type Meter, REFRESH_SAYS, type UsageBlock, type UsageWindow, usageBlocks, usageMeter } from "./view/usage";
import { openAccount } from "./work-item-dialogs";

const meter = byId<HTMLButtonElement>("usage-meter");
const panel = byId("usage-panel");
const blocksPlace = byId("usage-blocks");
const usageError = byId("usage-error");

// The refreshes the panel asked for, whose refusal it says.
const asked = new Set<number>();
// What opens a work item's view, which the root hands this module (`initUsage`).
let openView: (workItemId: number) => void = () => {};

/** The account in front, as `frontAccount` gives it for the screen, the pane and the place in front, or nothing against a daemon that keeps no accounts. */
function accountInFront(): number | undefined {
  const accounts = held.accounts;
  if (accounts === null) return undefined;
  const workItem = viewed();
  if (workItem === undefined) return frontAccount(accounts, null);
  // A place in front of the panes leaves no pane in front (./work-item-view, `showView`).
  const pane = held.sessions.find((session) => session.id === front);
  return frontAccount(accounts, { workItem, repository: held.repositories.find((repository) => repository.id === workItem.repoId), pane });
}

/** Draws a track: filled from its left by `share`, in the colour of `status`, and empty where no share is given. */
function drawTrack(track: HTMLElement, share: number | null, status: Meter["status"]): void {
  const fill = track.querySelector<HTMLElement>(".usage-fill");
  if (fill) fill.style.width = share === null ? "0" : `${String(Math.min(Math.max(share, 0), 1) * 100)}%`;
  if (share === null || status === null) delete track.dataset.status;
  else track.dataset.status = status;
}

/** A new track with its fill, and the share after it, drawn as the meter draws them. */
function track(share: number | null, status: Meter["status"]): HTMLElement[] {
  const made = document.createElement("span");
  made.className = "usage-track";
  const fill = document.createElement("span");
  fill.className = "usage-fill";
  made.append(fill);
  drawTrack(made, share, status);
  const figure = document.createElement("span");
  figure.className = "usage-share";
  figure.textContent = share === null ? "" : shareWords(share);
  return [made, figure];
}

/** A line of words of a block, in the panel's caption. */
function said(text: string, className = "usage-says"): HTMLElement {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  return line;
}

/** A window's row: its name, the time until it resets, its track and its share. */
function windowRow(window: UsageWindow): HTMLElement {
  const row = document.createElement("div");
  row.className = "usage-window";
  const name = document.createElement("span");
  name.className = "window-name";
  name.textContent = window.name;
  const says = document.createElement("span");
  says.className = "window-says";
  says.textContent = window.says;
  row.append(name, says, ...(window.share === null ? [] : track(window.share, window.status)));
  return row;
}

/** A button of the panel, with the key its keyboard is kept on across a drawing. */
function panelButton(text: string, key: string, act: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.dataset.usageKey = key;
  button.addEventListener("click", act);
  return button;
}

/** One account's block: its head, a button that opens the account dialog or the Accounts dialog, then its windows or its sentence, what runs under it, its last refresh and "Refresh usage". */
function blockElement(block: UsageBlock): HTMLElement {
  const element = document.createElement("div");
  element.className = "usage-block";
  element.dataset.account = String(block.id);
  const head = panelButton("", `head-${String(block.id)}`, () => pressAccount(block.id));
  head.className = "usage-head";
  const name = document.createElement("span");
  name.className = "usage-name";
  name.textContent = block.name;
  head.append(name);
  if (block.inFront) {
    const mark = document.createElement("span");
    mark.className = "in-front";
    mark.textContent = "In front";
    head.append(mark);
  }
  if (block.age !== null) {
    const age = document.createElement("span");
    age.className = "age";
    age.textContent = block.age;
    head.append(age);
  }
  element.append(head, ...block.windows.map(windowRow));
  if (block.says !== null) element.append(said(block.says));
  if (block.runs !== null) {
    const runs = document.createElement("div");
    runs.className = "usage-runs";
    const counted = document.createElement("span");
    counted.textContent = block.runs;
    runs.append(counted, ...block.workItems.map(({ id, title }) => panelButton(title, `work-item-${String(block.id)}-${String(id)}`, () => openWorkItem(id))));
    element.append(runs);
  }
  if (block.refreshed !== null) element.append(said(block.refreshed));
  if (block.offersRefresh) {
    const refresh = panelButton("Refresh usage", `refresh-${String(block.id)}`, () => askRefresh(block.id));
    refresh.className = "quiet usage-refresh";
    element.append(said(REFRESH_SAYS), refresh);
  }
  return element;
}

/** Draws the panel's blocks for the account in front `id`, and keeps the keyboard on the button it was on, or on the panel itself where that button is not drawn again, so Escape still closes it. */
function drawPanel(id: number): void {
  const focused = document.activeElement instanceof HTMLElement && blocksPlace.contains(document.activeElement) ? document.activeElement.dataset.usageKey : undefined;
  blocksPlace.replaceChildren(...usageBlocks(held.accounts, id, Date.now(), held.sessions, held.headless, held.workItems).map(blockElement));
  if (focused !== undefined) (blocksPlace.querySelector<HTMLElement>(`[data-usage-key="${focused}"]`) ?? panel).focus();
}

/** Draws the usage meter for the account in front, and the panel where it is open and `withPanel` holds; hides both against a daemon that keeps no accounts. */
export function drawUsage(withPanel = true): void {
  const id = accountInFront();
  const shown = id === undefined ? null : usageMeter(held.accounts, id, Date.now());
  meter.hidden = shown === null;
  if (shown === null || id === undefined) {
    closePanel(false);
    return;
  }
  const meterTrack = meter.querySelector<HTMLElement>(".usage-track");
  if (meterTrack) drawTrack(meterTrack, shown.share, shown.status);
  const figure = meter.querySelector<HTMLElement>(".usage-share");
  if (figure) figure.textContent = shown.share === null ? "" : shareWords(shown.share);
  meter.title = shown.says;
  meter.setAttribute("aria-label", shown.says);
  if (withPanel && !panel.hidden) drawPanel(id);
}

/** Places the open panel above the meter, at its left edge, moved in where it would pass the window's edge. */
function placePanel(): void {
  const box = meter.getBoundingClientRect();
  const width = panel.getBoundingClientRect().width;
  panel.style.left = `${String(Math.max(0, Math.min(box.left, window.innerWidth - width)))}px`;
  panel.style.bottom = `${String(window.innerHeight - box.top + 4)}px`;
}

/** A press outside the open panel and its meter closes the panel. The press goes on to what it was made on, so the keyboard is not returned. */
function onPress(event: Event): void {
  const on = event.target;
  if (on instanceof Node && (panel.contains(on) || meter.contains(on))) return;
  closePanel(false);
}

/** Escape closes the open panel and returns the keyboard to the meter. */
function onKey(event: KeyboardEvent): void {
  if (event.key !== "Escape") return;
  event.preventDefault();
  event.stopPropagation();
  closePanel(true);
}

/** Opens the panel above the meter, drawn for the account in front, with the keyboard on its first button. */
function openPanel(): void {
  const id = accountInFront();
  if (id === undefined) return;
  usageError.textContent = "";
  panel.hidden = false;
  meter.setAttribute("aria-expanded", "true");
  drawPanel(id);
  placePanel();
  document.addEventListener("pointerdown", onPress, true);
  panel.querySelector<HTMLElement>("button")?.focus();
}

/** Closes the panel where it is open, and returns the keyboard to the meter where `returning` says so. */
function closePanel(returning: boolean): void {
  if (panel.hidden) return;
  panel.hidden = true;
  meter.setAttribute("aria-expanded", "false");
  usageError.textContent = "";
  document.removeEventListener("pointerdown", onPress, true);
  if (returning) meter.focus();
}

/** Sends a refresh of an account's usage, whose refusal the panel says. */
function askRefresh(id: number): void {
  const requestId = request();
  asked.add(requestId);
  usageError.textContent = "";
  send({ type: "refreshUsage", requestId, id });
}

/** Takes the daemon's answer to a refresh the panel asked for: a refusal is said in the panel, which stays open, and `done` says nothing, since the `accounts` that carries the refresh draws it. It answers whether the request was the panel's. */
export function takeUsageAnswer(requestId: number, refusal: string | null): boolean {
  if (!asked.delete(requestId)) return false;
  usageError.textContent = refusal ?? "";
  return true;
}

/** A press on an account's block: it sets nothing, and opens the account dialog of the work item whose view is on screen with that account chosen, or the Accounts dialog where no work item's view is. */
function pressAccount(id: number): void {
  closePanel(false);
  const workItem = viewed();
  if (workItem === undefined) openAccounts();
  else openAccount(workItem.id, id);
}

/** Opens the view of a work item a block names. */
function openWorkItem(workItemId: number): void {
  closePanel(false);
  openView(workItemId);
}

/** Wires the meter, the panel and its last item, and has the meter follow the pane and the place in front. `open` opens a work item's view. `draws` is the root's hold on the window's draws. A move of the pane or the place in front draws the meter at once, whoever made it and whether or not a press is held, since the meter's draw replaces no button: a press on a pane's terminal puts that pane in front before its release. It draws the open panel through the hold, since the panel's draw replaces its buttons: the daemon's `inbox` moves the pane in front where it closed that pane, and a press held in the open panel then keeps its click (./press). */
export function initUsage(open: (workItemId: number) => void, draws: Pick<DrawHold, "draw">): void {
  openView = open;
  whenFrontMoves(() => {
    drawUsage(false);
    if (!panel.hidden) draws.draw(drawUsage);
  });
  meter.addEventListener("click", () => {
    if (panel.hidden) openPanel();
    else closePanel(true);
  });
  panel.addEventListener("keydown", onKey);
  byId("usage-accounts").addEventListener("click", () => {
    closePanel(false);
    openAccounts();
  });
}
