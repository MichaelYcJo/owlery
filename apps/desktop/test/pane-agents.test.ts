// layer: logic
// The agents a pane's session started that have not ended
// (`src/daemon/pane-agents.ts`), from the hook events that tell of them
// (`src/daemon/agent-events.ts#agentsTold`). The events of a real session
// stand in `fixtures/claude-background-agents.json`, and an event no
// recording holds is written in the case, in the form Claude Code's hooks
// reference gives. The cases that send the events to a daemon stand in
// `daemon-pane-agents.test.ts` and `chain-handover-pane.test.ts`.
import { describe, expect, it } from "vitest";
import { agentsTold } from "../src/daemon/agent-events";
import { PaneAgents } from "../src/daemon/pane-agents";
import { type HookInput, atTurnEnd, recorded } from "./background-agents";

const PANE = 4;

/** Tells the agents of a pane each event, as the panes' subject does. */
function tell(agents: PaneAgents, events: HookInput[], pane = PANE): void {
  for (const event of events) {
    const told = agentsTold(event.hook_event_name, event);
    if (told !== undefined) agents.told(pane, told);
  }
}

/** The agents of a pane told the events given. */
const after = (...events: HookInput[]): PaneAgents => {
  const agents = new PaneAgents();
  tell(agents, events);
  return agents;
};

const started = (agent: string): HookInput => ({ hook_event_name: "SubagentStart", agent_id: agent, agent_type: "general-purpose" });
const ended = (agent: string): HookInput => ({ hook_event_name: "SubagentStop", agent_id: agent, agent_type: "general-purpose" });
const calls = (agent: string): HookInput => ({ hook_event_name: "PreToolUse", agent_id: agent, tool_name: "Bash" });
const called = (agent: string): HookInput => ({ hook_event_name: "PostToolUse", agent_id: agent, tool_name: "Bash" });
const stop = (...tasks: { id: string; type: string; status?: string }[]): HookInput => ({ hook_event_name: "Stop", background_tasks: tasks.map((task) => ({ status: "running", ...task })) });

describe("the agents of a recorded session", () => {
  /** Each event at which the answer of `works` changed, with the answer from then on. */
  const changes = (events: HookInput[]): string[] => {
    const agents = new PaneAgents();
    return events.flatMap((event) => {
      const before = agents.works(PANE);
      tell(agents, [event]);
      return agents.works(PANE) === before ? [] : [`${event.hook_event_name}${event.agent_id === undefined ? "" : ` of ${event.agent_id}`}: ${String(agents.works(PANE))}`];
    });
  };

  it("work from the agent's start until its own end, though the event of that end still lists it as running (A1, A2)", () => {
    expect(changes(recorded("ends by itself"))).toEqual(["SubagentStart of a0000000000000001: true", "SubagentStop of a0000000000000001: false"]);
  });

  it("work until the end of the turn that follows, where the session or the person stopped the agent and no event told it (A3, A5)", () => {
    // The answer of the call that left the agent in the background came before the agent's start in both.
    for (const part of ["stopped by the session", "stopped by the person"] as const) expect(changes(recorded(part)), part).toEqual(["PostToolUse: true", "Stop: false"]);
  });

  it("go on working through the interruption of the turn that left the agent in the background, and until its end (A1, A7)", () => {
    const events = recorded("turn interrupted");
    const cut = events.findIndex(({ hook_event_name, agent_id }) => hook_event_name === "PreToolUse" && agent_id !== undefined) + 1;
    const agents = after(...events.slice(0, cut));
    agents.interrupted(PANE);
    expect(agents.works(PANE)).toBe(true);
    tell(agents, events.slice(cut));
    expect(agents.works(PANE)).toBe(false);
    expect(changes(events)).toEqual(["SubagentStart of a0000000000000004: true", "SubagentStop of a0000000000000004: false"]);
  });

  it("work beside each turn that ends meanwhile, and no longer once the pane's process ended (A1, A4)", () => {
    const events = recorded("still running at the session's end");
    expect(changes(events)).toEqual(["PostToolUse: true"]);
    const agents = after(...events);
    agents.forget(PANE);
    expect(agents.works(PANE)).toBe(false);
  });
});

describe("an agent whose end no event told", () => {
  it("leaves at the end of the session's next turn whose list does not name it, while one the list names stays, and an end with no list changes nothing (A5)", () => {
    const agents = after(started("a1"), started("a2"), { hook_event_name: "Stop" });
    expect(agents.works(PANE)).toBe(true);
    tell(agents, [stop({ id: "a2", type: "subagent" })]);
    expect(agents.works(PANE)).toBe(true);
    tell(agents, [ended("a2")]);
    expect(agents.works(PANE)).toBe(false);
  });

  it("leaves where the person interrupts the turn it ran in, is not brought back by the end of a tool call that began before, and is by its next call where it goes on after all (A7)", () => {
    const agents = after(started("a1"), calls("a1"));
    agents.interrupted(PANE);
    expect(agents.works(PANE)).toBe(false);
    tell(agents, [called("a1")]);
    expect(agents.works(PANE)).toBe(false);
    tell(agents, [calls("a1")]);
    expect(agents.works(PANE)).toBe(true);
  });

  it("leaves where another session takes the place of the pane's, begun, resumed or cleared, and stays through a compaction and a fork of its own", () => {
    const works = (source: string): boolean => after(started("a1"), stop({ id: "a1", type: "subagent" }), { hook_event_name: "SessionStart", source }).works(PANE);
    expect(["startup", "resume", "clear", "compact", "fork"].map(works)).toEqual([false, false, false, true, true]);
  });

  it("leaves where its turn ended on an API error, which its own `StopFailure` tells in place of its end", () => {
    const agents = after(started("a1"), started("a2"), { hook_event_name: "StopFailure", agent_id: "a1", error: "rate_limit" });
    expect(agents.works(PANE)).toBe(true);
    // The session's own failed turn names no agent, and ends none.
    tell(agents, [{ hook_event_name: "StopFailure", error: "rate_limit" }]);
    expect(agents.works(PANE)).toBe(true);
    tell(agents, [{ hook_event_name: "StopFailure", agent_id: "a2", error: "rate_limit" }]);
    expect(agents.works(PANE)).toBe(false);
  });
});

describe("what counts as an agent at work", () => {
  it("counts a workflow, and no command, monitor, cloud session, task of a server, or agent the list calls anything but running (A6)", () => {
    const works = (type: string, status = "running"): boolean => after(stop({ id: "b1", type, status })).works(PANE);
    expect(["subagent", "workflow"].map((type) => works(type))).toEqual([true, true]);
    expect(["shell", "monitor", "cloud session", "MCP task", "teammate"].map((type) => works(type))).toEqual([false, false, false, false, false]);
    expect(works("subagent", "completed")).toBe(false);
  });

  it("counts no agent for an event of its own that comes after its end was told, and counts it again once it is started again or a turn's list names it (A6)", () => {
    const late = after(started("a1"), ended("a1"), calls("a1"), called("a1"));
    tell(late, [{ hook_event_name: "PostToolUse", tool_name: "Agent", tool_response: { isAsync: true, agentId: "a1" } }]);
    expect(late.works(PANE)).toBe(false);
    tell(late, [started("a1")]);
    expect(late.works(PANE)).toBe(true);
    // Started again, it is dropped and brought back as any agent is.
    late.interrupted(PANE);
    tell(late, [calls("a1")]);
    expect(late.works(PANE)).toBe(true);
    // An agent the list named again is one whose end the later events tell anew.
    const listed = after(started("a1"), ended("a1"), stop({ id: "a1", type: "subagent" }));
    listed.interrupted(PANE);
    expect(listed.works(PANE)).toBe(true);
    tell(listed, [{ hook_event_name: "SessionStart", source: "clear" }, calls("a1")]);
    expect(listed.works(PANE)).toBe(true);
  });

  it("counts an agent whose start was not told from its next tool call or its request for a permission", () => {
    expect([after(calls("a1")).works(PANE), after({ hook_event_name: "PermissionRequest", agent_id: "a1", tool_name: "Bash" }).works(PANE)]).toEqual([true, true]);
    // An answer that names an agent and did not leave it in the background is the answer of a finished one.
    expect(after({ hook_event_name: "PostToolUse", tool_name: "Agent", tool_response: { status: "completed", agentId: "a1" } }).works(PANE)).toBe(false);
    // One that asks the person has not ended, whatever was told before, and what it asks shows the pane at work (#2076, S7).
    const asks = after(started("a1"), ended("a1"), { hook_event_name: "PermissionRequest", agent_id: "a1", tool_name: "Bash" });
    expect(asks.works(PANE)).toBe(true);
    // Dropped with the turn it ran in, it comes back at its next call as any agent does.
    asks.interrupted(PANE);
    tell(asks, [calls("a1")]);
    expect(asks.works(PANE)).toBe(true);
    // The session's own calls name no agent.
    expect(after({ hook_event_name: "PreToolUse", tool_name: "Bash" }, { hook_event_name: "PostToolUse", tool_name: "Bash", tool_response: "text" }).works(PANE)).toBe(false);
  });

  it("counts an agent that stays with the session between its turns until its own end, though the session's list goes on naming it, and drops it where the list no longer does", () => {
    const teammate = { id: "t1", type: "teammate" };
    const agents = after(started("t1"), stop(teammate));
    expect(agents.works(PANE)).toBe(true);
    tell(agents, [ended("t1"), stop(teammate)]);
    expect(agents.works(PANE)).toBe(false);
    expect(after(started("t1"), stop()).works(PANE)).toBe(false);
  });
});

describe("whether a pane works", () => {
  it("answers for a pane whose process runs, by its session's state or an agent of its own, each pane by itself", () => {
    const agents = after(...atTurnEnd("ends by itself").until);
    const works = (id: number, alive: boolean, state: "working" | "waiting" | "finished" | null): boolean => agents.paneWorks({ id, alive, state });
    expect([works(PANE, true, "finished"), works(PANE, true, null), works(PANE, false, "finished"), works(PANE, false, "working")]).toEqual([true, true, false, false]);
    expect([works(5, true, "working"), works(5, true, "finished"), works(5, true, "waiting"), works(5, true, null)]).toEqual([true, false, false, false]);
    tell(agents, [started("a1")], 5);
    agents.forget(PANE);
    expect([works(PANE, true, "finished"), works(5, true, "finished")]).toEqual([false, true]);
  });
});
