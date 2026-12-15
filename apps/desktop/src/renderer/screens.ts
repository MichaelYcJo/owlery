// The pool of terminal screens a work item's view draws its panes on, and
// what every part of the view reads of the view on screen: the screen a
// pane is on, the pane in front and the panes that were, the place that
// stands in the stage's place, the work item whose view it is, the page's look a terminal takes, whether the keyboard
// is a Mac's, and the root's drawing of the view, which ./work-item-view
// hands this module, and the drawing of the usage meter, which follows the
// pane in front. How a screen is made, taken and given back is
// ./stage.
import { FitAddon } from "@xterm/addon-fit";
import { SearchAddon } from "@xterm/addon-search";
import { Terminal } from "@xterm/xterm";
import type { WorkItem } from "../shared/protocol-work-item";
import { held } from "./shared";
import { type ScreenTurns } from "./view/stage";

/** A terminal screen: one terminal with its element under the stage. It holds a pane while that pane is on the stage, and is free otherwise. */
export interface Screen {
  term: Terminal;
  fit: FitAddon;
  element: HTMLElement;
  /** The pane on the screen, and the pane that what the terminal hands the window goes to. */
  turns: ScreenTurns;
  /** The search add-on of the terminal, loaded at the screen's first find (`searchOf`). A screen nobody searched holds none. */
  search?: SearchAddon;
  /** What the add-on last said of its results on this screen (`searchOf`). */
  results?: { resultIndex: number; resultCount: number };
}

// The terminal screens this window holds. One is made only where a pane comes onto the stage and none is free, and a free one stays, hidden, for the window's life. A pane that is not on the stage holds none: the daemon keeps its output (docs/architecture.md, Memory design).
export const pool: Screen[] = [];
// The pane in front of the view on screen, which has the keyboard. No pane is in front on another screen.
export let front: number | undefined;
/** A place of a work item's view that stands in the stage's place, behind a tab of its own: the inspection sheet, the Changes tab or the Files tab. */
export type Place = "back" | "changes" | "files";
// The place in front of the view on screen, in place of the panes, or null where the panes stand on the stage. One value names one place, so putting a place in front takes every other away. It is decided where the view is entered and by a press of a tab or an opener, and by no later list.
export let placeInFront: Place | null = null;
// The panes that were in front in each work item's view since the window loaded, the most recent first. A closed pane stays only where it is the first.
export const recent = new Map<number, number[]>();
// Whether the keyboard is a Mac's, which has the Command key.
export let mac = false;
// What draws the view on screen again, which the root hands this module (`initScreens`): its `showView` (./work-item-view).
export let showView: () => void = () => {};

/** The work item whose view is on screen, where the window holds it. */
export function viewed(): WorkItem | undefined {
  return held.workItems.find((item) => item.id === held.viewing);
}

/** A value of the page's look: a custom property of the theme in use or of the layout, which the terminal takes its colours, its typeface and its size from. */
export function look(property: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(property).trim();
}

/** The colours a terminal draws its own text and ground in, as the theme in use has them. */
export function terminalColours(): { background: string; foreground: string; cursor: string } {
  return { background: look("--terminal-ground"), foreground: look("--terminal-ink"), cursor: look("--terminal-ink") };
}

/** Gives every screen of the pool the colours of the theme now in use, after the theme or the appearance changed. */
export function showTerminalColours(): void {
  for (const screen of pool) screen.term.options.theme = terminalColours();
}

/** Notes that a pane is in front in its work item's view, so it is the most recent of that view. */
export function broughtToFront(workItemId: number, pane: number): void {
  recent.set(workItemId, [pane, ...(recent.get(workItemId) ?? []).filter((id) => id !== pane)]);
}

/** The screen a pane is on, or nothing for a pane that is not on the stage. */
export function screenOf(pane: number | undefined): Screen | undefined {
  return pane === undefined ? undefined : pool.find((screen) => screen.turns.pane === pane);
}

/** Takes whether the keyboard is a Mac's, and the root's drawing of the view, which the parts of the view call where a press changes what it shows. */
export function initScreens(isMac: boolean, draw: () => void): void {
  mac = isMac;
  showView = draw;
}

// What draws again what follows the pane in front, which ./usage hands this module (`whenFrontMoves`): the usage meter, drawn at once, and its open panel, drawn through the root's hold on the window's draws.
let frontMoved: () => void = () => {};

/** Takes what draws again what follows the pane in front and the place in front, which each change of either calls, the view's entry and its leave among them. */
export function whenFrontMoves(draw: () => void): void {
  frontMoved = draw;
}

/** Makes a pane the one in front of the view on screen, or none. */
export function setFront(pane: number | undefined): void {
  front = pane;
  frontMoved();
}

/** Puts a place in front of the view on screen, in place of the panes, or none, so the panes stand on the stage. */
export function putInFront(place: Place | null): void {
  placeInFront = place;
  frontMoved();
}
