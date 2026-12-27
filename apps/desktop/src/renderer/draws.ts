// The window's holds on what the daemon's messages change (./press), so a draw
// that goes through one takes no press from the element under it. Every message
// but the kinds ./answers names is an answer, and `answerDraws` keeps the
// whole handling of one while the mouse's main button is held down, and while
// a menu of a field stands open, so it closes no menu a person chooses in. That hold also
// ends where the person drags in the Changes tab and the tab scrolls, since
// the files they reach need their lines. A draw the daemon's lists ask for
// waits for the end of a press in `draws`, and for no open menu, and what an
// answer puts in front of the person waits for it, through a drag too, in
// `frontDraws`. What is still drawn with no hold stands at `AT_ONCE` of
// ./answers for the daemon's messages; what the app's own process tells, and
// the end of the refresh's wait and of the form's wait for a base's fetch, go
// through none either.
import { holdDraws, holdMenus } from "./press";

/** The hold on a draw the daemon's lists ask for. */
export const draws = holdDraws(window);

/** The hold on what an answer of the daemon puts in front of the person, a pane, a work item's view or a dialog, and on the leaving of a view whose work item the lists dropped. It has no menu to wait for, and unlike `draws` it runs what it kept before what is asked for later, so of two answers the later one is in front. */
export const frontDraws = holdMenus(draws, () => false);

/**
 * The press as an answer waits for it. A scroll of the Changes tab ends a
 * press that began in it on no control, as a drag of its scroll bar or of a
 * selection does, because the tab reads the lines of the files that come near
 * the screen (./diff-view). Such a press is no click a draw could take. A
 * press on a control stays held, whatever scrolls the tab, and `draws` stays
 * held in both.
 */
const answerPress = holdDraws(window, undefined, undefined, (pressed, scrolled) => scrolled instanceof Element && scrolled.id === "changes" && pressed instanceof Element && scrolled.contains(pressed) && pressed.closest("button, select, textarea, input, a, label, summary") === null);

/**
 * The hold on the daemon's answers, which ./renderer gives each one to as it
 * arrives (./answers). It runs what it is given at once where no press is
 * held and no menu of a field stands open in the page. Otherwise it keeps it,
 * and runs what it kept in a task after the click, in the order it came and
 * before anything that comes later.
 */
export const answerDraws = holdMenus(answerPress, () => document.querySelector("select:open") !== null);

/** The hold of the Changes tab and of the Files tab's file, of the press of `answerDraws` and of the menus of those two tabs alone, on a draw that a pause in the typing asks for and, inside the handling of an answer, on what the tabs draw of it. */
export const tabDraws = holdMenus(answerPress, () => document.querySelector("#changes select:open, #files select:open") !== null);
