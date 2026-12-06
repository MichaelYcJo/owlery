// layer: process
// The bound each wait of `chain-run.ts`'s client takes: the one its caller
// names, as a built-app file names `built-app.ts#STATE_MS`, and 20 s where it
// names none, which the files of the layers `process` and `pty` keep under
// their case limit (issue #970). Each case's client talks to a server that
// answers nothing, so each wait runs to its bound, and the case moves `Date`
// alone, so the bound is read without waiting it out.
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

/** Real time in which `standing` builds its world and starts its daemon before it waits for `ready`. */
const BUILT_MS = 10_000;

/** A client of a server that takes the client's messages and sends nothing, with a daemon whose start of a chain does nothing. */
async function silentClient() {
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  cleanups.push(() => new Promise<void>((resolve) => server.close(() => resolve())));
  const { port } = server.address() as { port: number };
  const d = { startChain: async () => undefined } as unknown as Daemon;
  return client({ url: `ws://127.0.0.1:${String(port)}`, d }, cleanups);
}

/** Starts the wait with `Date` held, and says whether it still waited 1 ms before `ms` had passed, and how it ended 1 ms after. `settle` is the real time the wait takes before it reads its clock first. */
async function boundOf(wait: () => Promise<unknown>, ms: number, settle = SEEN_MS): Promise<{ before: boolean; after: string }> {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    const called = Date.now();
    let ended: string | undefined;
    const waiting = wait().then(
      () => (ended = "passed"),
      (error: Error) => (ended = error.message.split(";")[0]),
    );
    // Real time with `Date` held, in which a wait that awaits something before it reads its clock, as the start of a chain does, reads it at `called`.
    await new Promise((resolve) => setTimeout(resolve, settle));
    vi.setSystemTime(called + ms - 1);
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

  it("waits the bound the case names for the `ready` of the daemon `standing` starts", { timeout: 40_000 }, async () => {
    // The daemon takes another token than the client gives, so it never says `ready` to it.
    expect(await boundOf(() => standing(cleanups, ["Waiting work"], { token: "o".repeat(64), readyMs: NAMED_MS }), NAMED_MS, BUILT_MS)).toEqual({ before: true, after: "timed out" });
  });
});
