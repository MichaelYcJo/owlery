// layer: pty
// An agent that a pane's session started and left at work, as a start of the
// work item's chain and the hold that keeps the Mac awake meet it (A1 to A5,
// A7 and A8 of #2050): the start is refused while the agent has not ended,
// and each end of the hold lets it go, the ones where no event tells of the
// agent's end among them. The lists the daemon sends say meanwhile that the
// agent works, and stop saying so at the same ends, which wait for the turn the
// session begins on the agent's report, and what a call, an ask and a start of
// the agent leave of the pane's state (#2076). Each case starts a pane and reads its state, its
// end or its session's log, so it needs this layer; which event ends which
// agent stands in `pane-agents.test.ts`, the wait of a running chain in
// `chain-handover-pane.test.ts` and the change of a pane's account in
// `daemon-panes-claude.test.ts`. The events are those of
// `fixtures/claude-background-agents.json` or of its form, every session
// runs on the fake adapter, and no case starts an agent.
import { writeFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { paneAgentWorksSays } from "../src/daemon/chain-start-refusal";
import type { Daemon, DaemonOptions } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { noticesBetween } from "../src/shared/notices";
import { paneAtWork } from "../src/shared/pane-at-work";
import type { AgentState } from "../src/shared/protocol-sessions";
import { type HookInput, atTurnEnd } from "./background-agents";
import { clean, noted, roles } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { SECOND_PROMPT, TOOL_ESC, interruptToolCall, lines, replay, sessionLog } from "./interrupted-turn";
import { holder } from "./keep-awake-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its one commit and no records, so it offers a first inspection. */
const builtWork = world(() => stageWorld("built"));

/** Two work items of one repository, each with its one commit and no records. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Other work"]));

/** A daemon on a copy of `builtWork` with a Claude Code pane whose process ends when a line arrives, and what a case asks of the pane. */
async function withPane(options: Partial<DaemonOptions> = {}) {
  const { adapter, started } = noted(roles({ proofer: clean }));
  const { holdAwake, seen } = holder();
  const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, holdAwake, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }), ...options });
  const { c, d } = stood;
  const id = stood.workItems[0]!.id;
  c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 70, workItemId: id });
  const pane = (await c.message("started", (m) => m.requestId === 70)).session.id;
  /** Waits until the newest lists carry the pane with the state, or carry no such pane. */
  const paneIs = (state: AgentState | null | "gone") =>
    c.until(() => {
      const sessions = c.messages.findLast((m) => m.type === "inbox")?.sessions;
      const listed = sessions?.find((session) => session.id === pane);
      return sessions !== undefined && (listed === undefined ? "gone" : listed.state) === state ? true : undefined;
    });
  /** The pane as the newest lists carry it. */
  const listed = () => c.messages.findLast((m) => m.type === "inbox")?.sessions.find((session) => session.id === pane);
  return { ...stood, id, pane, paneIs, listed, started, seen, tell: (...events: HookInput[]) => tellPane(d, pane, events) };
}

/** Delivers the events for the pane, with no session log named, since a case that reads one names its own. */
function tellPane(d: Daemon, pane: number, events: HookInput[]): void {
  for (const event of events) void d.agentEvent(pane, event.hook_event_name, { ...event, transcript_path: undefined });
}

describe("a start of the chain beside an agent of a pane's session", () => {
  it("is refused once the session's turn ended and through each tool call of the agent, by a press and by the daemon's own start, while the Mac is held awake, and is taken once the agent ended (A1, A2 and A8 of #2050)", async () => {
    const { c, id, paneIs, listed, started, seen, tell } = await withPane();
    const { until, after } = atTurnEnd("ends by itself");
    // The agent's end falls in a turn the session starts by itself, and the hold ends with that turn. A turn the person asked for follows it in the recording.
    const turnEnd = after.findIndex(({ hook_event_name }) => hook_event_name === "Stop") + 1;
    const refused = async (requestId: number): Promise<void> => {
      expect(await c.asked({ type: "startInspection", requestId, workItemId: id })).toEqual({ type: "error", requestId, message: paneAgentWorksSays(id) });
      expect(await c.startChain(id)).toBe(paneAgentWorksSays(id));
    };
    tell(...until);
    await paneIs("finished");
    await refused(1);
    // The agent's first call and its end leave the session's state as it was, and the pane at work.
    const calls = after.findIndex(({ hook_event_name, agent_id }) => hook_event_name === "PostToolUse" && agent_id !== undefined) + 1;
    const finished = listed();
    tell(...after.slice(0, calls));
    await c.until(() => (paneAtWork(listed() ?? { alive: false, state: null }) ? true : undefined));
    await refused(2);
    expect(listed()).toEqual(finished);
    expect([c.workItem(id)?.chain ?? null, started, seen.held, seen.released]).toEqual([null, [], 1, 0]);
    tell(...after.slice(calls, turnEnd));
    await paneIs("finished");
    expect([seen.held, seen.released]).toEqual([1, 1]);
    expect(await c.asked({ type: "startInspection", requestId: 3, workItemId: id })).toEqual({ type: "inspectionStarted", requestId: 3, workItemId: id, offered: "first" });
  });

  /** An agent the session left in the background, whose turn has ended, one it stopped later, and one that runs in the session's turn. */
  const LEFT = atTurnEnd("still running at the session's end").until;
  const STOPPED = atTurnEnd("stopped by the session");
  const IN_TURN: HookInput[] = [{ hook_event_name: "UserPromptSubmit" }, { hook_event_name: "SubagentStart", agent_id: "a1", agent_type: "general-purpose" }];

  // Until #2076 the hold ended in the event of the agent's own end. Claude Code 2.1.358 tells that end before the session begins its turn on the agent's report, so a chain started there ran beside a session that began to work.
  it("is let go in the event that ends the session's turn on the agent's report, and not at the agent's own end before that turn: the lists go out with it, which lets the Mac sleep, asks a chain that waits and holds a person's acts by hand no more, whose sentence named the agent until then (A2 and A8 of #2050)", async () => {
    const { c, d, id, pane, paneIs, seen } = await withPane();
    tellPane(d, pane, [{ hook_event_name: "SubagentStart", agent_id: "a1" }, { hook_event_name: "Stop", background_tasks: [{ id: "a1", type: "subagent", status: "running" }] }]);
    await paneIs("finished");
    expect([seen.held, seen.released]).toEqual([1, 0]);
    expect(c.workItem(id)?.handHeld).toBe("A session of the work item, or an agent it started, is working.");
    tellPane(d, pane, [{ hook_event_name: "SubagentStop", agent_id: "a1" }]);
    expect(await c.startChain(id)).toBe(paneAgentWorksSays(id));
    tellPane(d, pane, [REPORT]);
    expect([seen.held, seen.released]).toEqual([1, 0]);
    // The hold is read in the same turn of the event loop as the event, so no later list of the daemon's can have let it go.
    tellPane(d, pane, [{ hook_event_name: "Stop", background_tasks: [] }]);
    expect([seen.held, seen.released]).toEqual([1, 1]);
    await c.until(() => (c.workItem(id)?.handHeld === null ? true : undefined));
    expect(await c.startChain(id)).toBe("done");
  });

  it("is refused for the pane's own work item alone, and taken for another (A1 of #2050)", async () => {
    const { c, d, workItems } = await standing(cleanups, ["Cleared work", "Other work"], { world: pairWork, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
    const [own, other] = workItems.map(({ id }) => id) as [number, number];
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 70, workItemId: own });
    const pane = (await c.message("started", (m) => m.requestId === 70)).session.id;
    tellPane(d, pane, [{ hook_event_name: "SubagentStart", agent_id: "a1" }, { hook_event_name: "Stop", background_tasks: [{ id: "a1", type: "subagent", status: "running" }] }]);
    expect(await c.startChain(own)).toBe(paneAgentWorksSays(own));
    expect(await c.startChain(other)).toBe("done");
  });

  it.each([
    ["the session stopped it and ended its next turn", STOPPED.until, ({ tell }) => Promise.resolve(tell(...STOPPED.after))],
    ["the pane is closed", LEFT, ({ c, pane, paneIs }) => (c.send({ type: "close", id: pane }), paneIs("gone"))],
    ["the pane's program ends", LEFT, ({ c, pane }) => (c.send({ type: "input", id: pane, data: "go\n" }), c.message("exit", (m) => m.id === pane))],
    ["the person clears the session", LEFT, ({ tell, paneIs }) => (tell({ hook_event_name: "SessionStart", source: "clear" }), paneIs(null))],
    ["the person goes back to another conversation", LEFT, ({ tell, paneIs }) => (tell({ hook_event_name: "SessionStart", source: "resume" }), paneIs(null))],
    ["the person interrupts the turn the agent ran in", IN_TURN, async ({ d, pane, paneIs }) => (await interruptToolCall(d, pane, sessionLog(cleanups)), paneIs("waiting"))],
  ] satisfies [string, HookInput[], (at: Awaited<ReturnType<typeof withPane>>) => Promise<unknown>][])("is taken again where no event tells of the agent's end, and the lists say no longer that the agent works, once %s (A4, A5 and A7 of #2050; S2 of #2076)", async (_end, events, ends) => {
    const at = await withPane();
    at.tell(...events);
    await at.paneIs(events === IN_TURN ? "working" : "finished");
    expect(await at.c.startChain(at.id)).toBe(paneAgentWorksSays(at.id));
    // The newest lists hold every event told, since the start above was answered after them.
    if (events !== IN_TURN) expect(at.listed()).toMatchObject({ state: "finished", agentWorks: true });
    await ends(at);
    expect(await at.c.startChain(at.id)).toBe("done");
    expect(at.listed()?.agentWorks).toBeUndefined();
  });

  it.each([
    ["still runs", []],
    ["ended a moment before the daemon did, with its report not taken", [{ hook_event_name: "SubagentStop", agent_id: "a0000000000000005" }]],
  ] satisfies [string, HookInput[]][])("is taken by the next daemon, which lists the pane as ended with nothing at work, where the agent %s", async (_agent, end) => {
    const { c, d, id, start, tell, paneIs } = await withPane();
    tell(...LEFT);
    await paneIs("finished");
    tell(...end);
    expect(await c.startChain(id)).toBe(paneAgentWorksSays(id));
    await d.close();
    const next = await client(await start(), cleanups);
    const { sessions } = await next.message("ready");
    expect(sessions.map(({ alive, state, agentWorks }) => [alive, state, agentWorks])).toEqual([[false, null, undefined]]);
    expect(await next.startChain(id)).toBe("done");
  });
});

/** The prompt a session gives itself on the report of an agent it left in the background, as Claude Code 2.1.341 gave it. */
const REPORT = atTurnEnd("ends by itself").after.find(({ hook_event_name }) => hook_event_name === "UserPromptSubmit")!;

/** Gives what a window that is sent every one of the lists from now on would tell. */
function notices(c: Awaited<ReturnType<typeof client>>): () => string[] {
  const from = c.messages.findLastIndex((m) => m.type === "inbox" || m.type === "ready");
  const lists = () => c.messages.slice(from).filter((m) => m.type === "inbox" || m.type === "ready");
  return () => lists().flatMap((now, index, all) => (index === 0 ? [] : noticesBetween({ before: all[index - 1]!, now, paneKinds: PANE_KINDS, inFront: null, endsTold: new Map(), mergesLeftTold: new Map(), releaseStopsTold: new Map() }).map(({ body }) => body)));
}

describe("the lists beside an agent of a pane's session", () => {
  it("say from the end of the session's turn that its agent works, with the work item's line at work and no finish told, until the turn that follows the agent's end has ended, and tell the finish then, once (S1, S2 and S3 of #2076)", async () => {
    const { c, id, listed, paneIs, tell } = await withPane();
    const { until, after } = atTurnEnd("ends by itself");
    const told = notices(c);
    tell(...until);
    await paneIs("finished");
    expect(listed()?.agentWorks).toBe(true);
    expect(c.workItem(id)?.state).toEqual({ is: "working", why: "pane", since: null });
    expect(told()).toEqual([]);
    tell(...after.slice(0, after.findIndex(({ hook_event_name }) => hook_event_name === "Stop") + 1));
    await c.until(() => (listed()?.state === "finished" && listed()?.agentWorks === undefined ? true : undefined));
    expect(c.workItem(id)?.state).toEqual({ is: "finished", why: "pane", since: expect.any(Number) });
    expect(told()).toEqual(["Finished"]);
  });

  /** A pane whose session ended its turn beside the agents named, and what is told from then on. */
  async function leaving(agents: string[], options: Partial<DaemonOptions> = {}) {
    const at = await withPane(options);
    at.tell({ hook_event_name: "UserPromptSubmit", prompt: "Build it." }, ...agents.map((agent_id) => ({ hook_event_name: "SubagentStart", agent_id })), { hook_event_name: "Stop", background_tasks: agents.map((id) => ({ id, type: "subagent", status: "running" })) });
    await at.paneIs("finished");
    return { ...at, told: notices(at.c) };
  }

  it("say that the agent works from its end through the turn the session begins on its report after that end, and tell the finish once that turn has ended, once (S2 and S3 of #2076; the order of Claude Code 2.1.358)", async () => {
    const { c, id, listed, told, tell } = await leaving(["a1"]);
    // The end of an agent of Claude Code's own, about a second after the session's turn, says nothing.
    tell({ hook_event_name: "SubagentStop", agent_id: "a9" }, { hook_event_name: "SubagentStop", agent_id: "a1" });
    // The answer comes after every list the events could have sent.
    expect(await c.startChain(id)).toBe(paneAgentWorksSays(id));
    expect(listed()).toMatchObject({ state: "finished", agentWorks: true });
    expect(told()).toEqual([]);
    tell(REPORT);
    await c.until(() => (listed()?.state === "working" && listed()?.agentWorks === undefined ? true : undefined));
    expect(told()).toEqual([]);
    tell({ hook_event_name: "Stop", background_tasks: [] });
    await c.until(() => (listed()?.state === "finished" ? true : undefined));
    expect(told()).toEqual(["Finished"]);
  });

  it("say that no agent works, and tell the finish once, 5 seconds after the end of each agent whose report the session begins no turn on, each agent by its own time (S2 and S3 of #2076)", async () => {
    const { c, d, pane, listed, seen, told } = await leaving(["a1", "a2"]);
    // The clock is the case's own between the first end and the last look, and nothing else of the daemon runs in between.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      tellPane(d, pane, [{ hook_event_name: "SubagentStop", agent_id: "a1" }]);
      vi.advanceTimersByTime(3000);
      tellPane(d, pane, [{ hook_event_name: "SubagentStop", agent_id: "a2" }]);
      vi.advanceTimersByTime(4999);
      expect([seen.held, seen.released]).toEqual([1, 0]);
      vi.advanceTimersByTime(1);
      expect([seen.held, seen.released]).toEqual([1, 1]);
    } finally {
      vi.useRealTimers();
    }
    await c.until(() => (listed()?.agentWorks === undefined ? true : undefined));
    expect(listed()?.state).toBe("finished");
    expect(told()).toEqual(["Finished"]);
  });

  it("say at once that an agent has ended which ended while the session's own turn runs (S2 of #2076)", async () => {
    const { d, url, pane, paneIs, tell } = await withPane();
    tell({ hook_event_name: "UserPromptSubmit", prompt: "Build it." }, { hook_event_name: "SubagentStart", agent_id: "a1" });
    await paneIs("working");
    const seenBy = async (): Promise<unknown> => (await (await client({ url, d }, cleanups)).message("ready")).sessions.find((session) => session.id === pane);
    expect(await seenBy()).toMatchObject({ state: "working", agentWorks: true });
    tell({ hook_event_name: "SubagentStop", agent_id: "a1" });
    expect(await seenBy()).not.toHaveProperty("agentWorks");
  });

  it("go on saying that an agent works which asks the person or is started again after its end was told, past the wait for its report (S2 and S7 of #2076)", async () => {
    for (const again of [{ hook_event_name: "PermissionRequest", agent_id: "a1", tool_name: "Bash" }, { hook_event_name: "SubagentStart", agent_id: "a1" }]) {
      const { d, pane, seen } = await leaving(["a1"]);
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      try {
        tellPane(d, pane, [{ hook_event_name: "SubagentStop", agent_id: "a1" }, again]);
        vi.advanceTimersByTime(60_000);
        expect([seen.held, seen.released], again.hook_event_name).toEqual([1, 0]);
      } finally {
        vi.useRealTimers();
      }
    }
  });

  it("go out at the start and at the end of an agent beside a session whose own turn has ended, and carry it to a window that connects (H1, S1 and S2 of #2076)", async () => {
    const { c, d, url, pane, listed, paneIs, tell } = await withPane({ reportWaitMs: 50 });
    tell({ hook_event_name: "UserPromptSubmit" }, { hook_event_name: "Stop", background_tasks: [] });
    await paneIs("finished");
    expect(listed()?.agentWorks).toBeUndefined();
    tell({ hook_event_name: "SubagentStart", agent_id: "a1", agent_type: "general-purpose" });
    await c.until(() => listed()?.agentWorks);
    const { sessions } = await (await client({ url, d }, cleanups)).message("ready");
    expect(sessions.find((session) => session.id === pane)).toMatchObject({ state: "finished", agentWorks: true });
    tell({ hook_event_name: "SubagentStop", agent_id: "a1", agent_type: "general-purpose" });
    await c.until(() => (listed()?.agentWorks === undefined ? true : undefined));
    expect(listed()?.state).toBe("finished");
  });

  it("wait for the person while the agent asks for a permission, with what it asks and the acts held back as beside an agent that works, tell that wait once, and give back what the session's turn left once the agent goes on (S6 and S7 of #2076)", async () => {
    const { c, id, listed, paneIs, seen, tell } = await withPane({ reportWaitMs: 50 });
    const told = notices(c);
    tell({ hook_event_name: "UserPromptSubmit", prompt: "Build it." }, { hook_event_name: "SubagentStart", agent_id: "a1" }, { hook_event_name: "Stop", last_assistant_message: "An agent builds it.", background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
    await paneIs("finished");
    const finished = listed();
    expect(finished).toMatchObject({ stateText: "An agent builds it.", agentWorks: true });
    tell({ hook_event_name: "PreToolUse", agent_id: "a1", tool_name: "Bash" }, { hook_event_name: "PermissionRequest", agent_id: "a1", tool_name: "Bash" }, { hook_event_name: "Notification", message: "Claude needs your permission to use Bash" });
    await paneIs("waiting");
    expect(await c.startChain(id)).toBe(paneAgentWorksSays(id));
    expect(listed()).toMatchObject({ state: "waiting", stateText: null, stateTool: "Bash", agentWorks: true });
    expect(c.workItem(id)).toMatchObject({ state: { is: "waiting", why: "pane", since: listed()?.stateSince }, handHeld: "A session of the work item, or an agent it started, is working." });
    expect([seen.held, seen.released, told()]).toEqual([1, 0, ["Needs you"]]);
    tell({ hook_event_name: "PostToolUse", agent_id: "a1", tool_name: "Bash" });
    await paneIs("finished");
    expect(listed()).toEqual(finished);
    expect(told()).toEqual(["Needs you"]);
    tell({ hook_event_name: "SubagentStop", agent_id: "a1" });
    await c.until(() => (listed()?.agentWorks === undefined ? true : undefined));
    expect(told()).toEqual(["Needs you", "Finished"]);
  });

  it("wait with the interruption's text and no agent at work once the person interrupts the turn beside whose own tool call an agent asks (S8 of #2076)", async () => {
    const { c, d, pane, listed, paneIs, tell } = await withPane();
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    await replay(d, pane, log, SECOND_PROMPT, TOOL_ESC);
    tell({ hook_event_name: "SubagentStart", agent_id: "a1" });
    // An event of the agent that names a log of the agent's own turns the daemon away from the session's no more than its ask does.
    d.agentEvent(pane, "PreToolUse", { agent_id: "a1", tool_name: "Bash", transcript_path: sessionLog(cleanups) });
    tell({ hook_event_name: "PermissionRequest", agent_id: "a1", tool_name: "Bash" });
    await paneIs("waiting");
    expect(listed()).toMatchObject({ stateTool: "Bash", agentWorks: true });
    // A call of the session's own beside the ask keeps its turn running, and so the watch of its log.
    d.agentEvent(pane, "PreToolUse", { tool_name: "Read", transcript_path: log });
    await replay(d, pane, log, TOOL_ESC, Infinity);
    await c.until(() => (listed()?.stateText?.startsWith("The turn was interrupted") ? true : undefined));
    expect(listed()).toMatchObject({ state: "waiting", stateTool: null });
    expect(listed()?.agentWorks).toBeUndefined();
  });

  it("say that the session works again from the start of the agent it asked the person to start, and that the person interrupted that turn once its log says so (S6 of #2076)", async () => {
    const { c, d, pane, listed, paneIs } = await withPane();
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    await replay(d, pane, log, SECOND_PROMPT, TOOL_ESC);
    d.agentEvent(pane, "PermissionRequest", { tool_name: "Agent", transcript_path: log });
    await paneIs("waiting");
    expect(listed()).toMatchObject({ stateTool: "Agent" });
    d.agentEvent(pane, "SubagentStart", { agent_id: "a1", transcript_path: log });
    await paneIs("working");
    expect(listed()).toMatchObject({ stateTool: null, agentWorks: true });
    await replay(d, pane, log, TOOL_ESC, Infinity);
    await c.until(() => (listed()?.stateText?.startsWith("The turn was interrupted") ? true : undefined));
    expect(listed()?.agentWorks).toBeUndefined();
  });

  it("wait at a notification that comes after the agent's ask ended until the agent's next event, with the session's own turn running through it and its log still read (S7 of #2076)", async () => {
    const { c, d, pane, listed, paneIs, tell } = await withPane();
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    await replay(d, pane, log, SECOND_PROMPT, TOOL_ESC);
    const message = "Claude needs your permission to use WebFetch";
    // Two calls of the agent ask at once, and the end of the first ends its ask here.
    tell({ hook_event_name: "SubagentStart", agent_id: "a1" }, ...["Bash", "WebFetch"].map((tool_name) => ({ hook_event_name: "PermissionRequest", agent_id: "a1", tool_name })), { hook_event_name: "PostToolUse", agent_id: "a1", tool_name: "Bash" }, { hook_event_name: "Notification", message });
    await c.until(() => (listed()?.stateText === message ? true : undefined));
    expect(listed()).toMatchObject({ state: "waiting", agentWorks: true });
    tell({ hook_event_name: "PreToolUse", agent_id: "a1", tool_name: "Read" });
    await paneIs("working");
    tell({ hook_event_name: "Notification", message });
    await paneIs("waiting");
    await replay(d, pane, log, TOOL_ESC, Infinity);
    await c.until(() => (listed()?.stateText?.startsWith("The turn was interrupted") ? true : undefined));
  });

  it("keep the last state of a pane whose program ended beside an agent that asked, and tell no finish, at an event of the agent that arrives after the end (S7 of #2076)", async () => {
    const { c, pane, listed, tell } = await withPane();
    const told = notices(c);
    tell(...atTurnEnd("still running at the session's end").until, { hook_event_name: "PermissionRequest", agent_id: "a0000000000000005", tool_name: "Bash" });
    c.send({ type: "input", id: pane, data: "go\n" });
    await c.message("exit", (m) => m.id === pane);
    await c.until(() => (listed()?.alive === false ? true : undefined));
    tell({ hook_event_name: "SubagentStop", agent_id: "a0000000000000005" });
    // The answer comes after every list the event could have sent.
    expect(await c.asked({ type: "setPane", requestId: 5, id: pane, name: "ended" })).toEqual({ type: "done", requestId: 5 });
    await c.until(() => (listed()?.name === "ended" ? true : undefined));
    expect(listed()).toMatchObject({ state: "waiting", stateTool: "Bash" });
    expect(told()).toEqual(["Needs you"]);
  });
});
