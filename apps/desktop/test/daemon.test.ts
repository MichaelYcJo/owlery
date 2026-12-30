// layer: daemon
// The daemon's own server: its local server and the hello, the kinds of pane
// `ready` offers, a hook it carries as a neutral event, the agent's notice,
// and the idle exit while no pane is alive. What it counts while a pane is
// alive is `daemon-panes-alive.test.ts`'s, the log's lines
// `stop-record.test.ts`'s, the output buffer `buffer.test.ts`'s and discovery
// `discovery.test.ts`'s. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent or a pane.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type ServerMessage } from "../src/shared/protocol";
import { runsNothing } from "../src/main/daemon-client";
import { temporaryRepository } from "./repositories";
import { clean, roles } from "./chain-roles";
import { GATE_GIVEN, client as chainClient, stageWorld, standing } from "./chain-run";
import { cleanups, daemon, client, daemonWithWorkItem, PROOFER, proofersAnswer, withScratch, paneWorkWorld } from "./daemon-run";
import { heldWork } from "./held-work";
import { removeFolder } from "./remove-folder";
import { pause, until } from "./waits";
import { world } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);
/** The work item `Chained work`, whose broad gate runs the command a case gives the daemon it starts on a copy (`chain-run.ts#GATE_GIVEN`), built once for the file. */
const chainedWork = world(() => stageWorld("built", ["Chained work"], { gate: GATE_GIVEN }));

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

  it("offers in `ready` the kinds of pane it was given, each with its label, whether it reports state and whether it continues", async () => {
    const paneKinds = [{ kind: "shell" as const, label: "A shell", reportsState: false, continues: true }];
    const { url } = await daemon({ paneKinds });
    expect((await (await client(url)).message("ready")).paneKinds).toEqual(paneKinds);
  });
});

describe("agent events", () => {
  it("carries a hook as a neutral event, with no field of the vendor's", async () => {
    const { daemon: d, url } = await daemon();
    const c = await client(url);
    await c.message("ready");
    d.agentEvent(4, "PreToolUse", { tool_name: "Bash", session_id: "s", tool_input: { command: "ls" } });
    const event = await c.message("agent");
    expect(Object.keys(event).sort()).toEqual(["at", "event", "id", "tool", "type"]);
    expect(event).toMatchObject({ type: "agent", id: 4, event: "tool-start", tool: "Bash" });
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
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Asked in", cols: 80, rows: 24 });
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
    await until(() => (idle > 0 ? true : undefined), "the ask to exit once the client left");
    // A wait that measures time on purpose: a second call of `onIdle` would have come within it, an idle limit of 100 ms after the first.
    await pause(300, "no second onIdle");
    expect(idle).toBe(1);
  });

  it("stays while a headless session is working, though no client is connected, and asks to exit once it has ended", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    let idle = 0;
    // The session works until the case has seen it keep the daemon.
    const session = heldWork();
    // The creation names no kind and opens no pane, so only the headless session can keep the daemon.
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, idleExitMs: 100, onIdle: () => idle++, roleAdapter: fakeAdapter({ work: session.work }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Waited for", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    c.socket.close();
    // A wait that measures time on purpose: a daemon that did not count the session would have asked within it, an idle limit of 100 ms after the client left.
    await pause(450, "the idle limit while the session works");
    expect(idle).toBe(0);
    session.ends();
    await until(() => (idle === 1 ? true : undefined), "one call of onIdle once the session ended", { read: () => idle });
  });

  // The judgment of a load (src/main/daemon-client.ts, `runsNothing`) reads what the daemon is at work on from the lists a `ready` carries, so its cases read the lists the daemon really sends; those of a live pane stand in `daemon-panes-alive.test.ts`.
  it("sends in `ready` lists that a load reads as a daemon that runs something while a chain runs with no session of it working, and as one that runs nothing once the chain rests", async () => {
    // The broad gate runs until the case has read the lists sent while it does.
    const folder = mkdtempSync(join(tmpdir(), "owlery-gate-held-"));
    cleanups.push(() => removeFolder(folder));
    const ends = join(folder, "ends");
    const stood = await standing(cleanups, ["Chained work"], { world: chainedWork, gateCommand: `while [ ! -e '${ends}' ] && [ -d '${folder}' ]; do sleep 0.05; done`, roleAdapter: roles({ proofer: clean }) });
    expect(await stood.c.startChain(1)).toBe("done");
    // The broad gate is the stage, and the round's session before it has finished.
    await stood.c.until(() => {
      const stage = stood.c.workItem(1)?.chain?.stages.at(-1);
      return stage?.kind === "gate" && stage.state === "working" ? true : undefined;
    });
    const gating = await (await chainClient(stood.url, cleanups)).message("ready");
    expect([gating.workItems[0]?.chain?.state, gating.headless.filter((session) => session.state === "working" || session.state === "queued")]).toEqual(["running", []]);
    expect(runsNothing(gating)).toBe(false);
    writeFileSync(ends, "");
    await stood.c.until(() => (stood.c.workItem(1)?.chain?.state === "rested" ? true : undefined));
    expect(runsNothing(await (await chainClient(stood.url, cleanups)).message("ready"))).toBe(true);
  });
});
