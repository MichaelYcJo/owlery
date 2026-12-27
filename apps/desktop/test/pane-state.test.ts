// layer: logic
// The state a pane shows beside the agents its session started
// (`src/daemon/pane-state.ts`): each hook event of the session's own moves
// it, and one of an agent moves it only while that agent asks the person or
// where its start answers the session's own ask (S6, S7 and S8 of #2076).
// The events of a real session stand in
// `fixtures/claude-background-agents.json`. An agent's ask stands in no
// recording and is written here in the form Claude Code's hooks reference
// gives. What each event of the session's own leaves stands in
// `agent-state.test.ts`, and the lists of a daemon in
// `daemon-pane-agents.test.ts` and `daemon-panes-agent-state.test.ts`.
import { describe, expect, it } from "vitest";
import { agentsTold } from "../src/daemon/agent-events";
import { PaneAgents } from "../src/daemon/pane-agents";
import { PaneState, type StateNow } from "../src/daemon/pane-state";
import { type HookInput, atTurnEnd } from "./background-agents";

/** A pane's state that was told each event given, one a tick of the clock, from 1, beside the set of its session's agents. */
function told(...events: HookInput[]): { pane: PaneState; tell: (...more: HookInput[]) => StateNow; moved: () => boolean } {
  const [pane, agents] = [new PaneState(), new PaneAgents()];
  let now = 0;
  let moved = false;
  const tell = (...more: HookInput[]): StateNow => {
    for (const event of more) {
      const said = agentsTold(event.hook_event_name, event);
      const held = said?.is === "ended" && agents.holds(1, said.agent);
      if (said !== undefined) agents.told(1, said);
      moved = pane.takes(event.hook_event_name, event, said, held, ++now);
    }
    return pane.shown;
  };
  tell(...events);
  return { pane, tell, moved: () => moved };
}

const PROMPT: HookInput = { hook_event_name: "UserPromptSubmit", prompt: "Build the form." };
const stop = (...running: string[]): HookInput => ({ hook_event_name: "Stop", last_assistant_message: "The agents build it.", background_tasks: running.map((id) => ({ id, type: "subagent", status: "running" })) });
const by = (agent: string, hook_event_name: string, more: Record<string, unknown> = {}): HookInput => ({ hook_event_name, agent_id: agent, agent_type: "general-purpose", ...more });
const asks = (agent: string, tool_name = "Bash"): HookInput => by(agent, "PermissionRequest", { tool_name, tool_input: { command: "ls" } });
const NOTIFIED: HookInput = { hook_event_name: "Notification", message: "Claude needs your permission to use Bash" };
const QUESTION = { tool_name: "AskUserQuestion", tool_input: { questions: [{ question: "Which library?", options: [{ label: "dayjs", description: "One object." }], multiSelect: false }] } };

/** What a pane shows while an agent asks to use the tool, from the time given. */
const asking = (stateSince: number, stateTool = "Bash"): StateNow => ({ state: "waiting", stateSince, stateText: null, stateTool, stateQuestions: null });
/** What the session's own turn left, its end being the third event told. */
const FINISHED: StateNow = { state: "finished", stateSince: 3, stateText: "The agents build it.", stateTool: null, stateQuestions: null };
/** The session ended its turn and left the agents named at work. */
const left = (...agents: string[]) => told(PROMPT, by("a1", "SubagentStart"), stop(...agents));

describe("an event of an agent the session started", () => {
  it("leaves the state, its words and its time of a session whose turn ended or that waits for the person as they were, at a call, its end, its failure, a compaction and the agent's own end (S6)", () => {
    const events = [by("a1", "PreToolUse", { tool_name: "Bash" }), by("a1", "PostToolUse", { tool_name: "Bash" }), by("a1", "PostToolUseFailure", { tool_name: "Bash" }), by("a1", "SessionStart", { source: "compact" }), by("a1", "StopFailure", { last_assistant_message: "API Error" }), by("a1", "SubagentStop")];
    const waits = told(PROMPT, by("a1", "SubagentStart"), { hook_event_name: "PermissionRequest", tool_name: "Write" });
    for (const [at, shown] of [[left("a1"), FINISHED], [waits, asking(3, "Write")]] as const)
      for (const event of events) {
        expect(at.tell(event), event.hook_event_name).toEqual(shown);
        expect(at.moved(), event.hook_event_name).toBe(false);
      }
  });

  it("moves nothing through a recorded turn's end and the calls that follow it, among them the end of an agent no event started, until the session's own next prompt (S6)", () => {
    const { until, after } = atTurnEnd("ends by itself");
    const at = told(...until);
    const shown = at.pane.shown;
    expect(shown.state).toBe("finished");
    const next = after.findIndex(({ hook_event_name }) => hook_event_name === "UserPromptSubmit");
    expect(after.slice(0, next).map(({ hook_event_name }) => hook_event_name)).toEqual(["PreToolUse", "SubagentStop", "PostToolUse", "PreToolUse", "PostToolUse"]);
    expect(at.tell(...after.slice(0, next))).toBe(shown);
    expect(at.tell(after[next]!)).toMatchObject({ state: "working", stateText: null });
  });

  it.each(["Agent", "Task", "Skill"])("answers by its start the session's own ask to use %s, so the session works from then on, through the calls of the agent (S6)", (tool) => {
    const at = told(PROMPT, { hook_event_name: "PermissionRequest", tool_name: tool }, NOTIFIED);
    expect(at.pane.shown).toEqual(asking(2, tool));
    // A call of an agent that works already is no answer to it.
    expect(at.tell(by("a0", "PreToolUse", { tool_name: "Read" }))).toEqual(asking(2, tool));
    const works: StateNow = { state: "working", stateSince: 5, stateText: null, stateTool: null, stateQuestions: null };
    expect(at.tell(by("a1", "SubagentStart"))).toEqual(works);
    expect([at.moved(), at.pane.turnRuns]).toEqual([true, true]);
    expect(at.tell(by("a1", "PreToolUse", { tool_name: "Read" }), by("a1", "PostToolUse", { tool_name: "Read" }))).toEqual(works);
  });

  it("answers by its start no other wait of the session's: its ask to use another tool, its question, its interruption and its API error stand through the start and the calls of an agent (S6)", () => {
    const starts = [by("a2", "SubagentStart"), by("a2", "PreToolUse", { tool_name: "Read" }), by("a2", "PostToolUse", { tool_name: "Read" })];
    const waits = [{ hook_event_name: "PermissionRequest", tool_name: "Bash" }, { hook_event_name: "PreToolUse", ...QUESTION }, { hook_event_name: "StopFailure", last_assistant_message: "API Error" }];
    for (const event of waits) {
      const at = told(PROMPT, event);
      const waiting = at.pane.shown;
      expect(waiting.state, event.hook_event_name).toBe("waiting");
      expect(at.tell(...starts), event.hook_event_name).toBe(waiting);
    }
    const cut = told(PROMPT);
    cut.pane.interrupted(9);
    const waiting = cut.pane.shown;
    expect(cut.tell(...starts)).toBe(waiting);
  });

  it("is read as the session's own where the CLI names no agent in it, so the state follows the last event of anyone", () => {
    const unnamed = ({ agent_id: _, ...event }: HookInput): HookInput => event;
    expect(left("a1").tell(unnamed(by("a1", "PreToolUse", { tool_name: "Bash" }))).state).toBe("working");
    expect(left("a1").tell({ ...by("a1", "PreToolUse"), agent_id: "" }).state).toBe("working");
    const asked = left("a1");
    expect(asked.tell(unnamed(asks("a1")))).toEqual(asking(4));
    // What was answered is known by the next event of anyone, which leaves the session working though its turn ended.
    expect(asked.tell(unnamed(by("a1", "PostToolUse", { tool_name: "Bash" }))).state).toBe("working");
  });
});

describe("an agent that asks the person", () => {
  it("leaves the pane waiting with what it asks, from the time it asked, through a notification that follows, and gives back what the session's own events left once it goes on, is refused, fails or ends (S7)", () => {
    const goesOn = [by("a1", "PreToolUse", { tool_name: "Read" }), by("a1", "PostToolUse", { tool_name: "Bash" }), by("a1", "PostToolUseFailure", { tool_name: "Bash" }), by("a1", "SubagentStop"), by("a1", "StopFailure")];
    for (const event of goesOn) {
      const at = left("a1");
      expect(at.tell(asks("a1"))).toEqual(asking(4));
      expect(at.moved()).toBe(true);
      expect(at.tell(NOTIFIED, { ...NOTIFIED, agent_id: "a1" })).toEqual(asking(4));
      expect(at.moved()).toBe(false);
      expect(at.tell(event), event.hook_event_name).toEqual(FINISHED);
      expect(at.moved()).toBe(true);
    }
  });

  it("shows the question an agent asks with its choices from the call that asks, and keeps it through the request for that call's permission (S7)", () => {
    const at = left("a1");
    const question = { state: "waiting", stateSince: 4, stateText: "Which library?", stateTool: null, stateQuestions: [{ asks: "Which library?", options: [{ label: "dayjs", implies: "One object." }], multiple: false }] };
    expect(at.tell(by("a1", "PreToolUse", QUESTION))).toEqual(question);
    expect(at.tell(by("a1", "PermissionRequest", QUESTION))).toEqual(question);
    expect(at.tell(by("a1", "PostToolUse", QUESTION))).toEqual(FINISHED);
  });

  /** The pane's wait at a notification that came with no ask beside it, at the tick given. */
  const notified = (stateSince: number) => ({ state: "waiting", stateSince, stateText: NOTIFIED.message, stateTool: null });
  /** How a notification comes after the ask it tells of has ended here: the events up to it, and what the session's own events left. */
  const LATE: [string, () => ReturnType<typeof told>, Partial<StateNow>][] = [
    ["an agent left behind asks twice at once and the end of the first call ends its ask", () => told(PROMPT, by("a1", "SubagentStart"), stop("a1"), asks("a1"), asks("a1", "WebFetch"), by("a1", "PostToolUse")), FINISHED],
    ["the same, while the session's own turn runs", () => told(PROMPT, by("a1", "SubagentStart"), asks("a1"), asks("a1", "WebFetch"), by("a1", "PostToolUse")), { state: "working", stateSince: 1 }],
    ["the person answers the one ask before its notification arrives", () => told(PROMPT, by("a1", "SubagentStart"), stop("a1"), asks("a1"), by("a1", "PostToolUse")), FINISHED],
    ["an agent of a workflow asks and the turn's end lists the workflow alone", () => told(PROMPT, by("a1", "PreToolUse"), by("a1", "PermissionRequest", { tool_name: "Bash" }), stop("workflow")), { state: "finished", stateSince: 4 }],
  ];

  it.each(LATE)("makes the pane wait at its notification only until an agent's next event, and leaves what the session's own events left, where %s (S7)", (_how, late, own) => {
    for (const event of [by("a1", "PreToolUse", { tool_name: "Read" }), by("a1", "PostToolUse", { tool_name: "WebFetch" }), by("a1", "PostToolUseFailure"), by("a2", "SubagentStart"), by("a1", "StopFailure")]) {
      const at = late();
      const turnRan = at.pane.turnRuns;
      expect(at.tell(NOTIFIED)).toMatchObject({ state: "waiting", stateText: NOTIFIED.message, stateTool: null });
      // The turn of the session's own goes on, so its log is still followed.
      expect(at.pane.turnRuns).toBe(turnRan);
      expect(at.tell(event), event.hook_event_name).toMatchObject(own);
    }
  });

  it("makes the pane wait at a notification with no ask beside it, from the first of two, through the end of an agent of the CLI's own, until the end of an agent that counts as at work, the session's next event or an interruption (S6 and S7)", () => {
    const at = left("a1");
    expect(at.tell(NOTIFIED, { ...NOTIFIED, message: "Claude is waiting for your input" })).toMatchObject(notified(4));
    expect(at.tell(by("a9", "SubagentStop"))).toMatchObject(notified(4));
    expect(at.moved()).toBe(false);
    expect(at.tell(by("a1", "SubagentStop"))).toEqual(FINISHED);
    const own = told(PROMPT, NOTIFIED);
    expect(own.pane.shown).toMatchObject(notified(2));
    expect(own.tell({ hook_event_name: "PostToolUse", tool_name: "Bash" })).toMatchObject({ state: "working", stateSince: 1 });
    own.tell(NOTIFIED);
    own.pane.interrupted(9);
    expect(own.pane.shown).toMatchObject({ state: "waiting", stateSince: 9 });
    expect(own.tell(PROMPT)).toMatchObject({ state: "working" });
  });

  it("makes the pane wait at a notification no longer from each event of the session's own on: an ask, an API error, a call, a turn's end, a prompt of the person's or of the session's own, and a beginning anew (S7)", () => {
    const report = atTurnEnd("ends by itself").after.find(({ hook_event_name }) => hook_event_name === "UserPromptSubmit")!;
    const own: [HookInput, Partial<StateNow>][] = [
      [{ hook_event_name: "PermissionRequest", tool_name: "Write" }, asking(5, "Write")],
      [{ hook_event_name: "StopFailure", last_assistant_message: "API Error" }, { state: "waiting", stateSince: 5, stateText: "API Error" }],
      [{ hook_event_name: "PreToolUse", tool_name: "Read" }, { state: "working", stateSince: 5 }],
      [stop("a1"), FINISHED],
      [PROMPT, { state: "working", stateSince: 5 }],
      [report, { state: "working", stateSince: 5 }],
      [{ hook_event_name: "SessionStart", source: "clear" }, { state: null }],
    ];
    for (const [event, leaves] of own) {
      const at = left("a1");
      expect(at.tell(NOTIFIED)).toMatchObject(notified(4));
      expect(at.tell(event), JSON.stringify(event)).toMatchObject(leaves);
    }
  });

  it("keeps the session's own ask through its notification and through each event of an agent, until the session's next event (S6)", () => {
    const at = told(PROMPT, { hook_event_name: "PermissionRequest", tool_name: "Write" });
    expect(at.tell(NOTIFIED, by("a1", "PreToolUse", { tool_name: "Read" }), by("a1", "PostToolUse", { tool_name: "Read" }))).toEqual(asking(2, "Write"));
    expect(at.tell({ hook_event_name: "PostToolUse", tool_name: "Write" })).toMatchObject({ state: "working", stateSince: 6 });
  });

  it("keeps what the session's own events leave meanwhile for when it goes on, and says that the session's turn runs beside it (S7)", () => {
    const at = told(PROMPT, by("a1", "SubagentStart"), asks("a1"));
    expect([at.pane.shown, at.pane.turnRuns]).toEqual([asking(3), true]);
    expect(at.tell({ hook_event_name: "PreToolUse", tool_name: "Read" }, stop("a1"))).toEqual(asking(3));
    expect(at.pane.turnRuns).toBe(false);
    expect(at.tell(by("a1", "PostToolUse"))).toEqual({ ...FINISHED, stateSince: 5 });
    const own = left("a1");
    own.tell(asks("a1"), { hook_event_name: "PermissionRequest", tool_name: "Write" });
    expect(own.pane.shown).toEqual(asking(4));
    expect(own.tell(by("a1", "PostToolUse"))).toEqual(asking(5, "Write"));
  });

  it("stands beside another that asks: the pane shows the one that asked first, and the other once the first goes on, and an event of a third ends neither (S7)", () => {
    const at = left("a1", "a2", "a3");
    at.tell(asks("a1", "Bash"), asks("a2", "Write"));
    expect(at.tell(by("a3", "PreToolUse", { tool_name: "Read" }), by("a4", "SubagentStop"))).toEqual(asking(4));
    expect(at.tell(by("a1", "PostToolUse"))).toEqual(asking(5, "Write"));
    expect(at.tell(by("a2", "PostToolUse"))).toEqual(FINISHED);
  });

  it("asks no longer once a turn's end does not list it, which alone tells the end of an agent that was stopped, or once the session begins anew, and still asks after a turn's end that lists it or gives no list (S7)", () => {
    /** A turn of the session's runs beside an agent that asks, from the fifth event on. */
    const asked = () => told(PROMPT, by("a1", "SubagentStart"), stop("a1"), PROMPT, asks("a1"));
    expect(asked().tell(stop())).toMatchObject({ state: "finished", stateSince: 6 });
    expect(asked().tell(stop("a1"))).toEqual(asking(5));
    expect(asked().tell({ hook_event_name: "Stop" })).toEqual(asking(5));
    expect(asked().tell({ hook_event_name: "Stop", background_tasks: [{ id: "a1", type: "teammate", status: "running" }] })).toEqual(asking(5));
    expect(asked().tell({ hook_event_name: "SessionStart", source: "clear" })).toEqual({ state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null });
    expect(asked().tell({ hook_event_name: "SessionStart", source: "compact" })).toEqual(asking(5));
  });

  it("holds the pane no longer once the person interrupts the turn or gives the next prompt, and still holds it through a turn the session starts by itself at another agent's report (S8)", () => {
    const cut = told(PROMPT, by("a1", "SubagentStart"), asks("a1"));
    cut.pane.interrupted(9);
    expect(cut.pane.shown).toEqual({ state: "waiting", stateSince: 9, stateText: "The turn was interrupted, and the agent waits for what to do next.", stateTool: null, stateQuestions: null });
    // The end of the call the interruption stopped, and the session's own, leave it waiting.
    expect(cut.tell(by("a1", "PostToolUseFailure"), { hook_event_name: "PostToolUseFailure", tool_name: "Bash" })).toMatchObject({ state: "waiting", stateSince: 9 });
    expect(cut.tell(PROMPT)).toMatchObject({ state: "working" });
    const at = left("a1", "a2");
    at.tell(asks("a2"));
    const report = atTurnEnd("ends by itself").after.find(({ hook_event_name }) => hook_event_name === "UserPromptSubmit")!;
    const news = atTurnEnd("stopped by the person").after.find(({ hook_event_name }) => hook_event_name === "UserPromptSubmit")!;
    expect(at.tell(report, by("a1", "SubagentStop"), stop("a2"), news, stop("a2"))).toEqual(asking(4));
    expect(at.tell(PROMPT)).toMatchObject({ state: "working", stateTool: null });
  });
});
