// layer: logic
import { describe, expect, it, vi } from "vitest";
import { BLUR_HOLD_MS, drawHold, holdDraws, holdMenus, MENU_ASK_MS, type Delay } from "../src/renderer/press";

/** Timers that keep each wait until the case runs it, and say the spans of those still waiting. */
function delays(): { delay: Delay; run: () => void; waiting: () => number[] } {
  const waiting = new Map<object, { ms: number; run: () => void }>();
  return {
    delay: (ms, run) => {
      const key = {};
      waiting.set(key, { ms, run });
      return () => waiting.delete(key);
    },
    run: () => {
      const due = [...waiting.values()];
      waiting.clear();
      for (const each of due) each.run();
    },
    waiting: () => [...waiting.values()].map((each) => each.ms),
  };
}

/** A scheduler that keeps each task until the case runs it, as a later task of the page would run. */
function tasks(): { schedule: (run: () => void) => void; run: () => void; count: () => number } {
  const queued: (() => void)[] = [];
  return {
    schedule: (run) => queued.push(run),
    run: () => {
      for (const task of queued.splice(0)) task();
    },
    count: () => queued.length,
  };
}

/** A stand-in for the window: an event target that records which types were listened to in the capture phase, and fires an event with the button and the buttons it names. */
function windowLike(): { target: Pick<EventTarget, "addEventListener">; fire: (type: string, button?: number, buttons?: number) => void; captured: Set<string> } {
  const target = new EventTarget();
  const captured = new Set<string>();
  return {
    target: {
      addEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
        if (options === true || (typeof options === "object" && options.capture === true)) captured.add(type);
        target.addEventListener(type, listener, options);
      },
    },
    fire: (type, button, buttons) => target.dispatchEvent(Object.assign(new Event(type), button === undefined ? {} : { button }, buttons === undefined ? {} : { buttons })),
    captured,
  };
}

describe("drawHold", () => {
  it("runs a draw asked for where no press is held at once, and schedules nothing", () => {
    const later = tasks();
    const hold = drawHold(later.schedule);
    const drawn: string[] = [];
    hold.draw(() => drawn.push("lists"));
    expect(drawn).toEqual(["lists"]);
    expect(later.count()).toBe(0);
  });

  it("keeps a draw asked for during a press until the release, and runs it in a later task, once however often it was asked", () => {
    const later = tasks();
    const hold = drawHold(later.schedule);
    const drawn: string[] = [];
    const lists = (): number => drawn.push("lists");
    hold.press();
    hold.draw(lists);
    hold.draw(lists);
    expect(drawn).toEqual([]);
    hold.release();
    // The release itself draws nothing: the click that follows it reaches the element that was pressed first.
    expect(drawn).toEqual([]);
    later.run();
    expect(drawn).toEqual(["lists"]);
    // A press and its release with no draw asked for between them schedule nothing.
    hold.press();
    hold.release();
    expect(later.count()).toBe(0);
  });

  it("runs each of two draws kept during one press once, in the order they were first asked for", () => {
    const later = tasks();
    const hold = drawHold(later.schedule);
    const drawn: string[] = [];
    const lists = (): number => drawn.push("lists");
    const view = (): number => drawn.push("view");
    hold.press();
    hold.draw(lists);
    hold.draw(view);
    hold.draw(lists);
    hold.release();
    later.run();
    expect(drawn).toEqual(["lists", "view"]);
  });

  it("keeps the draws waiting where a press begins before the release's task runs, until that press is released", () => {
    const later = tasks();
    const hold = drawHold(later.schedule);
    const drawn: string[] = [];
    hold.press();
    hold.draw(() => drawn.push("lists"));
    hold.release();
    hold.press();
    later.run();
    expect(drawn).toEqual([]);
    hold.release();
    later.run();
    expect(drawn).toEqual(["lists"]);
  });

  it("runs a draw asked for between the release and its task at once, and not again in the task", () => {
    const later = tasks();
    const hold = drawHold(later.schedule);
    const drawn: string[] = [];
    const lists = (): number => drawn.push("lists");
    hold.press();
    hold.draw(lists);
    hold.release();
    hold.draw(lists);
    expect(drawn).toEqual(["lists"]);
    later.run();
    expect(drawn).toEqual(["lists"]);
  });
});

describe("holdDraws", () => {
  it("ends a press at a scroll only where what was pressed and what scrolled say so, and listens for no scroll where none can", () => {
    const page = windowLike();
    const later = tasks();
    const asked: (EventTarget | null)[][] = [];
    let ends = false;
    const hold = holdDraws(page.target, later.schedule, delays().delay, (pressed, scrolled) => {
      asked.push([pressed, scrolled]);
      return ends;
    });
    const drawn: string[] = [];
    page.fire("pointerdown", 0);
    hold.draw(() => drawn.push("lines"));
    page.fire("scroll");
    later.run();
    expect(drawn).toEqual([]);
    ends = true;
    page.fire("scroll");
    later.run();
    expect(drawn).toEqual(["lines"]);
    expect(asked).toHaveLength(2);
    for (const [pressed, scrolled] of asked) expect([pressed, scrolled]).toEqual([expect.any(EventTarget), expect.any(EventTarget)]);
    expect(page.captured.has("scroll")).toBe(true);
    // The drag goes on with the button down, and what it reaches is drawn at once.
    hold.draw(() => drawn.push("more lines"));
    expect(drawn).toEqual(["lines", "more lines"]);
  });

  it("listens for the pointer's press, release, move and cancel in the capture phase, so an element that stops the event does not hide it", () => {
    const page = windowLike();
    holdDraws(page.target, tasks().schedule);
    expect([...page.captured].sort()).toEqual(["pointercancel", "pointerdown", "pointermove", "pointerup"]);
  });

  it("holds the draws from a press of the main button to its release, and draws in a later task", () => {
    const page = windowLike();
    const later = tasks();
    const hold = holdDraws(page.target, later.schedule);
    const drawn: string[] = [];
    page.fire("pointerdown", 0);
    hold.draw(() => drawn.push("lists"));
    expect(drawn).toEqual([]);
    page.fire("pointerup", 0);
    later.run();
    expect(drawn).toEqual(["lists"]);
  });

  it("holds nothing at a press of another button", () => {
    const page = windowLike();
    const later = tasks();
    const hold = holdDraws(page.target, later.schedule);
    const drawn: string[] = [];
    page.fire("pointerdown", 2, 2);
    hold.draw(() => drawn.push("at once"));
    expect(drawn).toEqual(["at once"]);
  });

  it("keeps the hold while a second button goes down and up during the press, and ends it where the main button is released first, which Chromium sends as a pointermove", () => {
    const page = windowLike();
    const later = tasks();
    const hold = holdDraws(page.target, later.schedule);
    const drawn: string[] = [];
    page.fire("pointerdown", 0, 1);
    hold.draw(() => drawn.push("kept"));
    page.fire("pointermove", 2, 3);
    page.fire("pointermove", 2, 1);
    later.run();
    expect(drawn).toEqual([]);
    page.fire("pointermove", 2, 3);
    page.fire("pointermove", 0, 2);
    later.run();
    expect(drawn).toEqual(["kept"]);
    page.fire("pointerup", 2, 0);
    hold.draw(() => drawn.push("at once"));
    expect(drawn).toEqual(["kept", "at once"]);
  });

  it("ends the hold at a pointercancel, as at a release, and draws at once after it", () => {
    const page = windowLike();
    const later = tasks();
    const hold = holdDraws(page.target, later.schedule);
    const drawn: string[] = [];
    page.fire("pointerdown", 0);
    hold.draw(() => drawn.push("kept"));
    page.fire("pointercancel");
    later.run();
    expect(drawn).toEqual(["kept"]);
    hold.draw(() => drawn.push("at once"));
    expect(drawn).toEqual(["kept", "at once"]);
  });

  it("keeps the hold across a blur until the release that comes within `BLUR_HOLD_MS`, so the click lands on the element pressed (A23)", () => {
    const page = windowLike();
    const later = tasks();
    const timers = delays();
    const hold = holdDraws(page.target, later.schedule, timers.delay);
    const drawn: string[] = [];
    page.fire("pointerdown", 0);
    hold.draw(() => drawn.push("kept"));
    page.fire("blur");
    later.run();
    expect(drawn).toEqual([]);
    expect(timers.waiting()).toEqual([BLUR_HOLD_MS]);
    page.fire("pointerup", 0);
    later.run();
    expect(drawn).toEqual(["kept"]);
    // The release ended the hold, so no wait of the blur is left to end anything.
    expect(timers.waiting()).toEqual([]);
  });

  it("keeps the hold of a press still held five seconds after a blur, until its release (#1816)", () => {
    vi.useFakeTimers();
    try {
      const page = windowLike();
      const hold = holdDraws(page.target);
      const drawn: string[] = [];
      page.fire("pointerdown", 0);
      page.fire("blur");
      hold.draw(() => drawn.push("kept"));
      vi.advanceTimersByTime(5_000);
      expect(drawn).toEqual([]);
      page.fire("pointerup", 0);
      vi.runAllTimers();
      expect(drawn).toEqual(["kept"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ends the hold `BLUR_HOLD_MS` after a blur where no release reaches the page, and draws at once after it (A23)", () => {
    const page = windowLike();
    const later = tasks();
    const timers = delays();
    const hold = holdDraws(page.target, later.schedule, timers.delay);
    const drawn: string[] = [];
    page.fire("pointerdown", 0);
    hold.draw(() => drawn.push("kept"));
    page.fire("blur");
    later.run();
    expect(drawn).toEqual([]);
    timers.run();
    later.run();
    expect(drawn).toEqual(["kept"]);
    hold.draw(() => drawn.push("at once"));
    expect(drawn).toEqual(["kept", "at once"]);
  });

  it("keeps the hold of a press that begins after a blur past the wait the blur started, until its own release", () => {
    const page = windowLike();
    const later = tasks();
    const timers = delays();
    const hold = holdDraws(page.target, later.schedule, timers.delay);
    const drawn: string[] = [];
    page.fire("pointerdown", 0);
    page.fire("blur");
    // The focus came back with a new press: the first press's button went up outside the window.
    page.fire("pointerdown", 0);
    hold.draw(() => drawn.push("kept"));
    timers.run();
    later.run();
    expect(drawn).toEqual([]);
    page.fire("pointerup", 0);
    later.run();
    expect(drawn).toEqual(["kept"]);
  });

  it("lets the page's own timer of a blur go at the release, so a press begun within that wait keeps its hold past it", () => {
    vi.useFakeTimers();
    try {
      const page = windowLike();
      const hold = holdDraws(page.target);
      const drawn: string[] = [];
      page.fire("pointerdown", 0);
      page.fire("blur");
      page.fire("pointerup", 0);
      page.fire("pointerdown", 0);
      hold.draw(() => drawn.push("kept"));
      vi.advanceTimersByTime(BLUR_HOLD_MS);
      // A draw asked for past the first blur's wait is still kept for the second press's release.
      hold.draw(() => drawn.push("later"));
      vi.runAllTimers();
      expect(drawn).toEqual([]);
      page.fire("pointerup", 0);
      vi.runAllTimers();
      expect(drawn).toEqual(["kept", "later"]);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("holdMenus", () => {
  it("keeps a draw while a menu stands open, asking again until it is closed, and runs the draws in their order, one asked for later after those kept", () => {
    const timers = delays();
    const later = tasks();
    const press = drawHold(later.schedule);
    let open = true;
    const hold = holdMenus(press, () => open, timers.delay);
    const drawn: string[] = [];
    hold.draw(() => drawn.push("first"));
    hold.draw(() => drawn.push("second"));
    timers.run();
    expect(drawn).toEqual([]);
    expect(timers.waiting()).toEqual([MENU_ASK_MS]);
    open = false;
    hold.draw(() => drawn.push("third"));
    expect(drawn).toEqual(["first", "second", "third"]);
    timers.run();
    expect(drawn).toHaveLength(3);
    expect(timers.waiting()).toEqual([]);
  });

  it("runs a draw that a kept draw asks for after the others kept, which were asked for before it, and at once where none is left, each once", () => {
    const later = tasks();
    const press = drawHold(later.schedule);
    const hold = holdMenus(press, () => false, delays().delay);
    const drawn: string[] = [];
    const asks = (name: string): (() => void) => () => {
      hold.draw(() => drawn.push(`asked by ${name}`));
      drawn.push(name);
    };
    press.press();
    hold.draw(asks("first"));
    hold.draw(() => drawn.push("second"));
    press.release();
    later.run();
    expect(drawn).toEqual(["first", "second", "asked by first"]);
    hold.draw(asks("alone"));
    expect(drawn.slice(3)).toEqual(["asked by alone", "alone"]);
  });

  it("keeps a draw through a press, and past its release while the menu that press opened stands open", () => {
    const timers = delays();
    const later = tasks();
    const press = drawHold(later.schedule);
    let open = false;
    const hold = holdMenus(press, () => open, timers.delay);
    const drawn: string[] = [];
    press.press();
    hold.draw(() => drawn.push("answer"));
    open = true;
    press.release();
    later.run();
    expect(drawn).toEqual([]);
    // A press that begins as the menu closes keeps the draw until its own release.
    open = false;
    press.press();
    timers.run();
    expect(drawn).toEqual([]);
    press.release();
    later.run();
    expect(drawn).toEqual(["answer"]);
  });
});
