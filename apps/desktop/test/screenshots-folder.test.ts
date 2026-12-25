// layer: logic
// The hold of the screenshot run's one folder (./screenshots-folder.ts), called
// in the case's own process on a folder and a port of the case's own, never
// the run's, so a screenshot run that holds `/tmp/owlery-screenshots` keeps
// it while these cases run.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { createConnection, createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TURN_PORT } from "../scripts/suite-turn.mjs";
import { removeFolder } from "./remove-folder";
import { hold, HOLD_PORT, type Held, holdAround, releaseAfter, SCENE_FOLDER } from "./screenshots-folder";
import { pause, STATE_MS, until } from "./waits";

const cleanups: (() => void | Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** What a group whose hooks a later group reads leaves until the file's end. */
const atFileEnd: (() => void | Promise<void>)[] = [];
afterAll(async () => {
  for (const cleanup of atFileEnd.splice(0).reverse()) await cleanup();
});

/** A folder of the case's own, removed at the case's end or with `endsWith`, a name the case gives its folder inside it, and a port no one holds. */
async function ownGround(endsWith: (() => void | Promise<void>)[] = cleanups): Promise<{ parent: string; folder: string; port: number }> {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), "owlery-screenshots-folder-")));
  endsWith.push(() => {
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

/** A run that waits, in a worker thread of the case's own: it connects to the port `workerData` names, and once it has read a line it stores 1 in the shared word, wakes the thread that waits on that word, and posts the line. */
const ASKER = `
const { createConnection } = require("node:net");
const { parentPort, workerData } = require("node:worker_threads");
const word = new Int32Array(workerData.shared);
const socket = createConnection({ port: workerData.port, host: "127.0.0.1" });
let text = "";
socket.setEncoding("utf8");
socket.on("error", () => {});
socket.on("data", (chunk) => {
  text += chunk;
  const end = text.indexOf("\\n");
  if (end === -1) return;
  Atomics.store(word, 0, 1);
  Atomics.notify(word, 0);
  parentPort.postMessage(text.slice(0, end));
  socket.destroy();
});
`;

/** A stand-in for the holder whose thread ends while it holds the port: it binds the port as the holder does, and throws at its first connection. */
const BREAKING_HOLDER = `
const { createServer } = require("node:net");
const { parentPort, workerData } = require("node:worker_threads");
const server = createServer(() => {
  throw new Error("the holder broke");
});
server.listen({ port: workerData.port, host: "127.0.0.1", exclusive: true }, () => parentPort.postMessage(null));
`;

/** Connects to `port` as a run that waits, and gives the first line it reads; it resets the connection after the line where `reset` says so, and otherwise closes it. */
function lineFrom(port: number, reset: boolean): Promise<string> {
  return new Promise((give, fail) => {
    const socket = createConnection({ port, host: "127.0.0.1" });
    let text = "";
    socket.setEncoding("utf8");
    socket.on("error", fail);
    socket.on("data", (chunk: string) => {
      text += chunk;
      const end = text.indexOf("\n");
      if (end === -1) return;
      if (reset) socket.resetAndDestroy();
      else socket.destroy();
      give(text.slice(0, end));
    });
  });
}

/** Whether `port` of the loopback address binds, as it does once no hold stands on it. */
function binds(port: number): Promise<boolean> {
  return new Promise((give) => {
    const server = createServer();
    server.once("error", () => give(false));
    server.listen({ port, host: "127.0.0.1", exclusive: true }, () => server.close(() => give(true)));
  });
}

describe("the hold of the screenshot run's folder", () => {
  it("binds a port under the turn's port and the slots after it, so neither takes the other's", () => {
    expect(HOLD_PORT).toBeLessThan(TURN_PORT);
    expect(SCENE_FOLDER).toBe("/tmp/owlery-screenshots");
  });

  it("gives the folder empty, as its real path, removing what a run that was killed left in it", async () => {
    const { folder, port } = await ownGround();
    mkdirSync(join(folder, "scene", "worktrees"), { recursive: true });
    writeFileSync(join(folder, "scene", "left.txt"), "a killed run's file");
    const held = await holdAs({ folder, port, say: () => {} });
    expect(held.folder).toBe(realpathSync(folder));
    expect(readdirSync(held.folder)).toEqual([]);
  });

  it("removes the folder at the end of the run, and lets the port go, saying nothing of a lost hold", async () => {
    const { folder, port } = await ownGround();
    const said: string[] = [];
    const first = await hold({ folder, port, say: (text) => said.push(text) });
    writeFileSync(join(first.folder, "a-shot-of-the-scene"), "x");
    await first.release();
    expect(said).toEqual([]);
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

  it.skipIf(process.getuid?.() === 0)("fails where the port cannot be bound for another reason than being held, naming the port and the code, and leaves no thread of the holder running", async () => {
    const { folder } = await ownGround();
    const workers = (): number => (process.report.getReport() as { workers: unknown[] }).workers.length;
    const before = workers();
    // A port under 1024 is refused to a program that runs as no administrator.
    await expect(hold({ folder, port: 1, say: () => {} })).rejects.toThrow("port 1 could not be bound (EACCES)");
    expect(existsSync(folder)).toBe(false);
    expect(workers()).toBe(before);
  });

  it("fails where the holder's thread fails before it answers, naming the port and the thread's error", async () => {
    const { folder, port } = await ownGround();
    await expect(hold({ folder, port, say: () => {}, holder: `throw new Error("the holder could not start");` })).rejects.toThrow(`port ${port} could not be bound (the holder could not start)`);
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

  it("answers a run that waits while the holding run's own thread is blocked, as the scene's synchronous git calls block it", async () => {
    const { folder, port } = await ownGround();
    await holdAs({ folder, port, say: () => {} });
    const shared = new SharedArrayBuffer(4);
    const asker = new Worker(ASKER, { eval: true, workerData: { port, shared } });
    cleanups.push(async () => {
      await asker.terminate();
    });
    const line = new Promise<string>((give) => asker.once("message", give));
    // The case's thread blocks, giving its event loop no turn, until the waiting run has read the holder's line or the bound for a state has passed. `until` would give the loop its turns, which is what the case takes away. The wait gives `not-equal` where the line was read before the wait began, which holds the same fact, since the thread gave its loop no turn since it started the waiting run (issue #705).
    const woken = Atomics.wait(new Int32Array(shared), 0, 0, STATE_MS);
    expect(woken).not.toBe("timed-out");
    expect(JSON.parse(await line)).toEqual({ is: "screenshot-folder", pid: process.pid, folder });
  });

  it("keeps the hold where a run that waits resets its connection to the holder", async () => {
    const { folder, port } = await ownGround();
    const said: string[] = [];
    await holdAs({ folder, port, say: (text) => said.push(text) });
    await lineFrom(port, true);
    // A wait that measures time on purpose: its fact is that the holder's thread does not end within it after the reset, which a holder that throws on the reset does at once.
    await pause(500, "the holder reads the reset");
    expect(said).toEqual([]);
    expect(JSON.parse(await lineFrom(port, false))).toEqual({ is: "screenshot-folder", pid: process.pid, folder });
  });

  it("says at once where the holder's thread ends while the run holds the folder, and the run's end removes nothing and fails with the same sentence, in place of what the end threw", async () => {
    const { folder, port } = await ownGround();
    const said: string[] = [];
    const held = await hold({ folder, port, say: (text) => said.push(text), holder: BREAKING_HOLDER });
    writeFileSync(join(held.folder, "the-runs-scene"), "x");
    const sentence = `the screenshot run lost its hold of ${folder}: the thread that held port ${port} ended (the holder broke), so another run may take the folder; this run leaves the folder as it stands and fails at its end.`;
    const asker = createConnection({ port, host: "127.0.0.1" });
    asker.on("error", () => {});
    cleanups.push(() => {
      asker.destroy();
    });
    await until(() => (said.length === 0 ? undefined : true), "the sentence of the lost hold");
    expect(said).toEqual([`${sentence}\n`]);
    let ended = false;
    await expect(
      releaseAfter(held, () => {
        ended = true;
        throw new Error("the app would not stop");
      }),
    ).rejects.toThrow(sentence);
    expect(ended).toBe(true);
    expect(readdirSync(held.folder)).toEqual(["the-runs-scene"]);
    // The port is free: the next run takes the hold, and empties the folder.
    const next = await holdAs({ folder, port, say: () => {} });
    expect(readdirSync(next.folder)).toEqual([]);
  });

  it("lets the folder and the port go where the run's own end throws, and gives what it threw", async () => {
    const { folder, port } = await ownGround();
    const held = await hold({ folder, port, say: () => {} });
    await expect(
      releaseAfter(held, () => {
        throw new Error("a late writer came into the scene");
      }),
    ).rejects.toThrow("a late writer came into the scene");
    expect(existsSync(folder)).toBe(false);
    const next = await holdAs({ folder, port, say: () => {} });
    expect(readdirSync(next.folder)).toEqual([]);
  });

  it("runs the run's end alone where the hold's hook failed and no hold stands, and gives what the end threw", async () => {
    let ended = false;
    await releaseAfter(undefined, () => {
      ended = true;
    });
    expect(ended).toBe(true);
    await expect(
      releaseAfter(undefined, () => {
        throw new Error("the app never started");
      }),
    ).rejects.toThrow("the app never started");
  });
});

/** The folder and the port of the group that registers its hooks through `holdAround`, which the group after it reads, and whether the run's end that group gave ran. */
const aroundGround = { folder: "", port: 0, ended: false };

describe("a run whose folder another run holds past the limit the suite gives a hook", () => {
  /** The limit this group gives a hook that names none, short, so a wait past it is short. */
  const HOOK_MS = 200;
  const ground = aroundGround;
  const said: string[] = [];
  let first: Held | undefined;
  let second: Held | undefined;
  beforeAll(async () => {
    const { folder, port } = await ownGround(atFileEnd);
    Object.assign(ground, { folder, port });
    first = await hold({ folder, port, say: () => {} });
  });
  vi.setConfig({ hookTimeout: HOOK_MS });
  holdAround(
    (taken) => {
      second = taken;
    },
    () => {
      ground.ended = true;
    },
    STATE_MS,
    () => ({
      folder: ground.folder,
      port: ground.port,
      say: (text) => {
        said.push(text);
        // A wait that measures time on purpose: the other run holds the folder past the limit this group gives a hook.
        void pause(HOOK_MS * 2, "the other run holds the folder past the hook's limit").then(() => first?.release());
      },
    }),
  );
  vi.resetConfig();

  it("waits in the hold's hook, which no limit ends, says once that another run holds the folder, and holds it once that run has ended", () => {
    expect(said).toEqual([`another screenshot run holds ${ground.folder} (process ${process.pid}); this run waits until it ends.\n`]);
    expect(second?.folder).toBe(realpathSync(ground.folder));
    expect(readdirSync(second?.folder ?? "")).toEqual([]);
    expect(ground.ended).toBe(false);
  });
});

describe("the end of a run whose hooks `holdAround` registered", () => {
  it("lets the hold go once the run's group has ended: the run's end ran, the folder is gone and the port binds", async () => {
    expect(aroundGround.ended).toBe(true);
    expect(existsSync(aroundGround.folder)).toBe(false);
    expect(await binds(aroundGround.port)).toBe(true);
  });
});
