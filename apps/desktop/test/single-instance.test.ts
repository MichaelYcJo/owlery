// layer: logic
// What an app that opens hands the one running on its folder, and what the
// running one does with it (`src/main/single-instance.ts`). The lock itself is
// Electron's, and `single-instance-app.test.ts` holds it on the built app.
import { mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ForwardWindow } from "../src/main/forward";
import { type InstanceLock, type Open, refusedSays, singleInstance } from "../src/main/single-instance";
import { removeFolder } from "./remove-folder";

const PERSON: Open = { background: false };
const FORWARD = ["show", "focus", "activate"];

/** The app's hold over a lock and a window that note each call made of them, in order. `opens` hands the app an open as Electron does, through its listener of the lock. */
function running({ background = false, minimized = false, windows = 1, given = true, ready = Promise.resolve() as Promise<unknown> } = {}) {
  const calls: string[] = [];
  const win = (name: string): ForwardWindow => ({
    isMinimized: () => minimized,
    restore: () => void calls.push(`${name}restore`),
    show: () => void calls.push(`${name}show`),
    focus: () => void calls.push(`${name}focus`),
  });
  let heard: Parameters<InstanceLock["on"]>[1] | undefined;
  let left: ForwardWindow | null = windows === 0 ? null : win("");
  const instance = singleInstance(
    {
      requestSingleInstanceLock: (open) => {
        calls.push(`take ${JSON.stringify(open)}`);
        return given;
      },
      releaseSingleInstanceLock: () => void calls.push("release"),
      on: (event, listener) => {
        if (event === "second-instance") heard = listener;
      },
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
  const opens = async (open: unknown): Promise<void> => heard?.({}, ["owlery"], "/", open);
  return { calls, instance, opens, closed: () => (left = null), made: () => (left = win("")) };
}

describe("an app that starts", () => {
  it.each([true, false])("asks for the lock with whether it started in the background, %s, and answers whether it was given (H4)", (background) => {
    for (const given of [true, false]) {
      const { calls, instance } = running({ background, given });
      expect(instance.take()).toBe(given);
      expect(calls).toEqual([`take {"background":${background}}`]);
    }
  });
});

describe("a start that was refused the lock", () => {
  const folders: string[] = [];
  afterEach(() => {
    for (const folder of folders.splice(0)) removeFolder(folder);
  });

  /** A user data folder as Electron's lock leaves it: a lock that names `holder`, or none, and a socket that stands or went. */
  function folder(holder: string | null, socket = true): string {
    const made = mkdtempSync(join(tmpdir(), "owlery-lock-"));
    folders.push(made);
    if (holder !== null) symlinkSync(holder, join(made, "SingletonLock"));
    if (socket) writeFileSync(join(made, "socket"), "");
    symlinkSync(join(made, "socket"), join(made, "SingletonSocket"));
    return made;
  }
  // The process that started this one: it lives, and is this person's.
  const LIVE = `a-host.local-${process.ppid}`;
  const unheld = (at: string): string => `Owlery could not take its lock on the folder ${at}, and found no running Owlery of yours that has it. Check that you can write into the folder and that its disk has space left, then open Owlery again.`;

  it("says, where a running app has it, which folder and how a start gets a window of its own, and shows no dialog", () => {
    const at = folder(LIVE);
    const line = `Owlery opens once on a user data folder, and a running one has the lock on ${at}, so process 7 opens no window of its own. A start with its own window passes --user-data-dir with another folder. A copy made of a folder while Owlery ran on it holds the lock of that Owlery: remove SingletonLock, SingletonCookie and SingletonSocket from the copy first.`;
    for (const background of [true, false]) expect(refusedSays(at, 7, background)).toEqual({ line, dialog: null });
  });

  it.each([
    ["no lock stands in the folder", null, true],
    ["the lock names a process that ended", "a-host.local-4000001", true],
    ["the lock names another user's process", "a-host.local-1", true],
    ["the lock names the refused start itself", `a-host.local-${process.pid}`, true],
    ["the lock names no process", "a-host.local-0", true],
    ["the lock names a process that listens at no socket", LIVE, false],
  ])("tells a person in a dialog that no running app has it, where %s, and a start in the background on its line alone (B10)", (_where, holder, socket) => {
    const at = folder(holder, socket);
    expect(refusedSays(at, process.pid, false)).toEqual({ line: unheld(at), dialog: unheld(at) });
    expect(refusedSays(at, process.pid, true)).toEqual({ line: unheld(at), dialog: null });
  });
});

describe("an app opened again", () => {
  it("shows the window in front, whether it was open or hidden, and makes none (B1)", async () => {
    const { calls, opens } = running();
    await opens(PERSON);
    expect(calls).toEqual(FORWARD);
  });

  it("restores a minimized window first (B1)", async () => {
    const { calls, opens } = running({ minimized: true });
    await opens(PERSON);
    expect(calls).toEqual(["restore", ...FORWARD]);
  });

  it("makes a window where none is left, and brings that one forward (B1)", async () => {
    const { calls, opens } = running({ windows: 0 });
    await opens(PERSON);
    expect(calls).toEqual(["make", "new show", "new focus", "activate"]);
  });

  it("waits for the window of an app that is still starting, and makes no second one (B2)", async () => {
    let start = (): void => undefined;
    const { calls, opens, made } = running({ windows: 0, ready: new Promise<void>((resolve) => (start = resolve)) });
    const opened = opens(PERSON);
    await Promise.resolve();
    expect(calls).toEqual([]);
    made();
    start();
    await opened;
    expect(calls).toEqual(FORWARD);
  });

  it("brings nothing forward for a start in the background, nor in an app started in the background, whose window may be gone (B3)", async () => {
    const person = running();
    await person.opens({ background: true });
    expect(person.calls).toEqual([]);
    for (const windows of [0, 1]) {
      const background = running({ background: true, windows });
      await background.opens(PERSON);
      expect(background.calls).toEqual([]);
    }
  });

  it.each([undefined, null, "background", 1, {}, { background: "true" }, { background: 1 }])("reads %j, which is no shape an app of this build hands over, as an open of a person's (H4)", async (open) => {
    const { calls, opens } = running();
    await opens(open);
    expect(calls).toEqual(FORWARD);
  });
});

describe("an app that quits", () => {
  it.each(["quits", "quitsIntoUpdate"] as const)("lets the lock go as it begins, at %s, and from then on an open that reached it makes and shows no window (B7)", async (begins) => {
    const { calls, instance, opens, closed } = running();
    expect(instance.quitting()).toBe(false);
    // The open is read before the quit begins, and goes on after it.
    const before = opens(PERSON);
    instance[begins]();
    expect(instance.quitting()).toBe(true);
    closed();
    await before;
    await opens(PERSON);
    expect(calls).toEqual(["release"]);
  });

  it("takes the lock again where the restart into an update failed, and answers opens again", async () => {
    const { calls, instance, opens } = running();
    instance.quitsIntoUpdate();
    instance.stays();
    expect(instance.quitting()).toBe(false);
    await opens(PERSON);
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
