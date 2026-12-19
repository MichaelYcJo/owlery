// layer: logic
// The scale a run's environment asks for (`page-scale.ts#scaleOf`) and the
// switch that carries it to the app (`page-scale.ts#scaleSwitch`), read from
// values. `page-scale.test.ts` reads the scale in the page of a started app.
import { describe, expect, it } from "vitest";
import { SCALE_VARIABLE, scaleOf, scaleSwitch } from "./page-scale";

describe("the scale a run's environment asks for", () => {
  it("is one pixel to the point where the variable is absent or empty", () => {
    expect(scaleOf({})).toBe(1);
    expect(scaleOf({ [SCALE_VARIABLE]: "" })).toBe(1);
  });

  it("is the number the variable holds where it holds a decimal number greater than 0", () => {
    expect(scaleOf({ [SCALE_VARIABLE]: "2" })).toBe(2);
    expect(scaleOf({ [SCALE_VARIABLE]: "1" })).toBe(1);
    expect(scaleOf({ [SCALE_VARIABLE]: "1.5" })).toBe(1.5);
    expect(scaleOf({ [SCALE_VARIABLE]: "0.75" })).toBe(0.75);
  });

  it("is refused for every other value, with a message that names the variable and the value as given", () => {
    for (const value of ["0", "0.0", "-1", "two", "2x", " 2", "2 ", "Infinity", "1e1", ".5", "2.", "+2", "0x2"]) {
      expect(() => scaleOf({ [SCALE_VARIABLE]: value }), JSON.stringify(value)).toThrow(`${SCALE_VARIABLE} holds ${JSON.stringify(value)}`);
    }
  });
});

describe("the switch that carries the scale", () => {
  it("is Chromium's switch of the device scale factor with the scale's number", () => {
    expect(scaleSwitch(1)).toBe("--force-device-scale-factor=1");
    expect(scaleSwitch(1.5)).toBe("--force-device-scale-factor=1.5");
  });
});
