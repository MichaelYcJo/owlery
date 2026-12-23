// The presses of the built app's window, which `BuiltApp#click`, `#key` and
// `#type` hand their work to (`apps/desktop/test/built-app.ts`). A mouse
// press of the element a selector finds, at the middle of its box or at the
// point of it the case names, waits until (a) the selector finds an element
// whose box has a width and a height, (b) the element the page finds at that
// point is the element, inside it, or holds it, (c) the element does not
// match `:disabled` and no `aria-disabled="true"` stands on it or on an
// element that holds it, and (d) its box is the same at two frames in a row.
// Where the press's `pointerdown` still lands on another element, drawn or
// moved there between the check and the press, the page's listeners under the window's
// capture phase hear nothing of that press, no click and no context menu is
// raised, and the press waits again and is sent again. An element that only
// holds the one aimed at is another element there too, unless the check itself
// read that holder at the point, as it does where the one aimed at takes no
// pointer (#1855). A key press and typed
// text name the element that should hold the keyboard, and wait until (a),
// (c) and (d) hold for it and the keyboard is in it. A press sent at once can
// come before the page drew, measured or enabled what it presses, and on a
// slower machine it lands elsewhere or nowhere: the hosted runner showed it in
// #65's pull request and in #964, and drew a paragraph in a button's place
// between the check and the press in #970. Each wait is `waits.ts#until`'s,
// bounded, and fails with a message that names the selector and each
// condition that did not hold, or what each press sent landed on.
// `BuiltApp#cdp` refuses each `Input.` method with `REFUSED_SAYS`, so no case
// presses past the wait by omission, and a case whose fact is a press of the
// page as it stands sends it through `BuiltApp#rawInput`. The cases stand in
// `apps/desktop/test/built-app-presses.test.ts` (issues #970 and #977).
import { until } from "./waits";

/** A call of the window's debugging port. */
export type Call = (method: string, params: Record<string, unknown>) => Promise<unknown>;

/** The value of an expression in the window's page. */
export type Evaluate = <T>(expression: string) => Promise<T>;

/**
 * A mouse press of `BuiltApp#click`: its button, the modifier keys held as
 * the debugging port numbers them (1 for Alt, 2 for Control, 4 for Command
 * and 8 for Shift), whether the pointer comes to the point before the press,
 * as a person's pointer does, and the point of the element it presses.
 */
export interface MousePress {
  button?: "left" | "right";
  modifiers?: number;
  pointerFirst?: boolean;
  /** The point of the element's box, in pixels from its left and its top edge, or from its right and its bottom edge where the number is negative; the middle along an axis the press leaves out. */
  at?: PointOf;
}

/** A point of an element's box, as `MousePress#at` names it. */
export interface PointOf {
  x?: number;
  y?: number;
}

/** A point of the window, in the pixels the debugging port's presses take. */
export interface Point {
  x: number;
  y: number;
}

/**
 * A key as `Input.dispatchKeyEvent` takes it, with the modifier keys held.
 * The key goes down as `keyDown` where it types `text`, and as `rawKeyDown`
 * otherwise, unless `down` names the type.
 */
export interface KeyStroke {
  key: string;
  code: string;
  windowsVirtualKeyCode: number;
  text?: string;
  modifiers?: number;
  down?: "keyDown" | "rawKeyDown";
}

/** The keys the cases press most, as a person's keyboard sends them. */
export const KEYS = {
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Escape: { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
  Tab: { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 },
  Space: { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " },
  Backspace: { key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 },
  ArrowUp: { key: "ArrowUp", code: "ArrowUp", windowsVirtualKeyCode: 38 },
  ArrowDown: { key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40 },
  ArrowLeft: { key: "ArrowLeft", code: "ArrowLeft", windowsVirtualKeyCode: 37 },
  ArrowRight: { key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 },
} as const satisfies Record<string, KeyStroke>;

/** Whether a call of the debugging port is a press: each method of its `Input` domain. */
export const isInput = (method: string): boolean => method.startsWith("Input.");

/** What `BuiltApp#cdp` throws for an `Input.` method, sending nothing. */
export function REFUSED_SAYS(method: string): string {
  return `${method} was not sent: a case presses the window through BuiltApp's click, press, key and type, which wait until the element stands in the page, is enabled and holds still, with press holding the main button down until the case sends its release, and sends a press of the page as it stands, such as a press of a disabled control, a drag or a composition, through BuiltApp's rawInput (apps/desktop/test/built-app-presses.ts)`;
}

/** What `BuiltApp#rawInput` throws for a method outside the `Input` domain, sending nothing. */
export function NOT_INPUT_SAYS(method: string): string {
  return `${method} was not sent: rawInput sends a press of the page as it stands, a method of the Input domain, and every other call goes through BuiltApp's cdp`;
}

/** How long a wait gives the page to draw a frame before it says the page drew none. */
export const FRAME_MS = 2_000;

/** The page's function that names an element as its tag, its id, its classes and the first of its words. */
const NAMED = `(on) => {
  const name = on instanceof Element ? on.tagName.toLowerCase() + (on.id ? "#" + on.id : "") + (typeof on.className === "string" && on.className.trim() !== "" ? "." + on.className.trim().split(/\\s+/).join(".") : "") : String(on);
  const words = (on.textContent ?? "").trim().replace(/\\s+/g, " ").slice(0, 40).trim();
  return words === "" ? name : name + ' saying "' + words + '"';
}`;

/**
 * The page's expression that reads, over two frames, whether the element
 * `selector` finds stands for a press: for a mouse press of `button` at the
 * point `point` names where `keyboard` is false, and for a key or typed text
 * where it is true. It settles with each condition that did not hold, in
 * words, and with that point of the element's box where none failed. Where
 * none failed and `button` is given, it notes, before it settles, what the
 * press and the release arrive on and whether the press reached the element,
 * and keeps a press that lands elsewhere from the page (`notePress`): the
 * press is sent as soon as it settles, so no frame of the page stands
 * between the read and the note.
 */
export function standingExpression(selector: string, keyboard: boolean, button: "left" | "right" | undefined, point: PointOf = {}): string {
  return `(async () => {
    const selector = ${JSON.stringify(selector)};
    const named = ${NAMED};
    const point = ${JSON.stringify(point)};
    const along = (size, offset) => offset === undefined ? size / 2 : offset < 0 ? size + offset : offset;
    const place = (box) => point.x === undefined && point.y === undefined ? "its middle" : "its point " + along(box.width, point.x) + ", " + along(box.height, point.y);
    const frame = () => new Promise((done) => { const timer = setTimeout(() => done(false), ${FRAME_MS}); requestAnimationFrame(() => { clearTimeout(timer); done(true); }); });
    const boxOf = (element) => { const box = element.getBoundingClientRect(); return [box.x, box.y, box.width, box.height].join(); };
    if (!(await frame())) return { unmet: ["the page drew no frame in ${FRAME_MS / 1000} s"] };
    const first = document.querySelector(selector);
    const before = first === null ? null : boxOf(first);
    if (!(await frame())) return { unmet: ["the page drew no frame in ${FRAME_MS / 1000} s"] };
    const element = document.querySelector(selector);
    if (element === null) return { unmet: ["no element of it stands in the page"] };
    const unmet = [];
    const box = element.getBoundingClientRect();
    if (!(box.width > 0 && box.height > 0)) unmet.push("its element has no box: it is " + box.width + " by " + box.height);
    // The box is the one the selector found at each frame, so an element the page drew anew in the same place holds still.
    if (before !== boxOf(element)) unmet.push("its box was not the same at two frames in a row");
    const at = { x: box.x + along(box.width, point.x), y: box.y + along(box.height, point.y) };
    // The element the page finds at the point where it only holds the one aimed at.
    let holder = null;
    if (!${String(keyboard)}) {
      const hit = document.elementFromPoint(at.x, at.y);
      if (hit === null) unmet.push(place(box) + " stands outside the window");
      else if (!element.contains(hit) && hit.contains(element)) holder = hit;
      else if (!element.contains(hit)) unmet.push("at " + place(box) + " stands " + named(hit));
    }
    if (element.matches(":disabled")) unmet.push("it is disabled");
    const off = element.closest('[aria-disabled="true"]');
    if (off !== null) unmet.push(off === element ? 'it holds aria-disabled="true"' : named(off) + ', which holds it, holds aria-disabled="true"');
    if (${String(keyboard)}) {
      const on = document.activeElement;
      if (on === null || !element.contains(on)) unmet.push("the keyboard is on " + (on === null ? "nothing" : named(on)));
    }
    if (unmet.length > 0) return { unmet };
    ${button === undefined ? "" : notePress(button)}
    return { unmet, at };
  })()`;
}

/**
 * The page's statements that note the press about to arrive on `element`,
 * which `selector` found: what its press and its release arrive on, and
 * whether the event a press of `button` raises on the element, a click for
 * the left button and a context menu for the right, reached it. Where the
 * press's `pointerdown` lands on an element that is not the element, inside
 * it or the `holder` the check read at the point, the note keeps that press
 * from the page. Until #1855 every element that holds the one aimed at
 * counted, so a press beside a field landed on the form around it, and the
 * field never had the keyboard. The note's listeners,
 * in the window's capture phase, stop that event and each event of a press,
 * a release, a click and a context menu after it before the document or any
 * element hears it, until `KEPT` reads the note. It notes too the last `blur`
 * the window heard between the press and its release, and how long before the
 * release that was, since a hold on the draws ends a time after a `blur`
 * (`src/renderer/press.ts#BLUR_HOLD_MS`, #1816). One press is noted at a
 * time, the last one's.
 */
function notePress(button: "left" | "right"): string {
  const raised = button === "left" ? "click" : "contextmenu";
  return `window.__builtAppPress?.stop();
    const types = ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "auxclick", "contextmenu"];
    const press = { selector, raised: ${JSON.stringify(button === "left" ? "click" : "context menu")}, arrived: false, missed: null, released: false, releaseMissed: null, blurredAt: null, blurBefore: null, reached: false, kept: false, stop: () => { for (const type of types) window.removeEventListener(type, heard, true); window.removeEventListener("blur", blurred); } };
    // The element the selector finds when an event arrives is the one aimed at too, where the page drew it anew in between.
    const aimed = (on) => element.contains(on) || document.querySelector(selector)?.contains(on);
    // The press stands on its element where it lands on the element, inside it, or on the element the check read at the point as holding it.
    const pressedOn = (on) => on instanceof Node && (aimed(on) || on === holder);
    const keep = (event) => { event.stopImmediatePropagation(); event.preventDefault(); };
    // Each note takes the first event of its type after the press, so a later press of another kind notes nothing here.
    function heard(event) {
      if (press.kept) return keep(event);
      if (event.type === "pointerdown") {
        if (press.arrived) return;
        press.arrived = true;
        if (pressedOn(event.target)) return;
        press.missed = named(event.target);
        press.kept = true;
        return keep(event);
      }
      if (event.type === "pointerup") {
        if (!press.arrived || press.released) return;
        press.released = true;
        if (press.blurredAt !== null) press.blurBefore = Math.round(performance.now() - press.blurredAt);
        if (!aimed(event.target)) press.releaseMissed = named(event.target);
        return;
      }
      // The page raises a click on the element under both the press and the release, so a release away from the press clicks something else or nothing. A press of the right button raises the context menu at the press.
      if (event.type !== ${JSON.stringify(raised)}) return;
      if (${JSON.stringify(button)} === "left" && !press.released) return;
      if (!press.arrived) return;
      press.stop();
      press.reached = aimed(event.target);
    }
    // An element's own blur does not bubble, so outside the capture phase the window hears its own alone.
    function blurred() {
      if (press.arrived && !press.released) press.blurredAt = performance.now();
    }
    for (const type of types) window.addEventListener(type, heard, true);
    window.addEventListener("blur", blurred);
    window.__builtAppPress = press;`;
}

/** The page's expression that answers what the last press landed on where the page was kept from it, and then ends its note, and null where it landed on its element. A press's events have all arrived once the port has answered its release. */
export const KEPT = `(() => { const press = window.__builtAppPress; if (!press || !press.kept) return null; press.stop(); return press.missed; })()`;

/** What a wait for the element `selector` finds read last: each condition that did not hold, and the point of its box it presses where none failed. */
export interface Standing {
  unmet: string[];
  at?: Point;
}

/** The words a press that was not sent within `ms` fails with: each condition the last read found that did not hold. */
export function notSent(what: string, selector: string, ms: number, unmet: string[]): string {
  return `${what} of ${selector} was not sent in ${String(ms / 1000)} s: ${unmet.join("; ")}`;
}

/** The words a mouse press fails with at its bound where it sent presses that landed elsewhere: what they landed on, each once with its count, and each condition the last read found that did not hold. */
export function notReached(what: string, selector: string, ms: number, landed: string[], unmet: string[]): string {
  const counted = [...new Set(landed)].map((on) => {
    const count = landed.filter((one) => one === on).length;
    return `${on} (${String(count)} ${count === 1 ? "press" : "presses"})`;
  });
  return `${what} of ${selector} did not reach it in ${String(ms / 1000)} s: each press sent landed elsewhere, on ${counted.join(", on ")}${unmet.length === 0 ? "" : `; at the last read ${unmet.join("; ")}`}`;
}

/**
 * Waits, `ms` at most, until the element `holder` finds stands for a key or
 * typed text, as `standingExpression` reads it. Each read spans two frames of
 * the page, so the reads follow one another with no pause. Where the bound
 * passes, it throws with `what`, the selector and each condition the last
 * read found that did not hold.
 */
async function standing(evaluate: Evaluate, what: string, holder: string, ms: number): Promise<void> {
  let last: Standing = { unmet: [] };
  await until(
    async () => {
      last = await evaluate<Standing>(standingExpression(holder, true, undefined));
      return last.unmet.length === 0 ? true : undefined;
    },
    `${what} of ${holder}`,
    { ms, poll: 0, fails: () => notSent(what, holder, ms, last.unmet) },
  );
}

/**
 * A click of `button` at the point `at` names of the element `selector`
 * finds, its middle where it names none, once the element stands for a
 * press there, with the modifier keys held, and the pointer brought there
 * first where `pointerFirst`. Where the press landed on another element, the
 * page was kept from it, and it waits again and is sent again, `ms` at most
 * in all. It answers the point it pressed, and where the bound passes it
 * throws, naming each condition the last read found that did not hold and
 * what each press it sent landed on.
 */
export async function pressElement(call: Call, evaluate: Evaluate, selector: string, { button = "left", modifiers, pointerFirst = false, at: point }: MousePress, ms: number): Promise<Point> {
  const what = button === "left" ? "the click" : "the press of the right button";
  const held = modifiers === undefined ? {} : { modifiers };
  let last: Standing = { unmet: [] };
  const landed: string[] = [];
  return until(
    async () => {
      last = await evaluate<Standing>(standingExpression(selector, false, button, point));
      const at = last.at;
      if (last.unmet.length > 0 || at === undefined) return undefined;
      if (pointerFirst) await call("Input.dispatchMouseEvent", { type: "mouseMoved", ...at, ...held });
      await call("Input.dispatchMouseEvent", { type: "mousePressed", ...at, ...held, button, clickCount: 1 });
      await call("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, ...held, button, clickCount: 1 });
      const missed = await evaluate<string | null>(KEPT);
      if (missed === null) return at;
      landed.push(missed);
      return undefined;
    },
    `${what} of ${selector}`,
    { ms, poll: 0, fails: () => (landed.length === 0 ? notSent(what, selector, ms, last.unmet) : notReached(what, selector, ms, landed, last.unmet)) },
  );
}

/** A press and a release of a key, once the element `holder` finds stands and holds the keyboard. */
export async function pressKey(call: Call, evaluate: Evaluate, holder: string, stroke: KeyStroke, ms: number): Promise<void> {
  await standing(evaluate, `the key ${stroke.key}`, holder, ms);
  const { text, down, ...pressed } = stroke;
  await call("Input.dispatchKeyEvent", { type: down ?? (text === undefined ? "rawKeyDown" : "keyDown"), ...pressed, ...(text === undefined ? {} : { text }) });
  await call("Input.dispatchKeyEvent", { type: "keyUp", ...pressed });
}

/** Words typed as an input method commits them, once the element `holder` finds stands and holds the keyboard. */
export async function typeText(call: Call, evaluate: Evaluate, holder: string, text: string, ms: number): Promise<void> {
  await standing(evaluate, `the text ${JSON.stringify(text)}`, holder, ms);
  await call("Input.insertText", { text });
}

/**
 * Where the last `click` did not reach the element it aimed at, the words a
 * failed wait adds to say so: its press raised no pointerdown in the page, or
 * landed on something else, or it arrived on the element and no click, or
 * for the right button no context menu, reached the element after it, with
 * where its release landed and whether the window heard a `blur` while the
 * button was down, and how long before the release. Nothing where the press reached the element, and
 * nothing where the page cannot be read.
 */
export async function missedPress(evaluate: Evaluate): Promise<string> {
  try {
    const press = await evaluate<{ selector: string; raised: string; arrived: boolean; missed: string | null; released: boolean; releaseMissed: string | null; blurredAt: number | null; blurBefore: number | null; reached: boolean } | null>(
      `window.__builtAppPress ? (({ selector, raised, arrived, missed, released, releaseMissed, blurredAt, blurBefore, reached }) => ({ selector, raised, arrived, missed, released, releaseMissed, blurredAt, blurBefore, reached }))(window.__builtAppPress) : null`,
    );
    if (!press || press.reached) return "";
    const aimed = `; the last click aimed at ${press.selector}`;
    // A press outside the page, past its edge for one, raises no pointerdown in it.
    if (!press.arrived) return `${aimed} and no pointerdown of its press reached the page`;
    if (press.missed !== null) return `${aimed} and its press landed on ${press.missed}`;
    const release = !press.released ? "no pointerup of its release reached the page" : press.releaseMissed === null ? "its release arrived on it too" : `its release landed on ${press.releaseMissed}`;
    const blur = press.blurredAt === null ? "the window heard no blur while the button was down" : `the window heard a blur while the button was down${press.blurBefore === null ? "" : `, ${String(press.blurBefore)} ms before the release`}`;
    return `${aimed} and its press arrived on it, ${release}, ${blur}, and no ${press.raised} reached it`;
  } catch {
    return "";
  }
}
