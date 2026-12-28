// Whether a pane is at work: the one reading that the daemon and the window
// share. An agent that a pane's session left in the background goes on after
// that session's turn ended, so the session's state alone does not say it. The
// daemon keeps which of those agents have not ended (`daemon/pane-agents.ts`)
// and sends that they have not as `SessionInfo.agentWorks`.
import type { AgentState } from "./protocol-sessions";

/** Whether a pane is at work: its process runs, and its session's state is `working` or an agent that session started has not ended (`agentWorks`), which a daemon of an earlier build does not send. A pane whose process ended keeps its last state, so `alive` is read beside it. */
export function paneAtWork({ alive, state, agentWorks }: { alive: boolean; state: AgentState | null; agentWorks?: boolean }): boolean {
  return alive && (state === "working" || agentWorks === true);
}
