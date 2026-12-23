// layer: logic
// What an app that opens hands the one running on its folder, and what the
// running one does with it (`src/main/single-instance.ts`). The lock itself is
// Electron's, and `single-instance-app.test.ts` holds it on the built app.
import { mkdirSync, mkdtempSync, renameSync, symlinkSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ForwardWindow } from "../src/main/forward";
import { type InstanceLock, type Open, refusedSays, singleInstance, startsAgain } from "../src/main/single-instance";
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

describe("a start that was given the lock", () => {
  it.each([true, false])("starts itself again where it waited for a frozen app, with what it was started with, in the background %s, and does so once (B8)", (background) => {
    const env: NodeJS.ProcessEnv = { SHELL: "/bin/sh", OWLERY_OPENER: "/opener" };
    // Electron waits 20 s, and a person may end the frozen app sooner.
    expect(startsAgain(1000, { ...env }, background)).toBe(true);
    expect(startsAgain(20_008, env, background)).toBe(true);
    expect(env).toEqual({ SHELL: "/bin/sh", OWLERY_OPENER: "/opener", OWLERY_STARTED_AGAIN: "1", ...(background ? { OWLERY_BACKGROUND: "1" } : {}) });
    // The start it made takes the background's switch out before it asks for the lock.
    delete env.OWLERY_BACKGROUND;
    expect(startsAgain(20_008, env, background)).toBe(false);
    expect(env).toEqual({ SHELL: "/bin/sh", OWLERY_OPENER: "/opener" });
  });

  it("goes on where the lock came sooner, on a busy machine too, and hands the daemon no word of an earlier start", () => {
    for (const waited of [0, 25, 999]) {
      const env: NodeJS.ProcessEnv = { SHELL: "/bin/sh" };
      expect(startsAgain(waited, env, true)).toBe(false);
      expect(env).toEqual({ SHELL: "/bin/sh" });
    }
    const again: NodeJS.ProcessEnv = { OWLERY_STARTED_AGAIN: "1" };
    expect(startsAgain(1, again, false)).toBe(false);
    expect(again).toEqual({});
  });
});

describe("a start that was refused the lock", () => {
  const folders: string[] = [];
  const servers: Server[] = [];
  afterEach(async () => {
    for (const server of servers.splice(0)) await new Promise((resolve) => server.close(resolve));
    for (const folder of folders.splice(0)) removeFolder(folder);
  });

  /** A user data folder whose `SingletonSocket` leads to `socket` in it, with a `SingletonLock` that names `holder` where one is given. */
  function folder(holder?: number): { at: string; socket: string } {
    const at = mkdtempSync(join(tmpdir(), "owlery-lock-"));
    folders.push(at);
    if (holder !== undefined) symlinkSync(`a-host.local-${holder}`, join(at, "SingletonLock"));
    symlinkSync(join(at, "socket"), join(at, "SingletonSocket"));
    return { at, socket: join(at, "socket") };
  }
  /** An app that listens at the socket, and the count of the connections it took. */
  async function listening(socket: string): Promise<{ server: Server; taken: () => number }> {
    let taken = 0;
    const server = createServer((connection) => {
      taken += 1;
      connection.on("error", () => undefined).resume();
    });
    await new Promise<void>((resolve) => server.listen(socket, resolve));
    return { server, taken: () => taken };
  }
  const held = (at: string): string => `Owlery opens once on a user data folder, and a running one has the lock on ${at}, so process 7 opens no window of its own. A start with its own window passes --user-data-dir with another folder. A copy made of a folder while Owlery ran on it holds the lock of that Owlery, the address of its background process and the list of what that process runs: remove SingletonLock, SingletonCookie, SingletonSocket and the folder run from the copy first.`;
  const unheld = (at: string): string => `Owlery could not take its lock on the folder ${at}, and found no running Owlery of yours that has it. Check that you can write into the folder and that its disk has space left, then open Owlery again.`;

  it.each([
    ["names it", process.pid],
    ["was taken away by a start at the same moment", undefined],
    ["names a process that ended", 4_000_001],
  ])("says, where an app answers at the lock's socket and the lock's link %s, which folder and how a start gets a window of its own, and shows no dialog", async (_link, holder) => {
    const { at, socket } = folder(holder);
    servers.push((await listening(socket)).server);
    for (const background of [true, false]) expect(await refusedSays(at, 7, background)).toEqual({ line: held(at), dialog: null });
  });

  it("asks again where the app that has the lock does not listen yet, and once it answers asks no more", async () => {
    const { at, socket } = folder();
    const said = refusedSays(at, 7, false, 5000);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const { server, taken } = await listening(socket);
    servers.push(server);
    expect(await said).toEqual({ line: held(at), dialog: null });
    expect(taken()).toBe(1);
  });

  it.each([
    ["no link leads to a socket", async (at: string) => renameSync(join(at, "SingletonSocket"), join(at, "gone"))],
    ["the link leads to nothing", async () => undefined],
    ["a folder stands in the link's place", async (at: string) => {
      renameSync(join(at, "SingletonSocket"), join(at, "gone"));
      mkdirSync(join(at, "SingletonSocket"));
    }],
    ["a killed app left its socket's file", async (at: string, socket: string) => {
      const { server } = await listening(join(at, "first"));
      // The server's close removes the path it listened at, so the file stands under another name, with nobody listening.
      renameSync(join(at, "first"), socket);
      await new Promise((resolve) => server.close(resolve));
    }],
  ])("tells a person in a dialog that no running app has it, where %s and the lock names a process that lives, and a start in the background on its line alone (B10)", async (_where, leaves) => {
    const { at, socket } = folder(process.ppid);
    await leaves(at, socket);
    expect(await refusedSays(at, 7, false, 150)).toEqual({ line: unheld(at), dialog: unheld(at) });
    expect(await refusedSays(at, 7, true, 150)).toEqual({ line: unheld(at), dialog: null });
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
