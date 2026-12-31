// layer: daemon
// The hold on a nearly full disk (`src/daemon/disk-hold.ts`): which reading of
// the disk holds a headless session back, and through a running daemon on the
// fake adapter, on a temporary repository, what waits, what ends the wait, and
// how it stands beside the cap on agents, the hold on the usage limit, a stop
// and the daemon's end. Each case gives the daemon a disk of its own, which it
// fills and frees. A pane opened under the hold stands in
// `daemon-machine-queue.test.ts`, and what the window says of it in
// `view-machine.test.ts` and `machine-dialog.test.ts`. No case starts an agent
// or a pane.
import { existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { DaemonOptions } from "../src/daemon/daemon";
import { diskLow } from "../src/daemon/disk-hold";
import type { MachineReader } from "../src/daemon/machine";
import type { ServerMessage } from "../src/shared/protocol";
import type { Machine } from "../src/shared/protocol-machine";
import type { RoleStage } from "../src/shared/protocol-roles";
import { askBlock, clean, noted, roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { NOW } from "./chain-work-item";
import { machined, newest, noting, READING } from "./daemon-machine-cases";
import { cleanups, PROOFER } from "./daemon-run";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** How often the cases' daemons read a disk that holds a session back. */
const OFTEN = 50;

/** A machine of the case's own whose disk the case fills and frees: `free` is its free gigabytes, null a disk that no folder answers for and `throws` a reading that throws. */
function disk(free: number | null | "throws") {
  const at = { free, reads: 0 };
  const machine: MachineReader = {
    read: () => {
      at.reads += 1;
      if (at.free === "throws") throw new Error("the case's disk does not answer");
      return { ...READING, disk: at.free === null ? null : { freeBytes: Math.round(at.free * 1e9), totalBytes: 494_384_795_648 } };
    },
    memoryOf: () => Promise.resolve(new Map()),
    sizeOf: () => Promise.resolve(null),
  };
  return { at, machine };
}

/** The machine as a client was last told it. */
const last = (c: { messages: ServerMessage[] }): Machine | undefined => c.messages.flatMap((m) => ((m.type === "machine" || m.type === "ready") && m.machine ? [m.machine] : [])).at(-1);
/** Whether the disk holds the queue, and the queue, as a client was last told them. */
const told = (c: { messages: ServerMessage[] }) => ({ holds: last(c)?.diskKeptFree?.holds, queue: last(c)?.agents.queue });
/** Waits until a client was told so. */
const tells = (c: { messages: ServerMessage[] }, holds: boolean, queue: number[]) => until(() => (JSON.stringify(told(c)) === JSON.stringify({ holds, queue }) ? true : undefined), `a machine with the hold ${String(holds)} and the queue ${JSON.stringify(queue)}`, { read: () => told(c) });

describe("which reading of the disk holds a session back", () => {
  it("holds where less is free than is kept free, and not at exactly that much, at a number of 0, nor where the disk was not read (D1, D7)", () => {
    const at = (freeBytes: number) => ({ freeBytes, totalBytes: 1e12 });
    expect([diskLow(at(9_999_999_999), 1e10), diskLow(at(1e10), 1e10), diskLow(at(0), 0), diskLow(null, 1e10)]).toEqual([true, false, false, false]);
  });
});

describe("headless sessions on a disk nearly full", () => {
  /** A daemon on a disk with `free` gigabytes free, which it reads often while it holds a session back. */
  const onDisk = async (free: number | null | "throws", options: Partial<DaemonOptions> = {}) => {
    const { at, machine } = disk(free);
    return { at, ...(await machined({ machine, diskReadMs: OFTEN, ...options })) };
  };

  it("starts none, tells every client that the disk holds them, leaves one that runs alone, and starts them by itself in their order as the cap allows once enough is free, with the free disk told as it moves (D1, D3)", async () => {
    // Each session works until the case lets it go.
    const { roleAdapter, starts } = noting(600_000);
    const { daemon: d, at, c, both } = await onDisk(25, { roleAdapter });
    c.send({ type: "setCaps", requestId: 1, agents: 2 });
    await c.message("done", (m) => m.requestId === 1);
    const runs = await d.startRoleSession(1, "Runs", PROOFER);
    await until(() => (starts.length === 1 ? true : undefined), "the start of the first session");
    at.free = 9.5;
    const [one, two] = [await d.startRoleSession(1, "One", PROOFER), await d.startRoleSession(1, "Two", PROOFER)];
    expect([one.state, two.state]).toEqual(["queued", "queued"]);
    for (const each of both) await tells(each, true, [one.id, two.id]);
    at.free = 8.2;
    await until(() => (last(c)?.reading.disk?.freeBytes === 8.2e9 ? true : undefined), "the free disk as it moved", { read: () => last(c)?.reading.disk });
    expect(starts).toEqual(["Runs"]);
    expect(newest(c, runs.id)?.state).toBe("working");
    // Exactly what is kept free holds nothing, and the cap of 2 leaves one place.
    at.free = 10;
    for (const each of both) await tells(each, false, [two.id]);
    await until(() => (starts.length === 2 ? true : undefined), "the start of the first that waited");
    expect(starts).toEqual(["Runs", "One"]);
    expect(newest(c, one.id)?.queuedAt).toBeDefined();
    // The disk holds none any more, so it is read no further.
    const { reads } = at;
    // A wait that measures time on purpose: a read of the disk would have come within it.
    await pause(4 * OFTEN, "no read of the disk after the hold");
    expect(at.reads).toBe(reads);
  });

  it("starts those that wait at once where the person lowers the number to what is free, or to 0, and holds again at a number raised above it (D4)", async () => {
    const { roleAdapter, starts } = noting();
    // The timer reads nothing within the case, so what ends each hold is the number.
    const { daemon: d, c, both } = await onDisk(4, { roleAdapter, diskReadMs: 600_000 });
    let requestId = 0;
    for (const kept of [4, 0]) {
      c.send({ type: "setCaps", requestId: ++requestId, diskKeptFree: null });
      await c.message("done", (m) => m.requestId === requestId);
      const waits = await d.startRoleSession(1, `Kept ${String(kept)}`, PROOFER);
      expect(waits.state).toBe("queued");
      for (const each of both) await tells(each, true, [waits.id]);
      c.send({ type: "setCaps", requestId: ++requestId, diskKeptFree: kept });
      await c.message("headless", (m) => m.headless.id === waits.id && m.headless.state === "finished");
      for (const each of both) await tells(each, false, []);
    }
    expect(starts).toEqual(["Kept 4", "Kept 0"]);
  });

  it("starts those that wait before one asked for after them, where the disk was freed and not read since (D3)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, at, c } = await onDisk(3, { roleAdapter, diskReadMs: 600_000 });
    // One place, so the second starts only after the first ended.
    c.send({ type: "setCaps", requestId: 1, agents: 1 });
    await c.message("done", (m) => m.requestId === 1);
    expect((await d.startRoleSession(1, "Earlier", PROOFER)).state).toBe("queued");
    at.free = 25;
    const later = await d.startRoleSession(1, "Later", PROOFER);
    await c.message("headless", (m) => m.headless.id === later.id && m.headless.state === "finished");
    expect(starts).toEqual(["Earlier", "Later"]);
  });

  it("holds none where the disk is not read, and starts what it held at a read that fails, so none waits for a disk nobody can read (D7)", async () => {
    const said: string[] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(String(args[0]));
    cleanups.push(() => void (console.error = error));
    const { roleAdapter, starts } = noting();
    const { daemon: d, at, c } = await onDisk(null, { roleAdapter });
    expect((await d.startRoleSession(1, "No disk", PROOFER)).state).toBe("working");
    for (const fails of [null, "throws"] as const) {
      at.free = 2;
      const waits = await d.startRoleSession(1, `Then ${String(fails)}`, PROOFER);
      expect(waits.state).toBe("queued");
      at.free = fails;
      await c.message("headless", (m) => m.headless.id === waits.id && m.headless.state === "finished");
      await tells(c, false, []);
    }
    expect(starts).toEqual(["No disk", "Then null", "Then throws"]);
    expect(said.filter((line) => line.includes("disk"))).toContain("the worktrees' disk was not read, so it holds no session back: the case's disk does not answer");
  });

  it("waits for the disk and then for the cap where both hold it, tells every window that the disk holds it at one window's read and at a raised number, reads the disk from then on, and starts once neither does (D6)", async () => {
    let end = (): void => {};
    const first = new Promise<void>((resolve) => (end = resolve));
    cleanups.push(() => end());
    const fake = fakeAdapter();
    const starts: number[] = [];
    // The watch of the commits, which sends the lists, does not come round within the case. The first session's start waits until the case ends it, so it holds the one place.
    const { daemon: d, at, c, both } = await onDisk(25, { commitPollMs: 600_000, roleAdapter: { ...fake, start: async (options, listener) => (starts.push(starts.length + 1) === 1 ? await first : undefined, fake.start(options, listener)) } });
    c.send({ type: "setCaps", requestId: 1, agents: 1 });
    await c.message("done", (m) => m.requestId === 1);
    await d.startRoleSession(1, "Runs", PROOFER);
    const waits = await d.startRoleSession(1, "Waits", PROOFER);
    await tells(c, false, [waits.id]);
    // The lists are at rest from here on: each change of them asks the queue by itself, and would hide what the reads below are on.
    const inboxes = (): number => c.messages.filter(({ type }) => type === "inbox").length;
    for (let before = -1; before !== inboxes(); ) {
      before = inboxes();
      // A wait that measures time on purpose: a change of the lists would have come within it.
      await pause(700, "no change of the lists");
    }
    // The disk falls while the session waits for the cap: one window's read finds it, and every window is told.
    at.free = 1;
    c.send({ type: "readMachine" });
    for (const each of both) await tells(each, true, [waits.id]);
    at.free = 25;
    for (const each of both) await tells(each, false, [waits.id]);
    expect(newest(c, waits.id)?.state).toBe("queued");
    // A number raised above what is free holds it too, and the disk is read from then on until enough is free.
    c.send({ type: "setCaps", requestId: 2, diskKeptFree: 30 });
    for (const each of both) await tells(each, true, [waits.id]);
    at.free = 35;
    for (const each of both) await tells(each, false, [waits.id]);
    expect(newest(c, waits.id)?.state).toBe("queued");
    end();
    await c.message("headless", (m) => m.headless.id === waits.id && m.headless.state === "finished");
  });

  it("takes a session a person stops out of the queue with no start, and says no hold once none waits (D5)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, at, c } = await onDisk(3, { roleAdapter });
    const waits = await d.startRoleSession(1, "Stopped", PROOFER);
    await tells(c, true, [waits.id]);
    c.send({ type: "stopHeadless", requestId: 1, id: waits.id });
    await c.message("done", (m) => m.requestId === 1);
    await tells(c, false, []);
    expect(newest(c, waits.id)).toMatchObject({ state: "failed", stopped: "request" });
    at.free = 25;
    // A session begun after it is the next to start.
    const next = await d.startRoleSession(1, "Next", PROOFER);
    await c.message("headless", (m) => m.headless.id === next.id && m.headless.state === "finished");
    expect(starts).toEqual(["Next"]);
  });

  it("stays up with no window open while a session of no chain waits, and looks at each read for the folders an earlier daemon left (D3, L2)", async () => {
    let idle = 0;
    let earlier = false;
    const { roleAdapter, starts } = noting();
    const { daemon: d, at, runDir, both } = await onDisk(3, { roleAdapter, idleExitMs: 100, onIdle: () => idle++, earlierEnded: () => earlier });
    mkdirSync(join(runDir, "scratch"), { recursive: true });
    const left = mkdtempSync(join(runDir, "scratch", "1-"));
    expect((await d.startRoleSession(1, "Waits alone", PROOFER)).state).toBe("queued");
    for (const { socket } of both) socket.close();
    // A wait that measures time on purpose: an exit after an idle limit of 100 ms would have been asked for within it.
    await pause(400, "no exit while a session waits");
    expect([idle, starts.length, existsSync(left)]).toEqual([0, 0, true]);
    earlier = true;
    await until(() => (existsSync(left) ? undefined : true), "the left folder gone at a read of the disk");
    at.free = 25;
    await until(() => (starts.length === 1 ? true : undefined), "the start with no window open");
    await until(() => (idle > 0 ? true : undefined), "the exit asked for once nothing waits");
  });
});

describe("a chain whose stage waits for the disk", () => {
  /** The work item `Held work`, built once for the file. */
  const heldWork = world(() => stageWorld("built", ["Held work"]));
  const isProofer = (role?: RoleStage): boolean => role?.role === "proofer";

  it("goes on after the daemon ended while its ruling waited, is held again by the daemon started next while the disk is low, and then rules on the question with no second round (D9, #1969)", async () => {
    const { at, machine } = disk(25);
    const asks = askBlock({ asks: "Does the greeting end with a full stop?", grounds: "No document names the greeting's end." });
    const { adapter, started } = noted(
      roles({
        proofer: (given) => {
          // The disk fills while round 1 works.
          at.free = 2;
          return `${asks}\n${clean(given)}`;
        },
      }),
    );
    const { d, c, start, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: adapter, machine, diskReadMs: OFTEN });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const queued = async (each: typeof c): Promise<void> => void (await each.until(() => (last(each)?.diskKeptFree?.holds === true && each.workItem(id)?.chain?.stages.at(-1)?.kind === "ruling" ? true : undefined)));
    await queued(c);
    expect(c.workItem(id)?.chain?.state).toBe("running");
    await d.close();
    const { d: next, url } = await start();
    const again = await client({ url, d: next }, cleanups);
    await queued(again);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    at.free = 25;
    const ended = await chainEnds(again, id, "rested", (chain) => chain.atEnd === true);
    expect(ended.stages.filter(({ kind, state }) => kind === "round" || (kind === "ruling" && state === "finished")).map(({ kind }) => kind)).toEqual(["round", "ruling"]);
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "orchestrator", "inspector"]);
  });

  it("says the usage limit while its account's limit holds it, whatever is free, and waits for the disk once \"Start now\" ends that hold, which ends none of the disk's (D10)", async () => {
    const { at, machine } = disk(25);
    const near = { status: "ok" as const, used: 0.95, resetsAt: NOW + 2 * 3_600_000, window: "five_hour" };
    const { adapter, started } = noted(roles({ proofer: (given) => ((at.free = 2), clean(given)) }, { limits: (_prompt, role) => (isProofer(role) ? [near] : []) }));
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: adapter, machine, diskReadMs: OFTEN });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const rests = await c.chain(id, "rested");
    expect([rests.waits, rests.says.startsWith("The chain waits for the usage limit of System default")]).toEqual(["usage", true]);
    await tells(c, false, []);
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: id })).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (last(c)?.diskKeptFree?.holds === true && c.workItem(id)?.chain?.stages.at(-1)?.kind === "inspection" ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    at.free = 25;
    await c.until(() => (c.workItem(id)?.chain?.atEnd ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer", "inspector"]);
  });

  it("stops where the person stops the stage that waits, and starts nothing once the disk is free (D5)", async () => {
    const { at, machine } = disk(2);
    const { adapter, started } = noted(roles());
    const { c, workItems } = await standing(cleanups, ["Held work"], { world: heldWork, roleAdapter: adapter, machine, diskReadMs: OFTEN });
    const { id } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    const stage = await c.until(() => (last(c)?.diskKeptFree?.holds === true ? c.workItem(id)?.chain?.stages.at(-1) : undefined));
    expect(await c.asked({ type: "stopHeadless", requestId: 1, id: stage.headlessId! })).toEqual({ type: "done", requestId: 1 });
    await c.chain(id, "stopped");
    at.free = 25;
    await tells(c, false, []);
    // A wait that measures time on purpose: a start would have come within it.
    await pause(4 * OFTEN, "no start of a stopped stage");
    expect(started).toEqual([]);
  });
});
