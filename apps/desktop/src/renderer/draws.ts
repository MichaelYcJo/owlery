// The window's one hold on its draws (./press): what the daemon's lists change
// waits while the mouse's main button is held down (`draws`), and what the
// daemon's answers change of the Files tab's file waits too while a menu in
// the head of that file stands open (`fileDraws`), so an answer neither takes
// a press from the element under it nor closes the menu a person chooses in.
import { holdDraws, holdMenus } from "./press";

/** The hold on a draw the daemon's lists ask for. */
export const draws = holdDraws(window);

/** The hold on a draw that an answer of the daemon, or a pause in the typing, asks for in the Files tab's file and its head. */
export const fileDraws = holdMenus(draws, () => document.querySelector("#files select:open") !== null);
