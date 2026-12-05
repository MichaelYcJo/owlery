// layer: logic
// The entry a pane's stage leaves in the ledger (`src/daemon/pane-stage-entries.ts`):
// what a `stage` line does to the stage held for a work item, and what the entry
// of a held stage that ended holds. Both are pure, so no case starts a daemon.
import { describe, expect, it } from "vitest";
import { type HeldStage, entryOfHeld, heldAfter } from "../src/daemon/pane-stage-entries";
import type { StageLine } from "../src/daemon/turn-socket";

const line = (kind: "round" | "fix-pass" | "inspection", round: number, model: string | null, pane = 7): Extract<StageLine, { is: "stage" }> => ({ is: "stage", folder: "/work", pane, kind, round, model });
const place = { workItemId: 3, repo: "/repos/owlery", branch: "feat/x" };

describe("what a `stage` line does to the stage held for a work item", () => {
  it("holds the stage from the clock of its first line, and ends none where none was held", () => {
    expect(heldAfter(undefined, line("round", 1, "sonnet"), 100)).toEqual({ held: { paneId: 7, kind: "round", round: 1, since: 100, model: "sonnet" }, ended: null });
  });

  it("keeps the first line's clock and takes the model and the pane of the latest line for a stage handed twice, and ends nothing", () => {
    const was: HeldStage = { paneId: 7, kind: "round", round: 1, since: 100, model: "opus" };
    expect(heldAfter(was, line("round", 1, "sonnet", 9), 500)).toEqual({ held: { paneId: 9, kind: "round", round: 1, since: 100, model: "sonnet" }, ended: null });
  });

  it("ends the held stage at a line of another kind or another round, and holds the new one from the clock of that line", () => {
    const was: HeldStage = { paneId: 7, kind: "round", round: 1, since: 100, model: "opus" };
    expect(heldAfter(was, line("fix-pass", 1, null), 500)).toEqual({ held: { paneId: 7, kind: "fix-pass", round: 1, since: 500, model: null }, ended: was });
    expect(heldAfter(was, line("round", 2, "opus"), 600).ended).toEqual(was);
  });
});

describe("the ledger's entry of a pane's stage that ended", () => {
  it("names the stage and the chain's stage of its kind, its model, the clock of its first line and the clock of its end, finished and not stopped, with nothing the daemon cannot read from a pane", () => {
    const held = (kind: "round" | "fix-pass" | "inspection"): HeldStage => ({ paneId: 7, kind, round: 2, since: 100, model: "sonnet" });
    const base = { ...place, chain: null, startedAt: 100, endedAt: 900, state: "finished", stopped: null, usage: null, account: null, model: "sonnet", head: null, session: null, given: null };
    expect(entryOfHeld(held("round"), place, 900)).toEqual({ ...base, stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 2 } });
    expect(entryOfHeld(held("fix-pass"), place, 900)).toEqual({ ...base, stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 2 } });
    expect(entryOfHeld(held("inspection"), place, 900)).toEqual({ ...base, stage: { role: "inspector", stage: "inspection" }, chain: { kind: "inspection", round: 2 } });
  });

  it("holds a null model where the stage held none", () => {
    expect(entryOfHeld({ paneId: 7, kind: "round", round: 1, since: 1, model: null }, place, 2).model).toBeNull();
  });
});
