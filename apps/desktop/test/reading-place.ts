// The place a person reads at in the column of a work item's view, for the
// built-app cases that hold that a drawing of the view keeps it (issues #2094
// and #2137). Rows can come in above what the person reads, as the facts
// "Workflow" and "Inspector module" do once the daemon has read the branch,
// which a slow machine does after the view opened. Chromium's scroll anchoring
// then moves the column's scrolled distance by the rows' height, so the text in
// sight stays where it stood in the window. So a case compares where the text
// stands, and not the distance, which moves where the person loses nothing.
//
// `holdRows` has the rows come late on a machine of any speed: it keeps from
// the page what the daemon read of the branch's workflow, and `letRowsIn` gives
// it with the next refresh, as the daemon's next lists carry it. The daemon's
// lists come as `ready` to a window that connects and as `inbox` from then on,
// so both are read without it: a page's `ready` can come after the case has
// begun to hold the rows, and it drops a refresh pressed before that.
import { expect } from "vitest";
import { type BuiltApp, FRAMES_PAST } from "./built-app";
import { pressRefresh } from "./refresh-press";

/** How far a text may stand from where it stood and still be in its place, in CSS pixels: a layout of fractions puts it a fraction off, and a person sees none of that. */
export const IN_PLACE_PX = 1;

/** The page's expression that is true where the view on screen shows the rows `holdRows` keeps out. */
const ROWS = `[...document.querySelectorAll("#view-fact-list dt")].some((term) => term.textContent === "Workflow")`;

/** Has the page's lists leave out what the branch of each work item chooses as its workflow until `letRowsIn`, the lists the page holds already among them. */
export async function holdRows(app: BuiltApp): Promise<void> {
  await app.evaluate(`(() => {
    window.__rowsHeld = true;
    const read = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "data");
    Object.defineProperty(MessageEvent.prototype, "data", { configurable: true, get() {
      const text = read.get.call(this);
      if (!window.__rowsHeld || typeof text !== "string" || !(this.target instanceof WebSocket)) return text;
      const message = JSON.parse(text);
      if (message.type !== "ready" && message.type !== "inbox") return text;
      for (const workItem of message.workItems) delete workItem.workflow;
      return JSON.stringify(message);
    } });
  })()`);
  await pressRefresh(app, "page");
}

/** Gives the page the rows `holdRows` kept out, by a refresh, and waits until the view on screen, which showed none of them, is drawn with them. */
export async function letRowsIn(app: BuiltApp): Promise<void> {
  if (await app.evaluate<boolean>(ROWS)) throw new Error("the view shows the rows already that were to come in above the reader's place");
  await app.evaluate("void (window.__rowsHeld = false)");
  await pressRefresh(app, "page");
  await app.until(ROWS, "the view with the rows that came in above the reader's place");
}

/** A text of the column as a person reads it: its words, and how far its top stands below the window's, in CSS pixels. */
interface Reading {
  words: string;
  top: number;
}

/** Each text the column holds that is drawn, in the page's order, with whether it stands wholly in sight. The column's frame is past, so a scroll the page's own layout asks for has been made. */
const texts = async (app: BuiltApp): Promise<(Reading & { inSight: boolean })[]> => {
  await app.evaluate(FRAMES_PAST);
  return app.evaluate(`(() => {
    const column = document.getElementById("view-scroll");
    const sight = column.getBoundingClientRect();
    const walker = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const found = [];
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      const { top, bottom, height } = range.getBoundingClientRect();
      if (height > 0) found.push({ words: walker.currentNode.data, top, inSight: top >= sight.top && bottom <= Math.min(sight.bottom, innerHeight) });
    }
    return found;
  })()`);
};

/** What the person reads in the column: the first text wholly in sight whose words the column holds once, so a drawing of the view can be asked where the same text stands. */
export async function readingNow(app: BuiltApp): Promise<Reading> {
  const all = await texts(app);
  const [first] = all.filter(({ words, inSight }) => inSight && all.filter((each) => each.words === words).length === 1);
  if (first === undefined) throw new Error("no text that the column holds once stands wholly in sight");
  return { words: first.words, top: first.top };
}

/** Asserts that what the person read stands where it stood, or has moved by less than a person sees. */
export async function expectInPlace(app: BuiltApp, read: Reading, when: string): Promise<void> {
  const now = (await texts(app)).filter(({ words }) => words === read.words).map(({ top }) => top);
  expect(now, `${when}, the text "${read.words}" stands once in the column`).toHaveLength(1);
  expect(Math.abs((now[0] ?? NaN) - read.top), `${when}, how far the text "${read.words}" moved from ${String(read.top)} px`).toBeLessThan(IN_PLACE_PX);
}
