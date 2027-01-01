// What the person was shown of the window. A work item's view that shows a
// heavy decision to the person is what reads it, and this module tells the
// daemon so (`ClientMessage`, `decisionsRead`), brings the first unread one
// into sight as a view opens, and tells the daemon that the person looked as
// the window leaves the front (`looked`).
//
// A decision is read once each line of what was decided and of why it is
// costly to undo stood in sight for `SHOWN_MS` (./view/sight, `Shown`). A line
// stands in sight where a pointer over it would reach it, in the focused
// window: so not under a dialog, a menu or a card, not scrolled out of the
// column, not in a part that is hidden, and not in a window behind another
// app's or minimised. The person was also there: since the decision first stood
// in the view and the window last came to the front, they pressed a key or a
// button, turned the wheel or dragged the column's scroll bar, and an opening
// of the view is such an act. The words also stood in sight within `ACT_MS` of
// an act, whatever brought them there, or while a drag of the bar lasted that
// the person then ended. So a decision made while the view stands open before
// an empty chair is not read, nor is one that a change of the page brings into
// sight or uncovers there. An act is an event only a hand makes. The window's
// focus is none, and no move of the pointer is, wherever it goes: the system
// sends both where nobody touched anything, as when a window or a screen
// changes under a pointer that rests.
import type { WorkItem } from "../shared/protocol-work-item";
import { keepColumn } from "./column-place";
import { byId, connected, held, send } from "./shared";
import { LOOK_MS, readsOwed, sameRead, Shown, type ShownRead, type Span, unreadHeavy, withholdsLook } from "./view/sight";

/** The reads the daemon's lists have not taken yet, which outlive the window's reload, as when the daemon went away. */
const KEPT = "heavy-reads-owed";
/** How far apart the points stand that tell whether a line is covered, in pixels: less than a line's height. */
const STEP = 6;
/** How long after an act the person is taken to be there, in milliseconds: time for what the act showed to stand for `SHOWN_MS`, on a slow machine too. */
const ACT_MS = 5_000;

const scroller = byId("view-scroll");
const viewDetail = byId("view-detail");

const shown = new Shown();
let reads: ShownRead[] = kept();
/** The work item as the view last drew it, so a read names the words the person saw and not those of a list that waits for its draw. */
let drawn: WorkItem | undefined;
let timer: number | undefined;
/** When the person last acted in the window, and when each decision of the view was first drawn, on the page's clock. */
let acted = 0;
/** Whether the column's scroll bar was pressed and no release came yet. The page is sent nothing of the pointer that drags the bar until the release, so what stood in sight meanwhile counts only once that came. */
let dragging = false;
const firstDrawn = new Map<string, number>();
/** The decisions a view was brought to as it opened. Each is brought into sight once, so a view opened again stands where the person left it. */
const brought = new Set<string>();
/** Where the person last stood in the column of each work item's view, by the work item's id, and the name of the first unread heavy decision where that stood whole in sight there. The page keeps one place for the column, whichever work item it draws. */
const places = new Map<number, { top: number; whole: string | null }>();

function kept(): ShownRead[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEPT) ?? "[]") as ShownRead[];
  } catch {
    return [];
  }
}

function keep(next: ShownRead[]): void {
  reads = next;
  sessionStorage.setItem(KEPT, JSON.stringify(reads));
}

const nameOf = ({ workItemId, id, says, heavy }: ShownRead): string => JSON.stringify([workItemId, id, says, heavy]);

/** The heavy decisions the view on screen draws and that neither the daemon nor this window holds as read, each with its element. */
function waiting(): { read: ShownRead; element: HTMLElement }[] {
  const workItem = drawn;
  if (workItem === undefined || held.viewing !== workItem.id) return [];
  return unreadHeavy(workItem).flatMap(({ id, says, heavy }) => {
    const read = { workItemId: workItem.id, id, says, heavy };
    const element = viewDetail.querySelector<HTMLElement>(`[data-heavy="${String(id)}"]`);
    return element === null || reads.some((known) => sameRead(known, read)) ? [] : [{ read, element }];
  });
}

/** The words of a decision that are read: from the top of what was decided to the foot of why it is costly to undo. */
function wordsOf(element: HTMLElement): { top: number; bottom: number; left: number; right: number } | null {
  const [what, heavy] = [element.querySelector(".what"), element.querySelector(".heavy")];
  if (what === null || heavy === null || !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return null;
  const [first, last] = [what.getBoundingClientRect(), heavy.getBoundingClientRect()];
  return { top: first.top, bottom: last.bottom, left: first.left, right: first.right };
}

/** The parts of the words in sight, from their top: what the column's box and the page's leave of them, less each row a pointer would not reach. */
function inSight(element: HTMLElement, words: { top: number; bottom: number; left: number; right: number }): Span[] {
  const box = scroller.getBoundingClientRect();
  const [top, bottom] = [Math.max(words.top, box.top, 0), Math.min(words.bottom, box.bottom, window.innerHeight)];
  const columns = [words.left + 1, (words.left + words.right) / 2, words.right - 1];
  const spans: Span[] = [];
  for (let from = top; from < bottom; from += STEP) {
    const to = Math.min(from + STEP, bottom);
    if (columns.every((x) => element.contains(document.elementFromPoint(x, (from + to) / 2)))) spans.push({ top: from - words.top, bottom: to - words.top });
  }
  return spans;
}

/** Whether the window is in front of the person: focused, and drawn. */
const inFront = (): boolean => document.hasFocus() && !document.hidden;

/** One look at the view: tells the daemon what is read by it, and arranges the next look while a decision of the view waits for one and the window is in front. */
function look(): void {
  timer = undefined;
  if (!inFront()) {
    shown.away();
    return;
  }
  const now = performance.now();
  const waits = waiting();
  const read = waits.filter(({ read: decision, element }) => {
    const name = nameOf(decision);
    const words = wordsOf(element);
    // Until the person acts, nobody is known to look, so the decision's time in sight begins with the act. An act of a while ago tells nothing of what stands in sight now.
    return words !== null && acted >= (firstDrawn.get(name) ?? now) && (dragging || now - acted < ACT_MS) && shown.look(now, name, words.bottom - words.top, inSight(element, words)) && !dragging;
  });
  if (read.length > 0) {
    keep([...reads, ...read.map((each) => each.read)]);
    report();
  }
  if (waits.length > read.length) timer = window.setTimeout(look, LOOK_MS);
}

/** Looks at the view now, unless the next look is arranged. */
function watch(): void {
  if (timer === undefined) look();
}

/** Sends the daemon each read its lists do not hold, and lets go of those they do (./view/sight, `readsOwed`). The daemon answers no report, so each of its lists says again what it still misses. */
function report(): void {
  const { kept: still, sent } = readsOwed(reads, [...held.workItems, ...held.archived]);
  if (still.length !== reads.length) keep(still);
  if (!connected()) return;
  for (const workItemId of new Set(sent.map((read) => read.workItemId))) {
    send({ type: "decisionsRead", workItemId, decisions: sent.filter((read) => read.workItemId === workItemId).map(({ id, says, heavy }) => ({ id, says, heavy })) });
  }
}

/** Takes the daemon's lists, once the window holds them: a report the daemon missed goes again, with no press. */
export function listsTaken(): void {
  if (reads.length > 0) report();
}

/** Takes the view as it was just drawn, at each drawing. */
export function viewDrawn(workItem: WorkItem): void {
  if (drawn?.id !== workItem.id) {
    shown.clear();
    firstDrawn.clear();
  }
  drawn = workItem;
  for (const { read } of waiting()) {
    const name = nameOf(read);
    if (!firstDrawn.has(name)) firstDrawn.set(name, performance.now());
  }
  watch();
}

/** Whether the words of a decision stand whole in the column. */
function standsWhole(element: HTMLElement): boolean {
  const [box, words] = [scroller.getBoundingClientRect(), wordsOf(element)];
  return words !== null && words.top >= box.top && words.bottom <= box.bottom;
}

/** Notes where the person stands in the view's column. The engine tells of a scroll a frame after it, by when the person can have left the view, so a scroll of the window's own is noted as it is made. */
function keepPlace(): void {
  if (held.viewing === undefined || held.viewing !== drawn?.id) return;
  const [first] = waiting();
  places.set(held.viewing, { top: scroller.scrollTop, whole: first !== undefined && standsWhole(first.element) ? nameOf(first.read) : null });
}

/** Takes the opening of a view, once it is drawn: brings its first unread heavy decision into sight, once for each decision, and gives the column the place the person left it at where it was brought there before, with the decision in sight still where it stood whole there. It moves no keyboard. */
export function viewOpened(): void {
  acted = performance.now();
  // What stood in sight before the view was left goes on no longer.
  shown.away();
  const [first] = waiting();
  if (first === undefined) return;
  if (brought.has(nameOf(first.read))) {
    const place = places.get(first.read.workItemId);
    scroller.scrollTop = place?.top ?? scroller.scrollTop;
    // What stands over the decision can have grown while the view was away. One the person scrolled out of sight stays out.
    if (place?.whole === nameOf(first.read) && !standsWhole(first.element)) first.element.scrollIntoView({ block: "nearest" });
    return;
  }
  brought.add(nameOf(first.read));
  first.element.scrollIntoView({ block: "nearest" });
  keepPlace();
}

/** Makes a change of `part`, the strip of the path in the view, that comes on its own, and keeps the place of what the person reads (./column-place). At the column's top nothing holds a place, so the change could push the first unread heavy decision out: it stays in sight where its words stood whole in the column. Where that would move what the pointer rests on, the next opening of the view brings it into sight instead. */
export function keepInSight(part: HTMLElement, opening: boolean, change: () => void): void {
  const [first] = waiting();
  const whole = (): boolean => first !== undefined && standsWhole(first.element);
  const stood = whole();
  const pointed = keepColumn(scroller, part, opening, change);
  if (first !== undefined && stood && !whole()) {
    if (pointed) brought.delete(nameOf(first.read));
    else first.element.scrollIntoView({ block: "nearest" });
  }
  keepPlace();
}

/** Tells the daemon that the person looked at what the window shows, as the window stops being in front of them. The daemon keeps the look. It is not told where a daemon of an earlier build would take the look as a read of a heavy decision nobody saw (./view/sight, `withholdsLook`). */
function looked(): void {
  shown.away();
  acted = 0;
  if (connected() && !withholdsLook(held.workItems, held.lastLook, reads)) send({ type: "looked" });
}

export function initDecisionsInSight(): void {
  const act = (): void => {
    // Any other act than the release tells that the release was lost, as where the system took the pointer. Nobody is known to have been there since the press, so what was shown is shown from nothing.
    if (dragging) shown.clear();
    dragging = false;
    if (inFront()) acted = performance.now();
  };
  scroller.addEventListener("scroll", keepPlace);
  window.addEventListener("pointerup", () => {
    dragging = false;
    act();
  }, true);
  for (const kind of ["pointerdown", "keydown", "wheel"]) window.addEventListener(kind, act, { capture: true, passive: true });
  // A press on the bar is one on the column itself, as is one between its parts.
  window.addEventListener("pointerdown", ({ target }) => (dragging = target === scroller), true);
  window.addEventListener("focus", watch);
  window.addEventListener("blur", looked);
  window.addEventListener("pagehide", looked);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) looked();
    else watch();
  });
}
