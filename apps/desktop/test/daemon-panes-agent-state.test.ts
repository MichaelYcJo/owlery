// layer: pty
// The state of a pane's agent as the inbox lists it
// (`src/daemon/daemon-panes.ts`): the state its events give, the question
// it asks, the waiting a silent pane is called, and the interruption its
// session log tells. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent. The other cases of the group
// "the inbox" stand in `daemon-inbox.test.ts` and
// `daemon-reads-branches.test.ts`.
import { appendFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lines, REPLY_ESC, replay, SECOND_PROMPT, sessionLog, TOOL_ESC } from "./interrupted-turn";
import { type ServerMessage } from "../src/shared/protocol";
import { NO_STATE, NO_MARKS, cleanups, daemon, client, daemonWithWorkItem, logged, paneWorkWorld } from "./daemon-run";
import { world } from "./worlds";
import { START, repository, inboxes, stateOf } from "./daemon-inbox-cases";
import { pause } from "./waits";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("the inbox", () => {
  it("offers in `ready` the kinds of pane it was given, each with its label, whether it reports state and whether it continues", async () => {
    const paneKinds = [{ kind: "shell" as const, label: "A shell", reportsState: false, continues: true }];
    const { url } = await daemon({ paneKinds });
    expect((await (await client(url)).message("ready")).paneKinds).toEqual(paneKinds);
  });

  it("tells a session's state as its agent's events arrive: working, then waiting, then finished", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Watched", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    expect(session.state).toBeNull();
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    d.agentEvent(session.id, "PermissionRequest", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    d.agentEvent(session.id, "Stop", {});
    const last = await c.message("inbox", (m) => stateOf(m, session.id) === "finished");
    expect(last.sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, accountId: 0, signsIn: null, ...NO_MARKS, state: "finished", stateSince: expect.any(Number), stateText: null, stateTool: null, stateQuestions: null }]);
    // The line takes the state of the pane that finished its turn, from the pane's time (`line-state.ts#lineState`).
    expect(last.workItems).toEqual([{ ...workItem, state: { is: "finished", why: "pane", since: last.sessions[0]?.stateSince } }]);
  });

  it("sends an inbox when the state changes, and none for an event that leaves it as it was", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "UserPromptSubmit", {});
    d.agentEvent(session.id, "PreToolUse", { tool_name: "Bash" });
    d.agentEvent(session.id, "PostToolUse", { tool_name: "Bash" });
    d.agentEvent(session.id, "Stop", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "finished");
    // One for the pane's start, one for working, one for finished.
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "working", "finished"]);
    // The events themselves still reach the client, each one.
    expect(c.messages.flatMap((m) => (m.type === "agent" ? [m.event] : []))).toEqual(["prompt", "tool-start", "tool-end", "turn-end"]);
  });

  it("keeps a pane of a kind that reports no state at none, whatever arrives under its id", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const shell = (await c.message("started", (m) => m.requestId === 1)).session;
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    const agent = (await c.message("started", (m) => m.requestId === 2)).session;
    d.agentEvent(shell.id, "UserPromptSubmit", {});
    d.agentEvent(agent.id, "UserPromptSubmit", {});
    const inbox = await c.message("inbox", (m) => stateOf(m, agent.id) === "working");
    expect(stateOf(inbox, shell.id)).toBeNull();
  });

  it("lists a session that waits as waiting to a client that connects later", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "Notification", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    c.socket.close();
    const later = await client(url);
    expect((await later.message("ready")).sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: expect.any(Number), stateText: null, stateTool: null, stateQuestions: null }]);
  });

  it("carries with a session's state the time it began, and the tool or the text the event that began it carried, until the state changes", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { now: () => clock });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    expect(session).toEqual({ id: session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE });
    /** The session as a client that says hello now is given it. */
    const listed = async () => (await (await client(url)).message("ready")).sessions[0];
    d.agentEvent(session.id, "PermissionRequest", { tool_name: "Bash", tool_input: { command: "ls" } });
    const waiting = { ...session, state: "waiting", stateSince: 100, stateText: null, stateTool: "Bash" };
    expect(await listed()).toEqual(waiting);
    // The inbox that tells of the state carries the same.
    expect((await c.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([waiting]);
    clock = 200;
    d.agentEvent(session.id, "Stop", { last_assistant_message: "The form is in src/form.ts." });
    expect(await listed()).toEqual({ ...session, state: "finished", stateSince: 200, stateText: "The form is in src/form.ts.", stateTool: null });
    clock = 300;
    d.agentEvent(session.id, "UserPromptSubmit", { prompt: "Go on." });
    expect(await listed()).toEqual({ ...session, state: "working", stateSince: 300, stateText: null, stateTool: null });
    clock = 400;
    d.agentEvent(session.id, "Notification", { message: "The agent is waiting for your input" });
    expect(await listed()).toEqual({ ...session, state: "waiting", stateSince: 400, stateText: "The agent is waiting for your input", stateTool: null });
    clock = 500;
    d.agentEvent(session.id, "SessionStart", {});
    expect(await listed()).toEqual({ ...session, ...NO_STATE });
  });

  it("lists a Claude Code session whose turn ended on an API error as waiting with the error's text, from the event as the hooks reference gives it, and as working again from the next prompt", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { now: () => clock });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const { payload } = JSON.parse(readFileSync(join(__dirname, "fixtures", "claude-stop-failure.json"), "utf8")) as { payload: { hook_event_name: string; last_assistant_message: string } };
    d.agentEvent(session.id, "UserPromptSubmit", { prompt: "Go on." });
    clock = 200;
    d.agentEvent(session.id, payload.hook_event_name, payload);
    const waiting = { ...session, state: "waiting", stateSince: 200, stateText: "API Error: Rate limit reached", stateTool: null, stateQuestions: null };
    expect((await c.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([waiting]);
    expect((await (await client(url)).message("ready")).sessions).toEqual([waiting]);
    clock = 300;
    d.agentEvent(session.id, "UserPromptSubmit", { prompt: "Try again." });
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, state: "working", stateSince: 300, stateText: null, stateTool: null, stateQuestions: null }]);
  });

  it("leaves a working Claude Code session working at the API error of one of its subagents, whose hook input names the subagent's agent_id", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "UserPromptSubmit", {});
    d.agentEvent(session.id, "StopFailure", { agent_id: "a1b2", error: "rate_limit", last_assistant_message: "API Error: Rate limit reached" });
    // A wait that measures time on purpose: a `turn-failed` for an event that names a subagent would have been told within it.
    await pause(100, "no turn-failed for a subagent");
    expect(c.messages.filter((m) => m.type === "agent" && m.event === "turn-failed")).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions[0]).toMatchObject({ state: "working", stateText: null });
  });

  it("reads no session log of a pane whose turn ended on an API error: an interruption entry the log gains afterwards tells nobody", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(session.id, "UserPromptSubmit", { transcript_path: log });
    // A wait that measures time on purpose: the watch is given time to begin within it, as in the case of an interrupted reply, so an entry it read would be told.
    await pause(60, "the watch's start");
    d.agentEvent(session.id, "StopFailure", { transcript_path: log, last_assistant_message: "API Error: Rate limit reached" });
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    // A wait that measures time on purpose: an interruption read from the log would have been told within it.
    await pause(300, "no interruption told");
    expect(interruptions(c)).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions[0]).toMatchObject({ state: "waiting", stateText: "API Error: Rate limit reached" });
  });

  it("keeps 2000 characters of a state's text, and cuts inside no character", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const text = async () => (await (await client(url)).message("ready")).sessions[0]?.stateText;
    d.agentEvent(session.id, "Stop", { last_assistant_message: "x".repeat(2000) });
    expect(await text()).toBe("x".repeat(2000));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    d.agentEvent(session.id, "Stop", { last_assistant_message: `${"x".repeat(2000)}y` });
    expect(await text()).toBe("x".repeat(2000));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    // An owl is two characters of a text, and the cut would fall between them.
    d.agentEvent(session.id, "Stop", { last_assistant_message: `${"x".repeat(1999)}\u{1F989} and more` });
    expect(await text()).toBe("x".repeat(1999));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    d.agentEvent(session.id, "Stop", { last_assistant_message: `${"x".repeat(1998)}\u{1F989} and more` });
    expect(await text()).toBe(`${"x".repeat(1998)}\u{1F989}`);
  });

  it("keeps what the event that began a state said: a later event that leaves the state as it was changes neither its time, its text nor its tool", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const listed = async () => (await (await client(url)).message("ready")).sessions[0];
    d.agentEvent(session.id, "PermissionRequest", { tool_name: "Bash" });
    clock = 200;
    d.agentEvent(session.id, "Notification", { message: "The agent needs your permission to use Bash" });
    expect(await listed()).toEqual({ ...session, state: "waiting", stateSince: 100, stateText: null, stateTool: "Bash" });
    clock = 300;
    d.agentEvent(session.id, "UserPromptSubmit", {});
    clock = 400;
    d.agentEvent(session.id, "PreToolUse", { tool_name: "Read" });
    expect(await listed()).toEqual({ ...session, state: "working", stateSince: 300, stateText: null, stateTool: null });
    // One inbox for the pane's start and one per state.
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "waiting", "working"]);
  });

  /** A call of Claude Code's question tool, with one question and its two options. */
  const ASKING = { tool_name: "AskUserQuestion", tool_input: { questions: [{ question: "Which library formats the dates?", header: "Dates", multiSelect: false, options: [{ label: "date-fns", description: "Small functions." }, { label: "dayjs", description: "One object." }] }] } };
  const ASKED = [{ asks: "Which library formats the dates?", options: [{ label: "date-fns", implies: "Small functions." }, { label: "dayjs", implies: "One object." }], multiple: false }];

  it("lists a session whose agent asks a question as waiting from the call that asks, with the question as its text and its questions, and keeps them through the events that follow until the call ends", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const listed = async () => (await (await client(url)).message("ready")).sessions[0];
    d.agentEvent(session.id, "UserPromptSubmit", {});
    clock = 200;
    d.agentEvent(session.id, "PreToolUse", ASKING);
    const waiting = { ...session, state: "waiting", stateSince: 200, stateText: "Which library formats the dates?", stateTool: null, stateQuestions: ASKED };
    expect(await listed()).toEqual(waiting);
    expect((await c.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([waiting]);
    clock = 300;
    d.agentEvent(session.id, "PermissionRequest", ASKING);
    clock = 400;
    d.agentEvent(session.id, "Notification", { message: "Claude needs your permission to use AskUserQuestion" });
    expect(await listed()).toEqual(waiting);
    clock = 500;
    d.agentEvent(session.id, "PostToolUse", { tool_name: "AskUserQuestion", tool_input: ASKING.tool_input });
    expect(await listed()).toEqual({ ...session, state: "working", stateSince: 500, stateText: null, stateTool: null, stateQuestions: null });
    clock = 600;
    d.agentEvent(session.id, "PreToolUse", { tool_name: "Bash", tool_input: { command: "ls" } });
    expect(await listed()).toEqual({ ...session, state: "working", stateSince: 500, stateText: null, stateTool: null, stateQuestions: null });
    // One inbox for the pane's start and one per state.
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "working", "waiting", "working"]);
  });

  it("keeps 2000 characters of a question's text, of an option's label and of what it implies", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const long = (letter: string) => `${letter.repeat(2000)}and more`;
    d.agentEvent(session.id, "PreToolUse", { tool_name: "AskUserQuestion", tool_input: { questions: [{ question: long("q"), options: [{ label: long("l"), description: long("d") }] }] } });
    const listed = (await (await client(url)).message("ready")).sessions[0];
    expect(listed?.stateText).toBe("q".repeat(2000));
    expect(listed?.stateQuestions).toEqual([{ asks: "q".repeat(2000), options: [{ label: "l".repeat(2000), implies: "d".repeat(2000) }], multiple: false }]);
  });

  /** A pane whose process prints nothing and stays alive, as a CLI that asks a question before its session starts sends no event. */
  const SILENT = { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) };

  it("lists a pane that sent no event in the time after its start as waiting, from the clock's value then and with no text and no tool, and tells every client once", async () => {
    let clock = 100;
    const { url } = await daemonWithWorkItem(paneWork, { ...SILENT, silentStartMs: 60, now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    expect(session).toEqual({ id: session.id, kind: "claude", alive: true, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, ...NO_STATE });
    // The time is the one the silence was called at, and not the pane's start.
    clock = 700;
    const waiting = { ...session, state: "waiting", stateSince: 700, stateText: null, stateTool: null };
    for (const each of [c, bystander]) expect((await each.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([waiting]);
    // A wait that measures time on purpose: a second inbox for the silence would have come within it.
    await pause(200, "no second inbox for the silence");
    // One inbox for the pane's start and one for the silence.
    for (const each of [c, bystander]) expect(inboxes(each).map((m) => stateOf(m, session.id))).toEqual([null, "waiting"]);
    expect((await (await client(url)).message("ready")).sessions).toEqual([waiting]);
  });

  it.each(["SessionStart", "SubagentStop"])("never calls a pane waiting by silence once an event arrived under its id: %s, though it leaves no state", async (hook) => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { ...SILENT, silentStartMs: 200, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, hook, {});
    // A wait that measures time on purpose: the silent start passes within it, and a pane that had an event is never called waiting.
    await pause(450, "the silent start");
    expect((await (await client(url)).message("ready")).sessions).toEqual([session]);
    // The one inbox is the pane's start.
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null]);
  });

  it("takes the waiting of a silent pane away at its session's start, and gives a prompt after it working with the prompt's time", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { ...SILENT, silentStartMs: 60, now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    const listed = async () => (await (await client(url)).message("ready")).sessions[0];
    clock = 200;
    d.agentEvent(session.id, "SessionStart", {});
    expect(await listed()).toEqual({ ...session, ...NO_STATE });
    clock = 300;
    d.agentEvent(session.id, "UserPromptSubmit", { prompt: "Go on." });
    expect(await listed()).toEqual({ ...session, state: "working", stateSince: 300, stateText: null, stateTool: null });
    // A wait that measures time on purpose: an inbox beyond these four would have come within it.
    await pause(200, "no fifth inbox");
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "waiting", null, "working"]);
  });

  it("keeps the time of the silence, and neither a text nor a tool, where an event that maps to waiting arrives while the pane waits by silence", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { ...SILENT, silentStartMs: 60, now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    clock = 200;
    d.agentEvent(session.id, "PermissionRequest", { tool_name: "Bash" });
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, state: "waiting", stateSince: 100, stateText: null, stateTool: null }]);
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "waiting"]);
  });

  it("keeps a silent pane of a kind that reports no state at none, and sends no inbox for its silence", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { ...SILENT, silentStartMs: 60, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    // A wait that measures time on purpose: the silent start passes within it, and a pane of a kind that reports no state stays at none.
    await pause(300, "the silent start");
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, ...NO_STATE }]);
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null]);
  });

  it("never calls a pane waiting whose process exited before the time passed", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), silentStartMs: 300, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("exit");
    // A wait that measures time on purpose: the silent start passes within it, and a pane whose process exited is never called waiting.
    await pause(550, "the silent start");
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, alive: false }]);
    // One inbox for the pane's start and one for its end.
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, null]);
  });

  it("sends nothing for the silence of a pane a client closed before the time passed", async () => {
    // The pane's shell ignores the signal a close sends, so its end does not come before the time passes.
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; sleep 1"], env: {} }), silentStartMs: 200, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    c.send({ type: "close", id: session.id });
    await c.message("inbox", (m) => m.sessions.length === 0);
    // A wait that measures time on purpose: an inbox for the silence of the closed pane would have come within it.
    await pause(450, "no inbox for the closed pane's silence");
    // One inbox for the pane's start and one for its close, which lists no pane.
    expect(inboxes(c).map((m) => m.sessions.map((s) => s.state))).toEqual([[null], []]);
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  it("calls no pane waiting after the daemon closed, though the pane's process outlives the close", async () => {
    let read = 0;
    // The shell ignores the signal here too.
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; sleep 1"], env: {} }), silentStartMs: 150, now: () => ++read });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    await c.message("started");
    await d.close();
    const before = read;
    // A wait that measures time on purpose: a silence called after the close would have read the clock within it.
    await pause(400, "no silence after the close");
    // A silence that is called reads the clock for the state's time.
    expect(read).toBe(before);
  });

  /** What a session the person interrupted is listed with, beside its time. */
  const INTERRUPTED = { state: "waiting", stateText: "The turn was interrupted, and the agent waits for what to do next.", stateTool: null, stateQuestions: null };

  const interruptions = (c: { messages: ServerMessage[] }) => c.messages.filter((m) => m.type === "agent" && m.event === "interrupted");

  it("lists a Claude Code session whose tool call the person interrupted as waiting, from the entry its session log gained, and tells every client of the interruption", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const log = sessionLog(cleanups);
    // The log as it stood when the person sent the prompt that asks for the Bash call.
    writeFileSync(log, lines(0, SECOND_PROMPT));
    await replay(d, session.id, log, SECOND_PROMPT, TOOL_ESC);
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, state: "working", stateSince: 100, stateText: null, stateTool: null, stateQuestions: null }]);
    clock = 200;
    // The Esc's batch, and what the recording shows after it: a batch at the session's end, and its `SessionEnd`, to which Owlery does not listen.
    await replay(d, session.id, log, TOOL_ESC, Infinity);
    const waiting = { ...session, ...INTERRUPTED, stateSince: 200 };
    for (const each of [c, bystander]) {
      expect((await each.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([waiting]);
      expect(interruptions(each)).toEqual([{ type: "agent", id: session.id, event: "interrupted", tool: null, at: expect.any(Number) }]);
    }
    // The session waits now, so its log is no longer read: the same entry again tells nobody of a second interruption.
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    // A wait that measures time on purpose: the same entry again, within it, tells nobody of a second interruption.
    await pause(200, "no second interruption told");
    expect(interruptions(c)).toHaveLength(1);
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "working", "waiting"]);
  });

  it("lists a Claude Code session whose reply the person interrupted as waiting, though its session log did not stand yet when the prompt arrived", async () => {
    const { daemon: d, url } = await daemonWithWorkItem(paneWork);
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const log = sessionLog(cleanups);
    await replay(d, session.id, log, 0, REPLY_ESC);
    expect((await (await client(url)).message("ready")).sessions[0]?.state).toBe("working");
    await replay(d, session.id, log, REPLY_ESC, SECOND_PROMPT);
    expect((await c.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([{ ...session, ...INTERRUPTED, stateSince: expect.any(Number) }]);
    expect(interruptions(c)).toHaveLength(1);
  });

  it("keeps an interrupted session waiting, from the interruption's time and with its text, at the end or the failure of a tool that arrives later, and lists it working from the next prompt as before", async () => {
    let clock = 100;
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { now: () => clock, readyWaitMs: 5000 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const listed = async () => (await (await client(url)).message("ready")).sessions[0];
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    await replay(d, session.id, log, SECOND_PROMPT, TOOL_ESC);
    // The Esc's batch, and before the daemon reads it the end of the call the Esc stopped, as a command that ran when the Esc came may send it.
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    d.agentEvent(session.id, "PostToolUseFailure", { tool_name: "Bash", transcript_path: log });
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    clock = 200;
    d.agentEvent(session.id, "PostToolUse", { tool_name: "Bash", transcript_path: log });
    d.agentEvent(session.id, "PostToolUseFailure", { tool_name: "Bash", transcript_path: log });
    expect(await listed()).toEqual({ ...session, ...INTERRUPTED, stateSince: 100 });
    clock = 300;
    d.agentEvent(session.id, "UserPromptSubmit", { transcript_path: log });
    d.agentEvent(session.id, "PreToolUse", { tool_name: "Bash", transcript_path: log });
    d.agentEvent(session.id, "PostToolUse", { tool_name: "Bash", transcript_path: log });
    expect(await listed()).toEqual({ ...session, state: "working", stateSince: 300, stateText: null, stateTool: null, stateQuestions: null });
    // One inbox for the pane's start and one per state.
    expect(inboxes(c).map((m) => stateOf(m, session.id))).toEqual([null, "working", "waiting", "working"]);
  });

  it("leaves a session working where its session log never stands or is removed while it is read, throws nothing, says so once a pane in its log, and finishes the session at its turn's end", async () => {
    const said = logged();
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { sessionLogWaitMs: 100 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const never = (await c.message("started", (m) => m.requestId === 1)).session;
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    const removed = (await c.message("started", (m) => m.requestId === 2)).session;
    const missing = sessionLog(cleanups);
    d.agentEvent(never.id, "UserPromptSubmit", { transcript_path: missing });
    // A wait that measures time on purpose: the watch looks within it for a log that does not stand.
    await pause(300, "the watch's look for a missing log");
    d.agentEvent(never.id, "PreToolUse", { tool_name: "Bash", transcript_path: missing });
    // A wait that measures time on purpose: the watch looks within it for the log again, at the next working event.
    await pause(300, "the watch's second look");
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(removed.id, "UserPromptSubmit", { transcript_path: log });
    // A wait that measures time on purpose: the watch is armed within it, at the next turn of the loop, so the removal that follows comes after it is armed: a removal before it is reported to nobody.
    await pause(60, "the watch armed");
    rmSync(log);
    // A wait that measures time on purpose: the watch meets the removed log within it.
    await pause(300, "the watch's meeting of the removed log");
    const listed = (await (await client(url)).message("ready")).sessions;
    expect(listed.map(({ state }) => state)).toEqual(["working", "working"]);
    expect(said.filter((line) => line.includes("session log"))).toEqual([`the session log of pane ${String(never.id)} is not read, so its state is what its hook events say: ${missing} did not stand within 100 ms`, expect.stringMatching(new RegExp(`^the session log of pane ${String(removed.id)} is not read, so its state is what its hook events say: ENOENT`))]);
    for (const { id } of [never, removed]) d.agentEvent(id, "Stop", {});
    expect((await (await client(url)).message("ready")).sessions.map(({ state }) => state)).toEqual(["finished", "finished"]);
    expect(interruptions(c)).toEqual([]);
  });

  it("watches a session log again at the next working event that names it, where the last watch of it gave up because it did not stand", async () => {
    logged();
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { sessionLogWaitMs: 100 });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const log = sessionLog(cleanups);
    d.agentEvent(session.id, "UserPromptSubmit", { transcript_path: log });
    // A wait that measures time on purpose: the watch looks for the log within it, before the log stands.
    await pause(300, "the watch's look before the log stands");
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(session.id, "PreToolUse", { tool_name: "Bash", transcript_path: log });
    // A wait that measures time on purpose: the watch reads the log's first entries within it, before the interruption is written.
    await pause(60, "the watch's read of the first entries");
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    expect((await c.message("inbox", (m) => stateOf(m, session.id) === "waiting")).sessions).toEqual([{ ...session, ...INTERRUPTED, stateSince: expect.any(Number) }]);
  });

  it("reads no session log of a pane that is not working: one whose turn finished, one that was closed and one whose process exited, each while it worked", async () => {
    // The shell ignores the signal a close sends, so the closed pane's process outlives its close, and ends at a line.
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; read line; exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const panes = [];
    for (const requestId of [1, 2, 3]) {
      c.send({ ...START, kind: "claude", requestId, workItemId: 1 });
      panes.push({ id: (await c.message("started", (m) => m.requestId === requestId)).session.id, log: sessionLog(cleanups) });
    }
    const [finished, closed, exited] = panes as [(typeof panes)[number], (typeof panes)[number], (typeof panes)[number]];
    for (const { id, log } of panes) {
      writeFileSync(log, lines(0, SECOND_PROMPT));
      d.agentEvent(id, "UserPromptSubmit", { transcript_path: log });
    }
    d.agentEvent(finished.id, "Stop", { transcript_path: finished.log });
    c.send({ type: "close", id: closed.id });
    c.send({ type: "input", id: exited.id, data: "go\n" });
    await c.message("exit", (m) => m.id === exited.id);
    for (const { log } of panes) appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    // A wait that measures time on purpose: an interruption read from the log of a pane that is not working would have been told within it.
    await pause(300, "no interruption told for an idle pane");
    expect(interruptions(c)).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions.map(({ id, state }) => [id, state])).toEqual([
      [finished.id, "finished"],
      [exited.id, "working"],
    ]);
  });

  it("reads no session log after the daemon closed, though a working pane's process outlives the close", async () => {
    let read = 0;
    // The shell ignores the signal a close sends.
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; sleep 1"], env: {} }), now: () => ++read });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(session.id, "UserPromptSubmit", { transcript_path: log });
    // A wait that measures time on purpose: the watch is armed within it, before the daemon closes.
    await pause(60, "the watch armed before the close");
    await d.close();
    const before = read;
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    // A wait that measures time on purpose: an interruption read after the close would have read the clock within it.
    await pause(300, "no interruption after the close");
    // An interruption that is read reads the clock for the state's time.
    expect(read).toBe(before);
  });
});
