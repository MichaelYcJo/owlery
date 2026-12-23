// When a view of the screenshot run stands at rest, so its shot is taken:
// each motion of the page that ends has ended, and the page has drawn since.
// The run waits for no fixed time (issue #1209): a pause ends before a motion
// that began late, and hides a view whose own wait came before the view was
// whole. Each view waits for what its shot shows before the run asks this, in
// ./screenshots-views.ts and the files beside it, since a page at rest can
// still wait for the daemon's answer. The module starts no app, so the cases
// of ./screenshot-command.test.ts hold it, over a page the case moves.
import { STATE_MS } from "../scripts/state-bound.mjs";

/**
 * The page's expression that settles once the page stands at rest. It lets
 * two frames pass, since a change the view's wait read may not be drawn yet
 * and its motion starts at the drawing, waits a frame at a time while a
 * motion runs that ends, and lets one frame pass after the last of them. A
 * motion that never ends, as the turning mark of a work item at work, and one
 * that is paused are not waited for. A terminal shows its scrollbar for half
 * a second after it scrolled, as when its view opens and its kept screen is
 * written, and then fades it out (`@xterm/xterm`,
 * `scrollableElement.ts#HIDE_TIMEOUT`), so a scrollbar that stands is a
 * motion yet to end. Where one still runs or stands after `ms` it fails and
 * names it, before the case's own limit ends it.
 */
export const atRest = (ms = STATE_MS): string => `(async () => {
  const frame = () => new Promise((drawn) => requestAnimationFrame(() => drawn()));
  const bars = () => [...document.querySelectorAll(".xterm-scrollable-element > .scrollbar.visible")].filter((bar) => bar.getClientRects().length > 0);
  const running = () => [...document.getAnimations().filter((motion) => motion.playState === "running" && motion.effect.getComputedTiming().endTime !== Infinity), ...bars()];
  const named = (motion) => motion.effect === undefined ? "a terminal's scrollbar" : (motion.transitionProperty ?? motion.animationName ?? "a motion") + " of " + (motion.effect.target?.id || motion.effect.target?.className || motion.effect.target?.tagName || "no element");
  const began = performance.now();
  await frame();
  await frame();
  for (let moving = running(); moving.length > 0; moving = running()) {
    if (performance.now() - began >= ${String(ms)}) throw new Error("the page never came to rest; after ${String(ms)} ms these motions still ran: " + moving.map(named).join(", "));
    await frame();
    if (running().length === 0) await frame();
  }
})()`;
