// When a view of the screenshot run stands at rest, so its shot is taken:
// each motion of the page that ends has ended, and the page has drawn since.
// The run waits for no fixed time (issue #1209): a pause ends before a motion
// that began late, and hides a view whose own wait came before the view was
// whole. Each view waits for what its shot shows before the run asks this, in
// ./screenshots-views.ts and the files beside it, since a page at rest can
// still wait for the daemon's answer. The run reaches a shot only through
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
 * it. A page that draws no frame in `FRAME_MS` is given up on too, since the
 * clock is read only between two frames.
 */
export const atRest = (ms = STATE_MS): string => `(async () => {
  const frame = () => new Promise((done) => { const timer = setTimeout(() => done(false), ${String(FRAME_MS)}); requestAnimationFrame(() => { clearTimeout(timer); done(true); }); });
  const undrawn = "the page drew no frame in ${String(FRAME_MS / 1000)} s";
  const bars = () => [...document.querySelectorAll(".xterm-scrollable-element > .scrollbar.visible")].filter((bar) => bar.getClientRects().length > 0);
  const running = () => [...document.getAnimations().filter((motion) => motion.playState === "running" && motion.effect.getComputedTiming().endTime !== Infinity), ...bars()];
  const named = (motion) => motion.effect === undefined ? "a terminal's scrollbar" : (motion.transitionProperty ?? motion.animationName ?? "a motion") + " of " + (motion.effect.target?.id || motion.effect.target?.className || motion.effect.target?.tagName || "no element");
  const began = performance.now();
  if (!(await frame()) || !(await frame())) return undrawn;
  for (let moving = running(); moving.length > 0; moving = running()) {
    if (performance.now() - began >= ${String(ms)}) return "the page never came to rest; after ${String(ms)} ms these motions still ran: " + moving.map(named).join(", ");
    if (!(await frame())) return undrawn;
    if (running().length === 0 && !(await frame())) return undrawn;
  }
  return "";
})()`;

/** Gives what `take` captures of `view` once the page `evaluate` reads stands at rest, and fails with the view's name and the page's sentence where it does not, since every view of a run is taken from one line. */
export async function takenAtRest<T>(view: string, evaluate: (expression: string) => Promise<unknown>, take: () => Promise<T>): Promise<T> {
  const says = await evaluate(atRest());
  if (says !== "") throw new Error(`the view ${view} was not captured: ${String(says)}`);
  return await take();
}
