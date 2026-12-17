// layer: logic
// The hold of the screenshot run's one folder (./screenshots-folder.ts), called
// in the case's own process on a folder and a port of the case's own, never
// the run's, so a screenshot run that holds `/tmp/owlery-screenshots` keeps
// it while these cases run.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { removeFolder } from "./remove-folder";
import { hold, HOLD_PORT, type Held, SCENE_FOLDER } from "./screenshots-folder";
import { until } from "./waits";

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A folder of the case's own, a name the case gives its folder inside it, and a port no one holds. */
async function ownGround(): Promise<{ parent: string; folder: string; port: number }> {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), "owlery-screenshots-folder-")));
  cleanups.push(() => {
    chmodSync(parent, 0o700);
    removeFolder(parent);
  });
  const port = await new Promise<number>((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port: given } = probe.address() as { port: number };
      probe.close(() => resolve(given));
    });
  });
  return { parent, folder: join(parent, "owlery-screenshots"), port };
}

/** Holds as the case's own run, and lets go at the case's end. */
async function holdAs(options: Parameters<typeof hold>[0]): Promise<Held> {
  const held = await hold(options);
  cleanups.push(() => held.release());
  return held;
}

describe("the hold of the screenshot run's folder", () => {
  it("stands under a port and a folder that the suite's slots and the other folders of the machine do not take", () => {
    expect(SCENE_FOLDER).toBe("/tmp/owlery-screenshots");
    // `TURN_PORT` of the launcher is 27474, and its slots stand above it.
    expect(HOLD_PORT).toBe(27473);
  });

  it("gives the folder empty, as its real path, removing what a run that was killed left in it", async () => {
    const { folder, port } = await ownGround();
    mkdirSync(join(folder, "scene", "worktrees"), { recursive: true });
    writeFileSync(join(folder, "scene", "left.txt"), "a killed run's file");
    const held = await holdAs({ folder, port, say: () => {} });
    expect(held.folder).toBe(realpathSync(folder));
    expect(readdirSync(held.folder)).toEqual([]);
  });

  it("removes the folder at the end of the run, and lets the port go", async () => {
    const { folder, port } = await ownGround();
    const first = await hold({ folder, port, say: () => {} });
    writeFileSync(join(first.folder, "a-shot-of-the-scene"), "x");
    await first.release();
    expect(existsSync(folder)).toBe(false);
    const second = await holdAs({ folder, port, say: () => {} });
    expect(readdirSync(second.folder)).toEqual([]);
  });

  it("makes nothing and says another screenshot run holds the folder while that run holds it, and makes its scene once that run has ended", async () => {
    const { folder, port } = await ownGround();
    const first = await hold({ folder, port, say: () => {} });
    writeFileSync(join(first.folder, "first-runs-scene"), "x");
    const said: string[] = [];
    let second: Held | undefined;
    const waiting = hold({ folder, port, say: (text) => said.push(text) }).then((held) => {
      second = held;
      cleanups.push(() => held.release());
    });
    await until(() => (said.length === 0 ? undefined : true), "the second run's sentence");
    expect(said).toEqual([`another screenshot run holds ${folder} (process ${process.pid}); this run waits until it ends.\n`]);
    // The first run's folder is as it left it, and the second run has made nothing.
    expect(readdirSync(first.folder)).toEqual(["first-runs-scene"]);
    expect(second).toBeUndefined();
    await first.release();
    await waiting;
    expect(second?.folder).toBe(realpathSync(folder));
    expect(readdirSync(second?.folder ?? "")).toEqual([]);
    expect(said).toHaveLength(1);
  });

  it("fails before it makes anything where a program that is no screenshot run holds the port, naming the port", async () => {
    const { folder, port } = await ownGround();
    const stranger: Server = createServer((socket) => {
      socket.on("error", () => {});
      socket.write("hello\n");
    });
    await new Promise<void>((resolve) => stranger.listen(port, "127.0.0.1", resolve));
    cleanups.push(() => new Promise<void>((resolve) => stranger.close(() => resolve())));
    await expect(hold({ folder, port, say: () => {}, lineWaitMs: 500 })).rejects.toThrow(`port ${port} is held by a program that is no screenshot run`);
    expect(existsSync(folder)).toBe(false);
  });

  it.skipIf(process.getuid?.() === 0)("fails where the port cannot be bound for another reason than being held, naming the port and the code", async () => {
    const { folder } = await ownGround();
    // A port under 1024 is refused to a program that runs as no administrator.
    await expect(hold({ folder, port: 1, say: () => {} })).rejects.toThrow("port 1 could not be bound (EACCES)");
    expect(existsSync(folder)).toBe(false);
  });

  it("fails where the folder cannot be made, naming the path and what refused, and lets the port go", async () => {
    const { parent, port } = await ownGround();
    // A file where the folder's parent should stand.
    const file = join(parent, "a-file");
    writeFileSync(file, "x");
    const folder = join(file, "owlery-screenshots");
    await expect(hold({ folder, port, say: () => {} })).rejects.toThrow(new RegExp(`cannot make its scene's folder ${folder.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}: .*(ENOTDIR|not a directory)`, "u"));
    // The port is free again: a run of a folder that can be made holds it.
    const held = await holdAs({ folder: join(parent, "owlery-screenshots"), port, say: () => {} });
    expect(readdirSync(held.folder)).toEqual([]);
  });
});
