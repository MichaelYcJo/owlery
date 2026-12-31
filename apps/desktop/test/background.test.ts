// layer: logic
import { describe, expect, it } from "vitest";
import { closeHides, quitsWithLastWindow, showInBackground, standPastDisplays, startsInBackground, takeBackground, windowPlace } from "../src/main/background";
import { shows } from "./display-places";

describe("startsInBackground", () => {
  it("starts the app in the background for the value 1", () => {
    expect(startsInBackground({ OWLERY_BACKGROUND: "1" })).toBe(true);
  });

  it.each([
    ["without the variable", {}],
    ["with the variable empty", { OWLERY_BACKGROUND: "" }],
    ["with the value 0", { OWLERY_BACKGROUND: "0" }],
    ["with the value true", { OWLERY_BACKGROUND: "true" }],
  ])("starts the app as it ships %s", (_name, env) => {
    expect(startsInBackground(env)).toBe(false);
  });
});

describe("takeBackground", () => {
  it("answers as startsInBackground and leaves the environment without the variable", () => {
    const env: NodeJS.ProcessEnv = { OWLERY_BACKGROUND: "1", HOME: "/Users/x" };
    expect(takeBackground(env)).toBe(true);
    expect(env).toEqual({ HOME: "/Users/x" });
  });

  it("takes the variable out where its value does not start the app in the background", () => {
    const env: NodeJS.ProcessEnv = { OWLERY_BACKGROUND: "0", HOME: "/Users/x" };
    expect(takeBackground(env)).toBe(false);
    expect(env).toEqual({ HOME: "/Users/x" });
  });
});

describe("quitsWithLastWindow", () => {
  it("quits on macOS in the background, where no Dock icon or menu bar reaches the app", () => {
    expect(quitsWithLastWindow("darwin", true)).toBe(true);
  });

  it("stays on macOS as it ships, and quits on another platform", () => {
    expect(quitsWithLastWindow("darwin", false)).toBe(false);
    expect(quitsWithLastWindow("linux", false)).toBe(true);
  });
});

describe("closeHides", () => {
  it("hides the window at its close on macOS, in an app that was not started in the background and is not quitting", () => {
    expect(closeHides("darwin", false, false)).toBe(true);
  });

  it("closes the window where the app is quitting, so Quit ends the app", () => {
    expect(closeHides("darwin", false, true)).toBe(false);
  });

  it("closes the window of an app started in the background, which has no Dock icon to show a hidden window again", () => {
    expect(closeHides("darwin", true, false)).toBe(false);
    expect(closeHides("darwin", true, true)).toBe(false);
  });

  it.each(["linux", "win32"] as const)("closes the window on %s", (platform) => {
    expect(closeHides(platform, false, false)).toBe(false);
    expect(closeHides(platform, true, false)).toBe(false);
    expect(closeHides(platform, false, true)).toBe(false);
  });
});

describe("showInBackground", () => {
  it("has the window let the system's pointer through and turn transparent before it shows it without the keyboard, for the moment a display that changed still shows a part of it", () => {
    const calls: string[] = [];
    showInBackground({
      setIgnoreMouseEvents: (ignore) => calls.push(`setIgnoreMouseEvents ${ignore}`),
      setOpacity: (opacity) => calls.push(`setOpacity ${opacity}`),
      showInactive: () => calls.push("showInactive"),
    });
    expect(calls).toEqual(["setIgnoreMouseEvents true", "setOpacity 0", "showInactive"]);
  });
});

/** The main display of a Mac, and others beside it: each stands where the title of its case says, seen from the main one. */
const MAIN = { x: 0, y: 0, width: 1728, height: 1117 };
const LEFT = { x: -2560, y: -500, width: 2560, height: 1440 };
const RIGHT = { x: 1728, y: 51, width: 1920, height: 1080 };
const ABOVE = { x: -1000, y: -1440, width: 2560, height: 1440 };
const BELOW = { x: 300, y: 1117, width: 1920, height: 1200 };

/** The size the window of a start in the background is made at, and a larger one a case may give it. */
const SIZES = [
  { width: 1440, height: 900 },
  { width: 3000, height: 2000 },
];

/** A window that stands somewhere, and each place it was put at since. */
function standing(at: { x: number; y: number }): { win: Parameters<typeof standPastDisplays>[0]; place: () => { x: number; y: number }; moves: number } {
  const stands = {
    moves: 0,
    place: () => at,
    win: {
      getPosition: () => [at.x, at.y],
      setPosition: (x: number, y: number) => {
        at = { x, y };
        stands.moves += 1;
      },
    },
  };
  return stands;
}

describe("the window past every display (#2060, S12)", () => {
  it.each([
    ["the main display alone", [MAIN]],
    ["a display to its left", [MAIN, LEFT]],
    ["a display to its right", [MAIN, RIGHT]],
    ["a display above it", [MAIN, ABOVE]],
    ["a display below it", [MAIN, BELOW]],
    ["displays on each side of it", [BELOW, LEFT, MAIN, ABOVE, RIGHT]],
    ["GitHub's small display", [{ x: 0, y: 0, width: 1024, height: 768 }]],
  ])("places the window of a start in the background with no frame where no display shows a part of it, beside %s", (_name, displays) => {
    const { frame, x, y } = windowPlace(displays, true);
    expect(frame).toBe(false);
    for (const size of SIZES) expect(displays.filter((display) => shows(display, { x: x as number, y: y as number, ...size }))).toEqual([]);
  });

  it("chooses a place that a display put beside the others later does not cover", () => {
    const place = windowPlace([MAIN], true) as { x: number; y: number };
    for (const size of SIZES) expect([RIGHT, LEFT, ABOVE].filter((display) => shows(display, { ...place, ...size }))).toEqual([]);
  });

  it("names a place where the system names no display", () => {
    const { x, y } = windowPlace([], true);
    expect([Number.isInteger(x), Number.isInteger(y)]).toEqual([true, true]);
  });

  it("puts the window past the displays again where one is added over its place, and where the system moved it onto one, and leaves it where it stands otherwise", () => {
    const { x, y } = windowPlace([MAIN], true) as { x: number; y: number };
    const stands = standing({ x, y });
    // A display to the left of the main one and one above it reach no further right or down, so the place holds.
    standPastDisplays(stands.win, [MAIN, LEFT, ABOVE], true);
    expect([stands.place(), stands.moves]).toEqual([{ x, y }, 0]);

    const over = { x: MAIN.width, y: 200, width: 3840, height: 2160 };
    expect(shows(over, { x, y, ...SIZES[0]! })).toBe(true);
    standPastDisplays(stands.win, [MAIN, over], true);
    for (const size of SIZES) expect([MAIN, over].filter((display) => shows(display, { ...stands.place(), ...size }))).toEqual([]);
    expect(stands.moves).toBe(1);

    // A move along one edge alone counts too.
    const past = stands.place();
    for (const moved of [{ x: 200, y: 100 }, { ...past, x: 200 }, { ...past, y: 100 }]) {
      stands.win.setPosition(moved.x, moved.y);
      standPastDisplays(stands.win, [MAIN, over], true);
      expect([moved, stands.place()]).toEqual([moved, past]);
    }
  });

  it("asks nothing of a person's window: neither a place nor its frame at the start, and no move where the displays change", () => {
    const stands = standing({ x: 212, y: 96 });
    for (const displays of [[MAIN], [MAIN, LEFT], [RIGHT, MAIN], [MAIN, BELOW], []]) {
      expect(windowPlace(displays, false)).toEqual({});
      standPastDisplays(stands.win, displays, false);
    }
    expect([stands.place(), stands.moves]).toEqual([{ x: 212, y: 96 }, 0]);
  });
});
