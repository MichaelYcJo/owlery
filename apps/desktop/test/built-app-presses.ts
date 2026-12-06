// The presses of the built app's window, which `BuiltApp#click`, `#key` and
// `#type` hand their work to (`apps/desktop/test/built-app.ts`). A mouse
// press of the element a selector finds waits until (a) the selector finds
// an element whose box has a width and a height, (b) the element the page
// finds at the box's middle is the element, inside it, or holds it, (c) the
// element does not match `:disabled` and no `aria-disabled="true"` stands on
// it or on an element that holds it, and (d) its box is the same at two
// frames in a row. A key press and typed text name the element that should
// hold the keyboard, and wait until (a), (c) and (d) hold for it and the
// keyboard is in it. A press sent at once can come before the page drew,
// measured or enabled what it presses, and on a slower machine it lands
// elsewhere or nowhere: the hosted runner showed it in #65's pull request and
// in #964. Each wait is bounded, and fails with a message that names the
// selector and each condition that did not hold. `BuiltApp#cdp` refuses each
// `Input.` method with `REFUSED_SAYS`, so no case presses past the wait by
// omission, and a case whose fact is a press of the page as it stands sends
// it through `BuiltApp#rawInput`. The cases stand in
// `apps/desktop/test/built-app-presses.test.ts` (issue #970).

/** A call of the window's debugging port. */
export type Call = (method: string, params: Record<string, unknown>) => Promise<unknown>;

/** The value of an expression in the window's page. */
export type Evaluate = <T>(expression: string) => Promise<T>;

/** A mouse press of `BuiltApp#click`: its button, the modifier keys held as the debugging port numbers them (1 for Alt, 2 for Control, 4 for Command and 8 for Shift), and whether the pointer comes to the element's middle before the press, as a person's pointer does. */
export interface MousePress {
  button?: "left" | "right";
  modifiers?: number;
  pointerFirst?: boolean;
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
  return `${method} was not sent: a case presses the window through BuiltApp's click, key and type, which wait until the element stands in the page, is enabled and holds still, and sends a press of the page as it stands, such as a press of a disabled control, a drag or a composition, through BuiltApp's rawInput (apps/desktop/test/built-app-presses.ts)`;
}

/** What `BuiltApp#rawInput` throws for a method outside the `Input` domain, sending nothing. */
export function NOT_INPUT_SAYS(method: string): string {
  return `${method} was not sent: rawInput sends a press of the page as it stands, a method of the Input domain, and every other call goes through BuiltApp's cdp`;
}

/** How long a wait gives the page to draw a frame before it says the page drew none. */
const FRAME_MS = 2_000;

/** The page's function that names an element as its tag, its id, its classes and the first of its words. */
const NAMED = `(on) => {
  const name = on instanceof Element ? on.tagName.toLowerCase() + (on.id ? "#" + on.id : "") + (typeof on.className === "string" && on.className.trim() !== "" ? "." + on.className.trim().split(/\\s+/).join(".") : "") : String(on);
  const words = (on.textContent ?? "").trim().replace(/\\s+/g, " ").slice(0, 40).trim();
  return words === "" ? name : name + ' saying "' + words + '"';
}`;

/**
 * The page's expression that reads, over two frames, whether the element
 * `selector` finds stands for a press: for a mouse press of `button` where
 * `keyboard` is false, and for a key or typed text where it is true. It
 * settles with each condition that did not hold, in words, and with the
 * middle of the element's box where none failed. Where none failed and
 * `button` is given, it notes, before it settles, what the press and the
 * release arrive on and whether the press reached the element, for
 * `missedPress`: the press is sent as soon as it settles, so no frame of the
 * page stands between the read and the note.
 */
function standingExpression(selector: string, keyboard: boolean, button: "left" | "right" | undefined): string {
  return `(async () => {
    const selector = ${JSON.stringify(selector)};
    const named = ${NAMED};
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
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    if (!${String(keyboard)}) {
      const hit = document.elementFromPoint(at.x, at.y);
      if (hit === null) unmet.push("its middle stands outside the window");
      else if (!(element.contains(hit) || hit.contains(element))) unmet.push("at its middle stands " + named(hit));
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
 * the left button and a context menu for the right, reached it. One press is
 * noted at a time, the last one's.
 */
function notePress(button: "left" | "right"): string {
  const raised = button === "left" ? "click" : "contextmenu";
  return `window.__builtAppPress?.stop();
    const listened = [["pointerdown", arrived], ["pointerup", released], [${JSON.stringify(raised)}, raised]];
    const press = { selector, raised: ${JSON.stringify(button === "left" ? "click" : "context menu")}, arrived: false, missed: null, released: false, releaseMissed: null, reached: false, stop: () => { for (const [type, listener] of listened) window.removeEventListener(type, listener, true); } };
    // The element the selector finds when an event arrives is the one aimed at too, where the page drew it anew in between.
    const aimed = (on) => element.contains(on) || document.querySelector(selector)?.contains(on);
    // Each listener takes the first event of its type after the press, so a later press of another kind notes nothing here.
    function arrived(event) {
      window.removeEventListener("pointerdown", arrived, true);
      press.arrived = true;
      if (!aimed(event.target)) press.missed = named(event.target);
    }
    function released(event) {
      if (!press.arrived) return;
      window.removeEventListener("pointerup", released, true);
      press.released = true;
      if (!aimed(event.target)) press.releaseMissed = named(event.target);
    }
    // The page raises a click on the element under both the press and the release, so a release away from the press clicks something else or nothing. A press of the right button raises the context menu at the press.
    function raised(event) {
      if (${JSON.stringify(button)} === "left" && !press.released) return;
      if (!press.arrived) return;
      press.stop();
      press.reached = aimed(event.target);
    }
    for (const [type, listener] of listened) window.addEventListener(type, listener, true);
    window.__builtAppPress = press;`;
}

/** What a wait for the element `selector` finds read last: each condition that did not hold, and the middle of its box where none failed. */
interface Standing {
  unmet: string[];
  at?: { x: number; y: number };
}

/**
 * Waits, `ms` at most, until the element `selector` finds stands for a
 * press, as `standingExpression` reads it, and answers with the middle of its
 * box. Each read spans two frames of the page, so the reads follow one
 * another with no pause. Where the bound passes, it throws with `what`, the
 * selector and each condition the last read found that did not hold.
 */
async function standing(evaluate: Evaluate, what: string, selector: string, keyboard: boolean, button: "left" | "right" | undefined, ms: number): Promise<{ x: number; y: number }> {
  const deadline = Date.now() + ms;
  for (;;) {
    const read = await evaluate<Standing>(standingExpression(selector, keyboard, button));
    if (read.unmet.length === 0 && read.at !== undefined) return read.at;
    if (Date.now() >= deadline) throw new Error(`${what} of ${selector} was not sent in ${String(ms / 1000)} s: ${read.unmet.join("; ")}`);
  }
}

/** A click of `button` in the middle of the element `selector` finds, once it stands for a press, with the modifier keys held, and the pointer brought there first where `pointerFirst`. */
export async function pressElement(call: Call, evaluate: Evaluate, selector: string, { button = "left", modifiers, pointerFirst = false }: MousePress, ms: number): Promise<void> {
  const at = await standing(evaluate, button === "left" ? "the click" : "the press of the right button", selector, false, button, ms);
  const held = modifiers === undefined ? {} : { modifiers };
  if (pointerFirst) await call("Input.dispatchMouseEvent", { type: "mouseMoved", ...at, ...held });
  await call("Input.dispatchMouseEvent", { type: "mousePressed", ...at, ...held, button, clickCount: 1 });
  await call("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, ...held, button, clickCount: 1 });
}

/** A press and a release of a key, once the element `holder` finds stands and holds the keyboard. */
export async function pressKey(call: Call, evaluate: Evaluate, holder: string, stroke: KeyStroke, ms: number): Promise<void> {
  await standing(evaluate, `the key ${stroke.key}`, holder, true, undefined, ms);
  const { text, down, ...pressed } = stroke;
  await call("Input.dispatchKeyEvent", { type: down ?? (text === undefined ? "rawKeyDown" : "keyDown"), ...pressed, ...(text === undefined ? {} : { text }) });
  await call("Input.dispatchKeyEvent", { type: "keyUp", ...pressed });
}

/** Words typed as an input method commits them, once the element `holder` finds stands and holds the keyboard. */
export async function typeText(call: Call, evaluate: Evaluate, holder: string, text: string, ms: number): Promise<void> {
  await standing(evaluate, `the text ${JSON.stringify(text)}`, holder, true, undefined, ms);
  await call("Input.insertText", { text });
}

/**
 * Where the last `click` did not reach the element it aimed at, the words a
 * failed wait adds to say so: its press raised no pointerdown in the page, or
 * landed on something else, or it arrived on the element and no click, or
 * for the right button no context menu, reached the element after it, with
 * where its release landed. Nothing where the press reached the element, and
 * nothing where the page cannot be read.
 */
export async function missedPress(evaluate: Evaluate): Promise<string> {
  try {
    const press = await evaluate<{ selector: string; raised: string; arrived: boolean; missed: string | null; released: boolean; releaseMissed: string | null; reached: boolean } | null>(
      `window.__builtAppPress ? (({ selector, raised, arrived, missed, released, releaseMissed, reached }) => ({ selector, raised, arrived, missed, released, releaseMissed, reached }))(window.__builtAppPress) : null`,
    );
    if (!press || press.reached) return "";
    const aimed = `; the last click aimed at ${press.selector}`;
    // A press outside the page, past its edge for one, raises no pointerdown in it.
    if (!press.arrived) return `${aimed} and no pointerdown of its press reached the page`;
    if (press.missed !== null) return `${aimed} and its press landed on ${press.missed}`;
    const release = !press.released ? "no pointerup of its release reached the page" : press.releaseMissed === null ? "its release arrived on it too" : `its release landed on ${press.releaseMissed}`;
    return `${aimed} and its press arrived on it, ${release}, and no ${press.raised} reached it`;
  } catch {
    return "";
  }
}
