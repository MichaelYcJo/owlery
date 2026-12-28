// The agents that a pane's session started itself and that have not ended,
// and with them whether a pane works. A session can end its turn and leave
// an agent at work in the background: the session's state is then finished,
// and the agent goes on changing the worktree. Every reader in the daemon of
// whether an agent works asks `PaneAgents.paneWorks`, so the start of a chain,
// its wait between two stages and the hold that keeps the Mac awake give one
// answer, and the lists carry `PaneAgents.works` to the window
// (`SessionInfo.agentWorks`), which reads it by the same rule
// (`pane-at-work.ts#paneAtWork`).
//
// What the events tell is read in `agent-events.ts#agentsTold`, and nothing
// here is stored: a pane ends with its daemon. A hold that never ends costs a
// person more than one that ends early, so an agent whose end no event told
// leaves at the next `Stop` of the session, which lists what still runs and
// which neither an interrupted turn nor one an API error ended gives,
// at an interruption of the turn it ran in, where the session begins anew
// and at the end of the pane's process, and an agent dropped too early comes
// back at its next tool call or where it asks the person. The end of an agent
// beside a session whose turn has ended is told here once the session took its
// report or took none in time (`daemon-panes.ts#PanesSubject.keepState`). What
// such an agent does to the state the pane shows stands in `pane-state.ts`.
import { paneAtWork } from "../shared/pane-at-work";
import type { SessionInfo } from "../shared/protocol-sessions";
import type { AgentsTold } from "./agent-events";

/** What is kept of one pane: its agents that have not ended, by their ids, each with whether it goes on when the person interrupts the turn, and the ids of those whose end was told, which a late call of theirs does not bring back. */
interface Kept {
  working: Map<string, boolean>;
  ended: Set<string>;
}

export class PaneAgents {
  private readonly panes = new Map<number, Kept>();

  /** Takes what an event of the pane's session told of its agents. The caller tells it of a pane whose process runs alone. */
  told(paneId: number, told: AgentsTold): void {
    const kept = this.panes.get(paneId) ?? { working: new Map<string, boolean>(), ended: new Set<string>() };
    this.panes.set(paneId, kept);
    const { working, ended } = kept;
    switch (told.is) {
      case "started":
        // An agent that is started again on its conversation comes under the id it had.
        ended.delete(told.agent);
        working.set(told.agent, working.get(told.agent) ?? false);
        return;
      case "goes-on":
        if (!ended.has(told.agent) && !working.has(told.agent)) working.set(told.agent, false);
        return;
      case "asks":
        // An agent that waits for the person's answer has not ended, whatever was told of it before, so a pane that shows its question is at work.
        ended.delete(told.agent);
        if (!working.has(told.agent)) working.set(told.agent, false);
        return;
      case "outlives-turn":
        if (!ended.has(told.agent)) working.set(told.agent, true);
        return;
      case "ended":
        working.delete(told.agent);
        ended.add(told.agent);
        return;
      case "turn-ended": {
        const stay = told.idle.filter((agent) => working.has(agent));
        working.clear();
        for (const agent of [...told.running, ...stay]) working.set(agent, true);
        for (const agent of told.running) ended.delete(agent);
        return;
      }
      case "anew":
        working.clear();
    }
  }

  /** Drops the agents that ran in the turn the person interrupted, which can end with it and tell nothing. One that was left in the background goes on, and its end is told. */
  interrupted(paneId: number): void {
    const working = this.panes.get(paneId)?.working;
    for (const [agent, outlivesTurn] of working ?? []) if (!outlivesTurn) working?.delete(agent);
  }

  /** Drops everything of a pane, at the end of its process. */
  forget(paneId: number): void {
    this.panes.delete(paneId);
  }

  /** Whether this agent of the pane's session counts as at work. */
  holds(paneId: number, agent: string): boolean {
    return this.panes.get(paneId)?.working.has(agent) ?? false;
  }

  /** Whether an agent that the pane's session started has not ended. */
  works(paneId: number): boolean {
    return (this.panes.get(paneId)?.working.size ?? 0) > 0;
  }

  /** Whether a pane works, by the rule the window reads the lists by (`pane-at-work.ts#paneAtWork`), asked of the agents held here. */
  paneWorks({ id, alive, state }: Pick<SessionInfo, "id" | "alive" | "state">): boolean {
    return paneAtWork({ alive, state, agentWorks: this.works(id) });
  }
}
