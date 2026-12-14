// layer: logic
// The window's least width (`src/main/window-size.ts`, `leastWidth`): the
// width the strip of tabs and the view's head need, lowered to the work area
// of a narrower display, and kept in a start in the background.
import { describe, expect, it } from "vitest";
import { LEAST_WIDTH, leastWidth, WINDOW_SIZE } from "../src/main/window-size";

describe("the window's least width", () => {
  it("is the width the view needs on a display wider than it, the work area's width on a narrower one, and the width the view needs on any display in a start in the background", () => {
    expect(LEAST_WIDTH).toBeLessThan(WINDOW_SIZE.width);
    expect(leastWidth(1512, false)).toBe(LEAST_WIDTH);
    expect(leastWidth(LEAST_WIDTH, false)).toBe(LEAST_WIDTH);
    expect(leastWidth(1024, false)).toBe(1024);
    expect(leastWidth(1024, true)).toBe(LEAST_WIDTH);
  });
});
