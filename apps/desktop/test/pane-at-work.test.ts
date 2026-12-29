// layer: logic
// Whether a pane is at work (`src/shared/pane-at-work.ts`), the one reading
// the daemon and the window share. Which agents count stands in
// `pane-agents.test.ts`, and the lists that carry the field in
// `daemon-pane-agents.test.ts`.
import { describe, expect, it } from "vitest";
import { paneAtWork } from "../src/shared/pane-at-work";
import { session } from "./view-fixtures";

describe("paneAtWork", () => {
  it("holds while the session's turn runs or an agent it started has not ended, whatever the session's state, and never once the process ended (S1, S2 of #2076)", () => {
    const states = ["working", "waiting", "finished", null] as const;
    expect(states.map((state) => paneAtWork(session(3, { state })))).toEqual([true, false, false, false]);
    expect(states.map((state) => paneAtWork(session(3, { state, agentWorks: true })))).toEqual([true, true, true, true]);
    expect(states.map((state) => paneAtWork(session(3, { state, alive: false, agentWorks: true })))).toEqual([false, false, false, false]);
  });

  it("reads a pane of a daemon of an earlier build, which sends no field for its agents, by its state alone (S18 of #2076)", () => {
    expect([paneAtWork({ alive: true, state: "finished" }), paneAtWork({ alive: true, state: "working" })]).toEqual([false, true]);
  });
});
