// When a view of the screenshot run stands at rest, so its shot is taken:
// each motion of the page that ends has ended, and the page has drawn since.
// The run waits for no fixed time (issue #1209): a pause ends before a motion
// that began late, and hides a view whose own wait came before the view was
// whole. Each view waits for what its shot shows before the run asks this, in
// ./screenshots-views.ts and the files beside it, since a page at rest can
// still wait for the daemon's answer. The lines of a pane are waited for here,
// for every view that shows one. The run reaches a shot only through
// `takenAtRest`, so no shot is taken without the wait. The module starts no
// app, so the cases of ./screenshot-command.test.ts hold it, over a page the
// case moves.
import { STATE_MS } from "../scripts/state-bound.mjs";
import { FRAME_MS } from "./built-app-presses";

/**
 * The page's expression that settles once the page stands at rest, with "",
 * or with the sentence that says why it does not. A sentence it threw would
 * reach a reader behind the whole program text of the expression. It lets
 * two frames pass, since a change the view's wait read may not be drawn yet
 * and its motion starts at the drawing, waits a frame at a time while a
 * motion runs that ends, and lets one frame pass after the last of them. A
 * motion that never ends, as the turning mark of a work item at work, and one
 * that is paused are not waited for. A terminal shows its scrollbar for half
 * a second after it scrolled, as when its view opens and its kept screen is
 * written, and then fades it out (`HIDE_TIMEOUT` of `@xterm/xterm`), so a
 * scrollbar that stands is a motion yet to end. Where one still runs or
 * stands after `ms`, the sentence names it, before the case's own limit ends
 * it. Where a frame has not come in `FRAME_MS`, the clock is read and the
 * frame is asked for again, so a page that draws slowly is waited for, and one
 * that draws no more is given up on once `ms` has passed.
 */
export const atRest = (ms = STATE_MS): string => `(async () => {
  const began = performance.now();
  const drawn = () => new Promise((done) => { const timer = setTimeout(() => done(false), ${String(FRAME_MS)}); requestAnimationFrame(() => { clearTimeout(timer); done(true); }); });
  const frame = async () => {
    while (!(await drawn())) if (performance.now() - began >= ${String(ms)}) return false;
    return true;
  };
  const undrawn = "the page drew no more frames; after ${String(ms)} ms it was given up on";
  const bars = () => [...document.querySelectorAll(".xterm-scrollable-element > .scrollbar.visible")].filter((bar) => bar.getClientRects().length > 0);
  const running = () => [...document.getAnimations().filter((motion) => motion.playState === "running" && motion.effect.getComputedTiming().endTime !== Infinity), ...bars()];
  const named = (motion) => motion.effect === undefined ? "a terminal's scrollbar" : (motion.transitionProperty ?? motion.animationName ?? "a motion") + " of " + (motion.effect.target?.id || motion.effect.target?.className || motion.effect.target?.tagName || "no element");
  if (!(await frame()) || !(await frame())) return undrawn;
  for (let moving = running(); moving.length > 0; moving = running()) {
    if (performance.now() - began >= ${String(ms)}) return "the page never came to rest; after ${String(ms)} ms these motions still ran: " + moving.map(named).join(", ");
    if (!(await frame())) return undrawn;
    if (running().length === 0 && !(await frame())) return undrawn;
  }
  return "";
})()`;

/**
 * Whether each pane on screen shows the lines the scene's stand-in prints
 * (`fixtures/sample-pane.sh`): seven, and the prompt under them, behind which
 * it leaves the cursor. The seventh line's end puts the cursor at the start of
 * the prompt's row, so a cursor there says that the prompt is yet to come. The
 * daemon sends a pane's lines after its terminal came
 * onto the stage. The terminal draws them on a canvas, so the page holds no
 * word of them, but its text area follows the cursor. A pane listed again from
 * its record offers its resume over a screen that printed nothing, so it is
 * not waited for.
 */
export const PANES_PRINTED = `[...document.querySelectorAll("#stage .pane")].filter((pane) => pane.getClientRects().length > 0 && pane.querySelector(".pane-offer") === null).every((pane) => { const cursor = pane.querySelector(".xterm-helper-textarea")?.style; return cursor !== undefined && Math.round(parseFloat(cursor.top) / parseFloat(cursor.height)) >= 7 && parseFloat(cursor.left) > 0; })`;

/** Waits as `wait` does, and where it fails adds what `read` gives of the page to its words, for a wait whose own words name what was awaited and not what stood in its place. */
export async function sayingWhatStood(wait: Promise<void>, read: () => Promise<string>): Promise<void> {
  try {
    await wait;
  } catch (error) {
    const stood = await read().catch((unread: unknown) => `not readable: ${String(unread)}`);
    throw new Error(`${error instanceof Error ? error.message : String(error)}; what stood there: ${stood}`, { cause: error });
  }
}

/** The page as the wait for a view reads it: `until` waits for an expression that `what` names, and `evaluate` gives an expression's value (`BuiltApp`'s). */
export interface ViewPage {
  until(expression: string, what: string): Promise<void>;
  evaluate(expression: string): Promise<unknown>;
}

/** Gives what `take` captures of `view` once each pane on screen shows what it printed and the page stands at rest, and fails with the view's name where either does not come, with the page's sentence of why it does not rest, since every view of a run is taken from one line. */
export async function takenAtRest<T>(view: string, page: ViewPage, take: () => Promise<T>): Promise<T> {
  await page.until(PANES_PRINTED, `the lines of each pane on screen in the view ${view}`);
  const says = await page.evaluate(atRest());
  if (says !== "") throw new Error(`the view ${view} was not captured: ${String(says)}`);
  return await take();
}
