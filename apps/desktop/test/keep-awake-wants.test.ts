// layer: logic
// When the daemon wants the Mac awake (`apps/desktop/src/daemon/keep-awake.ts#wantsAwake`),
// a decision from the sessions' states. `keep-awake-hold.test.ts` holds the
// hold itself, and `keep-awake.test.ts` the choice in the built app.
import { describe, expect, it } from "vitest";
import { wantsAwake } from "../src/daemon/keep-awake";
import { PaneAgents } from "../src/daemon/pane-agents";
import type { HeadlessInfo, SessionInfo } from "../src/shared/protocol-sessions";

describe("when the daemon wants the Mac awake", () => {
  const headless = (state: HeadlessInfo["state"]): HeadlessInfo => ({ id: 1, workItemId: 1, prompt: "Which file?", state, answer: "", error: null, usage: null, startedAt: 1, errorOutput: "", stopped: null, role: null, queuedAt: 1 });

  it("holds nothing under `working` for a headless session that waits for the machine alone, which runs no process, and holds for one that works (scenario 9)", () => {
    const none = new PaneAgents();
    expect(wantsAwake("working", [], none, [headless("queued")])).toBe(false);
    expect(wantsAwake("working", [], none, [headless("queued"), headless("working")])).toBe(true);
    // A chain whose stage waits is a chain that runs, and is held across its wait as across the time between two stages.
    expect(wantsAwake("working", [], none, [headless("queued")], true)).toBe(true);
  });

  it("holds under `working` for a pane whose session finished its turn and left an agent at work, until the agent ends or the pane does (A8 of #2050)", () => {
    const agents = new PaneAgents();
    const pane = (alive: boolean): SessionInfo => ({ id: 4, kind: "claude", alive, workItemId: 1, state: "finished", stateSince: 1, stateText: null, stateTool: null, stateQuestions: null });
    expect(wantsAwake("working", [pane(true)], agents, [])).toBe(false);
    agents.told(4, { is: "started", agent: "a1" });
    expect([wantsAwake("working", [pane(true)], agents, []), wantsAwake("working", [pane(false)], agents, []), wantsAwake("never", [pane(true)], agents, [])]).toEqual([true, false, false]);
    agents.told(4, { is: "ended", agent: "a1" });
    expect(wantsAwake("working", [pane(true)], agents, [])).toBe(false);
  });
});
