// layer: logic
// The waits of the suite, `waits.ts` (issue #977), read in this case's own
// process: the wait for a state and the wait that measures time on purpose,
// with the waits of the daemon's client (`daemon-run.ts`) on a server of the
// case's own. A case that reads a bound moves `Date` alone, so the bound is
// read without waiting it out, and one that reads a rest moves the process's
// own clock and the timers with it. The run of fixture files under the
// configuration's own projects stands in `apps/desktop/test/waits.test.ts`.
// The record each call of a wait and each reading leaves in the process,
// `recorded-times.ts`, is read here too; the reporter that joins the
// records of a run stands in `apps/desktop/test/case-times.test.ts`.
import { performance as ownClock } from "node:perf_hooks";
import { afterAll, describe, expect, it, vi } from "vitest";
import { WebSocketServer } from "ws";
import type { ChainStage } from "../src/shared/protocol-chain";
import { marks, runningCase } from "./case-mark";
import { acrossSteps } from "./chain-stages";
import { client as daemonClient } from "./daemon-run";
import { recorded, recordReading, siteOf } from "./recorded-times";
import { awaitedLines, pause, POLL_MS, REST_RATIO, STATE_MS, until, within } from "./waits";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Real time in which a wait reads its clock many times over. */
const SEEN_MS = 300;

/** Starts the wait with `Date` held, and says whether it still waited 1 ms before `ms` had passed, and the message it ended with 1 ms after. */
async function boundOf(wait: () => Promise<unknown>, ms: number): Promise<{ before: boolean; after: string }> {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    const called = Date.now();
    let ended: string | undefined;
    const waiting = wait().then(
      () => (ended = "passed"),
      (error: Error) => (ended = error.message),
    );
    vi.setSystemTime(called + ms - 1);
    // A wait that measures time on purpose: the wait under test reads its clock many times in this span, and its fact is that it does not end in it.
    await pause(SEEN_MS, "many reads of the clock 1 ms short of the bound");
    const before = ended === undefined;
    vi.setSystemTime(called + ms + 1);
    await waiting;
    return { before, after: ended ?? "" };
  } finally {
    vi.useRealTimers();
  }
}

describe("the wait for a state (A5)", () => {
  it("gives the find's value once it gives one, an async find's among them, reading it again every `POLL_MS` or the interval the caller names until then", async () => {
    let reads = 0;
    expect([await until(() => ((reads += 1) >= 3 ? "ready" : undefined), "the third read"), reads]).toEqual(["ready", 3]);
    expect(await until(async () => 0, "a value that is not undefined")).toBe(0);
    expect(POLL_MS).toBe(20);
    // A find that never gives a value, read for 300 ms: about 15 times at `POLL_MS`, and about 3 times at an interval of 100 ms.
    for (const [poll, most] of [[undefined, 300 / POLL_MS + 1], [100, 4]] as const) {
      let count = 0;
      await expect(until(() => void (count += 1), "nothing", { ms: 300, poll })).rejects.toThrow("timed out after 300 ms waiting for nothing");
      expect(count, `reads at ${String(poll)}`).toBeGreaterThanOrEqual(2);
      expect(count, `reads at ${String(poll)}`).toBeLessThanOrEqual(most);
    }
  });

  it("fails after 30 s where the case names no bound, and after the longer bound it names, with a message that names what it waited for and the last value it read", async () => {
    expect(STATE_MS).toBe(30_000);
    const queued = { chain: "queued" };
    expect(await boundOf(() => until(() => undefined, "the chain running", { read: () => queued }), STATE_MS)).toEqual({ before: true, after: 'timed out after 30000 ms waiting for the chain running; the last value read was {"chain":"queued"}' });
    expect(await boundOf(() => until(() => undefined, "the chain running", { ms: 45_000 }), 45_000)).toEqual({ before: true, after: "timed out after 45000 ms waiting for the chain running; the last value read was undefined" });
  });

  it("words the whole message where the caller gives one, from the find's last value", async () => {
    await expect(until(() => undefined, "nothing", { ms: 0, fails: (last) => `the window never showed nothing, last ${String(last)}` })).rejects.toThrow(/^the window never showed nothing, last undefined$/u);
  });

  it("gives undefined in place of failing where the value has not come within the bound, `STATE_MS` where none is named, and the value where it came, for a wait whose running out is a result", async () => {
    let reads = 0;
    expect([await within(() => ((reads += 1) >= 3 ? "ready" : undefined)), reads]).toEqual(["ready", 3]);
    expect(await within(() => undefined, { ms: 100 })).toBeUndefined();
    expect(await boundOf(() => within(() => undefined), STATE_MS)).toEqual({ before: true, after: "passed" });
  });
});

describe("the rest of a wait after a read that held the thread (issue #2221)", () => {
  /** A read that holds the thread `held` ms and, where it is async, leaves it to others for `leaves` ms more. */
  type Read = { held: number; leaves?: number };

  /** The times at which `wait`'s find was read, on clocks and timers that only the reads and the rests move, and how and when the wait ended: the find holds the thread and leaves it as `read` says, and gives its value at the read `comes`, or never. */
  async function readsOf({ held, leaves }: Read, comes: number, wait: (find: () => true | undefined | Promise<true | undefined>) => Promise<unknown>): Promise<{ at: number[]; ended: string }> {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout"], now: 0 });
    const spied = vi.spyOn(ownClock, "now").mockImplementation(() => Date.now());
    try {
      const at: number[] = [];
      const ended = wait(() => {
        at.push(Date.now());
        vi.setSystemTime(Date.now() + held);
        const value = at.length >= comes || undefined;
        return leaves === undefined ? value : new Promise((resolve) => setTimeout(() => resolve(value), leaves));
      }).then(() => "passed", (error: Error) => error.message.split(" waiting")[0]).then((how) => `${String(how)} at ${String(Date.now())}`);
      await vi.runAllTimersAsync();
      return { at, ended: await ended };
    } finally {
      spied.mockRestore();
      vi.useRealTimers();
    }
  }

  it("is `REST_RATIO` times as long as the read held the thread, where that is longer than the interval, and what an async read awaits does not count", async () => {
    expect([REST_RATIO, POLL_MS]).toEqual([4, 20]);
    const read = (of: Read, options: Parameters<typeof until>[2] = {}) => readsOf(of, 3, (find) => until(find, "the third read", options));
    expect({
      held: await read({ held: 50 }),
      "held with a longer interval": await read({ held: 50 }, { poll: 300 }),
      "held a quarter of the interval": await read({ held: 5 }),
      awaited: await read({ held: 0, leaves: 500 }),
      "held, then awaited": await read({ held: 50, leaves: 500 }),
      "held by a read before the wait": await read({ held: 0 }, { heldMs: 50 }),
      within: await readsOf({ held: 50 }, 3, (find) => within(find)),
    }).toEqual({
      held: { at: [0, 250, 500], ended: "passed at 550" },
      "held with a longer interval": { at: [0, 350, 700], ended: "passed at 750" },
      "held a quarter of the interval": { at: [0, 25, 50], ended: "passed at 55" },
      awaited: { at: [0, 520, 1040], ended: "passed at 1540" },
      "held, then awaited": { at: [0, 750, 1500], ended: "passed at 2050" },
      "held by a read before the wait": { at: [200, 220, 240], ended: "passed at 240" },
      within: { at: [0, 250, 500], ended: "passed at 550" },
    });
  });

  it("ends at the bound, where the wait reads once more and takes a state that came by then, and fails where none did", async () => {
    const bounded = (comes: number, options: Parameters<typeof until>[2]) => readsOf({ held: 100 }, comes, (find) => until(find, "a read", options));
    expect(await bounded(Infinity, { ms: 900 })).toEqual({ at: [0, 500, 900], ended: "timed out after 900 ms at 1000" });
    expect(await bounded(3, { ms: 900 })).toEqual({ at: [0, 500, 900], ended: "passed at 1000" });
    expect(await bounded(Infinity, { ms: 300, heldMs: 100 })).toEqual({ at: [300], ended: "timed out after 300 ms at 400" });
  });

  it("is that long on the machine's clock after a read that blocks the thread, also where the read saw a step of a chain", async () => {
    const waits: Record<string, (find: () => true | undefined, reads: () => number) => Promise<unknown>> = {
      until: (find) => until(find, "the fourth read"),
      within: (find) => within(find),
      acrossSteps: (find, reads) => acrossSteps(find, { items: () => [{ id: 1, chain: { state: "running", says: "", since: 0, stages: Array.from({ length: reads() }, () => ({ kind: "round", state: "finished" }) as ChainStage) } }], what: () => "the fourth read", read: reads }),
    };
    for (const [which, wait] of Object.entries(waits)) {
      const reads: { from: number; to: number }[] = [];
      await wait(() => {
        const from = ownClock.now();
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30);
        reads.push({ from, to: ownClock.now() });
        return reads.length >= 4 || undefined;
      }, () => reads.length);
      expect(reads, which).toHaveLength(4);
      // A timer may fire up to 1 ms before its time on this clock.
      for (const [at, { from }] of reads.slice(1).entries()) expect(from - reads[at]!.to, `${which}, the rest after read ${String(at + 1)}`).toBeGreaterThanOrEqual(REST_RATIO * (reads[at]!.to - reads[at]!.from) - 1);
    }
  });
});

describe("the waits of the daemon's client", () => {
  it("wait `STATE_MS` for a message where the case names no bound, and name every message the client held", async () => {
    const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
    await new Promise<void>((resolve) => server.once("listening", () => resolve()));
    cleanups.push(() => server.close());
    server.on("connection", (socket) => socket.send(JSON.stringify({ type: "pong" })));
    const c = await daemonClient(`ws://127.0.0.1:${String((server.address() as { port: number }).port)}`, null);
    await until(() => c.messages[0], "the server's one message");
    expect(await boundOf(() => c.message("ready"), STATE_MS)).toEqual({ before: true, after: 'timed out after 30000 ms waiting for a message `ready` that `() => true` takes; the last value read was [{"type":"pong"}]' });
    expect(await boundOf(() => c.until(() => undefined, 45_000), 45_000)).toEqual({ before: true, after: 'timed out after 45000 ms waiting for `() => undefined`; the last value read was [{"type":"pong"}]' });
  });
});

describe("the wait that measures time on purpose", () => {
  it("lets the span pass, and refuses a span that names no reason", async () => {
    const from = performance.now();
    // A wait that measures time on purpose: the span is what the case asserts.
    await pause(200, "a timer of 200 ms the case asserts has passed");
    expect(performance.now() - from).toBeGreaterThanOrEqual(195);
    expect(() => pause(10, " ")).toThrow("a wait of 10 ms that measures time on purpose names no reason");
  });
});

/** The line of this file the caller stands on, as a wait's call names its site: `test/waits-calls.test.ts:<line>`. */
function here(): string {
  const line = /waits-calls\.test\.ts:(\d+):\d+/u.exec(new Error().stack?.split("\n")[2] ?? "")?.[1];
  return `test/waits-calls.test.ts:${String(line)}`;
}

/** The record of the waits called at `site`. */
const waitsAt = (site: string) => recorded.waits.filter((wait) => wait.site === site);

describe("the record a test file's process keeps of its waits and readings (H1)", () => {
  it("records each call of a wait by its site, its kind and the bound it named, with the count of calls, the longest a state took to come, and the calls that ran out", async () => {
    let reads = 0;
    let namedReads = 0;
    const comes = here(); await until(() => ((reads += 1) >= 3 ? true : undefined), "the third read");
    const runsOut = here(); await expect(until(() => undefined, "nothing", { ms: 50 })).rejects.toThrow("timed out after 50 ms");
    const resultless = here(); for (let call = 0; call < 2; call += 1) expect(await within(() => undefined, { ms: 30 })).toBeUndefined();
    const named = here(); await within(() => ((namedReads += 1) >= 2 ? true : undefined), { ms: 45_000 });
    const twoBounds = here(); for (const ms of [20, 40]) await within(() => undefined, { ms });
    const twoKinds = here(); await within(() => true); await until(() => true, "a state at once");
    const longest = here(); for (const after of [3, 1]) { let read = 0; await until(() => ((read += 1) >= after ? true : undefined), "the read"); }
    const throws = here(); await expect(until(() => { throw new Error("the find threw"); }, "a find that throws")).rejects.toThrow("the find threw");
    const [came] = waitsAt(comes);
    expect(came).toMatchObject({ site: comes, kind: "until", boundMs: null, calls: 1, ranOut: 0, pending: 0 });
    expect(came?.longestMs).toBeGreaterThanOrEqual(2 * POLL_MS - 5);
    expect(waitsAt(runsOut)).toEqual([{ site: runsOut, kind: "until", boundMs: 50, calls: 1, longestMs: null, ranOut: 1, pending: 0 }]);
    expect(waitsAt(resultless)).toEqual([{ site: resultless, kind: "within", boundMs: 30, calls: 2, longestMs: null, ranOut: 2, pending: 0 }]);
    expect(waitsAt(named)).toMatchObject([{ site: named, kind: "within", boundMs: 45_000, calls: 1, ranOut: 0, pending: 0 }]);
    expect(waitsAt(twoBounds).map(({ boundMs, calls }) => ({ boundMs, calls }))).toEqual([{ boundMs: 20, calls: 1 }, { boundMs: 40, calls: 1 }]);
    expect(waitsAt(twoKinds).map(({ kind, calls }) => ({ kind, calls }))).toEqual([{ kind: "within", calls: 1 }, { kind: "until", calls: 1 }]);
    expect(waitsAt(longest)[0]?.longestMs).toBeGreaterThanOrEqual(2 * POLL_MS - 5);
    // A call whose find threw neither came nor ran out, and is no longer pending.
    expect(waitsAt(throws)).toEqual([{ site: throws, kind: "until", boundMs: null, calls: 1, longestMs: null, ranOut: 0, pending: 0 }]);
    expect([...(runningCase()?.awaiting ?? [])]).toEqual([]);
  });

  it("records the time a state took on the process's own clock, a whole number of milliseconds, where the case moves fake timers of `Date` and `performance` as the wait reads them", async () => {
    vi.useFakeTimers({ toFake: ["Date", "performance"] });
    /** How far the find moves the faked clock, which a record read from it would hold whole. */
    const MOVED_MS = 60_000;
    try {
      const moved = here(); await until(() => (vi.advanceTimersByTime(MOVED_MS), true), "a state that comes as the clock moves a minute");
      const [record] = waitsAt(moved);
      expect(record).toMatchObject({ calls: 1, ranOut: 0, pending: 0 });
      recordReading("the milliseconds the record holds for a state that came as its find moved the faked clock a minute", record?.longestMs as number);
      expect(record?.longestMs).toBeLessThan(MOVED_MS);
      expect(Number.isInteger(record?.longestMs)).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("names a site `unknown` where the frame of the call names no file", () => {
    expect(siteOf(Object.assign(new Error("made"), { stack: "Error: made\n    at until (native)\n    at <anonymous>" }))).toBe("unknown");
  });

  it("holds a call on its case's mark while it waits, with its site, what it waits for and the last value it read, and counts as pending a call whose case ended before its state came", async () => {
    let reads = 0;
    const site = here(); const waiting = until(() => ((reads += 1) >= 3 ? "done" : undefined), "the third read", { read: () => `read ${String(reads)} times` });
    const held = [...(runningCase()?.awaiting ?? [])];
    expect(held.map(({ kind, site: at, what }) => ({ kind, site: at, what }))).toEqual([{ kind: "until", site, what: "the third read" }]);
    expect(held[0]?.last()).toBe("read 1 times");
    expect(await waiting).toBe("done");
    expect([...(runningCase()?.awaiting ?? [])]).toEqual([]);
    const ended = { name: "an ended case", ended: true, awaiting: new Set() } as Parameters<typeof marks.run>[0];
    const stuck = here(); void marks.run(ended, () => within(() => undefined));
    expect(waitsAt(stuck)).toEqual([{ site: stuck, kind: "within", boundMs: null, calls: 1, longestMs: null, ranOut: 0, pending: 1 }]);
    expect([...ended.awaiting].map(({ kind, site: at, what }) => ({ kind, site: at, what }))).toEqual([{ kind: "within", site: stuck, what: null }]);
  });

  it("records each reading a case names, with the case's full name, and a reading no case's body made with none", (context) => {
    recordReading("a loop's milliseconds", 41.5);
    expect(recorded.readings.filter(({ name }) => name === context.task.fullName)).toEqual([{ name: context.task.fullName, what: "a loop's milliseconds", value: 41.5 }]);
    marks.exit(() => recordReading("a reading outside a case", 1));
    expect(recorded.readings.filter(({ what }) => what === "a reading outside a case")).toEqual([{ name: null, what: "a reading outside a case", value: 1 }]);
  });

  it("is handed to the reporter on the test file's meta by the setup file `running-case.ts`", (context) => {
    expect((context.task.file.meta as Record<string, unknown>).owleryTimes).toBe(recorded);
  });

  it("names, in the lines a case Vitest ended adds to its failure, each wait it awaited with its kind, its site, what it waited for where it names it, how long and its last read, and says where none was pending", () => {
    const awaited = [
      { kind: "until", site: "test/a.test.ts:9", what: "the window", since: 1_000, last: () => ({ shown: 1 }) },
      { kind: "within", site: "test/b.ts:4", what: null, since: 1_200, last: () => undefined },
    ] as const;
    expect(awaitedLines(awaited, 1_500)).toBe('\nThe case still awaited these waits of waits.ts when Vitest ended it:\nuntil at test/a.test.ts:9, waiting for the window, for 500 ms; the last value read was {"shown":1}\nwithin at test/b.ts:4, for 300 ms; the last value read was undefined');
    expect(awaitedLines([], 1_500)).toBe("\nThe case awaited no wait of waits.ts when Vitest ended it.");
  });

  it("names a wait whose last value cannot be read, where its `read` throws or the value has no JSON, and throws no error of its own in place of Vitest's", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    const unreadable = [
      { kind: "until", site: "test/a.test.ts:9", what: "the folder", since: 1_000, last: () => { throw new Error("the folder is gone"); } },
      { kind: "until", site: "test/a.test.ts:10", what: "the object", since: 1_000, last: () => circular },
    ] as const;
    const named = awaitedLines(unreadable, 1_300);
    expect(named).toContain("\nuntil at test/a.test.ts:9, waiting for the folder, for 300 ms; the last value read was not readable: the folder is gone\n");
    expect(named).toMatch(/\nuntil at test\/a\.test\.ts:10, waiting for the object, for 300 ms; the last value read was not readable: Converting circular structure to JSON/u);
  });

  it("names a wait that ran out whose `read` throws, and fails with its own message", async () => {
    await expect(until(() => undefined, "a state", { ms: 0, read: () => { throw new Error("no state to read"); } })).rejects.toThrow("timed out after 0 ms waiting for a state; the last value read was not readable: no state to read");
  });
});
