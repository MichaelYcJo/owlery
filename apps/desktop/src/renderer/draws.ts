// The window's holds on what the daemon's messages change (./press), so none
// takes a press from the element under it: what the daemon's lists change
// waits while the mouse's main button is held down (`draws`), as does what an
// answer puts in front of the person (`frontDraws`), and an answer the
// Changes tab or the Files tab's file waits for is taken only once no menu of
// those tabs stands open either (`tabDraws`), so it closes no menu a person
// chooses in.
import { holdDraws, holdMenus } from "./press";

/** The hold on a draw the daemon's lists ask for. */
export const draws = holdDraws(window);

/** The hold on what an answer of the daemon puts in front of the person, a pane, a work item's view or a dialog, and on the leaving of a view whose work item the lists dropped. It has no menu to wait for, and unlike `draws` it runs what it kept before what is asked for later, so of two answers the later one is in front. */
export const frontDraws = holdMenus(draws, () => false);

/** The hold on an answer of the daemon the Changes tab waits for, and on a draw that an answer, or a pause in the typing, asks for in the Files tab's file and its head. */
export const tabDraws = holdMenus(draws, () => document.querySelector("#changes select:open, #files select:open") !== null);
