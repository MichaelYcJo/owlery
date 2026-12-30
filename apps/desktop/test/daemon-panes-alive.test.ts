// layer: pty
// What the daemon counts while a pane of its own is alive: the idle exit it
// holds off, the lists of `ready` that a load reads as a daemon that runs
// something, and the panes its log of how it ended counts. Each case starts a
// pane and reads that it is alive or that it exited, so it needs this layer;
// the same subjects with no pane stand in `daemon.test.ts`. Every daemon runs
// on the fake adapter, on a temporary repository, and no case starts an agent.
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { runsNothing } from "../src/main/daemon-client";
import { temporaryRepository } from "./repositories";
import { cleanups, daemon, client, daemonWithWorkItem, PROOFER, withScratch, paneWorkWorld } from "./daemon-run";
import { heldWork } from "./held-work";
import { pause } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("idle exit while a pane is alive", () => {
  it("stays while a session is alive, though no client is connected", async () => {
    let idle = 0;
    const { url } = await daemonWithWorkItem(paneWork, { idleExitMs: 100, onIdle: () => idle++ });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.message("started");
    c.socket.close();
    // A wait that measures time on purpose: the idle limit of 100 ms passes within it, and the daemon, which runs a pane, calls `onIdle` in none of it.
    await pause(400, "the idle limit while a pane runs");
    expect(idle).toBe(0);
  });

  // The judgment of a load (src/main/daemon-client.ts, `runsNothing`) mirrors this exit over the lists a `ready` carries, so its cases read the lists the daemon really sends.
  it("sends in `ready` lists that a load reads as a daemon that runs something while a pane is alive", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    expect(runsNothing(await (await client(url)).message("ready"))).toBe(true);
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.message("started");
    expect(runsNothing(await (await client(url)).message("ready"))).toBe(false);
  });

  it("sends in `ready` lists that a load reads as a daemon that runs something while a headless session works, and as one that runs nothing once it and the work item's pane have ended", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    // The session works until the second client has read it.
    const session = heldWork();
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), roleAdapter: fakeAdapter({ work: session.work }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Asked", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const working = await (await client(url)).message("ready");
    expect(working.headless.map((session) => session.state)).toEqual(["working"]);
    expect(runsNothing(working)).toBe(false);
    session.ends();
    await c.message("headless", (m) => m.headless.state === "finished");
    const ended = await (await client(url)).message("ready");
    expect([ended.sessions.map((session) => session.alive), ended.headless.map((session) => session.state)]).toEqual([[false], ["finished"]]);
    expect(runsNothing(ended)).toBe(true);
  });
});

describe("the daemon's log of how a daemon ended", () => {
  it("counts the panes that are alive, and the agents that work: a pane whose state is `working`, one whose session finished its turn beside an agent it left at work, and a headless session that works", async () => {
    // The first pane exits at once, and every other stays. The role session started on "Held" works to the case's end, its work in the worktree never ending, and every other finishes.
    // A proofer's adapter is given its prompt with the paragraph that names its scratch folder after it, so "Held" is matched with that paragraph. Matched alone, it never equals what the adapter is given, and the count then read a session that had finished or not by how long the daemon took to start it.
    const adapter: ReturnType<typeof fakeAdapter> = fakeAdapter({
      work: (_cwd, prompt) => (prompt === withScratch("Held", adapter.starts.at(-1)?.scratch ?? "") ? new Promise<void>(() => undefined) : undefined),
    });
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, {
      commandFor: (_kind, id) => ({ command: "/bin/sh", args: ["-c", id === 1 ? "exit 0" : "sleep 30"], env: {} }),
      roleAdapter: adapter,
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.message("exit");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 2);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => m.sessions.find((s) => s.id === session.id)?.state === "working");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: 1 });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 4, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 4);
    const quick = await d.startRoleSession(1, "Quick", PROOFER);
    await c.message("headless", (m) => m.headless.id === quick.id && m.headless.state === "finished");
    const held = await d.startRoleSession(1, "Held", PROOFER);
    await c.message("headless", (m) => m.headless.id === held.id && m.headless.state === "working");
    expect(d.stopCounts()).toEqual({ panesAlive: 3, agentsWorking: 2 });
    d.agentEvent(session.id, "SubagentStart", { agent_id: "a1" });
    d.agentEvent(session.id, "Stop", { background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
    expect([d["sessions"].get(session.id)?.info.state, d.stopCounts()]).toEqual(["finished", { panesAlive: 3, agentsWorking: 2 }]);
    d.agentEvent(session.id, "SubagentStop", { agent_id: "a1" });
    d.agentEvent(session.id, "Stop", { background_tasks: [] });
    expect(d.stopCounts()).toEqual({ panesAlive: 3, agentsWorking: 1 });
  });
});
