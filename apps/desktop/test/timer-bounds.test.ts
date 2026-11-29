// layer: logic
// The lower bound a case puts on a span that the product's timers measure.
import { describe, expect, it } from "vitest";
import { leastSpan } from "./timer-bounds";

describe("leastSpan", () => {
  it("allows each timer of a chain its millisecond: a span of the timers' sum less one millisecond for each holds the bound, and a span one millisecond shorter does not", () => {
    // The limit of 1.5 s and the 2 s before the kill, as `runProcess` chains them.
    const bound = leastSpan(1500, 2000);
    expect(3498).toBeGreaterThanOrEqual(bound);
    expect(3497).toBeLessThan(bound);
  });

  it("allows one timer its millisecond", () => {
    const bound = leastSpan(300);
    expect(299).toBeGreaterThanOrEqual(bound);
    expect(298).toBeLessThan(bound);
  });
});
