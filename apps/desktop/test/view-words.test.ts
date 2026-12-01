// layer: logic
import { describe, expect, it } from "vitest";
import { ageOf, lastHere } from "../src/renderer/view/words";
import { HOUR, MINUTE, NOW } from "./view-fixtures";

describe("ageOf", () => {
  it("says how long ago a time is, in the words of the sentence of the last look: minutes, hours and minutes, or days", () => {
    expect(ageOf(NOW - 12 * MINUTE, NOW)).toBe("12 min");
    expect(ageOf(NOW - (2 * HOUR + 40 * MINUTE), NOW)).toBe("2 h 40 min");
    expect(ageOf(NOW - 3 * HOUR, NOW)).toBe("3 h");
    expect(ageOf(NOW - 49 * HOUR, NOW)).toBe("2 days");
    expect(ageOf(NOW - 30_000, NOW)).toBe("less than a minute");
    expect(lastHere(NOW - 12 * MINUTE, NOW)).toBe(`You were last here ${ageOf(NOW - 12 * MINUTE, NOW)} ago.`);
  });

  it("says nothing where there is no time: a pane with no state, and a daemon of an earlier build, which sends none", () => {
    expect(ageOf(null, NOW)).toBe("");
    expect(ageOf(undefined, NOW)).toBe("");
  });
});

describe("lastHere", () => {
  const MINUTE = 60_000;
  const HOUR = 60 * MINUTE;
  const at = 1_000_000_000;

  it("says how long ago the person was last here, in hours and minutes", () => {
    expect(lastHere(at, at + 2 * HOUR + 40 * MINUTE)).toBe("You were last here 2 h 40 min ago.");
    expect(lastHere(at, at + 2 * HOUR + 40 * MINUTE + 59_000)).toBe("You were last here 2 h 40 min ago.");
  });

  it("says minutes alone under an hour, and hours alone where no minute is over", () => {
    expect(lastHere(at, at + 12 * MINUTE)).toBe("You were last here 12 min ago.");
    expect(lastHere(at, at + 59 * MINUTE + 59_000)).toBe("You were last here 59 min ago.");
    expect(lastHere(at, at + 3 * HOUR)).toBe("You were last here 3 h ago.");
  });

  it("says less than a minute under one, and for a look the clock puts after now", () => {
    expect(lastHere(at, at + 59_000)).toBe("You were last here less than a minute ago.");
    expect(lastHere(at, at)).toBe("You were last here less than a minute ago.");
    expect(lastHere(at, at - 5 * MINUTE)).toBe("You were last here less than a minute ago.");
  });

  it("says days from a day on, one and several", () => {
    expect(lastHere(at, at + 23 * HOUR + 59 * MINUTE)).toBe("You were last here 23 h 59 min ago.");
    expect(lastHere(at, at + 24 * HOUR)).toBe("You were last here 1 day ago.");
    expect(lastHere(at, at + 71 * HOUR)).toBe("You were last here 2 days ago.");
  });
});
