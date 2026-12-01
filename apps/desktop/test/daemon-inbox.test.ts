// layer: pty
// What the daemon reads of its work items and sends to its clients: the inbox,
// the decisions and the questions of a work item, what its records say of its
// chain and of its inspection, the stage a pane tells, and the last look. Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { RECORD_FILE, routeRows, withApplied, withBatchQuestion, withCarried, withDecision, withModels, withQuestion, withReversal } from "../src/daemon/decision-record";
import type { ModelChoice, StageName } from "../src/shared/stage-models";
import { lines, REPLY_ESC, replay, SECOND_PROMPT, sessionLog, TOOL_ESC } from "./interrupted-turn";
import { type PaneStage, type ServerMessage, type WorkItem } from "../src/shared/protocol";
import { branchedWorktree, branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { client as chainClient, commitAll, commitInspection, NOW, roundRecord, standing, TODAY, write } from "./chain-run";
import { dayOf, judgedRoutingText, modelQuestions, routeQuestion, routingText, takenWorkSays } from "../src/daemon/chain";
import { issueRecordText } from "../src/daemon/issue-record";
import { BROAD_GATE_NAME } from "../src/daemon/machine-turns";
import { TOKEN, NO_STATE, NO_MARKS, NOTHING_NEW, UNSET, NO_RECORD, NOTHING_RECORDED, cleanups, daemon, client, watchedGit, heldGit, READ_OF_THE_BRANCHES, clone, runFolderWithWorkItem, daemonWithoutBranch, daemonAtBase, branchedByRename, daemonWithWorkItem, NONE_RUNNING, PROOFER, silent, withWorkItems, settled, withDirectory, recordIn, bytesIn, logged, itemOf, paneWorkWorld, noBranchWorld, handedOver } from "./daemon-run";
import { world } from "./worlds";
import { standIn } from "./stand-ins";
import { MARKER } from "../src/daemon/records-place";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);
/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());
/** The world of `daemonWithoutBranch` for the case whose work item's name holds no letter. */
const oddTitle = world(() => noBranchWorld("?!"));

describe("the inbox", () => {
  type Inbox = Extract<ServerMessage, { type: "inbox" }>;
  const START = { type: "start", cols: 80, rows: 24 };
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  /** Commits a new file in a worktree, on the branch it has checked out. */
  function commit(folder: string, file: string): void {
    writeFileSync(join(folder, file), `${file}\n`);
    git(folder, "add", file);
    git(folder, "commit", "--quiet", "-m", `add ${file}`);
  }

  /**
   * The inboxes a client was sent, in order. A case that compares the whole list, and whose daemon lists a work item
   * at a hello, gives the daemon a hello that waits for the first read of the commits (`readyWaitMs`): where that read
   * outlasts the default wait, `ready` goes out first and the read's counts follow in an inbox the list does not expect.
   */
  const inboxes = (c: { messages: ServerMessage[] }): Inbox[] => c.messages.filter((m): m is Inbox => m.type === "inbox");
  const stateOf = (m: Inbox, id: number) => m.sessions.find((s) => s.id === id)?.state;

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
    expect(last.workItems).toEqual([workItem]);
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
    await pause(100);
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
    await pause(60);
    d.agentEvent(session.id, "StopFailure", { transcript_path: log, last_assistant_message: "API Error: Rate limit reached" });
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    // A wait that measures time on purpose: an interruption read from the log would have been told within it.
    await pause(300);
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
    await pause(200);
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
    await pause(450);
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
    await pause(200);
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
    await pause(300);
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
    await pause(550);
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
    await pause(450);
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
    await pause(400);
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
    await pause(200);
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
    await pause(300);
    d.agentEvent(never.id, "PreToolUse", { tool_name: "Bash", transcript_path: missing });
    // A wait that measures time on purpose: the watch looks within it for the log again, at the next working event.
    await pause(300);
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(removed.id, "UserPromptSubmit", { transcript_path: log });
    // A wait that measures time on purpose: the watch is armed within it, at the next turn of the loop, so the removal that follows comes after it is armed: a removal before it is reported to nobody.
    await pause(60);
    rmSync(log);
    // A wait that measures time on purpose: the watch meets the removed log within it.
    await pause(300);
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
    await pause(300);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(session.id, "PreToolUse", { tool_name: "Bash", transcript_path: log });
    // A wait that measures time on purpose: the watch reads the log's first entries within it, before the interruption is written.
    await pause(60);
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
    await pause(300);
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
    await pause(60);
    await d.close();
    const before = read;
    appendFileSync(log, lines(TOOL_ESC, TOOL_ESC + 1));
    // A wait that measures time on purpose: an interruption read after the close would have read the clock within it.
    await pause(300);
    // An interruption that is read reads the clock for the state's time.
    expect(read).toBe(before);
  });

  it("tells every client of a work item one of them creates, of a pane one starts, and of a state that changes", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root });
    const one = await client(url);
    await one.message("ready");
    const two = await client(url);
    await two.message("ready");
    one.send({ type: "createWorkItem", requestId: 1, repo, title: "Heard by both", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await one.message("workItemCreated");
    for (const c of [one, two]) {
      const inbox = await c.message("inbox");
      expect(inbox.workItems).toEqual([workItem]);
      expect(inbox.sessions).toEqual([session]);
    }
    two.send({ ...START, kind: "shell", requestId: 2, workItemId: workItem.id });
    const second = (await two.message("started")).session;
    for (const c of [one, two]) await c.message("inbox", (m) => m.sessions.some((s) => s.id === second.id));
    d.agentEvent(session.id, "UserPromptSubmit", {});
    for (const c of [one, two]) await c.message("inbox", (m) => stateOf(m, session.id) === "working");
  });

  it("answers the client that asked before it sends the inbox that holds what was asked", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Answered first", kind: "shell", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    c.send({ ...START, kind: "shell", requestId: 2, workItemId: 1 });
    await c.message("inbox", (m) => m.sessions.length === 2);
    const order = c.messages.flatMap((m) => (m.type === "workItemCreated" || m.type === "started" || m.type === "inbox" ? [m.type] : []));
    expect(order).toEqual(["workItemCreated", "inbox", "started", "inbox"]);
  });

  it("lists a session that has exited as not alive, with the state it last had, and tells every client", async () => {
    // The pane ends when its input closes or a line arrives, so the case decides when.
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    d.agentEvent(session.id, "PermissionRequest", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    c.send({ type: "input", id: session.id, data: "go\n" });
    const ended = { id: session.id, kind: "claude", alive: false, workItemId: 1, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: expect.any(Number), stateText: null, stateTool: null, stateQuestions: null };
    for (const each of [c, bystander]) expect((await each.message("inbox", (m) => m.sessions[0]?.alive === false)).sessions).toEqual([ended]);
  });

  it("closes a pane: its process ends, and the session is in no later list", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", 'echo "pid=$$."; sleep 30'], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const kept = (await c.message("started", (m) => m.requestId === 1)).session;
    c.send({ ...START, kind: "shell", requestId: 2, workItemId: 1 });
    const closed = (await c.message("started", (m) => m.requestId === 2)).session;
    const pid = await c.until(() => {
      const printed = c.messages.flatMap((m) => (m.type === "output" && m.id === closed.id ? [m.data] : [])).join("");
      const found = /pid=(\d+)\./.exec(printed);
      return found ? Number(found[1]) : undefined;
    });
    expect(() => process.kill(pid, 0)).not.toThrow();

    bystander.send({ type: "close", id: closed.id });
    for (const each of [c, bystander]) {
      const inbox = await each.message("inbox", (m) => !m.sessions.some((s) => s.id === closed.id));
      expect(inbox.sessions).toEqual([kept]);
    }
    await c.until(() => {
      try {
        process.kill(pid, 0);
        return undefined;
      } catch {
        return true;
      }
    });
    expect((await (await client(url)).message("ready")).sessions).toEqual([kept]);
    // A wait that measures time on purpose: the pane is gone from the lists, so nothing says later that it ended: no `exit` within it, and no exit line in its output.
    await pause(200);
    expect(c.messages.filter((m) => m.type === "exit")).toEqual([]);
    expect(c.messages.filter((m) => m.type === "output" && m.data.includes("process exited"))).toEqual([]);
    expect(inboxes(c).at(-1)?.sessions).toEqual([kept]);
  });

  it("closes a pane whose process has already ended, taking it off the lists", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started");
    await c.message("exit");
    c.send({ type: "close", id: session.id });
    await c.until(() => (inboxes(c).at(-1)?.sessions.length === 0 ? true : undefined));
    expect((await (await client(url)).message("ready")).sessions).toEqual([]);
  });

  /** The daemon's answer to the request `requestId`, `done` or `error`. */
  const answerTo = (c: { messages: ServerMessage[]; until: <T>(found: () => T | undefined) => Promise<T> }, requestId: number) => c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));

  it("names and colours a pane's tab at `setPane`, answering `done` before the inbox that carries both to every client, leaves a field the message does not hold as it is, and keeps both through the end of the pane's process and in a later client's `ready`", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    expect(session).toMatchObject(NO_MARKS);
    const marked = (m: Inbox) => m.sessions.find((s) => s.id === session.id);

    c.send({ type: "setPane", requestId: 2, id: session.id, name: "build", colour: "blue" });
    expect(await answerTo(c, 2)).toEqual({ type: "done", requestId: 2 });
    const carried = await c.message("inbox", (m) => marked(m)?.name === "build");
    expect(c.messages.indexOf(carried)).toBeGreaterThan(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2));
    expect(marked(carried)).toEqual({ ...session, name: "build", colour: "blue" });
    expect(marked(await bystander.message("inbox", (m) => marked(m)?.name === "build"))).toEqual({ ...session, name: "build", colour: "blue" });

    // A message that holds the colour alone leaves the name, and one that holds the name alone leaves the colour.
    c.send({ type: "setPane", requestId: 3, id: session.id, colour: "pink" });
    expect(await answerTo(c, 3)).toEqual({ type: "done", requestId: 3 });
    expect(marked(await c.message("inbox", (m) => marked(m)?.colour === "pink"))).toMatchObject({ name: "build", colour: "pink" });
    c.send({ type: "setPane", requestId: 4, id: session.id, name: "deploy" });
    expect(await answerTo(c, 4)).toEqual({ type: "done", requestId: 4 });
    expect(marked(await c.message("inbox", (m) => marked(m)?.name === "deploy"))).toMatchObject({ name: "deploy", colour: "pink" });

    // The pane's process ends, and its tab keeps what the person gave it until the pane is closed.
    c.send({ type: "input", id: session.id, data: "\n" });
    expect(marked(await c.message("inbox", (m) => marked(m)?.alive === false))).toMatchObject({ alive: false, name: "deploy", colour: "pink" });
    expect((await (await client(url)).message("ready")).sessions).toEqual([{ ...session, alive: false, name: "deploy", colour: "pink" }]);
  });

  it("keeps a name at `setPane` without the white space at its ends, takes it off where it is empty, white space alone or null, and takes the colour off where it is null", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    const listed = async () => (await (await client(url)).message("ready")).sessions.find((s) => s.id === session.id);
    const set = async (requestId: number, fields: { name?: string | null; colour?: string | null }) => {
      c.send({ type: "setPane", requestId, id: session.id, ...fields });
      expect(await answerTo(c, requestId)).toEqual({ type: "done", requestId });
      return listed();
    };
    expect(await set(2, { name: "  review  ", colour: "green" })).toMatchObject({ name: "review", colour: "green" });
    expect(await set(3, { name: "" })).toMatchObject({ name: null, colour: "green" });
    expect(await set(4, { name: "review" })).toMatchObject({ name: "review" });
    expect(await set(5, { name: " \t " })).toMatchObject({ name: null });
    expect(await set(6, { name: "review" })).toMatchObject({ name: "review" });
    expect(await set(7, { name: null, colour: null })).toMatchObject(NO_MARKS);
    // A name of the longest length is kept whole once its ends are trimmed.
    expect(await set(8, { name: ` ${"a".repeat(60)} ` })).toMatchObject({ name: "a".repeat(60) });
  });

  it("refuses at `setPane`, with its reason and setting nothing of the message, an id it lists no pane under, a name past 60 characters once trimmed, a colour that is none of the tabs' colours, and a name or a colour of another type", async () => {
    const { url } = await daemonWithWorkItem(paneWork, { commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    c.send({ type: "setPane", requestId: 2, id: session.id, name: "kept", colour: "green" });
    expect(await answerTo(c, 2)).toEqual({ type: "done", requestId: 2 });
    const before = (await (await client(url)).message("ready")).sessions;
    const refused = async (requestId: number, fields: Record<string, unknown>) => {
      c.send({ type: "setPane", requestId, id: session.id, ...fields });
      return ((await answerTo(c, requestId)) as { type: string; message?: string }).message;
    };
    expect(await refused(3, { id: session.id + 100, name: "lost" })).toBe(`No pane ${String(session.id + 100)} is open.`);
    expect(await refused(4, { name: "b".repeat(61), colour: "blue" })).toBe("A pane's name is 60 characters at most.");
    expect(await refused(5, { name: "lost", colour: "orange" })).toBe("A tab's colour is green, blue or pink, or null for none.");
    expect(await refused(6, { name: 7 })).toBe("A pane's name is a text, or null for none.");
    expect(await refused(7, { colour: 1 })).toBe("A tab's colour is green, blue or pink, or null for none.");
    expect((await (await client(url)).message("ready")).sessions).toEqual(before);
    expect(before.find((s) => s.id === session.id)).toMatchObject({ name: "kept", colour: "green" });
  });

  it("shows a commit made in a work item's worktree as one new commit, with its hash, its subject, its time, its lines and the file it changed, on the branch the read makes at it, and no agent state for its shell pane", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 40 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Committed to", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    expect(workItem).toMatchObject(NOTHING_NEW);
    /** The newest commit of the worktree's branch, as the daemon lists one that adds a file of one line. */
    const newest = (subject: string) => ({ hash: git(workItem.worktree, "rev-parse", "--short", "HEAD").trim(), subject, at: Number(git(workItem.worktree, "log", "-1", "--format=%ct").trim()) * 1000, added: 1, removed: 0 });
    commit(workItem.worktree, "one.txt");
    const one = newest("add one.txt");
    // The work item has no branch until a read finds the commit, and the read makes it there. The branch's making and the read's counts each send an inbox, in either order.
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1 && m.workItems[0].aheadOfBase === 1 && m.workItems[0].branch !== null);
    expect(inbox.workItems).toEqual([{ ...workItem, branch: "owlery/committed-to", ownsBranch: true, aheadOfBase: 1, newCommits: 1, commits: [one], changes: { files: 1, added: 1, removed: 0, list: [{ path: "one.txt", added: 1, removed: 0 }] } }]);
    expect(inbox.sessions).toEqual([{ ...session, state: null }]);
    commit(workItem.worktree, "two.txt");
    const two = newest("add two.txt");
    const later = await c.message("inbox", (m) => m.workItems[0]?.newCommits === 2);
    // Newest first.
    expect(later.workItems[0]?.commits).toEqual([two, one]);
    expect(later.workItems[0]?.changes).toEqual({ files: 2, added: 2, removed: 0, list: [{ path: "one.txt", added: 1, removed: 0 }, { path: "two.txt", added: 1, removed: 0 }] });
  });

  it("asks git for a branch's log and diff only where its head moved since it last read them, and tells every client of a head that moved though the count stayed", async () => {
    const { repo, root, base } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Amended", kind: "shell", cols: 80, rows: 24 });
    // A rename gives the work item its branch, so each read is of the branch.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    const watched = watchedGit(base);
    /** Waits until the daemon has read the counts three more times. A read of a repository's branches runs one `for-each-ref` with an `ahead-behind` atom (`worktrees.ts#readBranches`), and nothing but a read of a branch runs one, as `daemon-run.ts#READ_OF_THE_BRANCHES` says. */
    const reads = (): number => watched.noted().filter((line) => line.startsWith("for-each-ref ") && line.includes("%(ahead-behind:")).length;
    const threeReads = async (): Promise<void> => {
      const before = reads();
      await c.until(() => (reads() >= before + 3 ? true : undefined));
    };
    // The branch was just made, and its head is where the creation left the worktree.
    await threeReads();
    expect([watched.calls("log"), watched.calls("diff")]).toEqual([0, 0]);
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.commits?.[0]?.subject === "add one.txt");
    await threeReads();
    // Two logs at a head: the branch's commits (`worktrees.ts#branchCommits`) and the work it took from another work item's branch (`worktrees.ts#takenWork`).
    expect([watched.calls("log"), watched.calls("diff")]).toEqual([2, 1]);
    git(workItem.worktree, "commit", "--quiet", "--amend", "-m", "add one, said better");
    const amended = await c.message("inbox", (m) => m.workItems[0]?.commits?.[0]?.subject === "add one, said better");
    expect(amended.workItems[0]).toMatchObject({ newCommits: 1, commits: [{ subject: "add one, said better", added: 1, removed: 0 }] });
    await threeReads();
    expect([watched.calls("log"), watched.calls("diff")]).toEqual([4, 2]);
    // One for the creation, one for the rename, one for the commit and one for the amended one.
    expect(inboxes(c).map((m) => m.workItems[0]?.commits?.[0]?.subject)).toEqual([undefined, undefined, "add one.txt", "add one, said better"]);
  });

  it("reads the branches of a repository's two work items with one git process at each read where nothing moved, and every client keeps the counts it holds", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const one = await branchedWorktree({ folder: repo, title: "One", root });
    const two = await branchedWorktree({ folder: repo, title: "Two", root });
    commit(one.worktree, "one.txt");
    writeFileSync(join(runDir, "work-items.json"), JSON.stringify([{ id: 1, title: "One", createdAt: 1, ...one }, { id: 2, title: "Two", createdAt: 2, ...two }]));
    // No interval passes in the case, so each read of the commits is a `readLists`'s.
    const { url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 60_000, readyWaitMs: 5000 });
    const c = await client(url);
    const other = await client(url);
    const counts = (m: { workItems: WorkItem[] }) => m.workItems.map((w) => [w.newCommits, w.aheadOfBase, w.behindBase]);
    const held = [
      [1, 1, 0],
      [0, 0, 0],
    ];
    expect([counts(await c.message("ready")), counts(await other.message("ready"))]).toEqual([held, held]);
    const watched = watchedGit(base);
    const otherFrom = other.messages.length;
    for (let requestId = 1; requestId <= 3; requestId++) {
      const from = watched.noted().length;
      c.send({ type: "readLists", requestId });
      await c.message("done", (m) => m.requestId === requestId);
      expect(watched.noted().slice(from)).toEqual([expect.stringMatching(/^for-each-ref --format=.*%\(ahead-behind:/)]);
      expect(counts(c.messages.at(-2) as Inbox)).toEqual(held);
    }
    expect(other.messages.slice(otherFrom)).toEqual([]);
  });

  it("tells every client how far a work item's branch is ahead of its base branch and how far behind it: behind by a commit the base gained while the branch's head stayed, not ahead by the commits the base gained and the branch merged in, and by none either way once the base holds the branch", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Ahead", kind: "shell", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the base later merges.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    expect([workItem.baseBranch, workItem.aheadOfBase, workItem.behindBase]).toEqual(["main", 0, 0]);
    const counts = (m: Inbox) => [m.workItems[0]?.aheadOfBase, m.workItems[0]?.behindBase, m.workItems[0]?.newCommits];
    commit(workItem.worktree, "own.txt");
    await c.message("inbox", (m) => counts(m).join() === "1,0,1");
    const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
    commit(repo, "on-main.txt");
    // The branch's head and its counts since the base commit stay, and the inbox is for the base that moved.
    const behind = await c.message("inbox", (m) => counts(m).join() === "1,1,1");
    expect(git(workItem.worktree, "rev-parse", "HEAD").trim()).toBe(head);
    expect(behind.workItems[0]?.commits?.map((each) => each.subject)).toEqual(["add own.txt"]);
    git(workItem.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    // Three commits since the base commit: the branch's own, the base's and the merge. The base holds its own.
    await c.message("inbox", (m) => counts(m).join() === "2,0,3");
    git(repo, "merge", "--quiet", "--ff-only", branchOf(workItem));
    // The branch's head and its count stay, and the inbox is for the base that moved.
    await c.message("inbox", (m) => counts(m).join() === "0,0,3");
  });

  it("tells every client how far a work item's branch is ahead of a remote's branch: by its own commit, by none once a fetch brought that commit to the remote's branch, and by no count once a fetch pruned it", async () => {
    const { repo, origin, root } = clone();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Ahead of the remote", kind: "shell", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the remote later pulls.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    expect([workItem.baseBranch, workItem.aheadOfBase, workItem.behindBase]).toEqual(["origin/main", 0, 0]);
    const counts = (m: Inbox) => [m.workItems[0]?.baseBranch, m.workItems[0]?.aheadOfBase, m.workItems[0]?.behindBase, m.workItems[0]?.newCommits].join();
    commit(workItem.worktree, "own.txt");
    await c.message("inbox", (m) => counts(m) === "origin/main,1,0,1");
    git(origin, "pull", "--quiet", "--ff-only", repo, branchOf(workItem));
    git(repo, "fetch", "--quiet", "origin");
    await c.message("inbox", (m) => counts(m) === "origin/main,0,0,1");
    git(origin, "checkout", "--quiet", "-b", "renamed");
    git(origin, "branch", "--quiet", "-D", "main");
    git(repo, "fetch", "--quiet", "--prune", "origin");
    await c.message("inbox", (m) => counts(m) === "origin/main,,,1");
  });

  it("gives a work item cut from no branch, and one whose base branch is gone, no count of commits ahead and none behind", async () => {
    const { repo, root } = repository();
    git(repo, "checkout", "--quiet", "--detach");
    // No local branch and no remote: the repository has no default base.
    git(repo, "branch", "--quiet", "-D", "main");
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "From a commit", kind: "shell", cols: 80, rows: 24 });
    const detached = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect([detached.baseBranch, detached.aheadOfBase, detached.behindBase]).toEqual([null, null, null]);
    git(repo, "checkout", "--quiet", "-b", "feature");
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "From a feature", kind: "shell", cols: 80, rows: 24 });
    const cut = (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem;
    expect([cut.baseBranch, cut.aheadOfBase, cut.behindBase]).toEqual(["feature", 0, 0]);
    commit(detached.worktree, "one.txt");
    git(repo, "checkout", "--quiet", "--detach");
    git(repo, "branch", "--quiet", "-D", "feature");
    const inbox = await c.message("inbox", (m) => m.workItems[1]?.aheadOfBase === null && m.workItems[0]?.newCommits === 1);
    expect(inbox.workItems.map((w) => [w.baseBranch, w.aheadOfBase, w.behindBase, w.newCommits])).toEqual([[null, null, null, 1], ["feature", null, null, 0]]);
  });

  it("lists the 20 newest of a work item's commits, beside the count of all of them", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Long");
    for (let n = 2; n <= 25; n++) git(workItem.worktree, "commit", "--quiet", "--allow-empty", "-m", `commit ${n}`);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 5000 });
    const listed = (await (await client(url)).message("ready")).workItems[0];
    expect(listed?.newCommits).toBe(25);
    expect(listed?.commits?.map((each) => each.subject)).toEqual(Array.from({ length: 20 }, (_, i) => `commit ${25 - i}`));
  });

  it("gives a work item whose branch is gone no count, no commits and no changes", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Removed", kind: "shell", cols: 80, rows: 24 });
    // A rename gives the work item its branch, which the case then removes.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.commits?.length === 1);
    git(repo, "worktree", "remove", "--force", workItem.worktree);
    git(repo, "branch", "--quiet", "-D", branchOf(workItem));
    const gone = await c.message("inbox", (m) => m.workItems[0]?.newCommits === null);
    // Nor an inspection, nor the work it took: what was read of the branch went with it, so the work item carries no `inspection` and no `took`.
    const { inspection: _inspection, took: _took, ...read } = workItem;
    expect(gone.workItems).toEqual([{ ...read, aheadOfBase: null, behindBase: null, newCommits: null, commits: null, changes: null }]);
    expect("inspection" in gone.workItems[0]!).toBe(false);
  });

  it("reads a work item with no branch yet at its worktree's HEAD: its commit there, which a tag holds, is one new commit, ahead of the base by one, with the file it changed and no inspection, and no branch is made", async () => {
    const { c, worktree, lone, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const before = branches();
    const read = await c.until(() => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).find((item) => item.newCommits === 1 && item.inspection !== undefined));
    expect(read).toMatchObject({
      branch: null,
      ownsBranch: false,
      aheadOfBase: 1,
      behindBase: 0,
      newCommits: 1,
      commits: [{ hash: git(worktree, "rev-parse", "--short", lone).trim(), subject: "add lone.txt" }],
      changes: { files: 1, added: 1, removed: 0, list: [{ path: "lone.txt", added: 1, removed: 0 }] },
      inspection: null,
    });
    expect(branches()).toBe(before);
  });

  /** The first list that carries the work item number 1 with a branch. */
  const branched = (c: Awaited<ReturnType<typeof client>>) => c.message("inbox", (m) => typeof m.workItems.find((w) => w.id === 1)?.branch === "string").then((m) => m.workItems.find((w) => w.id === 1));

  it("makes the branch owlery/<slug of the title> at a commit made in the worktree of a work item with no branch yet, at the next read, puts the worktree on it, and keeps that Owlery made it", async () => {
    const { c, made, runDir, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const first = commitFile(worktree, "first.txt");
    expect(await branched(c)).toMatchObject({ branch: "owlery/no-branch-yet", ownsBranch: true });
    expect(git(worktree, "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/no-branch-yet");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet").trim()).toBe(first);
    const later = await daemon({ runDir, worktreesRoot: made.root });
    expect((await (await client(later.url)).message("ready")).workItems).toMatchObject([{ branch: "owlery/no-branch-yet", ownsBranch: true }]);
  });

  it("names the branch it makes after the worktree's folder where the work item's title leaves no slug", async () => {
    const { c, worktree } = await daemonWithoutBranch(oddTitle, { commitPollMs: 20 });
    commitFile(worktree, "first.txt");
    expect((await branched(c))?.branch).toBe(`owlery/${basename(worktree)}`);
  });

  it("numbers the branch it makes -2 where a local branch bears the name the title gives, and leaves that branch as it was", async () => {
    const { c, made, worktree } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    git(made.repo, "branch", "--quiet", "owlery/no-branch-yet", "main");
    const first = commitFile(worktree, "first.txt");
    expect((await branched(c))?.branch).toBe("owlery/no-branch-yet-2");
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet-2").trim()).toBe(first);
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet").trim()).toBe(git(made.repo, "rev-parse", "main").trim());
  });

  it("takes up the branch its worktree's HEAD names, as one Owlery did not make, and makes no branch of its own", async () => {
    const { c, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    expect(await branched(c)).toMatchObject({ branch: "fix/x", ownsBranch: false });
    expect(branches()).toBe("fix/x\nmain\n");
  });

  it("takes up the branch its worktree's HEAD names at the base commit, before any commit is made there", async () => {
    const { c, worktree, branches } = await daemonAtBase(false);
    git(worktree, "switch", "--quiet", "-c", "fix/x");
    expect(await branched(c)).toMatchObject({ branch: "fix/x", ownsBranch: false });
    expect(branches()).toBe("feature\nfix/x\nmain\n");
  });

  it("makes no branch at the base commit of a work item whose base branch was deleted, though no ref holds that commit then, and makes it at a commit made in the worktree after", async () => {
    const { c, made, worktree, branches } = await daemonAtBase(true);
    expect(branches()).toBe("main\n");
    // A wait that measures time on purpose: a read comes every 20 ms, so it holds a dozen of them.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(branches()).toBe("main\n");
    expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.map((w) => w.branch) : []))).not.toContainEqual(expect.any(String));
    const first = commitFile(worktree, "first.txt");
    expect(await branched(c)).toMatchObject({ branch: "owlery/no-branch-yet", ownsBranch: true });
    expect(git(made.repo, "rev-parse", "refs/heads/owlery/no-branch-yet").trim()).toBe(first);
  });

  it("makes no branch while a rebase is under way in the worktree and says why in the log, and makes it at a read after the rebase has ended", async () => {
    const said = logged();
    const { c, worktree, branches } = await daemonWithoutBranch(noBranch, { commitPollMs: 20 });
    const before = branches();
    const marker = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "rebase-merge").trim();
    mkdirSync(marker);
    commitFile(worktree, "first.txt");
    await c.until(() => (said.some((line) => line.startsWith("the branch of work item 1 was not made:") && line.includes("cannot switch branch while rebasing")) ? true : undefined));
    expect(branches()).toBe(before);
    expect(c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems.map((w) => w.branch) : []))).not.toContainEqual(expect.any(String));
    rmSync(marker, { recursive: true });
    expect(await branched(c)).toMatchObject({ branch: "owlery/no-branch-yet", ownsBranch: true });
  });

  it("sends no inbox while the counts stay as they were", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Quiet", kind: "shell", cols: 80, rows: 24 });
    // A rename gives the work item its branch, so the commit's read makes none and sends no inbox for one.
    const workItem = await branchedByRename(c, (await c.message("workItemCreated")).workItem, 2);
    c.messages.length = 0;
    // A wait that measures time on purpose: ten intervals and more pass within it while the counts stay as they were.
    await pause(200);
    commit(workItem.worktree, "one.txt");
    await c.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    // One for the commit alone, over ten intervals and more.
    expect(inboxes(c).map((m) => m.workItems[0]?.newCommits)).toEqual([1]);
  });

  it("reads no count while no client is connected, and reads them at the next hello, so its `ready` carries the commits made meanwhile", async () => {
    const { repo, root, base } = repository();
    // The wait is long, so that the first run of the watched git, which the system checks, ends inside it.
    const { daemon: d, url } = await daemon({ worktreesRoot: root, commitPollMs: 20, readyWaitMs: 5000 });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "createWorkItem", requestId: 1, repo, title: "Unwatched", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await first.message("workItemCreated");
    first.socket.close();
    // A read that began before the daemon saw the close runs its git in series and may count on after it, under load for longer than any fixed wait (issue #291). No message tells of its end, so the case reads the daemon's own fields by name, which the typecheck reads: once no client is connected no read begins, and the one under way is waited for.
    await first.until(() => (d["clients"].size === 0 ? true : undefined));
    await d["readingCommits"];
    const watched = watchedGit(base);
    commit(workItem.worktree, "one.txt");
    expect(watched.calls("commit")).toBe(1);
    // A wait that measures time on purpose: it holds ten intervals and more with nobody connected, and the pane still alive.
    await pause(200);
    expect(watched.calls("rev-list")).toBe(0);
    const second = await client(url);
    expect((await second.message("ready")).workItems[0]?.newCommits).toBe(1);
  });

  it("reads the counts between two hellos at most once per interval, and tells the other clients, in an inbox, of a count a hello's read changed", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root, commitPollMs: 60_000, readyWaitMs: 5000 });
    const first = await client(url);
    await first.message("ready");
    first.send({ type: "createWorkItem", requestId: 1, repo, title: "Read once", kind: "shell", cols: 80, rows: 24 });
    // A rename gives the work item its branch, so a read of the commit makes none.
    const workItem = await branchedByRename(first, (await first.message("workItemCreated")).workItem, 2);
    first.messages.length = 0;
    commit(workItem.worktree, "one.txt");
    // A wait that measures time on purpose: the interval is not over within it, so nothing reads the commit.
    await pause(300);
    // No inbox: the interval is not over, so nothing read the commit.
    expect(inboxes(first)).toEqual([]);
    const second = await client(url);
    expect((await second.message("ready")).workItems[0]?.newCommits).toBe(1);
    await first.message("inbox", (m) => m.workItems[0]?.newCommits === 1);
    // A wait that measures time on purpose: an inbox for the count would have come within it.
    await pause(100);
    // The client that said hello has the count in its `ready`, and is sent no inbox for it, before or after.
    expect(second.messages.map((m) => m.type)).toEqual(["ready"]);
  });

  it("sends `ready` with the counts it holds where the read takes longer than its wait, and the read's counts in an inbox after it", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Slow to count");
    // Each git call waits half a second, ten times the daemon's wait; a count reads the base's ref, then counts.
    watchedGit(made.base, 0.5);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 50, commitPollMs: 60_000 });
    const c = await client(url);
    // A daemon that just started holds no count.
    expect((await c.message("ready")).workItems[0]?.newCommits).toBeNull();
    expect((await c.message("inbox")).workItems[0]?.newCommits).toBe(1);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
  });

  /** The four lists as the newest `ready` or `inbox` a client got holds them. */
  const listsIn = (c: { messages: ServerMessage[] }) => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Inbox | undefined;
    return newest && { sessions: newest.sessions, repositories: newest.repositories, workItems: newest.workItems, archived: newest.archived };
  };

  it("answers a `readLists` with the four lists in an inbox to the client that asked alone, though nothing changed, and then `done`, with no wait where no pull request is watched", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Asked again");
    // An answer that waited for the bound on the pull requests would come after the case's wait for `done`.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, listsWaitMs: 60_000 });
    const c = await client(url);
    const other = await client(url);
    await other.message("ready");
    await c.until(() => (listsIn(c)?.workItems[0]?.newCommits === 1 ? true : undefined));
    const lists = listsIn(c);
    const [from, otherFrom] = [c.messages.length, other.messages.length];
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    expect(c.messages.slice(from)).toEqual([{ type: "inbox", ...lists }, { type: "done", requestId: 1 }]);
    // A wait that measures time on purpose: an inbox for the other client would have come within it.
    await pause(100);
    expect(other.messages.slice(otherFrom)).toEqual([]);
  });

  it("reads git again for a `readLists` once the read under way has ended, so its answer holds a commit made while that read ran", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Read again");
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 50, commitPollMs: 60_000 });
    // The hello's read waits, at the one process that reads the branch's head and its counts (`worktrees.ts#readBranches`), until the release.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    const c = await client(url);
    expect((await c.message("ready")).workItems[0]?.newCommits).toBeNull();
    await c.until(() => (held.waiting() ? true : undefined));
    // A wait that measures time on purpose: the held read waits within it, so the commit is made while it runs.
    await pause(100);
    commit(workItem.worktree, "two.txt");
    c.send({ type: "readLists", requestId: 1 });
    // A wait that measures time on purpose: the `readLists` arrives within it, while the read is held.
    await pause(100);
    held.release();
    await c.message("done", (m) => m.requestId === 1);
    const answer = c.messages.at(-2) as Inbox;
    expect([answer.type, answer.workItems[0]?.newCommits]).toEqual(["inbox", 2]);
  });

  it("waits at its close for the read of git under way, so a case that removes its repository once the close has ended leaves no git at work there", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Read at the close");
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000 });
    // The hello's read waits at the read of the branch's head and its counts until the release.
    const held = heldGit(made.base, READ_OF_THE_BRANCHES);
    const c = await client(url);
    await c.until(() => (held.waiting() ? true : undefined));
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that does not wait for the read resolves well within it.
    await pause(300);
    expect(closed).toBe(false);
    held.release();
    await closing;
  });

  it("answers a `readLists` whose read throws with an `error` that says why, and sends no inbox", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Unread");
    let fails = false;
    // The clock is read for each work item's record in the pass, so a clock that throws fails the read.
    const now = (): number => {
      if (fails) throw new Error("the clock cannot be read.");
      return Date.now();
    };
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, now });
    const c = await client(url);
    await c.until(() => (listsIn(c)?.workItems[0]?.newCommits === 1 ? true : undefined));
    fails = true;
    const from = c.messages.length;
    c.send({ type: "readLists", requestId: 1 });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "The work items were not read again: the clock cannot be read." });
    // A wait that measures time on purpose: a message beyond the error would have come within it.
    await pause(100);
    expect(c.messages.slice(from).map((m) => m.type)).toEqual(["error"]);
  });

  it("handles nothing of a client that left before its `ready`: a pane it asked for is not started", async () => {
    const made = repository();
    const { runDir } = await runFolderWithWorkItem(made, "Left early");
    // The read takes long enough for the client to ask and leave before it ends, and the wait is longer still.
    const watched = watchedGit(made.base, 0.2);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 5000 });
    const c = await client(url);
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    c.socket.close();
    await c.until(() => c.closed());
    watched.stop();
    // The hello of the next client is answered after the read the first one started.
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems[0]?.newCommits).toBe(1);
    expect(ready.sessions).toEqual([]);
    expect(c.messages).toEqual([]);
  });

  it("gives a work item from before the base commit was recorded no count and no `inspection`, beside one that has them", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const before = await branchedWorktree({ folder: repo, title: "Before", root });
    const after = await branchedWorktree({ folder: repo, title: "After", root });
    commit(before.worktree, "before.txt");
    commit(after.worktree, "after.txt");
    const { baseCommit: _none, ...old } = before;
    writeFileSync(join(runDir, "work-items.json"), JSON.stringify([{ id: 1, title: "Before", createdAt: 1, ...old }, { id: 2, title: "After", createdAt: 2, ...after }]));
    const { url } = await daemon({ runDir, worktreesRoot: root, commitPollMs: 20 });
    const c = await client(url);
    const ready = await c.message("ready");
    expect(ready.workItems.map((w) => [w.baseCommit, w.newCommits, w.commits?.length ?? null, w.changes?.files ?? null])).toEqual([[null, null, null, null], [after.baseCommit, 1, 1, 1]]);
    expect(ready.workItems.map((w) => ("inspection" in w ? w.inspection : "none"))).toEqual(["none", null]);
    commit(after.worktree, "again.txt");
    const inbox = await c.message("inbox", (m) => m.workItems[1]?.newCommits === 2);
    expect(inbox.workItems[0]).toMatchObject({ id: 1, baseCommit: null, newCommits: null, commits: null, changes: null });
    expect("inspection" in inbox.workItems[0]!).toBe(false);
  });
});

describe("the decisions made without asking", () => {
  const DEFAULT = { kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1 states main as its default." } as const;
  const ROUTE = { kind: "route", says: "Build it with no framer.", grounds: "The issue names one file, apps/desktop/src/renderer/view.ts." } as const;
  /** A decision as the daemon sends one that stands as made. */
  const made = (id: number, decision: { kind: string; says: string; grounds: string }, since: number, by: string | null = null) => ({ id, ...decision, by, state: "decided", reversal: null, landed: null, since });

  it("writes a decision into the record of one work item and tells every client: that work item holds it with the id 1, the texts given and the daemon's time, the other holds none, no session changes, and the other's headless session finishes; a second decision takes the id 2", async () => {
    const { d, url, c, workItems, sessions } = await withWorkItems(["Decided for", "Goes on"], { now: () => 1234, roleAdapter: fakeAdapter({ delayMs: 100 }) });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    const other = await client(url);
    await other.message("ready");
    const headless = await d.startRoleSession(b.id, "Still there?", PROOFER);
    await c.message("headless", (m) => m.headless.id === headless.id);
    c.messages.length = 0;
    other.messages.length = 0;
    const decision = d.decided(a.id, DEFAULT);
    // It returned at once: the session it left alone is still working.
    expect(decision).toEqual(made(1, DEFAULT, 1234));
    expect(recordIn(directory)).toMatchObject({ decisions: [{ id: 1, kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds, by: null, state: { is: "decided" } }], questions: [], refusals: [], notices: [] });
    for (const told of [c, other]) {
      const inbox = await told.message("inbox");
      expect(inbox.workItems).toEqual([{ ...a, decisions: [decision] }, b]);
      expect(inbox.sessions).toEqual(sessions);
      // Nothing but the lists is sent for it, and no headless session was told as changed by it.
      expect(told.messages.filter((m) => m.type !== "headless").map((m) => m.type)).toEqual(["inbox"]);
    }
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working")).headless).toMatchObject({ workItemId: b.id, state: "finished", stopped: null });
    expect(d.decided(a.id, { ...ROUTE, by: "orchestrator" })).toEqual(made(2, ROUTE, 1234, "orchestrator"));
    const later = await (await client(url)).message("ready");
    expect([itemOf(later, a.id)?.decisions, itemOf(later, b.id)?.decisions, later.sessions]).toEqual([[decision, made(2, ROUTE, 1234, "orchestrator")], [], sessions]);
    expect(recordIn(directory)?.decisions.map(({ id, by }) => [id, by])).toEqual([[1, null], [2, "orchestrator"]]);
  });

  it("writes what was decided, its grounds and who decided without the white space at their ends, 2000 characters of each at most and each on one line, and takes each of the four kinds", async () => {
    const { d, workItems } = await withWorkItems(["Decided for"], { now: () => 5 });
    const id = workItems[0]!.id;
    withDirectory(workItems[0]!);
    expect(d.decided(id, { kind: "scope", says: `  ${"가".repeat(2001)}\n`, grounds: `\t${"g".repeat(1999)}😀 `, by: ` ${"b".repeat(2001)}\n` })).toEqual({ ...made(1, { kind: "scope", says: "가".repeat(2000), grounds: "g".repeat(1999) }, 5), by: "b".repeat(2000) });
    expect(d.decided(id, { ...DEFAULT, says: "Start\r\nfrom main." })?.says).toBe("Start from main.");
    expect((["route", "default", "answered"] as const).map((kind) => d.decided(id, { ...DEFAULT, kind })?.kind)).toEqual(["route", "default", "answered"]);
  });

  it("writes nothing and tells no client for a work item it does not keep, one whose worktree holds no directory, one whose worktree holds two directories that name its branch, a kind that is none of the four, what was decided or grounds that are empty or no text, and who decided that is empty or no text", async () => {
    const { d, c, url, runDir, workItems } = await withWorkItems(["Decided for", "No directory", "Two directories"]);
    const [a, none, two] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    const twice = [withDirectory(two, "1-first"), withDirectory(two, "2-second")];
    const loose = d.decided.bind(d) as (workItemId: unknown, decision: unknown) => unknown;
    const said = logged();
    expect(loose(99, DEFAULT)).toBeUndefined();
    expect(loose(String(a.id), DEFAULT)).toBeUndefined();
    expect(loose(none.id, DEFAULT)).toBeUndefined();
    expect(loose(two.id, DEFAULT)).toBeUndefined();
    for (const decision of [{ ...DEFAULT, kind: "guess" }, { ...DEFAULT, kind: undefined }, { ...DEFAULT, says: "" }, { ...DEFAULT, says: " \n\t" }, { ...DEFAULT, says: 3 }, { ...DEFAULT, grounds: "  " }, { ...DEFAULT, grounds: null }, { ...DEFAULT, by: " " }, { ...DEFAULT, by: 3 }, null]) {
      expect(loose(a.id, decision)).toBeUndefined();
    }
    // An inbox for any of them would have arrived before the refusal of a start sent after them.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["error"]);
    expect([directory, ...twice].map(bytesIn)).toEqual([null, null, null]);
    // Each was refused before the record's writer was asked, so the log holds no line of a write that failed.
    expect(said).toEqual([]);
    expect(readdirSync(join(none.worktree)).includes("agentory")).toBe(false);
    expect(["decisions.json", "asked.json"].map((file) => existsSync(join(runDir, file)))).toEqual([false, false]);
    expect((await (await client(url)).message("ready")).workItems.map(({ decisions, questions, steps, unread, issue }) => ({ decisions, questions, steps, unread, issue }))).toEqual([NO_RECORD, NO_RECORD, NO_RECORD]);
    // The call as the refusals above would have it taken, so the method is the one under test.
    expect(loose(a.id, DEFAULT)).toMatchObject({ id: 1 });
  });

  it("reads the record as the store: a second daemon on the run folder lists two decisions, one reversed, and an open question as the file holds them, and the run folder holds neither `decisions.json` nor `asked.json`; a block written into the file by hand, uncommitted, arrives in an inbox after the next pass; and a block the reader refuses is sent as unread with its line and the reader's reason, the blocks around it listed", async () => {
    const { d, c, made: repository, runDir, workItems } = await withWorkItems(["Recorded"], { now: () => 1000 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const file = join(directory, RECORD_FILE);
    d.decided(a.id, ROUTE);
    d.decided(a.id, DEFAULT);
    d.park(a.id, { by: "inspector", questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "Frame it first." });
    await c.message("done", (m) => m.requestId === 1);
    await d.close();

    const later = await daemon({ runDir, worktreesRoot: repository.root, now: () => 5000, commitPollMs: 30 });
    const lc = await client(later.url);
    const ready = await lc.message("ready");
    const held = [{ ...made(1, ROUTE, 1000), state: "reversed", reversal: "Frame it first." }, made(2, DEFAULT, 1000)];
    const question = { id: 3, asks: "May it push?", grounds: "A push needs the person's approval.", by: "inspector", options: [], default: null, answer: null, since: 1000 };
    expect(itemOf(ready, a.id)).toMatchObject({ decisions: held, questions: [question], unread: [] });
    expect(["decisions.json", "asked.json"].map((name) => existsSync(join(runDir, name)))).toEqual([false, false]);
    expect(git(a.worktree, "status", "--porcelain", "--", "agentory")).toContain("agentory/");

    // A stage writes a block without the daemon's method: the next pass reads it.
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md, milestone 2." }));
    const inbox = await lc.message("inbox", (m) => itemOf(m, a.id)?.decisions.length === 3);
    expect(itemOf(inbox, a.id)?.decisions.at(-1)).toEqual(made(4, { kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md, milestone 2." }, 5000));

    // A block with a blank line inside is refused at that line. The blocks around it are still read, and the next block takes an id above the refused one's.
    const before = readFileSync(file, "utf8");
    const fence = "```";
    const broken = `${fence}iadd\ndecision: 5 default\n\ndecided: x\ngrounds: y\nstate: decided\n${fence}\n`;
    // The text ends with a line end, so its count of lines is one under the split's, and the broken block opens after one blank line.
    const opener = before.split("\n").length + 1;
    writeFileSync(file, withDecision(`${before}\n${broken}`, { kind: "answered", decided: "The tree answers it.", grounds: "docs/product.md." }));
    const after = await lc.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 0);
    expect(itemOf(after, a.id)?.unread).toEqual([{ line: opener + 2, why: "a blank line inside an `iadd` block: its lines are fields, one after another, and the block is not read past it" }]);
    expect(itemOf(after, a.id)?.decisions.map(({ id, kind }) => [id, kind])).toEqual([[1, "route"], [2, "default"], [4, "scope"], [6, "answered"]]);
    expect(itemOf(after, a.id)?.questions).toEqual([question]);
    // A pass that reads the record as it read it last sends nothing.
    await settled(lc);
    lc.messages.length = 0;
    // A wait that measures time on purpose: a pass that sent something would have sent it within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(lc.messages).toEqual([]);
  });

  it("sends a fence that opens like an `iadd` block and is not one as unread, at its line, beside the refusals in the order of the file", async () => {
    const { d, c, workItems } = await withWorkItems(["Noticed"], { now: () => 1, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const fence = "```";
    writeFileSync(join(directory, RECORD_FILE), `${fence}iadd x\ndecision: 1 default\n${fence}\n\n${fence}iadd\n${fence}\n`);
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 0);
    expect(itemOf(inbox, a.id)?.unread.map(({ line, why }) => [line, why.slice(0, 22)])).toEqual([[1, "not read: ````iadd x` "], [5, "an empty `iadd` block:"]]);
    expect(itemOf(inbox, a.id)?.decisions).toEqual([]);
    // Nothing is decided on either: the next decision is written, and both lines stay named.
    expect(d.decided(a.id, DEFAULT)).toMatchObject({ id: 1 });
  });

  it("sends a `route` block of the routing that the reader refuses as unread, with `file` naming `routing.md`, beside the record's refusals", async () => {
    const { c, workItems } = await withWorkItems(["Routed by hand"], { now: () => 1, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const fence = "```";
    appendFileSync(join(directory, "routing.md"), `\n${fence}iadd\nroute: left to the orchestrator\njudged: 2026-11-29\n${fence}\n`);
    writeFileSync(join(directory, RECORD_FILE), `${fence}iadd\n${fence}\n`);
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 1);
    expect(itemOf(inbox, a.id)?.unread).toEqual([
      { line: 1, why: "an empty `iadd` block: its first line opens with `decision:`, `question:`, `batch:` or `step:`" },
      { line: 7, why: "the route block holds `judged:` and not `read:`, `by:` or `grounds:`: a judgment writes the four lines together, and a route not judged yet holds none of them", file: "routing.md" },
    ]);
  });

  it("reverses a decision at a `reverseDecision`: the block reads `reversed` with the message as typed, the answer comes before the inbox that carries it with a new time, and a second reversal, an id that is a question's, an id the record does not hold, a message of white space, a work item it does not keep and one with no directory are each refused with the file byte for byte as it stood and no inbox after", async () => {
    let clock = 1000;
    const { d, c, url, workItems } = await withWorkItems(["Decided for", "Another", "No directory"], { now: () => clock });
    const [a, b, none] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directories = [withDirectory(a), withDirectory(b)] as const;
    const first = d.decided(a.id, DEFAULT)!;
    const second = d.decided(b.id, ROUTE)!;
    d.park(b.id, { questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    await c.message("inbox", (m) => itemOf(m, b.id)?.questions.length === 1);
    const other = await client(url);
    await other.message("ready");
    c.messages.length = 0;
    clock = 2000;
    const typed = "기본값 말고 main에서 시작해 주세요";
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: first.id, message: `  ${typed}\n` });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    const reversed = { ...first, state: "reversed", reversal: typed, since: 2000 };
    expect([itemOf(inbox, a.id)?.decisions, itemOf(inbox, b.id)?.decisions]).toEqual([[reversed], [second]]);
    expect(recordIn(directories[0])?.decisions.map(({ state }) => state)).toEqual([{ is: "reversed", message: typed }]);
    // Every client is told, and the one that asked alone is answered.
    expect(itemOf(await other.message("inbox"), a.id)?.decisions).toEqual([reversed]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);

    c.messages.length = 0;
    clock = 3000;
    const bytes = directories.map(bytesIn);
    const refusals = [
      [2, { workItemId: a.id, decisionId: first.id, message: "again" }, "decision 1 is reversed, and only a decision that stands decided is reversed"],
      [3, { workItemId: b.id, decisionId: 2, message: "a question's id" }, "the record holds no decision 2"],
      [4, { workItemId: b.id, decisionId: 9, message: "of none" }, "the record holds no decision 9"],
      [5, { workItemId: b.id, decisionId: second.id, message: " \n\t" }, "Say why the decision is reversed."],
      [6, { workItemId: 99, decisionId: second.id, message: "nowhere" }, "no work item 99"],
      [7, { workItemId: none.id, decisionId: 1, message: "no record" }, `Work item ${none.id} has no record of decisions.`],
      [8, { workItemId: b.id, decisionId: second.id, message: 3 }, "a reversal names a work item, a decision of it and a message"],
      [9, { workItemId: b.id, decisionId: String(second.id), message: "no id" }, "a reversal names a work item, a decision of it and a message"],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "reverseDecision", requestId, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(refusals.map(() => "error").concat("error"));
    expect(directories.map(bytesIn)).toEqual(bytes);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.decisions, itemOf(ready, b.id)?.decisions]).toEqual([[reversed], [second]]);
    // The message as the refusals above would have it taken, so the case is the one under test.
    c.send({ type: "reverseDecision", requestId: 20, workItemId: b.id, decisionId: second.id, message: "가".repeat(2001) });
    expect(await c.message("done", (m) => m.requestId === 20)).toEqual({ type: "done", requestId: 20 });
    // A message is cut as every text the daemon writes is.
    expect(recordIn(directories[1])?.decisions[0]?.state).toEqual({ is: "reversed", message: "가".repeat(2000) });
  });

  it("sends each decision as its block stands: an applied one with its commit and a carried one with its home, each with the person's message", async () => {
    const { c, workItems } = await withWorkItems(["Taken in"], { now: () => 1, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    let text = withDecision(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." });
    text = withCarried(withReversal(withApplied(withReversal(text, 1, "Start from the release branch."), 1, "abc1234"), 2, "Take the phone in."), 2, "#53");
    writeFileSync(join(directory, RECORD_FILE), text);
    const inbox = await c.message("inbox", (m) => itemOf(m, a.id)?.decisions.length === 2);
    expect(itemOf(inbox, a.id)?.decisions).toEqual([
      { id: 1, kind: "default", says: "Start from main.", grounds: "The default base.", by: "orchestrator", state: "applied", reversal: "Start from the release branch.", landed: "abc1234", since: 1 },
      { id: 2, kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md.", by: null, state: "carried", reversal: "Take the phone in.", landed: "#53", since: 1 },
    ]);
  });

  it("keeps each block's time as its own: a later pass and a second daemon send the time of the first read, a reversal gives the decision the time of that read and leaves the question's, a block that leaves the file leaves `record-times.json`, and a daemon that starts with the file removed gives every block its start's time", async () => {
    let clock = 1000;
    const { d, c, made: repository, runDir, workItems } = await withWorkItems(["Timed"], { now: () => clock, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const file = join(directory, RECORD_FILE);
    const times = (): unknown => JSON.parse(readFileSync(join(runDir, "record-times.json"), "utf8"));
    d.decided(a.id, DEFAULT);
    d.park(a.id, { questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] });
    expect(times()).toEqual({ workItems: { [a.id]: { 1: { state: "decided", since: 1000 }, 2: { state: "open", since: 1000 } } } });
    expect(statSync(join(runDir, "record-times.json")).mode & 0o777).toBe(0o600);
    // A pass at a later clock reads both again, and neither time moves. The block a pass at that clock finds first is the mark that it ran.
    clock = 2000;
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
    const passed = await c.message("inbox", (m) => itemOf(m, a.id)?.decisions.length === 2);
    expect([itemOf(passed, a.id)?.decisions.map(({ since }) => since), itemOf(passed, a.id)?.questions.map(({ since }) => since)]).toEqual([[1000, 2000], [1000]]);

    clock = 3000;
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    await c.message("done", (m) => m.requestId === 1);
    const reversed = await c.message("inbox", (m) => itemOf(m, a.id)?.decisions[0]?.state === "reversed");
    expect([itemOf(reversed, a.id)?.decisions.map(({ since }) => since), itemOf(reversed, a.id)?.questions.map(({ since }) => since)]).toEqual([[3000, 2000], [1000]]);
    await d.close();

    clock = 4000;
    const second = await daemon({ runDir, worktreesRoot: repository.root, now: () => clock, commitPollMs: 30 });
    const sc = await client(second.url);
    const ready = await sc.message("ready");
    expect([itemOf(ready, a.id)?.decisions.map(({ since }) => since), itemOf(ready, a.id)?.questions.map(({ since }) => since)]).toEqual([[3000, 2000], [1000]]);
    // The question's block leaves the file: a record of the two decisions alone is put in its place.
    const kept = readFileSync(file, "utf8");
    const from = kept.indexOf("```iadd\nquestion:");
    const until = kept.indexOf("```\n", from + 3) + 4;
    writeFileSync(file, kept.slice(0, from) + kept.slice(until));
    await sc.message("inbox", (m) => itemOf(m, a.id)?.questions.length === 0);
    expect(times()).toEqual({ workItems: { [a.id]: { 1: { state: "reversed", since: 3000 }, 3: { state: "decided", since: 2000 } } } });
    await second.daemon.close();

    rmSync(join(runDir, "record-times.json"));
    clock = 5000;
    const third = await daemon({ runDir, worktreesRoot: repository.root, now: () => clock });
    const again = await (await client(third.url)).message("ready");
    expect(itemOf(again, a.id)?.decisions.map(({ id, since }) => [id, since])).toEqual([[1, 5000], [3, 5000]]);
    expect(times()).toEqual({ workItems: { [a.id]: { 1: { state: "reversed", since: 5000 }, 3: { state: "decided", since: 5000 } } } });
  });

  it("lists an archived work item under `archived` with what its record holds, the blocks written since the last pass among them, reads it again at its own start, and takes a work item's times out of `record-times.json` at its delete and at its repository's removal", async () => {
    const { d, c, made: repository, runDir, workItems, sessions } = await withWorkItems(["Archived", "Deleted", "Removed"], { now: () => 9 });
    const [archived, deleted, removed] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const times = (): { workItems: Record<string, unknown> } => JSON.parse(readFileSync(join(runDir, "record-times.json"), "utf8")) as { workItems: Record<string, unknown> };
    const directory = withDirectory(archived);
    for (const each of [deleted, removed]) withDirectory(each);
    const kept = d.decided(archived.id, DEFAULT)!;
    d.decided(deleted.id, ROUTE);
    d.decided(removed.id, ROUTE);
    const [question] = d.park(archived.id, { questions: [{ asks: "May it push?", grounds: "A push needs the person's approval." }] })!;
    // A block a stage wrote after the daemon's last read is read at the archive, since no pass reads an archived work item.
    const file = join(directory, RECORD_FILE);
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
    c.send({ type: "archiveWorkItem", requestId: 1, id: archived.id, running: { panes: [sessions[0]!.id], headless: [] } });
    const inbox = await c.message("inbox", (m) => m.archived.length === 1);
    const late = made(3, { kind: "scope", says: "Leave the phone out.", grounds: "docs/roadmap.md." }, 9);
    expect(inbox.archived[0]).toMatchObject({ id: archived.id, decisions: [kept, late], questions: [question] });
    expect(inbox.workItems.map(({ id }) => id)).toEqual([deleted.id, removed.id]);
    expect(Object.keys(times().workItems)).toEqual([String(archived.id), String(deleted.id), String(removed.id)]);

    c.send({ type: "readLoss", requestId: 2, id: deleted.id });
    const { loss } = await c.message("workItemLoss", (m) => m.requestId === 2);
    c.send({ type: "deleteWorkItem", requestId: 3, id: deleted.id, stamp: loss.stamp, force: true, running: { panes: [sessions[1]!.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    expect(Object.keys(times().workItems)).toEqual([String(archived.id), String(removed.id)]);
    expect(d.decided(deleted.id, DEFAULT)).toBeUndefined();
    await d.close();

    // A daemon that starts reads the archived work item's record, which no pass of it reads.
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "answered", decided: "The tree answers it.", grounds: "docs/product.md." }));
    const later = await daemon({ runDir, worktreesRoot: repository.root, commandFor: silent, now: () => 20 });
    const lc = await client(later.url);
    const ready = await lc.message("ready");
    expect(ready.archived[0]).toMatchObject({ id: archived.id, decisions: [kept, late, made(4, { kind: "answered", says: "The tree answers it.", grounds: "docs/product.md." }, 20)], questions: [question] });

    lc.send({ type: "removeRepository", requestId: 4, id: 1, workItems: [archived.id, removed.id], running: NONE_RUNNING });
    await lc.message("done", (m) => m.requestId === 4);
    expect(times()).toEqual({ workItems: {} });
  });

  it("leaves `record-times.json` at its start as it stood, the entries under an id its repositories do not hold among them, and drops what stands under an id, and under no other, where a new work item is given that id", async () => {
    const repository = temporaryRepository();
    cleanups.push(repository.remove);
    const runDir = join(repository.base, "run");
    mkdirSync(runDir);
    // The entries a list of repositories that was lost left behind: under the id the first work item made will take, and under another.
    const stray = JSON.stringify({ workItems: { 1: { 1: { state: "decided", since: 5 } }, 99: { 1: { state: "open", since: 6 } } } });
    writeFileSync(join(runDir, "record-times.json"), stray);
    const { url } = await daemon({ runDir, worktreesRoot: repository.root, commandFor: silent, now: () => 11, commitPollMs: 30 });
    const c = await client(url);
    await c.message("ready");
    expect(readFileSync(join(runDir, "record-times.json"), "utf8")).toBe(stray);
    c.send({ type: "createWorkItem", requestId: 1, repo: repository.repo, title: "Made anew", kind: "shell", cols: 80, rows: 24 });
    const next = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    expect(next).toMatchObject({ id: 1, ...NO_RECORD });
    // A record whose first block has the id and the state of the stray entry: its time is this daemon's, not the entry's. Its routing names the branch a rename gives the work item.
    const directory = withDirectory(await branchedByRename(c, next, 2));
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }));
    const inbox = await c.message("inbox", (m) => itemOf(m, 1)?.decisions.length === 1);
    expect(itemOf(inbox, 1)?.decisions[0]?.since).toBe(11);
    expect(JSON.parse(readFileSync(join(runDir, "record-times.json"), "utf8"))).toEqual({ workItems: { 1: { 1: { state: "decided", since: 11 } }, 99: { 1: { state: "open", since: 6 } } } });
  });

  it("stays up where a record cannot be read or written: the work item is sent with one unread line that says why, a decision and a park return nothing, a reversal is refused with what refused it, and its log says so; and holds the times in memory where `record-times.json` cannot be written", async () => {
    const { d, c, runDir, workItems } = await withWorkItems(["Unreadable", "Times unwritten"], { now: () => 7, commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    const said = logged();
    // A folder stands where the record goes, so it is neither read nor replaced.
    mkdirSync(join(directory, RECORD_FILE));
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) > 0);
    expect(itemOf(inbox, a.id)).toMatchObject({ decisions: [], questions: [], unread: [{ line: 1, why: "the record cannot be read: decisions.md is not a plain file" }] });
    expect(d.decided(a.id, DEFAULT)).toBeUndefined();
    expect(d.park(a.id, { questions: [{ asks: "May it push?", grounds: "It needs an approval." }] })).toBeUndefined();
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("decisions.md is not a plain file");
    expect(said.filter((line) => line === "the record was not written: decisions.md is not a plain file")).toHaveLength(2);

    mkdirSync(join(runDir, "record-times.json"));
    expect(d.decided(b.id, DEFAULT)).toMatchObject({ id: 1, since: 7 });
    expect(said.filter((line) => line.startsWith("the times of the records were not written: "))).toHaveLength(1);
    expect(d.decided(b.id, ROUTE)).toMatchObject({ id: 2, since: 7 });
  });

  it("reads a record that is a link as one unread line that says so, and lists nothing of the file the link leads to; a reversal of it is refused with the same words, and the link stays a link to a file that reads as it did", async () => {
    const { c, made: repository, workItems } = await withWorkItems(["Linked"], { commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    // A file outside the worktree that reads as a record with one decision.
    const outside = join(repository.base, "outside.md");
    const text = withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds });
    writeFileSync(outside, text);
    symlinkSync(outside, join(directory, RECORD_FILE));
    const refusal = "decisions.md is a link, and Owlery reads it only as a file of its own";
    const inbox = await c.message("inbox", (m) => (itemOf(m, a.id)?.unread.length ?? 0) + (itemOf(m, a.id)?.decisions.length ?? 0) > 0);
    expect(itemOf(inbox, a.id)).toMatchObject({ decisions: [], questions: [], unread: [{ line: 1, why: `the record cannot be read: ${refusal}` }] });
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(refusal);
    expect([lstatSync(join(directory, RECORD_FILE)).isSymbolicLink(), readFileSync(outside, "utf8")]).toEqual([true, text]);
  });
});

describe("the questions a work item is parked with", () => {
  const BASE = { asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release/v0.0.2", implies: "It merges after the release." }], default: "main" };
  const FREE = { asks: "May the session push to the remote?", grounds: "A push needs the person's approval." };
  const ASKING = { by: "inspector", questions: [BASE, FREE] };
  /** The two questions of `ASKING` as the daemon sends them open, numbered from `first`. */
  const open = (since: number, first = 1) => [
    { id: first, ...BASE, by: "inspector", answer: null, since },
    { id: first + 1, ...FREE, by: "inspector", options: [], default: null, answer: null, since },
  ];
  const TYPED = "둘 다 아니고, 세 번째 방법으로";

  it("parks one work item with its questions as open blocks and tells every client, and holds nothing else: the other work item holds none and its headless session finishes, a pane starts in each of the two, a headless session starts in the parked one, a third work item is created, and a second park of the parked one adds its question", async () => {
    const { d, url, c, made, workItems, sessions } = await withWorkItems(["Parked", "Goes on"], { now: () => 1234, roleAdapter: fakeAdapter({ delayMs: 150 }) });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    const other = await client(url);
    await other.message("ready");
    const headless = await d.startRoleSession(b.id, "Still there?", PROOFER);
    await c.message("headless", (m) => m.headless.id === headless.id);
    c.messages.length = 0;
    other.messages.length = 0;
    const questions = d.park(a.id, ASKING);
    expect(questions).toEqual(open(1234));
    expect(recordIn(directory)).toMatchObject({ decisions: [], questions: [{ id: 1, asks: BASE.asks, grounds: BASE.grounds, by: "inspector", options: BASE.options, default: "main", state: { is: "open" } }, { id: 2, asks: FREE.asks, by: "inspector", options: [], default: null, state: { is: "open" } }], refusals: [] });
    for (const told of [c, other]) {
      const inbox = await told.message("inbox");
      expect(inbox.workItems).toEqual([{ ...a, questions }, b]);
      expect(inbox.sessions).toEqual(sessions);
      // Nothing but the lists is sent for it.
      expect(told.messages.filter((m) => m.type !== "headless").map((m) => m.type)).toEqual(["inbox"]);
    }
    // While the work item is parked, every request is served as before, in it and beside it.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: b.id });
    expect((await c.message("started", (m) => m.requestId === 2)).session).toMatchObject({ workItemId: b.id, alive: true });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: a.id });
    expect((await c.message("started", (m) => m.requestId === 3)).session).toMatchObject({ workItemId: a.id, alive: true });
    expect(await d.startRoleSession(a.id, "And in the parked one?", PROOFER)).toMatchObject({ workItemId: a.id, state: "working" });
    c.send({ type: "createWorkItem", requestId: 5, repo: made.repo, title: "A third", kind: "shell", cols: 80, rows: 24 });
    const third = (await c.message("workItemCreated", (m) => m.requestId === 5)).workItem;
    expect(third.questions).toEqual([]);
    // The session that was working when the park returned finishes, after the lists that carry the park.
    const finished = await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state !== "working");
    expect(finished.headless).toMatchObject({ workItemId: b.id, state: "finished", stopped: null });
    expect(c.messages.findIndex((m) => m.type === "inbox")).toBeLessThan(c.messages.indexOf(finished));
    // A park of a work item that is already parked is not refused: its question is a third open block.
    const more = d.park(a.id, { questions: [{ asks: "And the credential?", grounds: "No session holds the token." }] });
    expect(more).toEqual([{ id: 3, asks: "And the credential?", grounds: "No session holds the token.", by: null, options: [], default: null, answer: null, since: 1234 }]);
    const later = await (await client(url)).message("ready");
    expect([itemOf(later, a.id)?.questions, itemOf(later, b.id)?.questions, itemOf(later, third.id)?.questions]).toEqual([[...questions!, ...more!], [], []]);
  });

  it("writes who asks and each text of a question without the white space at its ends, 2000 characters of each at most, in one write of the file, and reads a question given no options and no default as one with neither", async () => {
    const { d, workItems } = await withWorkItems(["Parked"], { now: () => 5 });
    withDirectory(workItems[0]!);
    const long = "가".repeat(2001);
    const cut = "가".repeat(2000);
    const questions = d.park(workItems[0]!.id, {
      by: `  ${long}\n`,
      questions: [
        { asks: `\t${"q".repeat(1999)}😀 `, grounds: ` ${long} `, options: [{ label: ` ${long} `, implies: `\n${long}` }, { label: "second", implies: "" }], default: ` ${long}\n` },
        { asks: " One more? ", grounds: " It needs\nan approval. ", options: [{ label: "yes", implies: " Then it goes on. " }], default: null },
        { asks: "Free?", grounds: "A credential." },
      ],
    });
    expect(questions).toEqual([
      { id: 1, asks: "q".repeat(1999), grounds: cut, by: cut, options: [{ label: cut, implies: cut }, { label: "second", implies: "" }], default: cut, answer: null, since: 5 },
      { id: 2, asks: "One more?", grounds: "It needs an approval.", by: cut, options: [{ label: "yes", implies: "Then it goes on." }], default: null, answer: null, since: 5 },
      { id: 3, asks: "Free?", grounds: "A credential.", by: cut, options: [], default: null, answer: null, since: 5 },
    ]);
  });

  it("writes nothing and tells no client for a work item it does not keep, an archived one, one with no directory, a call with no question, a question with an empty text or empty grounds, two options of one question with one label, a default that names no option, an option with no label, a field of another type and an asker that is empty", async () => {
    const { d, c, url, workItems, sessions } = await withWorkItems(["Parked", "Archived", "No directory"], { now: () => 7 });
    const [a, archived, none] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directories = [withDirectory(a), withDirectory(archived)];
    c.send({ type: "archiveWorkItem", requestId: 1, id: archived.id, running: { panes: [sessions[1]!.id], headless: [] } });
    await c.message("inbox", (m) => m.archived.length === 1);
    c.messages.length = 0;
    const loose = d.park.bind(d) as (workItemId: unknown, asking: unknown) => unknown;
    const said = logged();
    expect(loose(99, ASKING)).toBeUndefined();
    expect(loose(String(a.id), ASKING)).toBeUndefined();
    expect(loose(archived.id, ASKING)).toBeUndefined();
    expect(loose(none.id, ASKING)).toBeUndefined();
    const refused = [
      null,
      { by: "inspector" },
      { ...ASKING, questions: [] },
      { ...ASKING, questions: {} },
      { ...ASKING, questions: [BASE, null] },
      { ...ASKING, questions: [BASE, { ...FREE, asks: "" }] },
      { ...ASKING, questions: [BASE, { ...FREE, asks: " \n\t" }] },
      { ...ASKING, questions: [{ ...FREE, asks: 3 }] },
      { ...ASKING, questions: [BASE, { ...FREE, grounds: " " }] },
      { ...ASKING, questions: [BASE, { asks: FREE.asks }] },
      { ...ASKING, questions: [{ ...BASE, options: [BASE.options[0], { label: " main ", implies: "The same label." }] }] },
      { ...ASKING, questions: [{ ...BASE, default: "develop" }] },
      { ...ASKING, questions: [{ ...BASE, default: 0 }] },
      { ...ASKING, questions: [{ ...FREE, default: "main" }] },
      { ...ASKING, questions: [{ ...BASE, options: {} }] },
      { ...ASKING, questions: [{ ...BASE, options: [null, BASE.options[1]] }] },
      // No default, so the empty label is what refuses it, and not a default that names no option.
      { ...ASKING, questions: [{ ...BASE, default: null, options: [{ label: " ", implies: "x" }, BASE.options[1]] }] },
      { ...ASKING, questions: [{ ...BASE, options: [{ label: 3, implies: "x" }, BASE.options[1]] }] },
      { ...ASKING, questions: [{ ...BASE, options: [{ label: "main" }, BASE.options[1]] }] },
      { ...ASKING, by: "" },
      { ...ASKING, by: "  " },
      { ...ASKING, by: 3 },
    ];
    for (const asking of refused) expect(loose(a.id, asking), JSON.stringify(asking)).toBeUndefined();
    // An inbox for any of them would have arrived before the refusal of a start sent after them.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["error"]);
    expect(directories.map(bytesIn)).toEqual([null, null]);
    // Each was refused before the record's writer was asked, so the log holds no line of a write that failed.
    expect(said).toEqual([]);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.questions, ready.archived[0]?.questions]).toEqual([[], []]);
    // The call as the refusals above would have it taken, so the method is the one under test.
    expect(loose(a.id, ASKING)).toEqual(open(7));
  });

  it("writes nothing of a park whose second question the record's writer refuses, the first question neither", async () => {
    const { d, workItems } = await withWorkItems(["Parked"], { now: () => 7 });
    const directory = withDirectory(workItems[0]!);
    d.decided(workItems[0]!.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    const bytes = bytesIn(directory);
    const said = logged();
    // A label that holds a backtick is no label the record's grammar takes.
    expect(d.park(workItems[0]!.id, { questions: [FREE, { ...FREE, options: [{ label: "a`b", implies: "" }] }] })).toBeUndefined();
    expect(bytesIn(directory)).toBe(bytes);
    expect(said.filter((line) => line.startsWith("the record was not written: "))).toHaveLength(1);
  });

  it("ends the park at an `answerQuestions`: each open block reads `answered` with its answer as typed, cut as every text is, the answer comes before the inbox that carries it, and the answered blocks stay in the record beside the questions of a later park", async () => {
    let clock = 1000;
    const { d, c, url, workItems } = await withWorkItems(["Parked", "Another"], { now: () => clock });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    d.park(a.id, ASKING);
    await c.message("inbox");
    const other = await client(url);
    await other.message("ready");
    c.messages.length = 0;
    clock = 2000;
    c.send({ type: "answerQuestions", requestId: 1, workItemId: a.id, answers: [{ questionId: 2, answer: `  ${TYPED}\n` }, { questionId: 1, answer: "main" }] });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    const answered = [{ ...open(1000)[0]!, answer: "main", since: 2000 }, { ...open(1000)[1]!, answer: TYPED, since: 2000 }];
    expect([itemOf(inbox, a.id)?.questions, itemOf(inbox, b.id)?.questions]).toEqual([answered, []]);
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "main" }, { is: "answered", answer: TYPED }]);
    // Every client is told, and the one that asked alone is answered.
    expect(itemOf(await other.message("inbox"), a.id)?.questions).toEqual(answered);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);

    clock = 3000;
    const again = d.park(a.id, { by: "proofer", questions: [{ asks: `${"답".repeat(2001)}?`, grounds: "An approval." }] });
    expect(again).toEqual([{ id: 3, asks: "답".repeat(2000), grounds: "An approval.", by: "proofer", options: [], default: null, answer: null, since: 3000 }]);
    // The answered questions need no answer again: the message answers the open one alone.
    clock = 4000;
    c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 3, answer: "가".repeat(2001) }] });
    await c.message("done", (m) => m.requestId === 2);
    expect(recordIn(directory)?.questions.map(({ id, state }) => [id, state])).toEqual([[1, { is: "answered", answer: "main" }], [2, { is: "answered", answer: TYPED }], [3, { is: "answered", answer: "가".repeat(2000) }]]);
  });

  it("refuses an `answerQuestions` that leaves an open question out, answers an id that is no open question of the record or one question twice, gives an empty answer, names a work item with no open question, one with no directory or one it does not keep, or is of another shape, with the file byte for byte as it stood and no inbox after", async () => {
    let clock = 1000;
    const { d, c, url, workItems } = await withWorkItems(["Parked", "Never parked", "Answered", "No directory"], { now: () => clock });
    const [a, b, answered, none] = workItems as [(typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0], (typeof workItems)[0]];
    const directories = [withDirectory(a), withDirectory(b), withDirectory(answered)];
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    d.park(a.id, ASKING);
    d.park(answered.id, { by: "proofer", questions: [FREE] });
    c.send({ type: "answerQuestions", requestId: 1, workItemId: answered.id, answers: [{ questionId: 1, answer: "Yes." }] });
    await c.message("inbox", (m) => itemOf(m, answered.id)?.questions[0]?.answer === "Yes.");
    const bytes = directories.map(bytesIn);
    c.messages.length = 0;
    clock = 2000;
    // The decision took the id 1, so the two questions of the park are 2 and 3.
    const both = [{ questionId: 2, answer: "main" }, { questionId: 3, answer: TYPED }];
    const shape = "an answer names a work item and gives an answer to each of its open questions";
    const refusals = [
      [2, { workItemId: a.id, answers: [both[0]] }, "Question 3 has no answer."],
      [3, { workItemId: a.id, answers: [] }, "Question 2 has no answer."],
      [4, { workItemId: a.id, answers: [...both, { questionId: 9, answer: "a third" }] }, `Work item ${a.id} holds no open question 9.`],
      [5, { workItemId: a.id, answers: [...both, { questionId: 1, answer: "a decision's id" }] }, `Work item ${a.id} holds no open question 1.`],
      [6, { workItemId: a.id, answers: [...both, { questionId: 3, answer: "again" }] }, "Question 3 is answered twice."],
      [7, { workItemId: a.id, answers: [both[0], { questionId: 3, answer: " \n\t" }] }, "Give an answer to question 3."],
      [8, { workItemId: b.id, answers: both }, `Work item ${b.id} waits for no answer.`],
      [9, { workItemId: answered.id, answers: [{ questionId: 1, answer: "another" }] }, `Work item ${answered.id} waits for no answer.`],
      [10, { workItemId: none.id, answers: both }, `Work item ${none.id} has no record of decisions.`],
      [11, { workItemId: 99, answers: both }, "no work item 99"],
      [12, { workItemId: String(a.id), answers: both }, shape],
      [13, { workItemId: a.id, answers: { 2: "main", 3: TYPED } }, shape],
      [14, { workItemId: a.id, answers: [both[0], null] }, shape],
      [15, { workItemId: a.id, answers: [both[0], { questionId: "3", answer: TYPED }] }, shape],
      [16, { workItemId: a.id, answers: [both[0], { questionId: 3, answer: 3 }] }, shape],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "answerQuestions", requestId, ...fields });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(refusals.map(() => "error").concat("error"));
    expect(directories.map(bytesIn)).toEqual(bytes);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.questions, itemOf(ready, b.id)?.questions]).toEqual([open(1000, 2), []]);
    // The message as the refusals above would have it taken, so the case is the one under test.
    c.send({ type: "answerQuestions", requestId: 20, workItemId: a.id, answers: both });
    expect(await c.message("done", (m) => m.requestId === 20)).toEqual({ type: "done", requestId: 20 });
  });

  it("takes an answer for an archived work item, lists it under `archived` with its questions as answered, and reads its record again at its restore, in the inbox that lists it as restored", async () => {
    const { d, c, workItems, sessions } = await withWorkItems(["Archived"], { now: () => 9 });
    const archived = workItems[0]!;
    const directory = withDirectory(archived);
    d.park(archived.id, ASKING);
    c.send({ type: "archiveWorkItem", requestId: 1, id: archived.id, running: { panes: [sessions[0]!.id], headless: [] } });
    expect((await c.message("inbox", (m) => m.archived.length === 1)).archived[0]?.questions).toEqual(open(9));
    c.send({ type: "answerQuestions", requestId: 2, workItemId: archived.id, answers: [{ questionId: 1, answer: "main" }, { questionId: 2, answer: TYPED }] });
    await c.message("done", (m) => m.requestId === 2);
    expect((await c.message("inbox", (m) => m.archived[0]?.questions[0]?.answer === "main")).archived[0]?.questions.map(({ answer }) => answer)).toEqual(["main", TYPED]);
    // A block a stage wrote while the work item was archived, which no pass read.
    const file = join(directory, RECORD_FILE);
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "default", decided: "Start from main.", grounds: "The default base." }));
    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 3, id: archived.id });
    const restored = await c.message("inbox");
    expect([restored.archived, restored.workItems.map(({ decisions }) => decisions.map(({ id, since }) => [id, since]))]).toEqual([[], [[[3, 9]]]]);
  });
});

describe("the batch of a request", () => {
  const WHOLE = { label: "Whole Owl Chain", implies: "review rounds with their fix passes, the broad gate and the inspection" };
  const ALONE = { label: "Inspection only", implies: "the broad gate and the inspection, with no review round" };
  const ROUTE_QUESTION = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [WHOLE, ALONE], default: WHOLE.label };
  const DRAFT = { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" };
  const BASE = { asks: "Which base does the work start from?", grounds: "No document names it.", by: "framer", options: [{ label: "main", implies: "" }, { label: "release", implies: "" }], default: "main" };
  const PUSH = { asks: "May the session push?", grounds: "A push needs the person's approval.", by: "inspector" };
  const TYPED = "초안은 남기지 않습니다";
  const CLOCK = Date.UTC(2026, 10, 30, 12);
  /** The record of the first work item: the route question and a question of the framer's, ids 1 and 2. */
  const ROUTED = withBatchQuestion(withBatchQuestion("", ROUTE_QUESTION), DRAFT);
  /** The record of the second: two questions of the batch, ids 1 and 2, and a question that parks it, id 3. */
  const TWICE = withQuestion(withBatchQuestion(withBatchQuestion("", DRAFT), BASE), PUSH);
  const SHAPE = "an answer of a batch names its request, and gives the work item, the question and an answer for each open question of its batch";

  /** Two work items handed over in request 1 with the records given, and a third in request 2 whose record holds no batch yet, each with its directory. */
  const handed = async (first: string, second: string) => {
    const given = await withWorkItems(["Routed", "Asked twice", "Framing"], { now: () => CLOCK });
    const [a, b, framing] = given.workItems as [WorkItem, WorkItem, WorkItem];
    const directories = [withDirectory(a, "1-routed"), withDirectory(b, "2-asked"), withDirectory(framing, "3-framing")] as const;
    writeFileSync(join(directories[0], RECORD_FILE), first);
    writeFileSync(join(directories[1], RECORD_FILE), second);
    const { d, c, url } = await handedOver(given, [[a.id, b.id], [framing.id]], { now: () => CLOCK });
    /** The bytes of each record and each routing of the two worktrees of request 1. */
    const bytes = (): (string | null)[] => directories.slice(0, 2).flatMap((directory) => [bytesIn(directory), readFileSync(join(directory, "routing.md"), "base64")]);
    return { d, c, url, a, b, framing, directories, bytes };
  };

  it("writes the answers of every work item of a ready request at once, rewrites the routing whose route question was answered with another route, answers `done` before the inbox that carries them, and leaves a question that parks open", async () => {
    const { c, url, a, b, framing, directories } = await handed(ROUTED, TWICE);
    const ready = await (await client(url)).message("ready");
    expect([itemOf(ready, a.id)?.request, itemOf(ready, b.id)?.request, itemOf(ready, framing.id)?.request]).toEqual([1, 1, 2]);
    const untouched = readFileSync(join(directories[1], "routing.md"), "utf8");
    c.send({
      type: "answerBatch",
      requestId: 1,
      request: 1,
      answers: [
        { workItemId: b.id, questionId: 2, answer: "release" },
        { workItemId: a.id, questionId: 1, answer: ALONE.label },
        { workItemId: a.id, questionId: 2, answer: `  ${TYPED}\n` },
        { workItemId: b.id, questionId: 1, answer: "No." },
      ],
    });
    const inbox = await c.message("inbox");
    expect(c.messages.slice(0, 2).map((m) => m.type)).toEqual(["done", "inbox"]);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 1 });
    expect(recordIn(directories[0])?.questions.map(({ id, asked, state }) => [id, asked, state])).toEqual([
      [1, "batch", { is: "answered", answer: ALONE.label }],
      [2, "batch", { is: "answered", answer: TYPED }],
    ]);
    expect(recordIn(directories[1])?.questions.map(({ id, asked, state }) => [id, asked, state])).toEqual([
      [1, "batch", { is: "answered", answer: "No." }],
      [2, "batch", { is: "answered", answer: "release" }],
      [3, "park", { is: "open" }],
    ]);
    const routing = readFileSync(join(directories[0], "routing.md"), "utf8");
    expect(routeRows(routing)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", destination: "open the pull request" });
    expect(routing).toContain(`\n## Why this way\n\nChanged ${dayOf(CLOCK)} by the person, in the batch: Inspection only.\n`);
    // The second work item's route question was none, so its routing is the one it was.
    expect(readFileSync(join(directories[1], "routing.md"), "utf8")).toBe(untouched);
    // A question of the batch says so in the lists, and a question that parks says nothing of it, as an earlier daemon's did.
    expect(itemOf(inbox, a.id)?.questions.map(({ id, asked, sets, answer }) => [id, asked, sets, answer])).toEqual([
      [1, "batch", "route", ALONE.label],
      [2, "batch", null, TYPED],
    ]);
    expect(itemOf(inbox, b.id)?.questions.map((question) => "asked" in question)).toEqual([true, true, false]);
  });

  it("refuses an `answerBatch` that leaves an open question of the batch out, names a question that is none of the batch's of the request, answers one twice, gives an empty answer, answers a route question with no option of it or with a route its routing does not take, names a request that is not ready or that nothing bears, or is of another shape, and one where a worktree of the request cannot take the word, with each record and each routing of the request byte for byte as it stood", async () => {
    const reviewed = withBatchQuestion(withBatchQuestion("", { ...ROUTE_QUESTION, options: [WHOLE, ALONE, { label: "Review only", implies: "review rounds and nothing after them" }] }), DRAFT);
    const { c, a, b, framing, bytes } = await handed(reviewed, TWICE);
    const before = bytes();
    const all = [
      { workItemId: a.id, questionId: 1, answer: ALONE.label },
      { workItemId: a.id, questionId: 2, answer: TYPED },
      { workItemId: b.id, questionId: 1, answer: "No." },
      { workItemId: b.id, questionId: 2, answer: "main" },
    ];
    const [route, ...rest] = all as [(typeof all)[0], ...typeof all];
    const refusals = [
      [2, { request: 1, answers: rest }, `Question 1 of work item ${a.id} has no answer.`],
      [3, { request: 1, answers: [] }, `Question 1 of work item ${a.id} has no answer.`],
      [4, { request: 1, answers: [...all, { workItemId: b.id, questionId: 3, answer: "Yes." }] }, `Work item ${b.id} holds no open question 3 of the batch of request 1.`],
      [5, { request: 1, answers: [...all, { workItemId: framing.id, questionId: 1, answer: "Yes." }] }, `Work item ${framing.id} holds no open question 1 of the batch of request 1.`],
      [6, { request: 1, answers: [...all, route] }, `Question 1 of work item ${a.id} is answered twice.`],
      [7, { request: 1, answers: [{ ...route, answer: " \n\t" }, ...rest] }, `Give an answer to question 1 of work item ${a.id}.`],
      [8, { request: 1, answers: [{ ...route, answer: "inspection only" }, ...rest] }, `Question 1 of work item ${a.id} takes one of its options: Whole Owl Chain, Inspection only or Review only.`],
      [9, { request: 1, answers: [{ ...route, answer: "Review only" }, ...rest] }, "the review alone stops at the branch, and the routing's destination is `open the pull request`"],
      [10, { request: 2, answers: [] }, "The request's batch is not ready: Framing is still being framed."],
      [11, { request: 9, answers: all }, "no request 9"],
      [12, { request: "1", answers: all }, SHAPE],
      [13, { request: 1, answers: { 1: ALONE.label } }, SHAPE],
      [14, { request: 1, answers: [...rest, { ...route, questionId: "1" }] }, SHAPE],
      [15, { request: 1, answers: [...rest, null] }, SHAPE],
    ] as const;
    for (const [requestId, fields, message] of refusals) {
      c.send({ type: "answerBatch", requestId, ...(fields as object) } as never);
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message });
    }
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(refusals.map(() => "error").concat("error"));
    expect(bytes()).toEqual(before);
    // The second work item's worktree cannot take the word, so the first one's answers, which come first, are not written either.
    git(b.worktree, "checkout", "--quiet", "--detach");
    c.send({ type: "answerBatch", requestId: 20, request: 1, answers: all });
    expect((await c.message("error", (m) => m.requestId === 20)).message).toMatch(/^Nothing was written: .+ Send it again once the worktree is on its branch and nothing is under way in it\.$/u);
    expect(bytes()).toEqual(before);
    git(b.worktree, "checkout", "--quiet", branchOf(b));
    // The message as the refusals above would have it taken, so the case is the one under test.
    c.send({ type: "answerBatch", requestId: 21, request: 1, answers: all });
    expect(await c.message("done", (m) => m.requestId === 21)).toEqual({ type: "done", requestId: 21 });
  });

  it("leaves the routing of a judged direct under a destination that opens the pull request as it stands, its `route` block among it, where its route question is answered with its default, so its judgment made with nothing built stands to be made again on a build (scenario 6)", async () => {
    const given = await withWorkItems(["Judged direct"], { now: () => CLOCK });
    const [a] = given.workItems as [WorkItem];
    const directory = withDirectory(a, "1-judged-direct");
    const left = routingText("1-judged-direct", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) });
    const judged = judgedRoutingText(left, { route: "direct", grounds: "One line of the README changes.", look: null }, null, dayOf(CLOCK));
    writeFileSync(join(directory, "routing.md"), judged);
    const asked = routeQuestion(judged);
    if (asked === null) throw new Error("the judged routing asks no route question");
    writeFileSync(join(directory, RECORD_FILE), withBatchQuestion("", asked));
    const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK });
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    // The answer took the judged route, so no line of the routing changed, and its block still holds a judgment that read nothing built.
    const routing = readFileSync(join(directory, "routing.md"), "utf8");
    expect(routing).toBe(judged);
    expect(routeRows(routing)).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", left: { judged: { read: null, by: "orchestrator" } } });
    expect(recordIn(directory)?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Direct, left to your look" }]);
  });

  it("writes the `Models` row from the answers to the questions of a model, a stage on the answer's model where it differs from its default and none where it is its default, refuses an answer that names none of the options with nothing written, and writes no row where every answer keeps the default (scenario 12)", async () => {
    const recommended = async (answer: string, own: ReadonlyMap<StageName, ModelChoice>, refuses = false) => {
      const given = await withWorkItems(["Recommended"], { now: () => CLOCK });
      const [a] = given.workItems as [WorkItem];
      const directory = withDirectory(a, "1-recommended");
      const left = routingText("1-recommended", branchOf(a), dayOf(CLOCK), null, { route: "left", destination: "pull-request", answered: dayOf(CLOCK) });
      const judged = withModels(judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, dayOf(CLOCK), [{ stage: "round", model: "sonnet", grounds: "The change is small." }]), own);
      writeFileSync(join(directory, "routing.md"), judged);
      const asked = routeQuestion(judged);
      if (asked === null) throw new Error("the judged routing asks no route question");
      writeFileSync(join(directory, RECORD_FILE), [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
      const { c } = await handedOver(given, [[a.id]], { now: () => CLOCK, bundleDir: join(__dirname, "..", "role-bundle") });
      c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: asked.default ?? "" }, { workItemId: a.id, questionId: 2, answer }] });
      const said = await c.message(refuses ? "error" : "done", (m) => m.requestId === 1);
      return { id: a.id, said, routing: readFileSync(join(directory, "routing.md"), "utf8"), judged, record: recordIn(directory) };
    };
    const taken = await recommended("Sonnet", new Map([["inspection", "fable"]]));
    expect(taken.said).toEqual({ type: "done", requestId: 1 });
    // The routing's own choice stays beside the answered stage, in the order of the stages.
    expect(routeRows(taken.routing)?.models).toEqual({ reads: true, choice: new Map([["round", "sonnet"], ["inspection", "fable"]]) });
    expect(taken.record?.questions.map(({ state }) => state)).toEqual([{ is: "answered", answer: "Whole Owl Chain" }, { is: "answered", answer: "Sonnet" }]);
    // The Owl Chain's rounds run on Opus, so an answer of Opus leaves the stage out of the row: here it takes the stage the row named out, and the row with it.
    const opus = await recommended("Opus", new Map([["round", "haiku"]]));
    expect(opus.said).toEqual({ type: "done", requestId: 1 });
    expect(opus.judged).toContain("| Models | round: haiku |");
    expect(opus.routing).not.toContain("| Models |");
    // Where every answer keeps the default and the routing holds no row, the routing stands as it was.
    const kept = await recommended("Opus", new Map());
    expect(kept.routing).toBe(kept.judged);
    const refused = await recommended("sonnet", new Map(), true);
    expect(refused.said).toEqual({ type: "error", requestId: 1, message: `Question 2 of work item ${String(refused.id)} takes one of its options: Fable, Opus, Sonnet or Haiku.` });
    expect(refused.routing).toBe(refused.judged);
    expect(refused.record?.questions.map(({ state }) => state.is)).toEqual(["open", "open"]);
  });

  it("answers the question that parks a work item of a request at an `answerQuestions`, and refuses there a question of the batch, which its request's answer takes", async () => {
    const { c, a, b, directories } = await handed(ROUTED, TWICE);
    const said = `Question 1 is asked in the batch, and is answered with the rest of its request on the question screen.`;
    c.send({ type: "answerQuestions", requestId: 1, workItemId: b.id, answers: [{ questionId: 1, answer: "No." }, { questionId: 3, answer: "Yes." }] });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: said });
    // A work item whose open questions are all the batch's is no work item that waits for no answer.
    c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 1, answer: ALONE.label }] });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: said });
    expect(recordIn(directories[0])?.questions.map(({ state }) => state.is)).toEqual(["open", "open"]);
    c.send({ type: "answerQuestions", requestId: 3, workItemId: b.id, answers: [{ questionId: 3, answer: "Yes." }] });
    expect(await c.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    expect(recordIn(directories[1])?.questions.map(({ id, state }) => [id, state.is])).toEqual([
      [1, "open"],
      [2, "open"],
      [3, "answered"],
    ]);
  });
});

describe("what a work item's records say of its chain", () => {
  const FENCE = "```";
  const A = "a".repeat(40);
  const B = "b".repeat(40);
  const run = (tree: string): string => `${FENCE}iadd\nrun: ${tree} against ${"c".repeat(40)}\n${FENCE}\n`;
  const verdict = (commit: string, says: string): string => `${FENCE}iadd\ntarget: ${commit} against main\nVerdict: ${says}\n${FENCE}\n`;
  /** A file of the directory, the folders above it made. */
  const put = (directory: string, path: string, text: string): void => {
    mkdirSync(join(directory, path, ".."), { recursive: true });
    writeFileSync(join(directory, path), text);
  };

  it("sends a work item whose worktree holds no directory of its own with no frame, no round, no gate and no verdict, at its creation, in `ready` and in an `inbox`", async () => {
    const { c, url, workItems } = await withWorkItems(["No directory"], { commitPollMs: 30 });
    const a = workItems[0]!;
    expect(a.recorded).toEqual(NOTHING_RECORDED);
    expect(itemOf(await (await client(url)).message("ready"), a.id)?.recorded).toEqual(NOTHING_RECORDED);
    c.send({ type: "setWorkItem", requestId: 1, id: a.id, pinned: true });
    expect(itemOf(await c.message("inbox"), a.id)?.recorded).toEqual(NOTHING_RECORDED);
  });

  it("reads the records of a work item's directory at every pass, uncommitted and once committed alike, the last block of the gate's record and of the inspection, and a reason of 2000 characters at most, and sends every client the lists where they read otherwise and nothing where they read the same", async () => {
    const { c, url, workItems } = await withWorkItems(["Recorded", "Another"], { commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    const other = await client(url);
    await other.message("ready");
    put(directory, "frame/design.md", "# Design\n");
    for (const n of [1, 2, 3]) put(directory, `trail/rounds/round-${n}.md`, `# Round ${n}\n`);
    put(directory, "trail/gate.md", `${run(A)}\n${run(B)}`);
    put(directory, "inspection.md", `${verdict(A, "withheld reason: The suite failed.")}\n${verdict(B, "cleared")}`);
    expect(git(a.worktree, "status", "--porcelain", "--", "agentory")).toContain("?? agentory/");
    const said = { framed: true, rounds: 3, gate: B, verdict: { is: "cleared", commit: B, says: null } };
    for (const told of [c, other]) {
      const inbox = await told.message("inbox", (m) => itemOf(m, a.id)?.recorded?.rounds === 3);
      expect([itemOf(inbox, a.id)?.recorded, itemOf(inbox, b.id)?.recorded]).toEqual([said, NOTHING_RECORDED]);
    }

    // Committed, the records read the same: the inbox the new commit sends carries them as they were.
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "records");
    const committed = await c.message("inbox", (m) => itemOf(m, a.id)?.newCommits === 1);
    expect(itemOf(committed, a.id)?.recorded).toEqual(said);
    // A pass that reads the records as it read them last sends nothing.
    await settled(c);
    c.messages.length = 0;
    // A wait that measures time on purpose: a pass that sent something would have sent it within it.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(c.messages).toEqual([]);

    // A record that reads otherwise is sent, and a reason is cut at 2000 characters.
    put(directory, "inspection.md", verdict(A, `withheld reason: ${"가".repeat(2001)}`));
    const withheld = await c.message("inbox", (m) => itemOf(m, a.id)?.recorded?.verdict?.is === "withheld");
    expect(itemOf(withheld, a.id)?.recorded).toEqual({ ...said, verdict: { is: "withheld", commit: A, says: "가".repeat(2000) } });
  });
});

describe("the issue a work item was picked from", () => {
  const URL = "https://github.com/owner/project/issues/7";
  const RECORD = issueRecordText({ number: 7, title: "Start from an issue", url: URL, state: "open", labels: [], assignees: [], updatedAt: "", author: "owner", createdAt: "2026-11-20T09:00:00Z", body: "Do it.", comments: [] }, Date.UTC(2026, 10, 29));

  it("reads the issue from issue.md of a work item's directory at every pass, uncommitted and once committed alike, sends every client the lists where it reads otherwise, and sends none for a record the reader refuses, which the log names", async () => {
    const { c, url, workItems } = await withWorkItems(["Picked", "Another"], { commitPollMs: 30 });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    expect([a.issue, b.issue]).toEqual([null, null]);
    const directory = withDirectory(a);
    const said = logged();
    writeFileSync(join(directory, "issue.md"), RECORD);
    const read = await c.message("inbox", (m) => itemOf(m, a.id)?.issue !== null && itemOf(m, a.id)?.issue !== undefined);
    expect([itemOf(read, a.id)?.issue, itemOf(read, b.id)?.issue]).toEqual([{ number: 7, title: "Start from an issue", url: URL }, null]);
    expect(itemOf(await (await client(url)).message("ready"), a.id)?.issue).toEqual({ number: 7, title: "Start from an issue", url: URL });
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "records");
    expect(itemOf(await c.message("inbox", (m) => itemOf(m, a.id)?.newCommits === 1), a.id)?.issue).toEqual({ number: 7, title: "Start from an issue", url: URL });
    // A record the reader refuses names no issue, and the log says why.
    writeFileSync(join(directory, "issue.md"), RECORD.replace("state: open", "state: Open"));
    await c.message("inbox", (m) => itemOf(m, a.id)?.issue === null);
    expect(said).toContain(`the issue's record of work item ${String(a.id)} names no issue: its reader refuses it`);
  });
});

describe("the inspection a work item's head holds", { timeout: 60_000 }, () => {
  const NAME = "1795396351-cleared-work";
  /** A daemon whose one work item's branch the case clears by committing the records, and the work item once the lists carry its inspection as `cleared`. */
  async function cleared() {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // The case sends nothing from here on: what the lists carry, the daemon read by itself.
    const inspection = await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id)?.inspection : undefined));
    expect(inspection).toEqual({ state: "cleared", commit: gate, why: null });
    return { made, c, a, gate };
  }
  const lapsed = (c: Awaited<ReturnType<typeof cleared>>["c"], id: number) => c.until(() => (c.workItem(id)?.inspection?.state === "lapsed" ? c.workItem(id)?.inspection : undefined));

  it("sends the head as reviewed, with the route the routing at the head names, where the route takes no inspection and the rounds hold, and stops once a commit after the round owes another (scenario 8)", async () => {
    const { c, workItems } = await standing(cleanups, ["Reviewed work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const directory = `agentory/threads/${NAME}`;
    write(a.worktree, `${directory}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    const routed = commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.worktree, `${directory}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${NAME}`, `${routed} against main`));
    const settledAt = commitAll(a.worktree, "chore: record review round 1");
    const reviewed = await c.until(() => (c.workItem(a.id)?.reviewed === settledAt ? c.workItem(a.id) : undefined));
    expect([reviewed.route, reviewed.inspection]).toEqual([{ route: "review", destination: "stop" }, null]);
    write(a.worktree, "feature.txt", "A greeting, changed after the round\n");
    const moved = commitAll(a.worktree, "fix: change the greeting");
    const owed = await c.until(() => (moved.startsWith(c.workItem(a.id)?.commits?.[0]?.hash ?? "-") ? c.workItem(a.id) : undefined));
    expect(["reviewed" in owed, owed.route]).toEqual([false, { route: "review", destination: "stop" }]);
  });

  it("sends the route left to the orchestrator with no judgment while the routing's block holds none, and with the judgment once a commit of the judged routing stands at the head, a judged direct as direct", async () => {
    const { c, workItems } = await standing(cleanups, ["Left work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const routing = `agentory/threads/${NAME}/routing.md`;
    const left = routingText(NAME, branchOf(a), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY });
    write(a.worktree, routing, left);
    commitAll(a.worktree, "chore: declare the work item's routing");
    const waiting = await c.until(() => (c.workItem(a.id)?.route?.left !== undefined ? c.workItem(a.id)?.route : undefined));
    expect(waiting).toEqual({ route: "whole", destination: "pull-request", left: { judged: null } });
    write(a.worktree, routing, judgedRoutingText(left, { route: "inspection", grounds: "One heading's words change.", look: null }, null, TODAY));
    commitAll(a.worktree, "chore: record the orchestrator's judgment of the work item's route");
    const judged = await c.until(() => (c.workItem(a.id)?.route?.left?.judged ? c.workItem(a.id)?.route : undefined));
    expect(judged).toEqual({ route: "inspection", destination: "pull-request", left: { judged: { day: TODAY, read: null, by: "orchestrator", grounds: "One heading's words change." } } });
    // A judged direct writes `straight to the PR` with `none`, and is sent as direct with the person's destination, not as the inspection alone.
    write(a.worktree, routing, judgedRoutingText(left, { route: "direct", grounds: "The hero's two lines change.", look: "Read the hero's two lines." }, null, TODAY));
    commitAll(a.worktree, "chore: record the orchestrator's judgment of the work item's route");
    const direct = await c.until(() => (c.workItem(a.id)?.route?.left?.judged?.grounds === "The hero's two lines change." ? c.workItem(a.id)?.route : undefined));
    expect(direct).toEqual({ route: "direct", destination: "pull-request", left: { judged: { day: TODAY, read: null, by: "orchestrator", grounds: "The hero's two lines change." } } });
  });

  it("lapses a cleared work item within the read interval after a commit made with git in its worktree, and no message of a client asks for it", async () => {
    const { c, a, gate } = await cleared();
    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    expect(await lapsed(c, a.id)).toEqual({ state: "lapsed", commit: gate, why: `\`feature.txt\` changed after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("lapses a cleared work item when the branch is moved from the repository's main checkout with git update-ref, which no worktree's checkout makes", async () => {
    const { made, c, a, gate } = await cleared();
    const at = git(made.repo, "rev-parse", `refs/heads/${a.branch}`).trim();
    // A commit of the branch's tree with one file changed, made in the main checkout through an index of its own.
    const index = join(made.base, "moved.index");
    const env = { ...process.env, GIT_INDEX_FILE: index };
    const blob = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: made.repo, input: "Changed from the main checkout\n", encoding: "utf8" }).stdout.trim();
    spawnSync("git", ["read-tree", at], { cwd: made.repo, env });
    spawnSync("git", ["update-index", "--cacheinfo", `100644,${blob},feature.txt`], { cwd: made.repo, env });
    const tree = spawnSync("git", ["write-tree"], { cwd: made.repo, env, encoding: "utf8" }).stdout.trim();
    const moved = spawnSync("git", ["commit-tree", tree, "-p", at, "-m", "fix: change the greeting elsewhere"], { cwd: made.repo, encoding: "utf8" }).stdout.trim();
    git(made.repo, "update-ref", `refs/heads/${a.branch}`, moved, at);
    expect(await lapsed(c, a.id)).toEqual({ state: "lapsed", commit: gate, why: `\`feature.txt\` changed after the cleared commit \`${gate.slice(0, 7)}\`.` });
  });

  it("sends the commits the records at the head name once the head moves past a round record, a gate's run and a verdict, and the commit that lapsed the inspection once one does; and none for a work item whose worktree holds no directory of its own (#426)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work", "Plain work"], { commitPollMs: 50 });
    const [a, b] = workItems as [(typeof workItems)[number], (typeof workItems)[number]];
    write(b.worktree, "plain.txt", "A plain file\n");
    const plain = commitAll(b.worktree, "feat: add a plain file");
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    // Round 1 read the routing's commit, the one under the commit of its record.
    const routed = git(a.worktree, "rev-parse", `${gate}~1`).trim();
    const read = await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id)?.commitMarks : undefined));
    expect(read).toEqual([
      { commit: routed, by: "round", round: 1 },
      { commit: gate, by: "gate" },
      { commit: gate, by: "verdict", is: "cleared" },
    ]);
    write(a.worktree, "feature.txt", "A greeting, changed after the inspection\n");
    const changed = commitAll(a.worktree, "fix: change the greeting");
    const lapsedRead = await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? c.workItem(a.id)?.commitMarks : undefined));
    expect(lapsedRead?.at(-1)).toEqual({ commit: changed, by: "lapse" });
    const plainRead = await c.until(() => (plain.startsWith(c.workItem(b.id)?.commits?.[0]?.hash ?? "-") ? c.workItem(b.id) : undefined));
    expect("commitMarks" in plainRead).toBe(false);
  });

  it("sends a lapsed inspection's sentence cut at 2000 characters, where it quotes a long line of a record the reader refuses", async () => {
    const { c, a, gate } = await cleared();
    const record = `agentory/threads/${NAME}/trail/rounds/round-2.md`;
    mkdirSync(join(a.worktree, record, ".."), { recursive: true });
    writeFileSync(join(a.worktree, record), roundRecord(`# Review round 2: ${NAME}`, "x".repeat(3000)));
    git(a.worktree, "add", record);
    git(a.worktree, "commit", "--quiet", "-m", "chore: record review round 2");
    const inspection = await lapsed(c, a.id);
    expect([inspection?.commit, inspection?.why?.length]).toEqual([gate, 2000]);
    expect(inspection?.why).toMatch(new RegExp(`^The records at the head do not read: the reader refuses line 4 of ${record.replace(/\./gu, "\\.")}: \`target: x+$`, "u"));
  });

  it("sends a work item with no `inspection` until it has read the branch, so a `ready` that goes out before git answered carries none, and the lists that follow the read carry the inspection, or null where the head holds none", async () => {
    const stood = await standing(cleanups, ["Cleared work", "Uninspected work"], { commitPollMs: 60_000 });
    const [a, b] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    await stood.d.close();
    // Each git call waits a fifth of a second, four times the wait of the daemon that starts now, so its `ready` goes out before it has read either branch.
    watchedGit(stood.made.base, 0.2);
    const c = await chainClient((await stood.start({ readyWaitMs: 50 })).url, cleanups);
    const ready = await c.message("ready");
    expect(ready.workItems.map((w) => [w.id, "inspection" in w])).toEqual([[a.id, false], [b.id, false]]);
    const read = await c.until(() => {
      const [clearedItem, uninspectedItem] = [c.workItem(a.id), c.workItem(b.id)];
      return clearedItem?.inspection?.state === "cleared" && uninspectedItem !== undefined && "inspection" in uninspectedItem ? [clearedItem.inspection, uninspectedItem.inspection] : undefined;
    });
    expect(read).toEqual([{ state: "cleared", commit: gate, why: null }, null]);
  });

  it("sends no inspection for a work item whose head holds none, though a pane of it prints `Verdict: cleared` and its stored chain rests", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { commitPollMs: 50, commandFor: () => ({ command: "/bin/sh", args: ["-c", "printf 'Verdict: cleared\\n'; sleep 30"], env: {} }) });
    const a = stood.workItems[0]!;
    // The records of a chain that has a gate's run and no inspection, and a stored chain that rests, which the store's file is given.
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit, inspection: false });
    expect((await stood.c.asked({ type: "setWorkItem", requestId: 9, id: a.id, pinned: true })).type).toBe("done");
    await stood.d.close();
    const file = join(stood.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain?: unknown }[] }[] };
    Object.assign(stored.repositories[0]?.workItems.find(({ id }) => id === a.id) ?? {}, { chain: { state: "rested", says: "The inspector cleared ccccccc, after round 1.", since: 3, stages: [] } });
    writeFileSync(file, JSON.stringify(stored));
    const c = await chainClient((await stood.start()).url, cleanups);
    await c.message("ready");
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
    const { session } = await c.message("started");
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === session.id && m.data.includes("Verdict: cleared")) ? true : undefined));
    // The read of the branch has run once it lists the commits of the records, and the chain still rests.
    const read = await c.until(() => {
      const item = c.workItem(a.id);
      return item?.commits?.some(({ subject }) => subject === "chore: record the broad gate's run") ? item : undefined;
    });
    expect(read.chain).toMatchObject({ state: "rested" });
    expect(read.inspection).toBeNull();
  });
});

describe("the work a branch took from another work item's branch", { timeout: 60_000 }, () => {
  it("sends `took` at the head that merged another work item's branch the base does not hold, with the merge, the commit it took, its work item and the sentence, and null once the branch is reset to the commit before the merge (scenario 5 of #457)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Took work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    const NAME = "1795396351-took-work";
    write(a.worktree, `agentory/threads/${NAME}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", `IADD-Routing: ${NAME}`);
    const own = git(a.worktree, "rev-parse", "HEAD").trim();
    // Another work item's branch from `main`, whose commit carries its routing trailer.
    git(made.repo, "checkout", "--quiet", "-b", "other", "main");
    write(made.repo, "other.txt", "Other\n");
    git(made.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
    expect(spawnSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } }).status).toBe(0);
    const taken = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "main");
    await c.until(() => (c.workItem(a.id)?.took === null ? true : undefined));
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = git(a.worktree, "rev-parse", "HEAD").trim();
    const took = await c.until(() => c.workItem(a.id)?.took ?? undefined);
    expect(took).toEqual({ at: merge, commit: taken, workItem: "1795388800-other", says: takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }) });
    git(a.worktree, "reset", "--quiet", "--hard", own);
    // The lists carried `took` at the merge, so a null is the reading of the head after the reset.
    expect(await c.until(() => (c.workItem(a.id)?.took === null ? true : undefined))).toBe(true);
    // The base branch moves on with a commit of a work item that landed, and a merge of the base brings it: the base holds it, so nothing is named.
    write(made.repo, "landed.txt", "Landed\n");
    git(made.repo, "add", "landed.txt");
    git(made.repo, "commit", "--quiet", "-m", "feat: landed", "-m", "IADD-Routing: 1795388900-landed");
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge main", "main");
    const based = await c.until(() => (c.workItem(a.id)?.commits?.[0]?.subject === "merge main" ? c.workItem(a.id) : undefined));
    expect(based.took).toBeNull();
  });

  it("still names the merge where the stored base branch names no commit any more, as after it was renamed, since the base commit alone bounds the reading, as it bounds the chain's (scenario 5 of #457)", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Took work"], { commitPollMs: 50 });
    const a = workItems[0]!;
    expect(a.baseBranch).toBe("main");
    const NAME = "1795396351-took-work";
    write(a.worktree, `agentory/threads/${NAME}/routing.md`, routingText(NAME, branchOf(a), TODAY));
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", `IADD-Routing: ${NAME}`);
    git(made.repo, "checkout", "--quiet", "-b", "other", "main");
    write(made.repo, "other.txt", "Other\n");
    git(made.repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, as in the case before.
    expect(spawnSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: made.repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } }).status).toBe(0);
    const taken = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "main");
    git(a.worktree, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = git(a.worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (c.workItem(a.id)?.took?.at === merge ? true : undefined));
    // The stored base branch now names no commit, and the head moves on.
    git(made.repo, "branch", "-m", "main", "trunk");
    write(a.worktree, "after.txt", "After\n");
    git(a.worktree, "add", "after.txt");
    git(a.worktree, "commit", "--quiet", "-m", "feat: after the merge");
    const after = await c.until(() => (c.workItem(a.id)?.commits?.[0]?.subject === "feat: after the merge" ? c.workItem(a.id) : undefined));
    expect(after.took).toEqual({ at: merge, commit: taken, workItem: "1795388800-other", says: takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }) });
  });
});

describe("the stage a pane's session runs", { timeout: 60_000 }, () => {
  /** A daemon whose clock the case moves, with work items of these titles and no pass of reads while the case runs, and a pane's command the case names before each start. */
  async function stagesOn(titles: string[], options: { linked?: boolean; apart?: boolean; endWaitMs?: number } = {}) {
    const clock = { now: NOW };
    const pane = { command: "sleep 30" };
    const stood = await standing(cleanups, titles, { ...options, commitPollMs: 60_000, now: () => clock.now, commandFor: () => ({ command: "/bin/sh", args: ["-c", pane.command], env: {} }) });
    let requestId = 700;
    /** Opens a shell pane in the work item with the command `pane.command` names, and gives its id. */
    const opened = async (workItemId: number): Promise<number> => {
      const asked = requestId++;
      stood.c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: asked, workItemId });
      return (await stood.c.message("started", (m) => m.requestId === asked)).session.id;
    };
    /** The work item's `paneStage` once the newest lists carry one that holds `where`. */
    const carried = (workItemId: number, where: (stage: PaneStage | null) => boolean): Promise<PaneStage | null> =>
      stood.c.until(() => {
        const item = stood.c.workItem(workItemId);
        const stage = item?.paneStage;
        return item !== undefined && stage !== undefined && where(stage) ? { stage } : undefined;
      }).then(({ stage }) => stage);
    /** Has the daemon send the lists for a change of its own, and gives the work item as they carry it. */
    const sent = async (workItemId: number): Promise<WorkItem | undefined> => {
      const pinned = !(stood.c.workItem(workItemId)?.pinned ?? false);
      expect((await stood.c.asked({ type: "setWorkItem", requestId: requestId++, id: workItemId, pinned })).type).toBe("done");
      return stood.c.until(() => (stood.c.workItem(workItemId)?.pinned === pinned ? stood.c.workItem(workItemId) : undefined));
    };
    return { ...stood, clock, pane, opened, carried, sent };
  }

  it("holds the stage a live pane of the work item tells, from the daemon's time of the line, for a folder that names the worktree through its real path, keeps that time where the same kind and round is told again, replaces it with another stage, and sends it in the lists (issue #223)", async () => {
    const on = await stagesOn(["Built work"], { linked: true });
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const folder = realpathSync(item.worktree);
    expect(folder).not.toBe(item.worktree);
    const pane = await on.opened(item.id);
    expect(on.c.workItem(item.id)?.paneStage).toBeNull();
    on.d.stageTold({ is: "stage", folder, pane, kind: "round", round: 1 });
    expect(await on.carried(item.id, (stage) => stage !== null)).toEqual({ kind: "round", round: 1, since: NOW });
    on.clock.now = NOW + 240_000;
    on.d.stageTold({ is: "stage", folder, pane, kind: "round", round: 1 });
    expect((await on.sent(item.id))?.paneStage).toEqual({ kind: "round", round: 1, since: NOW });
    on.d.stageTold({ is: "stage", folder, pane, kind: "fix-pass", round: 1 });
    expect(await on.carried(item.id, (stage) => stage?.kind === "fix-pass")).toEqual({ kind: "fix-pass", round: 1, since: NOW + 240_000 });
    on.d.stageTold({ is: "stage", folder, pane, kind: "inspection", round: 1 });
    expect(await on.carried(item.id, (stage) => stage?.kind === "inspection")).toEqual({ kind: "inspection", round: 1, since: NOW + 240_000 });
  });

  it("holds no stage told with the id of another work item's pane, of a pane whose process exited or of no pane, and none for a folder that is no work item's worktree (issue #223)", async () => {
    const on = await stagesOn(["Built work", "Other work"]);
    const [a, b] = on.workItems as [(typeof on.workItems)[number], (typeof on.workItems)[number]];
    const other = await on.opened(b.id);
    on.pane.command = "exit 0";
    const exited = await on.opened(a.id);
    await on.c.message("exit", (m) => m.id === exited);
    for (const pane of [other, exited, 999]) on.d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1 });
    on.d.stageTold({ is: "stage", folder: on.made.base, pane: other, kind: "round", round: 1 });
    on.d.stageTold({ is: "stage", folder: b.worktree, pane: other, kind: "round", round: 2 });
    await on.carried(b.id, (stage) => stage !== null);
    expect([a, b].map(({ id }) => on.c.workItem(id)?.paneStage)).toEqual([null, { kind: "round", round: 2, since: NOW }]);
    expect((await on.sent(a.id))?.paneStage).toBeNull();
  });

  it("drops the stage a pane told before the daemon ended it, holds none it tells once ended while it outlives the wait for its end, and does nothing at a line for an archived work item (issue #223)", async () => {
    const on = await stagesOn(["Ended work", "Other work"], { apart: true, endWaitMs: 200 });
    const [a, b] = on.workItems as [(typeof on.workItems)[number], (typeof on.workItems)[number]];
    const other = await on.opened(b.id);
    // The pane's process ignores the signal that ends it, says so, and exits by itself after a moment.
    on.pane.command = "trap '' HUP; echo deaf; sleep 3";
    const deaf = await on.opened(a.id);
    await on.c.until(() => (on.c.messages.some((m) => m.type === "output" && m.id === deaf && m.data.includes("deaf")) ? true : undefined));
    // A stage told before the daemon ends the pane: the end drops it, and sends the lists that say so.
    on.d.stageTold({ is: "stage", folder: a.worktree, pane: deaf, kind: "round", round: 1 });
    await on.carried(a.id, (stage) => stage !== null);
    const running = { panes: [deaf], headless: [] };
    // A removal ends the pane and is refused once the pane outlives its wait, so the pane stays listed and alive in a work item that is not archived.
    expect((await on.c.asked({ type: "removeRepository", requestId: 1, id: 1, workItems: [a.id], running })).type).toBe("error");
    expect(on.c.workItem(a.id)?.archivedAt).toBeNull();
    // The lists that drop it come before the refusal, while the pane's process still runs, so no exit drops it.
    expect(on.c.workItem(a.id)?.paneStage).toBeNull();
    expect(on.c.messages.some((m) => m.type === "exit" && m.id === deaf)).toBe(false);
    // A stage told once the daemon ended the pane is not held.
    on.d.stageTold({ is: "stage", folder: a.worktree, pane: deaf, kind: "round", round: 1 });
    on.d.stageTold({ is: "stage", folder: b.worktree, pane: other, kind: "round", round: 1 });
    await on.carried(b.id, (stage) => stage !== null);
    expect(on.c.workItem(a.id)?.paneStage).toBeNull();

    // An archived work item's records are not read again at a `stage-ended` line.
    expect((await on.c.asked({ type: "archiveWorkItem", requestId: 2, id: a.id, running })).type).toBe("done");
    write(a.worktree, "agentory/threads/1-work/routing.md", routingText("1-work", branchOf(a), "2026-11-26"));
    write(a.worktree, "agentory/threads/1-work/trail/rounds/round-1.md", "# Review round 1: 1-work\n");
    on.d.stageTold({ is: "stage-ended", folder: a.worktree });
    on.d.stageTold({ is: "stage", folder: b.worktree, pane: other, kind: "fix-pass", round: 1 });
    await on.carried(b.id, (stage) => stage?.kind === "fix-pass");
    expect(on.c.workItem(a.id)?.recorded?.rounds).toBe(0);
    await on.c.message("exit", (m) => m.id === deaf);
  });

  it("drops the stage at a `stage-ended` line, and sends in the same lists the work item's records read again (issue #223)", async () => {
    const on = await stagesOn(["Built work"]);
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "round", round: 1 });
    await on.carried(item.id, (stage) => stage !== null);
    // The proofer's answer, as `round` commits it.
    write(item.worktree, "agentory/threads/1-work/routing.md", routingText("1-work", branchOf(item), "2026-11-26"));
    write(item.worktree, "agentory/threads/1-work/trail/rounds/round-1.md", "# Review round 1: 1-work\n");
    commitAll(item.worktree, "chore: record review round 1");
    expect(on.c.workItem(item.id)?.recorded?.rounds).toBe(0);
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.carried(item.id, (stage) => stage === null);
    expect(on.c.workItem(item.id)?.recorded?.rounds).toBe(1);
  });

  it("drops the stage a pane told once the pane is closed, and once its process exits (issue #223)", async () => {
    const on = await stagesOn(["Built work"]);
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    const closed = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane: closed, kind: "round", round: 1 });
    await on.carried(item.id, (stage) => stage !== null);
    on.c.send({ type: "close", id: closed });
    await on.carried(item.id, (stage) => stage === null);

    const go = join(on.made.base, "go");
    on.pane.command = `while [ ! -e '${go}' ]; do sleep 0.05; done`;
    const ending = await on.opened(item.id);
    on.d.stageTold({ is: "stage", folder: item.worktree, pane: ending, kind: "fix-pass", round: 1 });
    await on.carried(item.id, (stage) => stage !== null);
    writeFileSync(go, "");
    await on.c.message("exit", (m) => m.id === ending);
    expect(await on.carried(item.id, (stage) => stage === null)).toBeNull();
  });

  it("carries a broad gate that asks for its turn in the worktree as a stage of the kind `gate` of the rounds recorded, from its ask's time, while it waits and while it runs, over the stage the daemon holds, which stands again once the gate's turn ends (issue #223)", async () => {
    const on = await stagesOn(["Built work"]);
    const [item] = on.workItems as [(typeof on.workItems)[number]];
    write(item.worktree, "agentory/threads/1-work/routing.md", routingText("1-work", branchOf(item), "2026-11-26"));
    write(item.worktree, "agentory/threads/1-work/trail/rounds/round-1.md", "# Review round 1: 1-work\n");
    commitAll(item.worktree, "chore: record review round 1");
    const pane = await on.opened(item.id);
    on.d.stageTold({ is: "stage-ended", folder: item.worktree });
    await on.c.until(() => (on.c.workItem(item.id)?.recorded?.rounds === 1 ? true : undefined));
    on.d.stageTold({ is: "stage", folder: item.worktree, pane, kind: "inspection", round: 1 });
    await on.carried(item.id, (stage) => stage !== null);
    const giver = on.d.turnGiver();
    const held = giver.ask({ folder: on.made.base, name: "held", place: "build" });
    on.clock.now = NOW + 5_000;
    const gate = giver.ask({ folder: item.worktree, name: BROAD_GATE_NAME, place: "gate" });
    expect(gate.waits).toBe(true);
    const asked = { kind: "gate", round: 1, since: NOW + 5_000 };
    expect(await on.carried(item.id, (stage) => stage?.kind === "gate")).toEqual(asked);
    on.clock.now = NOW + 9_000;
    (await held.turn)?.end();
    const turn = await gate.turn;
    expect((await on.sent(item.id))?.paneStage).toEqual(asked);
    turn?.end();
    expect(await on.carried(item.id, (stage) => stage?.kind === "inspection")).toEqual({ kind: "inspection", round: 1, since: NOW });
  });
});

describe("the records of the back of an inspection", { timeout: 60_000 }, () => {
  const NAME = "1795400730-cleared-work";
  const headOf = (folder: string): string => git(folder, "rev-parse", "HEAD").trim();

  it("answers a `readBackRecords` with what the records of the work item's directory say at its branch's head, with the empty value for a work item with no directory, and with an error for an id it lists no work item under and for a branch whose head it cannot read", async () => {
    const { made, c, workItems } = await standing(cleanups, ["Cleared work", "No directory", "Gone branch"], { commitPollMs: 60_000 });
    const [a, b, gone] = workItems as [(typeof workItems)[number], (typeof workItems)[number], (typeof workItems)[number]];
    const gate = commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    const cleared = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    expect(cleared).toMatchObject({ type: "backRecords", requestId: 1, workItemId: a.id, records: { head: headOf(a.worktree), record: { commit: gate, branch: a.branch, item: NAME, gate, rounds: 1 }, lapsedBy: null, refusals: [], unreadRefusals: 0 } });
    expect(cleared.type === "backRecords" ? cleared.records.rounds.map(({ round, findings }) => [round, findings]) : null).toEqual([[1, []]]);
    // Round 1 read the commit of the routing, the one below its own record's.
    expect(cleared.type === "backRecords" ? cleared.records.left : null).toEqual([
      { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: git(a.worktree, "rev-parse", `${gate}~1`).trim() },
      { kind: "gate", round: null, paths: ["trail/gate.md"], read: gate },
      { kind: "inspection", round: null, paths: ["inspection.md"], read: gate },
    ]);
    expect(await c.asked({ type: "readBackRecords", requestId: 2, workItemId: b.id })).toEqual({
      type: "backRecords",
      requestId: 2,
      workItemId: b.id,
      records: { head: headOf(b.worktree), record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] },
    });
    expect(await c.asked({ type: "readBackRecords", requestId: 3, workItemId: 99 })).toEqual({ type: "error", requestId: 3, message: "no work item 99" });
    git(made.repo, "update-ref", "-d", `refs/heads/${gone.branch}`);
    expect(await c.asked({ type: "readBackRecords", requestId: 4, workItemId: gone.id })).toMatchObject({ type: "error", requestId: 4, message: expect.stringContaining(branchOf(gone)) });
  });

  it("answers a `readBackRecords` of a work item with no branch yet with the empty value, read at its worktree's HEAD", async () => {
    const { c, lone } = await daemonWithoutBranch(noBranch);
    c.send({ type: "readBackRecords", requestId: 1, workItemId: 1 });
    expect(await c.message("backRecords", (m) => m.requestId === 1)).toEqual({ type: "backRecords", requestId: 1, workItemId: 1, records: { head: lone, record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] } });
  });

  it("names the commit that lapsed an inspection, read with the inspection the head holds, and sends a finding's words cut at 2000 characters", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { commitPollMs: 60_000 });
    const a = workItems[0]!;
    commitInspection(a.worktree, { workItem: NAME, branch: branchOf(a), base: a.baseCommit });
    writeFileSync(join(a.worktree, "feature.txt"), "A greeting, changed after the inspection\n");
    git(a.worktree, "commit", "--quiet", "-am", "fix: change the greeting");
    const lapsedBy = headOf(a.worktree);
    // A round recorded after the commit that lapsed the inspection, whose finding's symptom and severity are long.
    const record = `agentory/threads/${NAME}/trail/rounds/round-2.md`;
    const fence = "```";
    writeFileSync(join(a.worktree, record), [`# Review round 2: ${NAME}`, "", `${fence}iadd`, `target: ${lapsedBy} against main`, fence, "", "## Findings", "", `### 1. ${"가".repeat(3000)}`, "", `${fence}iadd`, `severity: ${"s".repeat(3000)}`, "location: `feature.txt:1`", fence, ""].join("\n"));
    git(a.worktree, "add", record);
    git(a.worktree, "commit", "--quiet", "-m", "chore: record review round 2");
    const answer = await c.asked({ type: "readBackRecords", requestId: 1, workItemId: a.id });
    expect(answer).toMatchObject({ type: "backRecords", records: { lapsedBy: { commit: lapsedBy, subject: "fix: change the greeting" } } });
    const found = answer.type === "backRecords" ? answer.records.rounds[1]?.findings[0] : undefined;
    expect([found?.says, found?.severity.length]).toEqual(["가".repeat(2000), 2000]);
  });
});

describe("the last look", () => {
  type Client = Awaited<ReturnType<typeof client>>;
  const stateOf = (m: Extract<ServerMessage, { type: "inbox" }>, id: number) => m.sessions.find((s) => s.id === id)?.state;

  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return made;
  }

  /**
   * Sends `looked`, which has no answer, and after it a start the daemon
   * refuses: the refusal arrives once the daemon has handled both, and starts nothing.
   */
  let refused = 900;
  async function looked(c: Client): Promise<void> {
    const requestId = refused++;
    c.send({ type: "looked" });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
    await c.message("error", (m) => m.requestId === requestId);
  }

  /** The look a client that says hello now is given. */
  const lookNow = async (url: string) => (await (await client(url)).message("ready")).lastLook;
  /** A work item as the look keeps it: without what its records say of the chain, of the issue it was picked from or of the steps left for the person, without the wait of a heavy command, without what a word of the person's waits for, without whether Owlery made its branch, without the stage a pane's session runs and without the work its branch took from another work item's branch, which the look does not keep, and with its inspection reading. */
  const asLooked = ({ recorded: _recorded, issue: _issue, steps: _steps, accountId: _accountId, machineWait: _machineWait, wordOwed: _wordOwed, routeOwed: _routeOwed, ownsBranch: _ownsBranch, paneStage: _paneStage, took: _took, ...kept }: WorkItem): WorkItem => kept;

  it("gives a client no look where no client ever sent `looked`", async () => {
    const { url } = await daemon();
    expect((await (await client(url)).message("ready")).lastLook).toBeNull();
    expect(await lookNow(url)).toBeNull();
  });

  it("keeps the time and both lists of the moment a client sends `looked`, and gives them to a client that connects afterwards", async () => {
    const { repo, root } = repository();
    const { daemon: d, url } = await daemon({ worktreesRoot: root, now: () => 1234 });
    const c = await client(url);
    expect((await c.message("ready")).lastLook).toBeNull();
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Looked at", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    d.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    await looked(c);
    // The agent goes on after the look, and the look stays as it was taken.
    d.agentEvent(session.id, "PermissionRequest", { tool_name: "Bash" });
    await c.message("inbox", (m) => stateOf(m, session.id) === "waiting");
    const ready = await (await client(url)).message("ready");
    expect(ready.lastLook).toEqual({ at: 1234, sessions: [{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, state: "working", stateSince: 1234, stateText: null, stateTool: null, stateQuestions: null }], workItems: [asLooked(workItem)] });
    expect(ready.sessions).toEqual([{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, accountId: 0, signsIn: null, ...NO_MARKS, state: "waiting", stateSince: 1234, stateText: null, stateTool: "Bash", stateQuestions: null }]);
  });

  it("replaces the look with the one of a later `looked`, from whichever client", async () => {
    let clock = 100;
    const { url } = await daemonWithWorkItem(paneWork, { now: () => clock });
    const one = await client(url);
    await one.message("ready");
    await looked(one);
    expect(await lookNow(url)).toEqual({ at: 100, sessions: [], workItems: [expect.objectContaining({ id: 1 })] });
    const two = await client(url);
    await two.message("ready");
    two.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: 1 });
    const { session } = await two.message("started");
    clock = 200;
    await looked(two);
    // The look keeps no account a pane was launched under, no account whose sign-in it runs, and no name or colour of the pane's tab.
    const { accountId: _, signsIn: __, name: ___, colour: ____, ...lookedSession } = session;
    expect(await lookNow(url)).toEqual({ at: 200, sessions: [lookedSession], workItems: [expect.objectContaining({ id: 1 })] });
  });

  it("tells a client of the look only in its `ready`: a `looked` is answered with nothing and sent to nobody", async () => {
    const { url } = await daemon();
    const one = await client(url);
    const other = await client(url);
    await one.message("ready");
    await other.message("ready");
    await looked(one);
    expect(one.messages.map((m) => m.type)).toEqual(["ready", "error"]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready"]);
  });

  it("handles what a client sends after its hello only once its `ready` is sent: a look sent at once is taken after the counts were read, and is not the look that `ready` carries", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Looked at early");
    // The read takes long enough for both messages to arrive before it ends, and the wait is longer still.
    watchedGit(made.base, 0.2);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, readyWaitMs: 5000, now: () => 1234 });
    const c = await client(url);
    c.send({ type: "looked" });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 7, workItemId: 999 });
    const ready = await c.message("ready");
    expect(ready.lastLook).toBeNull();
    expect(ready.workItems[0]?.newCommits).toBe(1);
    await c.message("error", (m) => m.requestId === 7);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "error"]);
    // The look holds the work item as it is sent, the commit read at the hello among it, and the head read with no inspection, and keeps nothing of the issue it was picked from.
    expect(await lookNow(url)).toEqual({ at: 1234, sessions: [], workItems: [{ ...workItem, repoId: 1, repoName: "project", ...UNSET, decisions: [], questions: [], unread: [], aheadOfBase: 1, behindBase: 0, newCommits: 1, commits: [expect.objectContaining({ subject: "one" })], changes: { files: 0, added: 0, removed: 0, list: [] }, inspection: null }] });
  });

  it("gives after a restart the look taken before it, from a file the user alone can read", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const first = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: fakeAdapter(), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir, worktreesRoot: root, now: () => 1234 });
    const c = await client(`ws://127.0.0.1:${await first.listen(0)}`);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Outlives the daemon", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    first.agentEvent(session.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, session.id) === "working");
    await looked(c);
    await first.close();
    expect(statSync(join(runDir, "last-look.json")).mode & 0o777).toBe(0o600);

    const { url } = await daemon({ runDir, worktreesRoot: root, now: () => 5678 });
    const ready = await (await client(url)).message("ready");
    // The look keeps the session it was taken with, which the daemon that starts no longer holds.
    expect(ready.lastLook).toEqual({ at: 1234, sessions: [{ id: session.id, kind: "claude", alive: true, workItemId: workItem.id, state: "working", stateSince: 1234, stateText: null, stateTool: null, stateQuestions: null }], workItems: [asLooked(workItem)] });
    expect(ready.sessions).toEqual([]);
  });

  it("stays up and holds the look where its run folder cannot be written, and says so in its log", async () => {
    const { base } = repository();
    const said: unknown[][] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(args);
    cleanups.push(() => {
      console.error = error;
    });
    const { url } = await daemon({ runDir: join(base, "removed"), now: () => 1234 });
    const c = await client(url);
    await c.message("ready");
    await looked(c);
    expect(await lookNow(url)).toEqual({ at: 1234, sessions: [], workItems: [] });
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^the last look was not written: /)]);
  });
});

describe("the person's change of the route that no commit holds", () => {
  it("sends the stored answer as the work item's route while its commit waits, though the routing at the head names the route before it, with `routeOwed` saying what the commit waits for, and git's reason after a failed try; and the route the commit made once it is made (#393 scenario 5)", async () => {
    const { d, c, made, workItems } = await withWorkItems(["Waiting"], { wordPassMs: 50, wordRetryMs: 200, commitPollMs: 30 });
    const a = workItems[0]!;
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    const name = "1795925907-waiting";
    mkdirSync(join(a.worktree, "agentory", "threads", name), { recursive: true });
    writeFileSync(join(a.worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(a.worktree, "agentory", "threads", name, "routing.md"), routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    const last = (): WorkItem | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id }) => id === a.id) : [])).at(-1);
    await c.until(() => (last()?.route?.route === "whole" ? true : undefined));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    c.send({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (last()?.routeOwed?.waits === "session" ? true : undefined));
    expect([last()?.route, last()?.routeOwed]).toEqual([{ route: "inspection", destination: "pull-request" }, { waits: "session", why: "a session of the work item is working" }]);
    expect(git(a.worktree, "show", `HEAD:agentory/threads/${name}/routing.md`)).toContain("| Review | through the review chain |\n");

    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    d.agentEvent(session.id, "Stop", {});
    await c.until(() => (last()?.routeOwed?.waits === "retry" ? true : undefined));
    expect([last()?.route, last()?.routeOwed]).toEqual([{ route: "inspection", destination: "pull-request" }, { waits: "retry", why: "the hook says no" }]);
    rmSync(refusing);
    await c.until(() => (last()?.routeOwed === null ? true : undefined));
    expect(last()?.route).toMatchObject({ route: "inspection", destination: "pull-request" });
    expect(git(a.worktree, "show", `HEAD:agentory/threads/${name}/routing.md`)).toContain("| Review | straight to the PR |\n");
  });
});
