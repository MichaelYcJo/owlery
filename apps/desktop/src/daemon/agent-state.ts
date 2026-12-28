import type { AgentEvent, AgentState, AskedQuestion, SessionInfo } from "../shared/protocol-sessions";
import { cutText } from "./daemon-text";

/**
 * What a session's agent is doing, judged from the last event of its own
 * (`pane-state.ts` tells it from one of an agent it started): working once
 * it was asked something or used a tool, waiting where it asks the person or
 * notifies them, where the person interrupted its turn or where its turn
 * ended on an error before it finished, finished at the end of a turn that
 * ended without one. Its session's start says nothing was asked of it yet, which is
 * no state. An event that `asks` the person a question leaves the agent
 * waiting, whatever the event is, as the call of a tool through which the
 * agent asks in its own pane does. Where the state began at an interruption,
 * `interrupted` says so, and a tool's end or failure leaves it waiting: it can
 * only close a call that began before the interruption.
 */
export function agentStateAfter(event: AgentEvent, asks = false, interrupted = false): AgentState | null {
  if (asks) return "waiting";
  switch (event) {
    case "prompt":
    case "tool-start":
      return "working";
    case "tool-end":
    case "tool-failed":
      return interrupted ? "waiting" : "working";
    case "permission":
    case "notification":
    case "interrupted":
    case "turn-failed":
      return "waiting";
    case "turn-end":
      return "finished";
    case "session-start":
      return null;
  }
}

/**
 * The fields of a session's state that what its agent said leaves, each
 * text cut to its first `daemon-text.ts#STATE_TEXT_CHARS` characters: the
 * text, the tool as said, and each question's text, each option's label and
 * what each option implies, with whether the question takes several choices.
 * `pane-state.ts#PaneState` keeps them with the state they belong to.
 */
export function stateFields(said: { text: string | null; tool: string | null; questions: AskedQuestion[] | null }): Pick<SessionInfo, "stateText" | "stateTool" | "stateQuestions"> {
  return {
    stateText: cutText(said.text),
    stateTool: said.tool,
    stateQuestions: said.questions && said.questions.map(({ asks, options, multiple }) => ({ asks: cutText(asks), options: options.map(({ label, implies }) => ({ label: cutText(label), implies: cutText(implies) })), multiple })),
  };
}
