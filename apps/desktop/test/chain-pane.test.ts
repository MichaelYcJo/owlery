// layer: pty
// A pane of a work item that works or runs, as the work item's chain meets
// it through `Daemon#startChain`: a pane that counts holds a place under the
// cap on agents, a start is refused while a pane's session works and taken
// once the person interrupted its turn, and a change of the route waits for
// a pane's session that works. Each case starts a pane and reads its
// session's work, its turn or its place on the machine. Every other session
// runs on the fake adapter, on a temporary repository, with a stand-in for
// `gh` where the work item has a pull request, and no case starts an agent.
// The cases of the same chains that start no pane stand in
// `chain-start.test.ts`, `chain-start-stopped.test.ts` and
// `chain-pull-request.test.ts`, and a hand-over's in
// `chain-handover-pane.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { MachineReader } from "../src/daemon/machine";
import { roles } from "./chain-roles";
import { delegated, onOwlChain, viewAt } from "./chain-delegated";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, head, status } from "./chain-work-item";
import { heldWork } from "./held-work";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work items `First` and `Second` as `standing` builds them, built once for the file. */
const pairWork = world(() => stageWorld("built", ["First", "Second"]));
/** The work item `Interrupted`, built once for the file. */
const interruptedWork = world(() => stageWorld("built", ["Interrupted"]));
/** The work item `Merged work` as `standing` builds it, which `chain-delegated.ts#delegated` starts its daemon on. */
const mergedWork = world(() => stageWorld("built", ["Merged work"]));

describe("a pane of a work item that works, against the work item's chain", () => {
  /** Asserts that the start was refused with the sentence, and that it started no session and wrote and committed nothing. */
  const refusedWith = async (stood: Awaited<ReturnType<typeof standing>>, id: number, says: string | RegExp, before: { status: string[]; head: string }): Promise<void> => {
    const { c, workItems } = stood;
    const answer = await c.startChain(id);
    if (typeof says === "string") expect(answer).toBe(says);
    else expect(answer).toMatch(says);
    const item = workItems.find((each) => each.id === id);
    if (item === undefined || !existsSync(item.worktree)) return;
    expect({ status: status(item.worktree), head: head(item.worktree) }).toEqual(before);
  };
  const stands = (worktree: string) => ({ status: status(worktree), head: head(worktree) });

  it("waits as a chain's first stage again where the chain is started anew after it stopped, behind a first stage that joined before it", async () => {
    const machine: MachineReader = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const { c, workItems } = await standing(cleanups, ["First", "Second"], { world: pairWork, roleAdapter: roles(), machine });
    const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
    expect(await c.asked({ type: "setCaps", requestId: 1, agents: 1 })).toMatchObject({ type: "done" });
    // A Claude Code pane takes the one place, so every stage waits.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: a.id });
    await c.message("machine", (m) => m.machine.agents.running === 1);
    /** The newest queue every client was told, once it holds `length` sessions and none of `gone`. */
    const queueOf = (length: number, gone: number[] = []) =>
      c.until(() => {
        const newest = c.messages.findLast((m) => m.type === "machine");
        const queue = newest?.type === "machine" ? newest.machine.agents.queue : [];
        return queue.length === length && !queue.some((id) => gone.includes(id)) ? queue : undefined;
      });
    expect(await c.startChain(a.id)).toBe("done");
    const [round] = (await queueOf(1)) as [number];
    // The person stops the waiting round, and the chain stops with it.
    expect(await c.asked({ type: "stopHeadless", requestId: 3, id: round })).toMatchObject({ type: "done" });
    await c.chain(a.id, "stopped");
    expect(await c.startChain(b.id)).toBe("done");
    const [second] = (await queueOf(1, [round])) as [number];
    expect(await c.startChain(a.id)).toBe("done");
    const queue = await queueOf(2);
    expect(queue[0]).toBe(second);
  });

  it("refuses a second start while the chain runs, and a start while a headless session of the work item is working or a pane of it says it is working", async () => {
    // Each session works until the case has read what it refuses.
    const held = heldWork();
    const stood = await standing(cleanups, ["First", "Second"], { world: pairWork, roleAdapter: roles({}, { work: held.work }) });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[0], (typeof stood.workItems)[0]];
    const { c, d } = stood;
    expect(await c.startChain(a.id)).toBe("done");
    expect(await c.startChain(a.id)).toBe(`The chain of work item ${String(a.id)} is already running.`);

    const before = stands(b.worktree);
    await d.startRoleSession(b.id, "Still there?", { role: "proofer", stage: "round" });
    const working = `A session of work item ${String(b.id)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`;
    await refusedWith(stood, b.id, working, before);
    held.ends();
    await c.message("headless", (m) => m.headless.workItemId === b.id && m.headless.state === "finished");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 5, workItemId: b.id });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.sessions.some((each) => each.id === session.id && each.state === "working")) ? true : undefined));
    await refusedWith(stood, b.id, working, before);
    // Only the session the case started and the first chain's stages ever started.
    expect(new Set(c.messages.flatMap((m) => (m.type === "headless" && m.headless.workItemId === b.id ? [m.headless.id] : []))).size).toBe(1);
    expect(c.workItem(b.id)?.chain).toBeNull();
  });

  it("starts the chain of a work item whose one working pane's turn the person interrupted, read from its session log, where the start was refused while the pane worked", async () => {
    const stood = await standing(cleanups, ["Interrupted"], { world: interruptedWork, roleAdapter: roles() });
    const a = stood.workItems[0]!;
    const { c, d } = stood;
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
    const { session } = await c.message("started");
    const paneIs = (state: string) => c.until(() => (c.messages.some((m) => m.type === "inbox" && m.sessions.some((each) => each.id === session.id && each.state === state)) ? true : undefined));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await paneIs("working");
    await refusedWith(stood, a.id, `A session of work item ${String(a.id)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`, stands(a.worktree));
    // The person presses Esc during the pane's Bash call, and the pane's process stays.
    await interruptToolCall(d, session.id, sessionLog(cleanups));
    await paneIs("waiting");
    expect(await c.startChain(a.id)).toBe("done");
  });

  it("commits nothing of a change stored before its pull request merged, drops it once the merge is read, and starts no chain (#393 round 1, finding 3)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork }, "pull-request");
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200, wordPassMs: 50 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    const rests = await c.chain(a.id, "rested");
    expect(rests.says).toBe("Pull request #1 is open.");
    const at = head(a.worktree);
    // A pane's session of the work item works, so the change waits for it.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 6, workItemId: a.id });
    const { session } = await c.message("started", (m) => m.requestId === 6);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    onOwlChain(stood.made.repo);
    expect(await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." })).toEqual({ type: "done", requestId: 7 });
    await c.until(() => (c.workItem(a.id)?.routeOwed?.waits === "session" ? true : undefined));
    // The person merges the pull request on GitHub while the change waits, and the pane's session stops after.
    stood.gh.answer("view", viewAt(at, { state: "MERGED", mergedAt: "2026-11-30T10:00:00Z" }));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    d.agentEvent(session.id, "Stop", {});
    await c.until(() => (c.workItem(a.id)?.routeOwed === null ? true : undefined));
    const routeChange = () => (JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; routeChange?: unknown }[] }[] }).repositories.flatMap(({ workItems }) => workItems).find(({ id }) => id === a.id)?.routeChange;
    await until(() => (routeChange() === null ? true : undefined), "the store to hold no change of the route", { read: routeChange });
    // A wait that measures time on purpose: a commit of the change, or the chain it would start, would land within it.
    await pause(1000, "no commit of the dropped change");
    expect([head(a.worktree), status(a.worktree), c.workItem(a.id)?.chain, routeChange()]).toEqual([at, [], rests, null]);
  });
});
