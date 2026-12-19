// layer: logic
// The entry a pane's stage leaves in the ledger (`src/daemon/pane-stage-entries.ts`):
// what a `stage` line and a value the pane's status line handed over do to the
// stage held for a work item, and what the entry of a held stage that ended
// holds. Each is pure, so no case starts a daemon.
import { describe, expect, it } from "vitest";
import { type HeldStage, entryOfHeld, heldAfter, withPaneValue } from "../src/daemon/pane-stage-entries";
import type { StageLine } from "../src/daemon/turn-socket";

const line = (kind: "round" | "fix-pass" | "inspection", round: number, model: string | null, pane = 7): Extract<StageLine, { is: "stage" }> => ({ is: "stage", folder: "/work", pane, kind, round, model });
const place = { workItemId: 3, repo: "/repos/owlery", branch: "feat/x" };
/** A value of the five-hour window at a share of 0.10, and the reset time `R`. */
const R = 1_797_647_101_000;
const FIVE_AT_10 = { window: "five_hour", used: 0.1, resetsAt: R };

describe("what a `stage` line does to the stage held for a work item", () => {
  it("holds the stage from the clock of its first line, and ends none where none was held", () => {
    expect(heldAfter(undefined, line("round", 1, "sonnet"), 100)).toEqual({ held: { paneId: 7, kind: "round", round: 1, since: 100, model: "sonnet", limits: [] }, ended: null });
  });

  it("keeps the first line's clock and the values held and takes the model and the pane of the latest line for a stage handed twice, and ends nothing (#1096, S10)", () => {
    const was: HeldStage = { paneId: 7, kind: "round", round: 1, since: 100, model: "opus", limits: [FIVE_AT_10] };
    expect(heldAfter(was, line("round", 1, "sonnet", 9), 500)).toEqual({ held: { paneId: 9, kind: "round", round: 1, since: 100, model: "sonnet", limits: [FIVE_AT_10] }, ended: null });
  });

  it("ends the held stage at a line of another kind or another round, and holds the new one from the clock of that line with no value (#1096, S10)", () => {
    const was: HeldStage = { paneId: 7, kind: "round", round: 1, since: 100, model: "opus", limits: [FIVE_AT_10] };
    expect(heldAfter(was, line("fix-pass", 1, null), 500)).toEqual({ held: { paneId: 7, kind: "fix-pass", round: 1, since: 500, model: null, limits: [] }, ended: was });
    expect(heldAfter(was, line("round", 2, "opus"), 600).ended).toEqual(was);
  });
});

describe("the ledger's entry of a pane's stage that ended", () => {
  it("names the stage and the chain's stage of its kind, its model, the clock of its first line and the clock of its end, finished and not stopped, with nothing the daemon cannot read from a pane", () => {
    const held = (kind: "round" | "fix-pass" | "inspection"): HeldStage => ({ paneId: 7, kind, round: 2, since: 100, model: "sonnet", limits: [] });
    const base = { ...place, chain: null, startedAt: 100, endedAt: 900, state: "finished", stopped: null, usage: null, account: null, model: "sonnet", head: null, session: null, given: null, windows: null };
    expect(entryOfHeld(held("round"), place, 900)).toEqual({ ...base, stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 2 } });
    expect(entryOfHeld(held("fix-pass"), place, 900)).toEqual({ ...base, stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 2 } });
    expect(entryOfHeld(held("inspection"), place, 900)).toEqual({ ...base, stage: { role: "inspector", stage: "inspection" }, chain: { kind: "inspection", round: 2 } });
  });

  it("holds a null model where the stage held none", () => {
    expect(entryOfHeld({ paneId: 7, kind: "round", round: 1, since: 1, model: null, limits: [] }, place, 2).model).toBeNull();
  });

  it("holds the windows judged from the values its pane's status line handed over, and none where it handed over none (#1096, S10)", () => {
    const limits = [FIVE_AT_10, { window: "seven_day", used: 0.41, resetsAt: R + 1000 }, { window: "five_hour", used: 0.13, resetsAt: R }];
    expect(entryOfHeld({ paneId: 7, kind: "round", round: 1, since: 1, model: null, limits }, place, 2).windows).toEqual([
      { window: "five_hour", from: 0.1, to: 0.13, resetsAt: R },
      { window: "seven_day", from: 0.41, to: 0.41, resetsAt: R + 1000 },
    ]);
  });
});

describe("the values a held stage keeps of its pane's status line", () => {
  it("adds each value after the others until its window holds two, then puts it in place of the later of the two, so the first and the last of each window stay in the order each window first came (#1096, S10)", () => {
    const seven = { window: "seven_day", used: 0.41, resetsAt: R + 1000 };
    const at = (used: number) => ({ window: "five_hour", used, resetsAt: R });
    let values = withPaneValue([], at(0.1));
    values = withPaneValue(values, seven);
    values = withPaneValue(values, at(0.11));
    expect(values).toEqual([at(0.1), seven, at(0.11)]);
    values = withPaneValue(values, at(0.13));
    values = withPaneValue(values, at(0.13));
    expect(values).toEqual([at(0.1), seven, at(0.13)]);
    expect(withPaneValue(values, { ...seven, used: 0.42 })).toEqual([at(0.1), seven, at(0.13), { ...seven, used: 0.42 }]);
  });
});
