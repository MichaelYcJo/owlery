// The strip of a work item's tabs, apart from the page that draws it: which
// of the panes' tabs stand out of sight in their part of the strip, the
// scroll that brings a tab whole into that part, whether the panes' tabs
// overflow it, how far a wheel's turn over it scrolls it sideways, and the
// items of "More tabs"' menu. Like every module of this folder, it draws
// nothing.
import type { TabColour } from "../../shared/protocol-sessions";
import type { MenuItem } from "./menus";
import { tabSays } from "./stage";

/** The left and the right edge of a box along the strip, in the window's pixels. */
export interface Span {
  left: number;
  right: number;
}

/** "More tabs"' name to a screen reader, which also names its menu, and its tooltip. */
export const MORE_TABS = "More tabs";
export const MORE_TABS_SAYS = "Show the panes' tabs out of sight";

/** A pixel of slack: the part's scroll width is a whole number of pixels, so at the end of its scroll the last tab's edge can stand a fraction of a pixel past the part's. */
const SLACK = 1;

/** The pixels a wheel's turn of one line scrolls, where the wheel counts its turn in lines and not in pixels. */
const LINE = 40;

/** Whether `tab` stands whole inside `part`. */
export function inSight(part: Span, tab: Span): boolean {
  return tab.left >= part.left - SLACK && tab.right <= part.right + SLACK;
}

/** The places among `tabs`, from 0 and in their order, of each tab that does not stand whole inside `part`: cut at either edge, or wholly past one. */
export function outOfSight(part: Span, tabs: readonly Span[]): number[] {
  return tabs.flatMap((tab, place) => (inSight(part, tab) ? [] : [place]));
}

/** The scroll of the part that brings `tab` whole into its sight by the shortest move from `scrollLeft`, its scroll now: the tab's left edge to the part's where it stands past that edge, or where it is wider than the part, and its right edge to the part's where it stands past that one. A tab whole in sight leaves the scroll as it is. */
export function scrollIntoSight(part: Span, tab: Span, scrollLeft: number): number {
  if (inSight(part, tab)) return scrollLeft;
  if (tab.left < part.left || tab.right - tab.left > part.right - part.left) return scrollLeft + tab.left - part.left;
  return scrollLeft + tab.right - part.right;
}

/** Whether the panes' tabs, `content` wide from the first's left edge to the last's right edge, overflow their part, which is `room` wide where "More tabs" is not drawn. */
export function overflows(content: number, room: number): boolean {
  return content > room + SLACK;
}

/** How far a wheel's turn scrolls the part sideways: a turn that is more vertical than sideways scrolls it by its vertical turn, in pixels, a line of the wheel's being `LINE` pixels and a page's the part's width, `page`. A turn that is as sideways as vertical, or more, scrolls it on its own, so this answers 0 for it. */
export function sidewaysScroll(turn: { deltaX: number; deltaY: number; deltaMode: number }, page: number): number {
  if (Math.abs(turn.deltaY) <= Math.abs(turn.deltaX)) return 0;
  return turn.deltaY * (turn.deltaMode === 1 ? LINE : turn.deltaMode === 2 ? page : 1);
}

/** The items of "More tabs"' menu: of `tabs`, the panes' tabs in the strip's order, each one at a place `out` names, in that order, by its label with its colour's word after it where it has a colour (./stage, `tabSays`). An item's press puts its pane in front. */
export function moreTabsMenu(tabs: readonly { id: number; label: string; colour: TabColour | null }[], out: readonly number[]): MenuItem[] {
  return tabs.flatMap((tab, place) => (out.includes(place) ? [{ label: tabSays(tab.label, tab.colour), description: `Put ${tab.label} in front.`, action: { do: "frontPane", id: tab.id }, divides: false }] : []));
}
