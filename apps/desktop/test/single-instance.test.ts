// layer: logic
// What an app that opens hands the one running on its folder, and what the
// running one does with it (`src/main/single-instance.ts`). The lock itself is
// Electron's, and `single-instance-app.test.ts` holds it on the built app.
import { describe, expect, it } from "vitest";
import type { ForwardWindow } from "../src/main/forward";
import { type Open, refusedSays, singleInstance } from "../src/main/single-instance";

const PERSON: Open = { background: false };
const FORWARD = ["show", "focus", "activate"];

/** The app's hold over a lock and a window that note each call made of them, in order. */
function running({ background = false, minimized = false, windows = 1, given = true, ready = Promise.resolve() as Promise<unknown> } = {}) {
  const calls: string[] = [];
  const win = (name: string): ForwardWindow => ({
    isMinimized: () => minimized,
    restore: () => void calls.push(`${name}restore`),
    show: () => void calls.push(`${name}show`),
    focus: () => void calls.push(`${name}focus`),
  });
  let left: ForwardWindow | null = windows === 0 ? null : win("");
  const instance = singleInstance(
    {
      requestSingleInstanceLock: (open) => {
        calls.push(`take ${JSON.stringify(open)}`);
        return given;
      },
      releaseSingleInstanceLock: () => void calls.push("release"),
    },
    {
      background,
      ready: () => ready,
      window: () => left,
      makeWindow: () => {
        calls.push("make");
        left = win("new ");
        return left;
      },
      activate: () => void calls.push("activate"),
    },
  );
  return { calls, instance, closed: () => (left = null), made: () => (left = win("")) };
}

describe("an app that starts", () => {
  it.each([true, false])("asks for the lock with whether it started in the background, %s, and answers whether it was given (H4)", (background) => {
    for (const given of [true, false]) {
      const { calls, instance } = running({ background, given });
      expect(instance.take()).toBe(given);
      expect(calls).toEqual([`take {"background":${background}}`]);
    }
  });

  it("says, where it was refused, which folder and how a start gets a window of its own", () => {
    expect(refusedSays("/u/Owlery", 7)).toBe("Owlery opens once on a user data folder, and the lock on /u/Owlery was not given, so process 7 opens no window of its own. A start with its own window passes --user-data-dir with another folder.");
  });
});

describe("an app opened again", () => {
  it("shows the window in front, whether it was open or hidden, and makes none (B1)", async () => {
    const { calls, instance } = running();
    await instance.opened(PERSON);
    expect(calls).toEqual(FORWARD);
  });

  it("restores a minimized window first (B1)", async () => {
    const { calls, instance } = running({ minimized: true });
    await instance.opened(PERSON);
    expect(calls).toEqual(["restore", ...FORWARD]);
  });

  it("makes a window where none is left, and brings that one forward (B1)", async () => {
    const { calls, instance } = running({ windows: 0 });
    await instance.opened(PERSON);
    expect(calls).toEqual(["make", "new show", "new focus", "activate"]);
  });

  it("waits for the window of an app that is still starting, and makes no second one (B2)", async () => {
    let start = (): void => undefined;
    const { calls, instance, made } = running({ windows: 0, ready: new Promise<void>((resolve) => (start = resolve)) });
    const opened = instance.opened(PERSON);
    await Promise.resolve();
    expect(calls).toEqual([]);
    made();
    start();
    await opened;
    expect(calls).toEqual(FORWARD);
  });

  it("brings nothing forward for a start in the background, nor in an app started in the background, whose window may be gone (B3)", async () => {
    const person = running();
    await person.instance.opened({ background: true });
    expect(person.calls).toEqual([]);
    for (const windows of [0, 1]) {
      const background = running({ background: true, windows });
      await background.instance.opened(PERSON);
      expect(background.calls).toEqual([]);
    }
  });

  it.each([undefined, null, "background", 1, {}, { background: "true" }, { background: 1 }])("reads %j, which is no shape an app of this build hands over, as an open of a person's (H4)", async (open) => {
    const { calls, instance } = running();
    await instance.opened(open);
    expect(calls).toEqual(FORWARD);
  });
});

describe("an app that quits", () => {
  it.each(["quits", "quitsIntoUpdate"] as const)("lets the lock go as it begins, at %s, and from then on an open that reached it makes and shows no window (B7)", async (begins) => {
    const { calls, instance, closed } = running();
    expect(instance.quitting()).toBe(false);
    // The open is read before the quit begins, and goes on after it.
    const before = instance.opened(PERSON);
    instance[begins]();
    expect(instance.quitting()).toBe(true);
    closed();
    await before;
    await instance.opened(PERSON);
    expect(calls).toEqual(["release"]);
  });

  it("takes the lock again where the restart into an update failed, and answers opens again", async () => {
    const { calls, instance } = running();
    instance.quitsIntoUpdate();
    instance.stays();
    expect(instance.quitting()).toBe(false);
    await instance.opened(PERSON);
    expect(calls).toEqual(["release", 'take {"background":false}', ...FORWARD]);
  });

  it("asks for no lock where the restart was refused before the quit began, nor once the app quits all the same", () => {
    const refused = running();
    refused.instance.stays();
    expect(refused.calls).toEqual([]);
    const quit = running();
    quit.instance.quitsIntoUpdate();
    quit.instance.quits();
    quit.instance.stays();
    expect(quit.calls).toEqual(["release", "release"]);
    expect(quit.instance.quitting()).toBe(true);
  });
});
