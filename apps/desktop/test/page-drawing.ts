// The page's drawing state, as a wait on what the window shows names it where
// what it waited for never came: the page's `document.visibilityState` as the
// page answers it, and whether one animation frame came within a bound. A
// page that draws nothing makes every such wait run to its bound, which is
// issue #496's reading, not shown, of the timeouts while the displays were
// off with the lid closed. These words let such a run read as a page that
// drew nothing and not as a defect of the case. `page-drawing.test.ts` holds
// the words on given readings, and `page-drawing-app.test.ts` the reading of
// a started app's page.

/**
 * How long the reading waits for an animation frame of the page. The harness's
 * process keeps the bound, and the page's timers keep nothing of it, so a page
 * whose timers run late is read within the same bound.
 */
export const FRAME_MS = 1_000;

/** How often the reading asks the page whether its frame came. */
const ASKED_EVERY_MS = 50;

/** What a page answered: its `document.visibilityState`, and whether an animation frame came within the bound. */
export interface PageDrawing {
  visibility: string;
  framed: boolean;
}

/** The expression that asks the page for one animation frame, notes the frame as it comes, and answers the page's visibility state. */
const ASK_FRAME = `(() => { const mark = { framed: false }; window.__pageDrawing = mark; requestAnimationFrame(() => { mark.framed = true; }); return document.visibilityState; })()`;

/** The expression that answers whether the frame the reading asked for came. */
const FRAMED = "window.__pageDrawing?.framed === true";

/**
 * Reads the page's drawing state through `evaluate`, which answers the value
 * of an expression in the page, within `ms`. Nothing where the page cannot be
 * read or answers no visibility state.
 */
export async function readDrawing(evaluate: (expression: string) => Promise<unknown>, ms = FRAME_MS): Promise<PageDrawing | undefined> {
  try {
    const visibility = await evaluate(ASK_FRAME);
    if (typeof visibility !== "string") return undefined;
    const deadline = Date.now() + ms;
    for (;;) {
      if ((await evaluate(FRAMED)) === true) return { visibility, framed: true };
      if (Date.now() >= deadline) return { visibility, framed: false };
      await new Promise((resolve) => setTimeout(resolve, ASKED_EVERY_MS));
    }
  } catch {
    return undefined;
  }
}

/** The words a failed wait ends with for a reading made within `ms`: the page's visibility state and whether it drew a frame. Nothing where the page could not be read. */
export function drawingWords(drawing: PageDrawing | undefined, ms = FRAME_MS): string {
  if (drawing === undefined) return "";
  return `; the page was ${drawing.visibility} and drew ${drawing.framed ? "a frame" : "no frame"} within ${ms} ms`;
}

/** The words of the page's drawing state, read through `evaluate` within `ms`, for a wait on what the window shows that never came. */
export async function pageDrawing(evaluate: (expression: string) => Promise<unknown>, ms = FRAME_MS): Promise<string> {
  return drawingWords(await readDrawing(evaluate, ms), ms);
}
