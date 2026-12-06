// layer: process
// The bound each wait of `chain-run.ts`'s client takes: the one its caller
// names, as a built-app file names `built-app.ts#STATE_MS`, and 20 s where it
// names none, which the files of the layers `process` and `pty` keep under
// their case limit (issue #970). Each case's client talks to a server that
// answers nothing, so each wait runs to its bound. The client's cases move
// `Date` alone, so the bound is read without waiting it out, and the case of
// `standing` names a short bound and waits it out on the real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { WebSocketServer } from "ws";
import type { Daemon } from "../src/daemon/daemon";
import { client, standing } from "./chain-run";
import type { Cleanups } from "./chain-work-item";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The bound where a case names none. */
const DEFAULT_MS = 20_000;

/** A bound a case names: the 30 s of `built-app.ts#STATE_MS`, which a built-app file names. */
const NAMED_MS = 30_000;

/** Real time in which a wait reads its clock many times over. */
const SEEN_MS = 300;

/** A bound short enough to wait out on the real clock, for `standing`'s wait for `ready`. */
const SHORT_MS = 500;

/** A client of a server that takes the client's messages and sends nothing, with a daemon whose start of a chain does nothing. */
async function silentClient() {
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  cleanups.push(() => new Promise<void>((resolve) => server.close(() => resolve())));
  const { port } = server.address() as { port: number };
  const d = { startChain: async () => undefined } as unknown as Daemon;
  return client({ url: `ws://127.0.0.1:${String(port)}`, d }, cleanups);
}

/** Starts the wait with `Date` held, and says whether it still waited 1 ms before `ms` had passed, and how it ended 1 ms after. */
async function boundOf(wait: () => Promise<unknown>, ms: number): Promise<{ before: boolean; after: string }> {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    const called = Date.now();
    let ended: string | undefined;
    const waiting = wait().then(
      () => (ended = "passed"),
      (error: Error) => (ended = error.message.split(";")[0]),
    );
    // A wait that awaits something before it reads its clock, as the start of a chain awaits the stub daemon's, reads it within this turn of the event loop, at `called`.
    await new Promise((resolve) => setImmediate(resolve));
    vi.setSystemTime(called + ms - 1);
    // A wait that measures time on purpose: the wait under test reads its clock many times in this span, and its fact is that it does not end in it.
    await new Promise((resolve) => setTimeout(resolve, SEEN_MS));
    const before = ended === undefined;
    vi.setSystemTime(called + ms + 1);
    await waiting;
    return { before, after: ended ?? "" };
  } finally {
    vi.useRealTimers();
  }
}

describe("the bound of each wait of the chain client", () => {
  it("waits 20 s where the case names no bound", async () => {
    const c = await silentClient();
    expect(await boundOf(() => c.message("ready"), DEFAULT_MS)).toEqual({ before: true, after: "timed out" });
  });

  it("waits the bound the case names, for a message, a chain's state, a request's answer and a chain's start", async () => {
    const c = await silentClient();
    expect(await boundOf(() => c.message("ready", () => true, NAMED_MS), NAMED_MS)).toEqual({ before: true, after: "timed out" });
    expect(await boundOf(() => c.chain(1, "running", NAMED_MS), NAMED_MS)).toEqual({ before: true, after: "timed out" });
    expect(await boundOf(() => c.asked({ type: "stopGate", requestId: 1, workItemId: 1 }, NAMED_MS), NAMED_MS)).toEqual({ before: true, after: "timed out" });
    expect(await boundOf(() => c.startChain(1, NAMED_MS), NAMED_MS)).toEqual({ before: true, after: "timed out" });
  });

  // The case's limit stands past the 20 s where the case names no bound, so a `standing` that drops the bound it is given fails at the measure and not at the limit.
  it("waits the bound the case names for the `ready` of the daemon `standing` starts", { timeout: 30_000 }, async () => {
    // The daemon takes another token than the client gives, so it never says `ready` to it, and the wait ends at the bound the case names, far inside the 20 s where it names none.
    const from = performance.now();
    await expect(standing(cleanups, ["Waiting work"], { token: "o".repeat(64), readyMs: SHORT_MS })).rejects.toThrow("timed out");
    const took = performance.now() - from;
    expect(took).toBeGreaterThanOrEqual(SHORT_MS);
    expect(took).toBeLessThan(DEFAULT_MS / 2);
  });
});
