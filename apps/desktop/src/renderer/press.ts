// The hold on the window's draws while a press lasts. A draw replaces every
// line and button it draws, and Chromium sends no click at all for a press
// whose element left the page before the release. So while the mouse's main
// button is held down anywhere in the window, a draw the daemon's lists ask
// for waits, and runs once in a task after the release, by which time the
// click has reached the element that was pressed. A task and not a microtask:
// a microtask queued at the release runs before the click is sent. The module
// touches no page when it is imported, so a test file of the layer `logic`
// imports it. The same loss threatens a menu that stands open, which a draw
// closes, so `holdMenus` keeps a draw for one too. The window's holds stand in
// ./draws.

/** Runs a function in a later task of the page. */
export type Schedule = (run: () => void) => void;

/** Runs a function once `ms` have passed, and answers a function that lets the wait go. */
export type Delay = (ms: number, run: () => void) => () => void;

/**
 * How long a press holds the draws after the window lost the focus. A press
 * that a notification or another window interrupts keeps its click where it is
 * released within it. A release outside the window, sent through the
 * debugging port, reaches the window's listeners as one inside it does, so
 * this end is for a release that never reaches the page: without it the draws
 * would wait until the pointer came back. At 1 s, a press released 1.2 s
 * after a `blur` lost its click to an `inbox` that moved the lines (issue
 * #1816).
 */
export const BLUR_HOLD_MS = 10_000;

/** The hold: what a press, its end and a request to draw do. */
export interface DrawHold {
  /** The main button went down. */
  press(): void;
  /** The press ended, by a release, a cancel, a scroll under it that `holdDraws` was told ends it, or `BLUR_HOLD_MS` after the window lost the focus. Each draw kept during it runs once, in a later task. */
  release(): void;
  /** Runs `draw` at once where no press is held. During a press it keeps `draw` for the release, once however often it is asked for. */
  draw(draw: () => void): void;
}

/** A hold that schedules the kept draws with `schedule`. */
export function drawHold(schedule: Schedule): DrawHold {
  let pressed = false;
  /** The draws asked for during the press, each once, in the order they were first asked for. */
  const kept = new Set<() => void>();
  /** Whether a task that runs the kept draws is scheduled. */
  let scheduled = false;
  const runKept = (): void => {
    scheduled = false;
    // A press that began after the release keeps the draws waiting until its own release.
    if (pressed) return;
    const draws = [...kept];
    kept.clear();
    for (const draw of draws) draw();
  };
  return {
    press() {
      pressed = true;
    },
    release() {
      if (!pressed) return;
      pressed = false;
      if (kept.size === 0 || scheduled) return;
      scheduled = true;
      schedule(runKept);
    },
    draw(draw) {
      if (pressed) {
        kept.add(draw);
        return;
      }
      // A draw kept for a task that has not run yet is drawn now, and that task does not draw it again.
      kept.delete(draw);
      draw();
    },
  };
}

/**
 * A hold wired to the window: a `pointerdown` of the main button begins it,
 * and the main button's release ends it, as does a `pointercancel`, and
 * `BLUR_HOLD_MS` after the window's `blur` where neither came first. Chromium
 * sends that release as the one `pointerup`, once no button is down, which
 * can name another button, or as a `pointermove` whose `buttons` no longer
 * holds the main one, where another button is still down. The pointer's
 * events are read in the capture phase, before any element of the page can
 * stop them. A release where no press is held changes nothing, so a
 * `pointermove` with no press costs one test of a flag. A press, a release
 * and a cancel let the wait a blur started go, so that wait never ends a
 * press that began after the blur. `endsAt` is given where a scroll can end
 * the press as well: whether one of the element `scrolled` ends a press that
 * began on the element `pressed`. A `scroll` event does not say whether the
 * person or the page scrolled, and comes up to a frame late, so what was
 * pressed is what tells a drag from a click. A `scroll` does not bubble, so
 * it is read in the capture phase too.
 */
export function holdDraws(target: Pick<EventTarget, "addEventListener">, schedule: Schedule = (run) => setTimeout(run), delay: Delay = defaultDelay, endsAt?: (pressed: EventTarget | null, scrolled: EventTarget | null) => boolean): DrawHold {
  const hold = drawHold(schedule);
  /** The element the last press of the main button began on. */
  let pressed: EventTarget | null = null;
  /** Lets go the wait the last blur started, where one still waits. */
  let afterBlur: (() => void) | null = null;
  const settle = (): void => {
    afterBlur?.();
    afterBlur = null;
  };
  const release = (): void => {
    settle();
    hold.release();
  };
  target.addEventListener(
    "pointerdown",
    (event) => {
      if ((event as PointerEvent).button !== 0) return;
      settle();
      pressed = event.target;
      hold.press();
    },
    true,
  );
  target.addEventListener("pointerup", release, true);
  target.addEventListener("pointermove", (event) => ((event as PointerEvent).buttons & 1) === 0 && release(), true);
  target.addEventListener("pointercancel", release, true);
  if (endsAt !== undefined) target.addEventListener("scroll", (event) => endsAt(pressed, event.target) && release(), true);
  target.addEventListener("blur", () => {
    settle();
    afterBlur = delay(BLUR_HOLD_MS, () => {
      afterBlur = null;
      hold.release();
    });
  });
  return hold;
}

/** How often, in milliseconds, a draw kept for an open menu asks whether the menu still stands open, since a menu the system closes with nothing chosen raises no event in the page. */
export const MENU_ASK_MS = 100;

/**
 * `hold` with its draws kept as well while `open` says that a menu of the
 * page stands open. A draw that changes such a menu, moves it in the page or
 * takes the element it opened from closes it under the person's pointer, and
 * the mouse's button may be long up by then, so the hold of the press alone
 * does not cover it. The draws kept run in the order they were asked for,
 * before any draw asked for later, also one that a kept draw asks for while
 * others wait after it. A draw that throws stops none after it, and `report`
 * is given what it threw.
 */
export function holdMenus(hold: Pick<DrawHold, "draw">, open: () => boolean, delay: Delay = defaultDelay, report: (error: unknown) => void = (error) => reportError(error)): Pick<DrawHold, "draw"> {
  const kept = new Set<() => void>();
  let asks = false;
  /** Whether the kept draws are being run. */
  let running = false;
  const runKept = (): void => {
    const within = running;
    running = true;
    // A draw added to the set while the loop runs is reached by it, after the ones that stood in it.
    for (const draw of kept) {
      kept.delete(draw);
      try {
        draw();
      } catch (error) {
        report(error);
      }
    }
    running = within;
  };
  const ask = (): void => {
    asks = true;
    delay(MENU_ASK_MS, () => {
      asks = false;
      hold.draw(settle);
    });
  };
  const settle = (): void => {
    if (kept.size === 0) return;
    if (!open()) runKept();
    else if (!asks) ask();
  };
  return {
    draw(draw) {
      kept.add(draw);
      // Others wait before it, and the loop that runs them reaches it after them.
      if (running && kept.size > 1) return;
      hold.draw(settle);
    },
  };
}

/** The page's own timer. */
function defaultDelay(ms: number, run: () => void): () => void {
  const timer = setTimeout(run, ms);
  return () => clearTimeout(timer);
}
