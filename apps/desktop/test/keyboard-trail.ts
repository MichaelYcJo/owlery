// layer: app
// A trail of where the keyboard went in the built app's page after a press,
// and a read of the keyboard whose failure carries it (issue #653). On the
// hosted runner a read of the keyboard after "Cancel" failed with `expected
// false to be true` and nothing of where the keyboard was, and only a hosted
// run shows that failure. The trail is installed before the press, records
// what moves the keyboard, and changes nothing it records: it only listens,
// at the capture phase of the window, and it requests no animation frame,
// since a request brings the frame on which the page delivers a dialog's
// close event. A case that holds a close event back installs the trail after
// the hold, so that the trail sees the event only where it was delivered.
import type { BuiltApp } from "./built-app";

/** The page's own function that names an element as its tag, its id, its classes and the first of its words, as the click of the harness names one it missed. */
const NAMED = `const named = (on) => {
  if (!(on instanceof Element)) return String(on);
  const name = on.tagName.toLowerCase() + (on.id ? "#" + on.id : "") + (typeof on.className === "string" && on.className.trim() !== "" ? "." + on.className.trim().split(/\\s+/).join(".") : "");
  const words = (on.textContent ?? "").trim().replace(/\\s+/g, " ").slice(0, 40).trim();
  return words === "" ? name : name + ' saying "' + words + '"';
};`;

/**
 * Installs the trail in the page, for the dialog with the id `dialog`, and
 * answers once it stands. It replaces the trail an earlier call installed.
 * The press it counts from is the first `click`, or the first press of Escape,
 * that the page sees after this call.
 */
export async function installKeyboardTrail(app: BuiltApp, dialog: string): Promise<void> {
  await app.evaluate(`void (() => {
    window.__keyboardTrail?.stop();
    const dialog = ${JSON.stringify(dialog)};
    ${NAMED}
    const trail = { pressAt: null, closeAt: null, moves: [], stop: () => { for (const [type, listener] of listened) window.removeEventListener(type, listener, true); } };
    const move = (kind) => (event) => trail.moves.push({ kind, at: event.timeStamp, on: named(event.target) });
    const press = (event) => { trail.pressAt ??= event.timeStamp; };
    const listened = [
      ["focusin", move("focusin")],
      ["focusout", move("focusout")],
      ["click", press],
      ["keydown", (event) => { if (event.key === "Escape") press(event); }],
      ["close", (event) => { if (event.target?.id === dialog) trail.closeAt ??= event.timeStamp; }],
    ];
    for (const [type, listener] of listened) window.addEventListener(type, listener, true);
    window.__keyboardTrail = trail;
  })()`);
}

/** What the page's trail holds, as the page answers it, or null where no trail stands in it. */
interface Held {
  holder: string;
  hasFocus: boolean;
  visibility: string;
  pressAt: number | null;
  closeAt: number | null;
  moves: Array<{ kind: string; at: number; on: string }>;
}

/**
 * The report of the trail, one line: the element that holds the keyboard now,
 * whether the document has the window's focus and whether it is visible,
 * whether the window had focus at the app's start, whether the dialog's close
 * event reached the page and when, and each move of the keyboard since the
 * trail was installed, in order, with its time in milliseconds from the
 * press's click (negative where it came before it). A field the page cannot
 * answer says so.
 */
export async function keyboardReport(app: BuiltApp): Promise<string> {
  const start = `window had focus at start: ${app.focusedAtStart}`;
  let held: Held | null;
  try {
    held = await app.evaluate<Held | null>(
      `window.__keyboardTrail ? ((trail) => {
        ${NAMED}
        const on = document.activeElement;
        return {
          holder: on === null ? "none" : named(on),
          hasFocus: document.hasFocus(),
          visibility: document.visibilityState,
          pressAt: trail.pressAt,
          closeAt: trail.closeAt,
          moves: trail.moves,
        };
      })(window.__keyboardTrail) : null`,
    );
  } catch (error) {
    return `the page could not be read for the keyboard's trail: ${error instanceof Error ? error.message : String(error)}; ${start}`;
  }
  if (held === null) return `no keyboard trail stands in the page; ${start}`;
  const from = held.pressAt;
  // Without a press the times stand on the page's own clock, and the report says so.
  const ms = (at: number): string => (from === null ? `${Math.round(at)} ms of the page's clock` : `${Math.round(at - from)} ms`);
  const close = held.closeAt === null ? "the dialog's close event had not reached the page" : `the dialog's close event reached the page at ${ms(held.closeAt)} from the press`;
  const moves = held.moves.length === 0 ? "none" : held.moves.map((move) => `${move.kind} ${move.on} at ${ms(move.at)}`).join("; ");
  const press = from === null ? "no press reached the page" : "a press reached the page";
  return [
    `the keyboard is on ${held.holder}`,
    `document.hasFocus() ${held.hasFocus}`,
    `visibilityState ${held.visibility}`,
    start,
    close,
    press,
    `focus moves since the press: ${moves}`,
  ].join("; ");
}

/**
 * One read of the keyboard: passes where `has`, an expression the page
 * answers, is true, and otherwise throws a message that says what the page
 * held, `what` and the report of the trail.
 */
export async function readKeyboard(app: BuiltApp, has: string, what: string): Promise<void> {
  if (await app.evaluate<boolean>(`Boolean(${has})`)) return;
  throw new Error(`the keyboard was not ${what}; ${await keyboardReport(app)}`);
}
