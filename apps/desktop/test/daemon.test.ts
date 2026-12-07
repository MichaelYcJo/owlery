// layer: pty
// The daemon's own server: its local server and the hello, the agent's notice,
// the idle exit, its log of how it ended, the output buffer and discovery.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent.
import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { OutputBuffer } from "../src/daemon/buffer";
import { buildOf, readDiscovery, writeDiscovery } from "../src/daemon/discovery";
import { type ServerMessage } from "../src/shared/protocol";
import { endedLine, recordErrors, stopLine, stopRecord } from "../src/daemon/stop-record";
import { runsNothing } from "../src/main/daemon-client";
import { temporaryRepository } from "./repositories";
import { clean, roles } from "./chain-roles";
import { client as chainClient, standing } from "./chain-run";
import { TOKEN, cleanups, daemon, client, daemonWithWorkItem, PROOFER, proofersAnswer, withScratch, paneWorkWorld } from "./daemon-run";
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
  const AT = new Date(Date.UTC(2026, 10, 26, 9, 30));

  it("gives the line of a stop with the daemon's process id, the time, what stopped it and the two counts", () => {
    expect(stopLine(4242, AT, "idle", { panesAlive: 0, agentsWorking: 0 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: idle, panes alive 0, agents working 0");
    expect(stopLine(4242, AT, "signal SIGTERM", { panesAlive: 3, agentsWorking: 2 })).toBe("owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: signal SIGTERM, panes alive 3, agents working 2");
  });

  it("gives the line of a start on the daemon.json of a daemon that ended without stopping, with both process ids and the time", () => {
    expect(endedLine(4242, AT, 4100)).toBe("owlery daemon 4242 started at 2026-11-26T09:30:00.000Z after daemon 4100 ended without stopping");
  });

  it("writes the stop's line once, with the counts read at the first stop", () => {
    const lines: string[] = [];
    let counts = { panesAlive: 1, agentsWorking: 1 };
    const record = stopRecord((line) => lines.push(line), () => counts, 4242, () => AT);
    record("idle");
    counts = { panesAlive: 0, agentsWorking: 0 };
    record("signal SIGTERM");
    expect(lines).toEqual(["owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: idle, panes alive 1, agents working 1"]);
  });

  it("writes the stop's line with `error` where the process says an error of the daemon's own code ends it, and listens to nothing that changes how it ends", () => {
    const lines: string[] = [];
    const record = stopRecord((line) => lines.push(line), () => ({ panesAlive: 2, agentsWorking: 1 }), 4242, () => AT);
    const stand = new EventEmitter();
    recordErrors(stand, record);
    stand.emit("uncaughtExceptionMonitor", new Error("broken"), "uncaughtException");
    expect(lines).toEqual(["owlery daemon 4242 stopped at 2026-11-26T09:30:00.000Z: error, panes alive 2, agents working 1"]);
    expect(stand.eventNames()).toEqual(["uncaughtExceptionMonitor"]);
  });

  it("writes nothing, and throws nothing, where the counts cannot be read, so a listener of the process's end never throws", () => {
    const lines: string[] = [];
    const record = stopRecord(
      (line) => lines.push(line),
      () => {
        throw new Error("the daemon is broken");
      },
      4242,
      () => AT,
    );
    expect(() => record("error")).not.toThrow();
    expect(lines).toEqual([]);
  });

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

describe("OutputBuffer", () => {
  it("keeps all of the output while it is within its size", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("ab\ncd");
    buffer.append("ef\n");
    expect(buffer.text()).toBe("ab\ncdef\n");
  });

  it("opens at the first character after a line break once it dropped old output, so at no escape sequence's middle", () => {
    const buffer = new OutputBuffer(16);
    buffer.append("one\r\n\u001b[31mtwo\u001b[0m\r\n");
    // The first piece is already over the size and loses its first line. The second puts the cut inside `\u001b[0m`, the colour sequence that closes the line `two`.
    buffer.append("three\r\nfour");
    expect(buffer.text()).toBe("three\r\nfour");
  });

  it("keeps a line whole where the cut falls at its start, between two pieces of output or inside one", () => {
    const between = new OutputBuffer(6);
    between.append("abc\n");
    between.append("def\ngh");
    expect(between.text()).toBe("def\ngh");
    const inside = new OutputBuffer(5);
    inside.append("abc\nde\nfg");
    expect(inside.text()).toBe("de\nfg");
  });

  it("counts what it keeps after it dropped a line's rest, so later output is cut at its size again", () => {
    const buffer = new OutputBuffer(8);
    buffer.append("abcdef\ngh\nij");
    buffer.append("klmnop");
    expect(buffer.text()).toBe("ijklmnop");
  });

  it("cuts at the count of characters where what it keeps holds no line break", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("abcdef");
    buffer.append("ghijkl");
    expect(buffer.text()).toBe("cdefghijkl");
  });

  it("drops the rest of a line that had no line break yet at the first line break that follows it", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("abcdef");
    buffer.append("ghijkl");
    buffer.append("\nmn");
    expect(buffer.text()).toBe("mn");
    // The pieces dropped before the line break's own are counted out as well.
    buffer.append("opqrstuv");
    expect(buffer.text()).toBe("mnopqrstuv");
  });

  it("keeps what the count of characters left where the first line break stands past the first 4,096 characters it keeps", () => {
    const buffer = new OutputBuffer(8000);
    buffer.append("a".repeat(8000));
    // 2,002 characters are over the size, so the line break is the 6,000th character kept, near the start of a long piece.
    buffer.append(`b\n${"c".repeat(2000)}`);
    expect(buffer.text()).toBe(`${"a".repeat(5998)}b\n${"c".repeat(2000)}`);
  });

  it("drops through a line break that is the 4,096th character it keeps, and nothing where it is the 4,097th", () => {
    const within = new OutputBuffer(5000);
    // One character is over the size in each buffer.
    within.append(`${"a".repeat(4096)}\n${"z".repeat(904)}`);
    expect(within.text()).toBe("z".repeat(904));
    const past = new OutputBuffer(5000);
    past.append(`${"a".repeat(4097)}\n${"z".repeat(903)}`);
    expect(past.text()).toBe(`${"a".repeat(4096)}\n${"z".repeat(903)}`);
  });

  it("holds nothing once it was emptied, and keeps what is printed afterwards under its size as before", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("ab\ncd");
    buffer.clear();
    expect(buffer.text()).toBe("");
    buffer.append("ef\n");
    expect(buffer.text()).toBe("ef\n");
    // The count starts again: ten characters fit, and the eleventh drops the first line.
    buffer.append("ghijklm");
    expect(buffer.text()).toBe("ef\nghijklm");
    buffer.append("\nn");
    expect(buffer.text()).toBe("ghijklm\nn");
  });

  it("drops its older output at once, from a line's start, where its size is made smaller, and keeps more of what is printed afterwards where it is made larger (scenario B2)", () => {
    const buffer = new OutputBuffer(12);
    buffer.append("ab\ncd\nefgh\n");
    buffer.setLimit(6);
    // Six characters open at "\nefgh\n", inside the line "cd", whose rest is dropped through its line break.
    expect(buffer.text()).toBe("efgh\n");
    buffer.setLimit(20);
    buffer.append("ijklmnopqrst");
    expect(buffer.text()).toBe("efgh\nijklmnopqrst");
    // A limit that holds what is kept drops nothing.
    buffer.setLimit(17);
    expect(buffer.text()).toBe("efgh\nijklmnopqrst");
  });

  /** What a buffer keeps of a text once it was emptied with its modes kept. */
  const modesOf = (text: string): string => {
    const buffer = new OutputBuffer(1000);
    buffer.append(text);
    buffer.clear(true);
    return buffer.text();
  };

  it("keeps a private mode that was set, first in what it holds once it was emptied with its modes kept, and keeps it again at the next such emptying", () => {
    const buffer = new OutputBuffer(1000);
    // The sequence arrived in two pieces.
    buffer.append("a line\r\n\u001b[?20");
    buffer.append("04hanother\r\n");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?2004h");
    buffer.append("later\r\n");
    expect(buffer.text()).toBe("\u001b[?2004hlater\r\n");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?2004h");
    // What it kept counts toward its size, as what is printed does: the thirteenth character drops the first line, and the sequence is in it.
    const small = new OutputBuffer(12);
    small.append("\u001b[?25l");
    small.clear(true);
    small.append("abcdef\n");
    expect(small.text()).toBe("");
  });

  it("keeps none of the modes where it is emptied without them", () => {
    const buffer = new OutputBuffer(1000);
    buffer.append("\u001b[?2004ha line\r\n");
    buffer.clear();
    expect(buffer.text()).toBe("");
  });

  it("keeps a mode that was set and later reset as reset", () => {
    expect(modesOf("\u001b[?2004hone\r\n\u001b[?2004ltwo\r\n")).toBe("\u001b[?2004l");
  });

  it("reads a mode's number as a number, so one written with a zero before it names the same mode", () => {
    expect(modesOf("\u001b[?025l\u001b[?25h")).toBe("\u001b[?25h");
  });

  it("keeps the sequence its output stopped inside after the modes, so what the program prints next completes it", () => {
    const buffer = new OutputBuffer(1000);
    buffer.append("a line\r\n\u001b[?1000h\u001b[?20");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?1000h\u001b[?20");
    buffer.append("04hrest\r\n");
    expect(buffer.text()).toBe("\u001b[?1000h\u001b[?2004hrest\r\n");
    // Emptied without its modes, it keeps no unfinished sequence either.
    buffer.append("\u001b[?20");
    buffer.clear();
    expect(buffer.text()).toBe("");
  });

  it.each([
    ["an escape with nothing after it", "\u001b"],
    ["an escape sequence that has only its intermediate character", "\u001b("],
    ["a CSI sequence that has its parameters and no final character", "\u001b[38;5;1"],
    ["an OSC string with no end", "\u001b]0;a ti"],
  ])("keeps %s where its output stopped there", (_kind, open) => {
    expect(modesOf(`one\r\n\u001b[1mtwo${open}`)).toBe(open);
  });

  it("keeps no sequence that ended before its output stopped: an OSC string ended by a bell, by its terminator, by a cancel or by a code from 80 to 9f, and a CSI sequence with its final character", () => {
    expect(modesOf("\u001b]0;a title\u0007")).toBe("");
    expect(modesOf("\u001b]0;a title\u0007one")).toBe("");
    expect(modesOf("\u001b]0;a title\u001b\\one")).toBe("");
    expect(modesOf("\u001b]0;a ti\u0018one")).toBe("");
    expect(modesOf("\u001b]0;a ti\u001aone")).toBe("");
    expect(modesOf("\u001b]0;a title\u009cone\r\n")).toBe("");
    expect(modesOf("\u001b]0;a ti\u0085one\r\n")).toBe("");
    expect(modesOf("\u001b[1m")).toBe("");
    expect(modesOf("\u001b(B")).toBe("");
  });

  it("keeps a mode that was only reset", () => {
    expect(modesOf("\u001b[?25lone\r\n")).toBe("\u001b[?25l");
  });

  it("keeps one sequence for each number of a sequence that names several modes", () => {
    expect(modesOf("\u001b[?1000;1006hone\r\n")).toBe("\u001b[?1000h\u001b[?1006h");
  });

  it("keeps the modes in the order of the last sequence that named each", () => {
    expect(modesOf("\u001b[?25l\u001b[?2004h\u001b[?1000h\u001b[?25h\u001b[?2004l")).toBe("\u001b[?1000h\u001b[?25h\u001b[?2004l");
  });

  it("keeps no mode set before the last full reset, and each set after it", () => {
    expect(modesOf("\u001b[?1000h\u001bc\u001b[?1004h\u001bcone\u001b[?2004h\u001b[?25l")).toBe("\u001b[?2004h\u001b[?25l");
  });

  it("keeps no sequence that is no private mode sequence: a mode that is not private, and a request for a mode's state", () => {
    expect(modesOf("\u001b[4h\u001b[?25$p\u001b[?2004h")).toBe("\u001b[?2004h");
  });

  it("holds nothing once it was emptied with its modes kept where it held no private mode sequence", () => {
    expect(modesOf("one\r\n\u001b[1mtwo\u001b[0m\r\n")).toBe("");
  });
});

describe("discovery", () => {
  it("writes the port and token to a file the user alone can read, and reads them back", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    const file = writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99 });
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99 });
  });

  it("throws where the rename fails, and removes the partial file it wrote", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    // A folder stands where the file goes, so the partial file is written and its rename refused.
    mkdirSync(join(dir, "daemon.json"));
    expect(() => writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99 })).toThrow(/rename/);
    expect(readdirSync(dir)).toEqual(["daemon.json"]);
    expect(statSync(join(dir, "daemon.json")).isDirectory()).toBe(true);
  });

  it("reads nothing where no daemon has written", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    expect(readDiscovery(dir)).toBeUndefined();
  });

  it("reads back the build a daemon wrote, and reads a file that holds none, or no text there, as one without a build", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99, build: "0a1b" });
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99, build: "0a1b" });
    // What a daemon that could not read its own script writes.
    writeDiscovery(dir, { port: 4321, token: TOKEN, pid: 99, build: undefined });
    expect(JSON.parse(readFileSync(join(dir, "daemon.json"), "utf8"))).toEqual({ port: 4321, token: TOKEN, pid: 99 });
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99 });
    writeFileSync(join(dir, "daemon.json"), JSON.stringify({ port: 4321, token: TOKEN, pid: 99, build: 7 }));
    expect(readDiscovery(dir)).toEqual({ port: 4321, token: TOKEN, pid: 99 });
  });

  it("names a build by the SHA-256 of the bytes of the daemon's script, and gives nothing where the script cannot be read", () => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-discovery-"));
    cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
    writeFileSync(join(dir, "daemon.js"), "abc");
    expect(buildOf(join(dir, "daemon.js"))).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(buildOf(join(dir, "no-such.js"))).toBeUndefined();
    // A folder stands where the script would.
    expect(buildOf(dir)).toBeUndefined();
  });
});
