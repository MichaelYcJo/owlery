// layer: logic
// The slowing a run's environment asks for (`slowed-page.ts#slowingOf` and
// `slowed-page.ts#runRate`), read from values. `slowed-page.test.ts` reads
// the slowing in the page of a started app.
import { describe, expect, it } from "vitest";
import { runRate, SLOW_VARIABLE, slowingOf } from "./slowed-page";

describe("the slowing a run's environment asks for", () => {
  it("is the slowed setting where the variable holds 1, and none where it is absent or holds anything else", () => {
    expect(slowingOf({ [SLOW_VARIABLE]: "1" })).toEqual({ rate: 6, lateFramesMs: 150 });
    expect(runRate({ [SLOW_VARIABLE]: "1" })).toBe(6);
    for (const value of [undefined, "", "0", "true", "yes", " 1", "1 ", "2"]) {
      const env = value === undefined ? {} : { [SLOW_VARIABLE]: value };
      expect(slowingOf(env), JSON.stringify(value)).toBeNull();
      expect(runRate(env), JSON.stringify(value)).toBe(1);
    }
  });
});
