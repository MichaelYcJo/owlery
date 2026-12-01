// layer: logic
// The words a wait on what the window shows ends with where what it waited for never came, on given readings of a page, and the
// reading itself on a stand-in for a page's `evaluate`. `page-drawing-app.test.ts` reads a started app's page.
import { describe, expect, it } from "vitest";
import { drawingWords, FRAME_MS, pageDrawing, readDrawing } from "./page-drawing";

/** A stand-in for a page's `evaluate`: the reading's start is answered with `visibility`, and each read after it with whether a frame came, `true` from the `framesAfter`-th read on. */
function page(visibility: unknown, framesAfter = Number.POSITIVE_INFINITY): (expression: string) => Promise<unknown> {
  let calls = 0;
  return async () => {
    calls += 1;
    return calls === 1 ? visibility : calls - 1 >= framesAfter;
  };
}

describe("drawingWords", () => {
  it("says the page was visible and drew a frame within the bound, for a page that drew one", () => {
    expect(drawingWords({ visibility: "visible", framed: true })).toBe(`; the page was visible and drew a frame within ${FRAME_MS} ms`);
  });

  it("says the page was hidden and drew no frame within the bound, for a page that drew none", () => {
    expect(drawingWords({ visibility: "hidden", framed: false }, 300)).toBe("; the page was hidden and drew no frame within 300 ms");
  });

  it("says nothing where the page could not be read", () => {
    expect(drawingWords(undefined)).toBe("");
  });
});

describe("readDrawing", () => {
  it("reads the page's visibility state and a frame that came within the bound", async () => {
    expect(await readDrawing(page("visible", 2), 1_000)).toEqual({ visibility: "visible", framed: true });
  });

  it("reads no frame where none came by the bound, and ends at the bound", async () => {
    const started = Date.now();
    expect(await readDrawing(page("hidden"), 200)).toEqual({ visibility: "hidden", framed: false });
    expect(Date.now() - started).toBeGreaterThanOrEqual(200);
  });

  it("reads nothing where the page cannot be read, or answers no visibility state", async () => {
    expect(
      await readDrawing(async () => {
        throw new Error("the debugging port closed");
      }, 200),
    ).toBeUndefined();
    expect(await readDrawing(page(undefined), 200)).toBeUndefined();
  });
});

describe("pageDrawing", () => {
  it("gives the words of the page's reading, with the bound it read within", async () => {
    expect(await pageDrawing(page("hidden"), 200)).toBe("; the page was hidden and drew no frame within 200 ms");
  });
});
