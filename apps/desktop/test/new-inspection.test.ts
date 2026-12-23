// layer: logic
// What a work item offers at its inspection's place, a new inspection, a
// first one or nothing, and the sentence a press of nothing is refused with
// (`shared/new-inspection.ts`), read from the values of the work item as the
// daemon sends it, which the daemon reads at a press and the window to draw
// the control (#66, H2).
import { describe, expect, it } from "vitest";
import { inspectionOffer } from "../src/shared/new-inspection";
import type { Chain, Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
const CLEARED: Inspection = { state: "cleared", commit: COMMIT, why: null };
const OPEN: PullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open", head: COMMIT, pushed: COMMIT, checks: "none", list: [], listCount: 0, readAt: 1, failure: null };
const chain = (state: Chain["state"]): Chain => ({ state, says: "", stages: [], since: 1 });
const verdict = (is: "cleared" | "withheld" | "undecided"): NonNullable<NonNullable<WorkItem["recorded"]>["verdict"]> => ({ is, commit: COMMIT, says: null });
const recorded = (is: "cleared" | "withheld" | "undecided" | null): NonNullable<WorkItem["recorded"]> => ({ framed: false, rounds: 1, gate: COMMIT, verdict: is === null ? null : verdict(is) });
/** The work item `LOGIN` with the values given, on a branch the daemon read. */
const item = (more: Partial<WorkItem>): WorkItem => ({ ...LOGIN, inspection: null, pullRequest: null, chain: null, archivedAt: null, ...more });

describe("what a work item offers at its inspection's place", () => {
  it("offers a new inspection where the inspection lapsed, whatever the chain says that is neither running nor parked, and where the head holds no inspection and the newest verdict withholds or stays undecided (acceptance rows 1 and 6)", () => {
    expect(inspectionOffer(item({ inspection: LAPSED }))).toEqual({ offers: "new" });
    for (const state of ["stopped", "rested"] as const) expect(inspectionOffer(item({ inspection: LAPSED, chain: chain(state) })), state).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ inspection: LAPSED, pullRequest: OPEN }))).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ recorded: recorded("withheld") }))).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ recorded: recorded("undecided"), pullRequest: OPEN }))).toEqual({ offers: "new" });
  });

  it("offers a first inspection where the head holds no inspection, the records hold no verdict, as no record or a daemon of an earlier build says, and the pull request is open (acceptance rows 5 and 8)", () => {
    expect(inspectionOffer(item({ recorded: recorded(null), pullRequest: OPEN }))).toEqual({ offers: "first" });
    expect(inspectionOffer(item({ pullRequest: OPEN }))).toEqual({ offers: "first" });
  });

  it("offers nothing, with a sentence that says why, where the daemon read no branch, the work item is archived, the route takes no inspection, the chain runs or is parked, the pull request merged, the inspection is cleared, and where no verdict stands and no pull request is open (acceptance rows 7 and 10)", () => {
    const refused = (more: Partial<WorkItem>): string => {
      const offer = inspectionOffer(item(more));
      if (!("refused" in offer)) throw new Error(`offered ${offer.offers}`);
      return offer.refused;
    };
    // A daemon that holds no reading of the branch, and one of an earlier build, send no `inspection`.
    const { inspection: _inspection, ...unread } = item({ pullRequest: OPEN });
    expect(inspectionOffer(unread)).toEqual({ refused: "Owlery has not read the work item's branch yet, so it offers no inspection." });
    expect(refused({ inspection: LAPSED, archivedAt: 5 })).toBe("The work item is archived, so it takes no inspection.");
    expect(refused({ reviewed: COMMIT, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
    // The review alone takes no inspection at any step, so its route refuses the press while rounds are still owed and `reviewed` is null.
    expect(refused({ route: { route: "review", destination: "stop" }, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
    expect(refused({ inspection: LAPSED, chain: chain("running") })).toBe("The work item's chain is running already.");
    expect(refused({ inspection: LAPSED, chain: chain("parked") })).toBe("The work item's chain waits for the answers to its questions. Answer them first.");
    expect(refused({ inspection: CLEARED, pullRequest: OPEN })).toBe("The work item's inspection is cleared at its branch's head, so there is nothing to inspect again.");
    const none = "The branch holds no lapsed inspection, no verdict that withholds or stays undecided, and no open pull request, so Owlery offers no inspection: the chain of a pane's session gives one.";
    expect(refused({})).toBe(none);
    expect(refused({ recorded: recorded(null) })).toBe(none);
    // A pull request that merged leaves no step to run, so none is offered of a lapsed inspection, a verdict that clears nothing or a branch with neither (#1842).
    const merged: PullRequest = { ...OPEN, state: "merged" };
    const over = "The work item's pull request #7 merged, so no step of its route is left to run.";
    expect(refused({ pullRequest: merged })).toBe(over);
    expect(refused({ inspection: LAPSED, pullRequest: merged })).toBe(over);
    expect(refused({ recorded: recorded("withheld"), pullRequest: merged })).toBe(over);
    // One that closed offers no first inspection, and a new one where the inspection lapsed.
    expect(inspectionOffer(item({ inspection: LAPSED, pullRequest: { ...OPEN, state: "closed" } }))).toEqual({ offers: "new" });
    expect(refused({ pullRequest: { ...OPEN, state: "closed" } })).toBe(none);
    // A cleared verdict the head does not hold, as after a rebase, offers nothing either.
    expect(refused({ recorded: recorded("cleared"), pullRequest: OPEN })).toBe(none);
  });
});
