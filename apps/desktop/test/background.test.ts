// layer: logic
import { describe, expect, it } from "vitest";
import { appendDrawingSwitches, blockSuspension, closeHides, quitsWithLastWindow, showInBackground, startsInBackground, takeBackground } from "../src/main/background";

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
  it("has the window let the system's pointer through and draw nothing on the screen before it shows the window without the keyboard", () => {
    const calls: string[] = [];
    showInBackground({
      setIgnoreMouseEvents: (ignore) => calls.push(`setIgnoreMouseEvents ${ignore}`),
      setOpacity: (opacity) => calls.push(`setOpacity ${opacity}`),
      showInactive: () => calls.push("showInactive"),
    });
    expect(calls).toEqual(["setIgnoreMouseEvents true", "setOpacity 0", "showInactive"]);
  });
});

describe("appendDrawingSwitches", () => {
  it("switches off, in a start in the background, Chromium's backgrounding of a hidden or occluded window's renderer and the throttling of its timers", () => {
    const appended: string[] = [];
    appendDrawingSwitches(true, { appendSwitch: (name) => appended.push(name) });
    expect(appended).toEqual(["disable-renderer-backgrounding", "disable-backgrounding-occluded-windows", "disable-background-timer-throttling"]);
  });

  it("appends no switch in a person's start, which draws as the app ships", () => {
    const appended: string[] = [];
    appendDrawingSwitches(false, { appendSwitch: (name) => appended.push(name) });
    expect(appended).toEqual([]);
  });
});

describe("blockSuspension", () => {
  it("holds a start in the background from suspension by the system, once", () => {
    const started: string[] = [];
    blockSuspension(true, {
      start: (type) => {
        started.push(type);
        return 1;
      },
    });
    expect(started).toEqual(["prevent-app-suspension"]);
  });

  it("holds nothing in a person's start", () => {
    const started: string[] = [];
    blockSuspension(false, {
      start: (type) => {
        started.push(type);
        return 1;
      },
    });
    expect(started).toEqual([]);
  });
});
