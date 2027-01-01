// layer: logic
// How a wait over a chain of any length counts its bound (issue #2221): each
// wait of the clients of `chain-run.ts` and `daemon-run.ts` whose caller names
// no bound, and `chainEnds` and `untilStored` of `chain-stages.ts`, count
// `state-bound.mjs#STATE_MS` anew at each
// step a chain of the lists takes, name the last step where the bound runs
// out, and take no step from what is none. The client talks to a server in
// this process that sends the lists the case gives it, so the case holds each
// step. The cases move `Date` alone, so a bound is read without waiting it
// out, and start no process. A wait has read a step once its case's mark names
// the step with it (`case-mark.ts`), which is what a case Vitest ends at its
// limit prints. The bounds with no chain in the lists are
// `chain-run-bounds.test.ts`'s.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type WebSocket, WebSocketServer } from "ws";
import type { Daemon } from "../src/daemon/daemon";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { runningCase } from "./case-mark";
import { client } from "./chain-run";
import { chainEnds, untilStored } from "./chain-stages";
import type { Cleanups } from "./chain-work-item";
import { client as daemonClient } from "./daemon-run";
import { STATE_MS, awaitedLines, pause, until } from "./waits";

const cleanups: Cleanups = [];
beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"] }));
afterEach(async () => {
  vi.useRealTimers();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Real time in which a wait reads its state many times over. */
const SEEN_MS = 300;

/** A chain in `state` whose stages are `stages`, each a kind and its state. */
const chainOf = (state: Chain["state"], ...stages: [ChainStage["kind"], ChainStage["state"]][]): Chain => ({ state, says: "", since: 0, stages: stages.map(([kind, at]) => ({ kind, state: at }) as ChainStage) });

/** A client whose lists hold what the case last gave `tells`, by the ids of the work items, with a daemon whose start of a chain does nothing, and beside it `plain`, the client of `daemon-run.ts` told the same, and `stores`, a daemon whose store holds the same and the run folder of one whose stored file does. */
async function listing() {
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  await new Promise<void>((resolve) => server.once("listening", () => resolve()));
  cleanups.push(() => new Promise<void>((resolve) => server.close(() => resolve())));
  const sockets: WebSocket[] = [];
  server.on("connection", (socket) => sockets.push(socket));
  let workItems: { id: number; chain: Chain | null }[] = [];
  const d = { startChain: async () => undefined, parts: { store: { workItems: () => workItems.map((item) => ({ item })) } } } as unknown as Daemon;
  const folder = mkdtempSync(join(tmpdir(), "owlery-chain-steps-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  writeFileSync(join(folder, "repositories.json"), JSON.stringify({ repositories: [] }));
  const { port } = server.address() as { port: number };
  const url = `ws://127.0.0.1:${String(port)}`;
  const c = await client({ url, d }, cleanups);
  const plain = await daemonClient(url, null);
  cleanups.push(() => plain.socket.close());
  await until(() => sockets.length === 2 || undefined, "both clients at the server");
  const tells = async (chains: Record<number, Chain | null>): Promise<void> => {
    const held = c.messages.length;
    workItems = Object.entries(chains).map(([id, chain]) => ({ id: Number(id), chain }));
    writeFileSync(join(folder, "repositories.json"), JSON.stringify({ repositories: [{ workItems }] }));
    for (const socket of sockets) socket.send(JSON.stringify({ type: "inbox", workItems, archived: [] }));
    await until(() => Math.min(c.messages.length, plain.messages.length) > held || undefined, "the lists at both clients");
  };
  return { c, plain, stores: [d, folder] as const, tells };
}

/** Moves the clock on by `ms`. */
const passes = (ms: number): void => void vi.setSystemTime(Date.now() + ms);

/** The waits as they end, each as its message up to the last value read, or as `passed`, and undefined while it waits, once each has read its clock: a start of a chain awaits the daemon's before it waits. */
async function endsOf(waits: readonly Promise<unknown>[]): Promise<(string | undefined)[]> {
  const ends: (string | undefined)[] = waits.map(() => undefined);
  waits.forEach((wait, at) => wait.then(() => (ends[at] = "passed"), (error: Error) => (ends[at] = error.message.split(";")[0])));
  await until(() => runningCase()!.awaiting.size > waits.length || undefined, "each wait on the case's mark, beside this one");
  return ends;
}

/** Waits until `comes` holds, for `STATE_MS` of real time at most, since the clock a wait's own bound reads stands still here: what did not come by then is what the case's next line reads. */
async function really(comes: () => boolean, what: string): Promise<void> {
  const from = performance.now();
  await until(() => comes() || performance.now() - from > STATE_MS || undefined, what);
}

/** Holds that `count` pending waits of the case come to name `step`, and that none of `ends` ended before. */
async function counted(count: number, step: string, ends: readonly (string | undefined)[]): Promise<void> {
  const names = (): number => [...runningCase()!.awaiting].filter(({ what }) => what?.includes(step)).length;
  const ended = (): (string | undefined)[] => ends.filter((end) => end !== undefined);
  await really(() => names() === count || ended().length > 0, "each wait counting from the newest step");
  expect({ ended: ended(), named: names() }).toEqual({ ended: [], named: count });
}

/** How the waits had ended 1 ms short of `ms` from now, after many reads of their state, and how they end 1 ms past it, with undefined for one that still waits after `STATE_MS` of real time. */
async function around(ms: number, ends: readonly (string | undefined)[]): Promise<{ before: (string | undefined)[]; after: (string | undefined)[] }> {
  passes(ms - 1);
  // A wait that measures time on purpose: the waits under test read their clock and the lists many times in this span, and its fact is that none ends in it.
  await pause(SEEN_MS, "many reads of the clock and the lists 1 ms short of the bound");
  const before = [...ends];
  passes(2);
  await really(() => ends.every((end) => end !== undefined), "each wait's end");
  return { before, after: [...ends] };
}

/** Each wait of the client that names no bound, and `chainEnds`, for what the lists never bring, with the words each waits in. */
const neverComes = (c: Awaited<ReturnType<typeof client>>, ms?: number): { waits: Promise<unknown>[]; words: string[] } => ({
  waits: [
    c.chain(1, "rested", ms),
    c.until(() => undefined, ms),
    c.message("ready", () => true, ms),
    c.asked({ type: "stopGate", requestId: 1, workItemId: 1 }, ms),
    c.startChain(9, ms),
  ],
  words: ["work item 1's chain rested", "`() => undefined`", "a message `ready` that `() => true` takes", "the answer to the request 1, a `stopGate`", "the lists the start sent, with work item 9's chain running"],
});

describe("a wait of a client that names no bound, `chainEnds` and `untilStored`", () => {
  it("wait for the end of a chain whose steps each come within the bound and which takes longer in all, and `chainEnds` fails where the chain ends in another state than the one it was given", async () => {
    const { c, plain, stores, tells } = await listing();
    await tells({ 1: chainOf("running") });
    const began = Date.now();
    const rests = (): true | undefined => (c.workItem(1)?.chain?.state === "rested" ? true : undefined);
    const waits = [c.chain(1, "rested"), c.until(rests), plain.until(rests), ...stores.map((store) => untilStored(store, rests, "the rest")), chainEnds(c, 1, "rested"), chainEnds(c, 1, "stopped")];
    const ends = await endsOf(waits);
    const steps: [Chain, string][] = [
      [chainOf("running", ["round", "working"]), "stage 1, `round`, working"],
      [chainOf("running", ["round", "finished"]), "stage 1, `round`, finished"],
      [chainOf("running", ["round", "finished"], ["gate", "working"]), "stage 2, `gate`, working"],
      [chainOf("running", ["round", "finished"], ["gate", "finished"]), "stage 2, `gate`, finished"],
    ];
    for (const [chain, step] of steps) {
      passes(STATE_MS - 1);
      await tells({ 1: chain });
      await counted(waits.length, step, ends);
    }
    passes(STATE_MS - 1);
    await tells({ 1: chainOf("rested", ["round", "finished"], ["gate", "finished"]) });
    await Promise.allSettled(waits);
    expect([ends, Date.now() - began]).toEqual([["passed", "passed", "passed", "passed", "passed", "passed", "work item 1's chain ended rested and not stopped, after stage 2, `gate`, finished, with the chain rested: "], (steps.length + 1) * (STATE_MS - 1)]);
  });

  it.each([
    ["stands still with a stage at work", chainOf("running", ["round", "working"]), "stage 1, `round`, working"],
    ["stopped, a state no wait waits for", chainOf("stopped", ["round", "failed"]), "stage 1, `round`, failed, with the chain stopped"],
  ])("fail once the bound has passed since the last step, and name it, where the chain %s, and a case ended before then names both", async (_which, chain, step) => {
    const { c, plain, stores, tells } = await listing();
    await tells({ 1: chainOf("running") });
    const { waits, words } = neverComes(c);
    waits.push(plain.until(() => undefined), plain.message("ready"), ...stores.map((store) => untilStored(store, () => undefined, "the daemon's exit")));
    words.push("`() => undefined`", "a message `ready` that `() => true` takes", ...stores.map(() => "the daemon's exit"));
    waits.push(chainEnds(c, 1, undefined, () => false));
    const ends = await endsOf(waits);
    passes(STATE_MS - 1);
    await tells({ 1: chain });
    await counted(waits.length, step, ends);
    const pending = awaitedLines([...runningCase()!.awaiting], performance.now());
    expect(pending).toContain(`, waiting for work item 1's chain rested, after the last step of work item 1's chain, ${step}, for `);
    // Each wait names the lists or the chain it read last, and not the find's own value, which stays undefined until the state comes.
    expect(pending).not.toContain("the last value read was undefined");
    expect(await around(STATE_MS, ends)).toEqual({
      before: waits.map(() => undefined),
      after: [...words.map((what) => `${what}, after the last step of work item 1's chain, ${step}`), `work item 1's chain: what comes after ${step}`].map((what) => `timed out after 30000 ms waiting for ${what}`),
    });
  });

  it("count the bound from the step of another work item's chain too, and name both chains where the case waits for one", async () => {
    const { c, tells } = await listing();
    const own = chainOf("running", ["round", "working"]);
    await tells({ 1: own, 2: chainOf("running") });
    const waits = [c.chain(1, "rested"), c.until(() => undefined)];
    const ends = await endsOf(waits);
    passes(STATE_MS - 1);
    await tells({ 1: own, 2: chainOf("running", ["gate", "working"]) });
    await counted(waits.length, "stage 1, `gate`, working", ends);
    expect(await around(STATE_MS, ends)).toEqual({
      before: [undefined, undefined],
      after: ["timed out after 30000 ms waiting for work item 1's chain rested, after the last step of work item 1's chain, stage 1, `round`, working, and of work item 2's chain, stage 1, `gate`, working", "timed out after 30000 ms waiting for `() => undefined`, after the last step of work item 2's chain, stage 1, `gate`, working"],
    });
  });

  it("take no step from new words of a chain, from one that has begun no stage, or from a work item that comes with no chain or goes", async () => {
    const { c, tells } = await listing();
    const own = chainOf("running", ["round", "working"]);
    await tells({ 1: own, 2: chainOf("running", ["gate", "working"]) });
    const waits = [c.chain(1, "rested"), c.until(() => undefined)];
    const ends = await endsOf(waits);
    passes(1_000);
    await tells({ 1: { ...own, says: "Review round 1 runs." }, 3: null, 4: chainOf("running") });
    expect(await around(STATE_MS - 1_000, ends)).toEqual({
      before: [undefined, undefined],
      after: ["timed out after 30000 ms waiting for work item 1's chain rested, after the last step of work item 1's chain, stage 1, `round`, working", "timed out after 30000 ms waiting for `() => undefined`"],
    });
  });
});

describe("a wait of the chain client whose caller names a bound", () => {
  it("holds that bound for the whole wait, whatever steps a chain takes, also where it is the one a wait takes by itself", async () => {
    const { c, tells } = await listing();
    await tells({ 1: chainOf("running") });
    const { waits, words } = neverComes(c, STATE_MS);
    const ends = await endsOf(waits);
    passes(1_000);
    await tells({ 1: chainOf("running", ["round", "working"]) });
    expect(await around(STATE_MS - 1_000, ends)).toEqual({ before: waits.map(() => undefined), after: words.map((what) => `timed out after 30000 ms waiting for ${what}`) });
  });
});
