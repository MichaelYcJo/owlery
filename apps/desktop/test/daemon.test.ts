// layer: pty
// The daemon's own server: its local server and the hello, the agent's notice,
// the idle exit, and the counts its log of how it ended reads. The log's
// lines are `stop-record.test.ts`'s, the output buffer `buffer.test.ts`'s and
// discovery `discovery.test.ts`'s. Every daemon runs on the fake adapter, on
// a temporary repository, and no case starts an agent.
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type ServerMessage } from "../src/shared/protocol";
import { runsNothing } from "../src/main/daemon-client";
import { temporaryRepository } from "./repositories";
import { clean, roles } from "./chain-roles";
import { client as chainClient, standing } from "./chain-run";
import { cleanups, daemon, client, daemonWithWorkItem, PROOFER, proofersAnswer, withScratch, paneWorkWorld } from "./daemon-run";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("the daemon's local server", () => {
  it("listens on the loopback address only", async () => {
    const { daemon: d } = await daemon();
    expect(d.address()).toBe("127.0.0.1");
  });

  it("refuses a client whose first message has the wrong token", async () => {
    const { url } = await daemon();
    const c = await client(url, "wrong");
    await c.until(() => c.closed());
    expect(c.closed()?.code).toBe(4001);
    expect(c.messages).toEqual([]);
  });

  it("refuses a client that sends anything before the token", async () => {
    const { url } = await daemonWithWorkItem(paneWork);
    const c = await client(url, null);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    await c.until(() => c.closed());
    expect(c.closed()?.code).toBe(4001);
  });

  it("refuses a client that never says hello", async () => {
    const { url } = await daemon({ helloTimeoutMs: 100 });
    const c = await client(url, null);
    await c.until(() => c.closed());
    expect(c.closed()?.code).toBe(4001);
  });

  it("says in `ready` that it answers a request it does not know, answers one at once with an `error` that names its id and type and carries `unknown`, and answers nothing to such a message without a numeric `requestId`", async () => {
    const { url } = await daemon();
    const c = await client(url);
    expect((await c.message("ready")).answersUnknown).toBe(true);
    c.send({ type: "noSuchRequest", requestId: 7 });
    c.send({ type: "noSuchRequest" });
    c.send({ type: "noSuchRequest", requestId: "8" });
    // A message the daemon refuses: every message it sent for the three before has then arrived.
    c.send({ type: "stopHeadless", requestId: 9, id: 99 });
    await c.message("error", (m) => m.requestId === 9);
    expect(c.messages.filter((m) => m.type !== "ready" && !(m.type === "error" && m.requestId === 9))).toEqual([{ type: "error", requestId: 7, unknown: true, message: `This daemon does not know the request "noSuchRequest".` }]);
  });
});

describe("the agent's notice", () => {
  const NOTICE = "The fake agent is old.";
  const told = (c: { messages: ServerMessage[] }): (string | null)[] => c.messages.flatMap((m) => (m.type === "agentNotice" ? [m.notice] : []));

  /** A fake adapter whose notices are answered by the case: each call waits for the answer the case gives it, by the call's place. */
  function asked() {
    const answers: ((notice: string | null) => void)[] = [];
    const adapter: RoleAdapter = { ...fakeAdapter(), notice: () => new Promise((resolve) => answers.push(resolve)) };
    return { adapter, asks: () => answers.length, answer: (call: number, notice: string | null) => answers[call]!(notice) };
  }

  it("is read from the adapter at the daemon's start, and `ready` carries it: the adapter's sentence, or null where it has none", async () => {
    const old = await daemon({ roleAdapter: fakeAdapter({ notice: NOTICE }) });
    expect((await (await client(old.url)).message("ready")).agentNotice).toBe(NOTICE);
    const current = await daemon();
    const c = await client(current.url);
    expect((await c.message("ready")).agentNotice).toBeNull();
    // A wait that measures time on purpose: a notice the daemon read would have been told within it.
    await pause(100, "no notice told");
    expect(told(c)).toEqual([]);
  });

  it("does not wait for the adapter: a client that connected before the answer has a `ready` with none, and every client is sent the notice once it arrives", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    expect(asks()).toBe(1);
    const first = await client(url);
    const second = await client(url);
    expect((await first.message("ready")).agentNotice).toBeNull();
    expect((await second.message("ready")).agentNotice).toBeNull();
    // No notice stands, so the two hellos asked nothing more.
    expect(asks()).toBe(1);
    answer(0, NOTICE);
    for (const c of [first, second]) expect(await c.message("agentNotice")).toEqual({ type: "agentNotice", notice: NOTICE });
    expect((await (await client(url)).message("ready")).agentNotice).toBe(NOTICE);
  });

  it("asks the adapter again at each hello while a notice stands, tells every client that it went, and asks no more once it has", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    answer(0, NOTICE);
    const first = await client(url);
    expect((await first.message("ready")).agentNotice).toBe(NOTICE);
    await first.until(() => (asks() === 2 ? true : undefined));
    // The person has not updated yet: the same answer changes nothing, and nobody is told again.
    answer(1, NOTICE);
    const second = await client(url);
    expect((await second.message("ready")).agentNotice).toBe(NOTICE);
    await second.until(() => (asks() === 3 ? true : undefined));
    // A wait that measures time on purpose: a client told of the same notice again would have been told within it.
    await pause(50, "no notice told again");
    expect([told(first), told(second)]).toEqual([[], []]);
    answer(2, null);
    for (const c of [first, second]) expect(await c.message("agentNotice")).toEqual({ type: "agentNotice", notice: null });
    const third = await client(url);
    expect((await third.message("ready")).agentNotice).toBeNull();
    // A wait that measures time on purpose: a fourth ask of the adapter would have come within it.
    await pause(50, "no fourth ask");
    expect(asks()).toBe(3);
    expect([told(first), told(second), told(third)]).toEqual([[null], [null], []]);
  });

  it("asks the adapter again at a `readLists` while a notice stands, and not once none does, and answers without waiting for it", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    answer(0, NOTICE);
    const c = await client(url);
    await c.message("ready");
    await c.until(() => (asks() === 2 ? true : undefined));
    answer(1, NOTICE);
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    // The press asked, and its answer did not wait for the adapter's.
    expect(asks()).toBe(3);
    answer(2, null);
    expect(await c.message("agentNotice")).toEqual({ type: "agentNotice", notice: null });
    c.send({ type: "readLists", requestId: 2 });
    await c.message("done", (m) => m.requestId === 2);
    expect(asks()).toBe(3);
  });

  it("keeps the answer of the adapter's last read where an earlier read answers after it", async () => {
    const { adapter, asks, answer } = asked();
    const { url } = await daemon({ roleAdapter: adapter });
    answer(0, NOTICE);
    const first = await client(url);
    await first.message("ready");
    const second = await client(url);
    await second.message("ready");
    await second.until(() => (asks() === 3 ? true : undefined));
    // The second hello's read found the CLI updated. The first hello's read began before the update and answers last.
    answer(2, null);
    await first.message("agentNotice", (m) => m.notice === null);
    answer(1, NOTICE);
    // A wait that measures time on purpose: the first hello's late answer would have been told within it.
    await pause(50, "no late answer told");
    expect(told(first)).toEqual([null]);
    expect((await (await client(url)).message("ready")).agentNotice).toBeNull();
  });

  it("launches a session all the same while a notice stands", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const roleAdapter = fakeAdapter({ notice: NOTICE });
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, roleAdapter });
    const c = await client(url);
    expect((await c.message("ready")).agentNotice).toBe(NOTICE);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Asked in", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await d.startRoleSession(workItem.id, "Which owl?", PROOFER);
    const { headless } = await c.message("headless", (m) => m.headless.state !== "working");
    expect([headless.state, headless.answer]).toEqual(["finished", proofersAnswer(withScratch("Which owl?", roleAdapter.starts[0]?.scratch ?? ""))]);
  });
});

describe("idle exit", () => {
  it("asks to exit once no session is alive and no client is connected", async () => {
    let idle = 0;
    const { url } = await daemon({ idleExitMs: 100, onIdle: () => idle++ });
    const c = await client(url);
    await c.message("ready");
    c.socket.close();
    // A wait that measures time on purpose: the idle limit of 100 ms passes within it, and a second call of `onIdle` would have come in it too.
    await pause(400, "the idle limit and a second onIdle");
    expect(idle).toBe(1);
  });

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

  it("stays while a headless session is working, though no client is connected, and asks to exit once it has ended", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    let idle = 0;
    // The pane ends at once, so only the headless session can keep the daemon.
    const { daemon: d, url } = await daemon({
      worktreesRoot: made.root,
      idleExitMs: 100,
      onIdle: () => idle++,
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }),
      roleAdapter: fakeAdapter({ delayMs: 300 }),
    });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Waited for", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    c.socket.close();
    // A wait that measures time on purpose: the text arrives 300 ms after the adapter's start and the result 300 ms after that, and the adapter starts only once git has named the repository's folder the proofer's commands are refused.
    await pause(450, "the idle limit while the session works");
    expect(idle).toBe(0);
    await until(() => (idle === 1 ? true : undefined), "one call of onIdle once the session ended", { read: () => idle });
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
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), roleAdapter: fakeAdapter({ delayMs: 1500 }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Asked", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    const working = await (await client(url)).message("ready");
    expect(working.headless.map((session) => session.state)).toEqual(["working"]);
    expect(runsNothing(working)).toBe(false);
    await c.message("headless", (m) => m.headless.state === "finished");
    const ended = await (await client(url)).message("ready");
    expect([ended.sessions.map((session) => session.alive), ended.headless.map((session) => session.state)]).toEqual([[false], ["finished"]]);
    expect(runsNothing(ended)).toBe(true);
  });

  it("sends in `ready` lists that a load reads as a daemon that runs something while a chain runs with no session of it working, and as one that runs nothing once the chain rests", async () => {
    const stood = await standing(cleanups, ["Chained work"], { gate: "sleep 2", roleAdapter: roles({ proofer: clean }) });
    expect(await stood.c.startChain(1)).toBe("done");
    // The broad gate is the stage, and the round's session before it has finished.
    await stood.c.until(() => {
      const stage = stood.c.workItem(1)?.chain?.stages.at(-1);
      return stage?.kind === "gate" && stage.state === "working" ? true : undefined;
    });
    const gating = await (await chainClient(stood.url, cleanups)).message("ready");
    expect([gating.workItems[0]?.chain?.state, gating.headless.filter((session) => session.state === "working" || session.state === "queued")]).toEqual(["running", []]);
    expect(runsNothing(gating)).toBe(false);
    await stood.c.until(() => (stood.c.workItem(1)?.chain?.state === "rested" ? true : undefined));
    expect(runsNothing(await (await chainClient(stood.url, cleanups)).message("ready"))).toBe(true);
  });
});

describe("the daemon's log of how a daemon ended", () => {
  it("counts the panes that are alive, and the agents that work: a pane whose state is `working` and a headless session that works", async () => {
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
  });
});
