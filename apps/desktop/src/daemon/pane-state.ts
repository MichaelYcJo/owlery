// The state a pane shows, judged from its session's own events. An agent the
// session started sends its events under the same pane, and can send them
// long after the session's turn ended, so they say nothing of the session,
// but in two cases. While such an agent asks the person for a permission or an
// answer, the pane waits with what the agent asks, and it takes back what the
// session's own events left once the agent goes on or ends. And the start of
// an agent answers the session's own ask to start one. That the agent works
// is `pane-agents.ts`'s to say, and which event is whose is read in
// `agent-events.ts`.
//
// A notification names no agent, and comes seconds after the ask it tells
// of. So one that comes with no ask beside it is kept apart from what the
// session's own events left, and the pane waits at it until the next event of
// anyone.
//
// A CLI that names no agent in its events, as an earlier Claude Code, gives
// each of them as the session's own, and the state then follows the last
// event of anyone.
import type { SessionInfo } from "../shared/protocol-sessions";
import { type AgentsTold, agentEventFor, agentOf, agentSaid, promptsItself, startsAgent } from "./agent-events";
import { agentStateAfter, stateFields } from "./agent-state";

/** The text of a session's state where the person interrupted its turn. */
const INTERRUPTED_TEXT = "The turn was interrupted, and the agent waits for what to do next.";

/** A state with its time and what the event that began it said, as the lists carry them. */
export type StateNow = Pick<SessionInfo, "state" | "stateSince" | "stateText" | "stateTool" | "stateQuestions">;

/** The state of a pane whose agent was asked nothing yet. */
export const NO_STATE: StateNow = { state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null };

/** The state of one process of a pane. */
export class PaneState {
  /** What the session's own events left. */
  private own: StateNow = NO_STATE;
  /** Whether `own` began where the person interrupted the session's turn. */
  private cut = false;
  /** What each agent of the session asks the person now, by the agent's id, the one that asked first at the front. */
  private readonly asks = new Map<string, StateNow>();
  /** What a notification said that came with no ask beside it, until the next event of the session or of an agent. It can be of an agent whose ask an earlier event of that agent ended here. */
  private notified: StateNow | null = null;

  /** What the pane shows: what the first agent that still waits for its answer asks, what a notification with no ask beside it said, or what the session's own events left. It is the same object for as long as nothing moved it. */
  get shown(): StateNow {
    for (const ask of this.asks.values()) return ask;
    return this.notified ?? this.own;
  }

  /** Whether the session's own turn runs, whatever an agent of it asks or a notification says meanwhile. */
  get turnRuns(): boolean {
    return this.own.state === "working";
  }

  /** Takes a hook event of the pane, with what it told of the session's agents and, at an agent's end, whether that agent counted as at work until then (`PaneAgents.holds`), and answers whether what the pane shows changed. */
  takes(hookName: string, payload: Record<string, unknown>, told: AgentsTold | undefined, held: boolean, now: number): boolean {
    const before = this.shown;
    const agent = agentOf(payload);
    // Claude Code tells the end of agents of its own as well, one about a second after a turn, and such an end says nothing of who asks.
    if (hookName !== "Notification" && (hookName !== "SubagentStop" || held)) this.notified = null;
    // An agent that starts was allowed to, where the session asked the person for that.
    if (told?.is === "started" && this.own.state === "waiting" && startsAgent(this.own.stateTool)) this.own = { ...NO_STATE, state: "working", stateSince: now };
    if (agent === null) this.ownEvent(hookName, payload, told, now);
    else if (told?.is === "asks") {
      // An agent that asks already keeps what it asked first: the call of the question tool is followed by a request for its permission.
      if (!this.asks.has(agent)) this.asks.set(agent, { state: "waiting", stateSince: now, ...stateFields(agentSaid(hookName, payload)) });
    } else if (hookName !== "Notification") this.asks.delete(agent);
    return this.shown !== before;
  }

  /** Lists the pane as waiting where it sent no event in the time after its start. No event said anything, so the state keeps no text and no tool. */
  silent(now: number): void {
    this.own = { ...NO_STATE, state: "waiting", stateSince: now };
  }

  /** Leaves the session waiting where the person interrupted its turn, with the interruption's text and no tool. What an agent asked is asked no longer. */
  interrupted(now: number): void {
    this.asks.clear();
    this.notified = null;
    this.cut = true;
    this.own = { ...NO_STATE, state: agentStateAfter("interrupted"), stateSince: now, stateText: INTERRUPTED_TEXT };
  }

  /** Takes an event of the session's own: what it ends of the agents' asks, and the state it leaves the session in. */
  private ownEvent(hookName: string, payload: Record<string, unknown>, told: AgentsTold | undefined, now: number): void {
    const event = agentEventFor(hookName, payload);
    // An agent the turn's end does not list has ended with no event of its own.
    if (told?.is === "turn-ended") for (const agent of this.asks.keys()) if (!told.running.includes(agent) && !told.idle.includes(agent)) this.asks.delete(agent);
    // The person who types a prompt or opens another session has no question before them. A turn the session starts by itself, at the report of one agent, leaves what another asks.
    if (told?.is === "anew" || (event === "prompt" && !promptsItself(payload))) this.asks.clear();
    if (event === undefined) return;
    const said = agentSaid(hookName, payload);
    const state = agentStateAfter(event, said.questions !== null, this.cut);
    if (event === "notification") {
      // Beside an agent's ask it is of that ask, and a session that waits already goes on waiting as it did. The first of two is kept.
      if (this.asks.size === 0 && this.own.state !== "waiting") this.notified ??= { state, stateSince: now, ...stateFields(said) };
      return;
    }
    if (state === this.own.state) return;
    this.cut = false;
    this.own = { state, stateSince: state === null ? null : now, ...stateFields(said) };
  }
}
