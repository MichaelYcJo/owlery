// The strip of a work item's tabs in the page, under the view's head: the
// places' tabs, which stand still at its start, the panes' tabs in a part of
// their own after them, which scrolls sideways where they overflow it and
// draws no scroll bar, and "More tabs" at its end while they do. The pane's
// tab that comes in front, the one in front of a view entered and the one in
// front when the part narrows is scrolled whole into the part's sight, and a
// drawing that keeps the same tab in front keeps the person's own scroll, but
// where that tab stood whole in sight and a mark or a name made it wider. A
// wheel's vertical turn over the part scrolls it sideways, and "More tabs"
// opens a menu of the panes' tabs out of sight at its press. What it decides
// apart from the page is ./view/tab-strip, and the tabs themselves are
// ./tabs, which ./work-item-view draws into the strip.
import { openMenu } from "./menu";
import { byId, held } from "./shared";
import { broughtToFront, front, putInFront, screenOf, showView, viewed } from "./screens";
import { inSight, MORE_TABS, MORE_TABS_SAYS, moreTabsMenu, outOfSight, overflows, scrollIntoSight, sidewaysScroll, type Span } from "./view/tab-strip";
import { paneAtWork } from "../shared/pane-at-work";
import { tabLabel } from "../shared/words";
import { paneTabs } from "./view/work-item";

/** The panes' part of the strip, the element that scrolls, and "More tabs". */
const part = byId("tabs");
const more = byId<HTMLButtonElement>("tabs-more");
/** The tab in front at the strip's last drawing, a pane's id or a place's name, of whichever view it was, and none before the window's first drawing of a view. */
let drawnFront: string | undefined;

/** An element's edges along the strip. */
function span(element: Element): Span {
  const { left, right } = element.getBoundingClientRect();
  return { left, right };
}

/** Draws "More tabs" where the panes' tabs overflow their part, and not where they fit it. Its own width is the part's room where it stands, so the room is read as it would be without it. */
function fit(): void {
  const tabs = part.children;
  const first = tabs[0];
  const last = tabs[tabs.length - 1];
  const content = first === undefined || last === undefined ? 0 : span(last).right - span(first).left;
  const room = part.getBoundingClientRect().width + (more.hidden ? 0 : more.getBoundingClientRect().width);
  more.hidden = !overflows(content, room);
}

/** Scrolls the pane's tab in front, where one is, whole into the part's sight. */
function frontIntoSight(): void {
  const tab = part.querySelector(".tab.active");
  if (tab !== null) part.scrollLeft = scrollIntoSight(span(part), span(tab), part.scrollLeft);
}

/** Whether the pane's tab in front, where one is, stands whole in the part's sight, which the drawing of the panes' tabs asks before it replaces them. */
export function frontStands(): boolean {
  const tab = part.querySelector(".tab.active");
  return tab !== null && inSight(span(part), span(tab));
}

/**
 * Fits the strip to the tabs just drawn into it, `inFront` being the tab in
 * front, a pane's id or a place's name, and `setAnew` whether the drawing
 * sets the view's pane in front anew. Where another tab is in front than at
 * the last drawing, or the pane in front is set anew, the pane's tab in
 * front is scrolled into the part's sight; a place's tab that comes in front
 * scrolls nothing, as it stands still. A view entered has its pane in front
 * set anew at its first drawing (./work-item-view, `enterView`), whether it
 * was entered from another view, from another screen or while it stood on
 * screen with the same pane in front, as a click on a notification enters
 * it. A drawing that keeps the same tab in front keeps the person's scroll,
 * but where that tab stood whole in sight before the drawing, `stood`
 * (`frontStands`), it does so after it: a mark or a name can make it, or a tab
 * before it, wider.
 */
export function showStrip(inFront: string, setAnew: boolean, stood: boolean): void {
  fit();
  if (drawnFront === inFront && !setAnew && !stood) return;
  drawnFront = inFront;
  frontIntoSight();
}

/** Opens "More tabs"' menu under it, listing the panes' tabs not whole in sight at the press. An item's press acts on the panes the daemon lists then: a pane no longer listed is left alone, and any other comes in front with its tab scrolled into sight and the keyboard in it. */
function openMore(): void {
  const workItem = viewed();
  if (!workItem) return;
  const listed = paneTabs(workItem, held.sessions);
  const setupPane = workItem.setup?.paneId ?? null;
  const out = outOfSight(span(part), [...part.children].map(span));
  const items = moreTabsMenu(
    listed.map((session) => ({ id: session.id, label: tabLabel(session, listed, held.paneKinds, setupPane), colour: session.colour ?? null, atWork: paneAtWork(session) })),
    out,
  );
  const box = more.getBoundingClientRect();
  openMenu(
    MORE_TABS,
    items,
    { x: box.left, y: box.bottom },
    (action) => {
      const viewing = held.viewing;
      if (action.do !== "frontPane" || viewing === undefined || !held.sessions.some((session) => session.id === action.id && session.workItemId === viewing)) return;
      putInFront(null);
      broughtToFront(viewing, action.id);
      showView();
      frontIntoSight();
      screenOf(front)?.term.focus();
    },
    () => more,
  );
}

/** Wires "More tabs", the wheel over the panes' part, and the scroll of the pane's tab in front into sight when the strip's width changes. */
export function initStrip(): void {
  more.setAttribute("aria-label", MORE_TABS);
  more.title = MORE_TABS_SAYS;
  more.addEventListener("click", openMore);
  part.addEventListener(
    "wheel",
    (event) => {
      if (more.hidden) return;
      const by = sidewaysScroll(event, part.clientWidth);
      if (by === 0) return;
      event.preventDefault();
      part.scrollLeft += by;
    },
    { passive: false },
  );
  // The strip's width changes with a narrower or wider window, with a view shown after another screen, and with the tabs while they fit; "More tabs" drawn or not changes it too, and the observer's second call finds it fitted.
  const strip = part.parentElement;
  if (strip !== null)
    new ResizeObserver(() => {
      fit();
      frontIntoSight();
    }).observe(strip);
}
