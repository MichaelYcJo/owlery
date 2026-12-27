// layer: logic
// What a work item offers at its inspection's place, a new inspection, a
// first one, its chain gone on with or nothing, and the sentence a press of
// nothing is refused with (`shared/new-inspection.ts`), read from the values of the work item as the
// daemon sends it, which the daemon reads at a press and the window to draw
// the control (#66, H2, and #927, H1).
import { describe, expect, it } from "vitest";
import { inspectionOffer } from "../src/shared/new-inspection";
import type { Chain, ChainStage, Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
const CLEARED: Inspection = { state: "cleared", commit: COMMIT, why: null };
const OPEN: PullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open", head: COMMIT, pushed: COMMIT, checks: "none", list: [], listCount: 0, readAt: 1, failure: null };
const chain = (state: Chain["state"], more: Partial<Chain> = {}): Chain => ({ state, says: "", stages: [], since: 1, ...more });
const failed = (kind: ChainStage["kind"]): ChainStage => ({ kind, round: 1, state: "failed", failure: "it failed", startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
const REVIEW: WorkItem["route"] = { route: "review", destination: "stop" };
const verdict = (is: "cleared" | "withheld" | "undecided"): NonNullable<NonNullable<WorkItem["recorded"]>["verdict"]> => ({ is, commit: COMMIT, says: null });
const recorded = (is: "cleared" | "withheld" | "undecided" | null): NonNullable<WorkItem["recorded"]> => ({ framed: false, rounds: 1, gate: COMMIT, verdict: is === null ? null : verdict(is) });
/** The sentence of a work item none of whose values gives a reason to start its chain. */
const NONE = "The work item's chain did not stop, no inspection of its branch lapsed, no verdict withholds or stays undecided, and neither a build whose route takes an inspection nor an open pull request waits for a first one, and the branch came to hold nothing its chain rests for, so Owlery offers no start of the chain.";
/** The work item `LOGIN` with the values given, on a branch the daemon read that holds no build. */
const item = (more: Partial<WorkItem>): WorkItem => ({ ...LOGIN, inspection: null, pullRequest: null, chain: null, archivedAt: null, built: false, ...more });
/** The sentence a press of a work item that offers nothing is refused with. */
const refused = (more: Partial<WorkItem>): string => {
  const offer = inspectionOffer(item(more));
  if (!("refused" in offer)) throw new Error(`offered ${offer.offers}`);
  return offer.refused;
};

describe("what a work item offers at its inspection's place", () => {
  it("offers a new inspection where the inspection lapsed, and where the head holds no inspection and the newest verdict withholds or stays undecided, whether or not the chain stopped (acceptance rows 1 and 6 of #66, W5 of #927)", () => {
    expect(inspectionOffer(item({ inspection: LAPSED }))).toEqual({ offers: "new" });
    for (const state of ["stopped", "rested"] as const) expect(inspectionOffer(item({ inspection: LAPSED, chain: chain(state) })), state).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ inspection: LAPSED, pullRequest: OPEN }))).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ recorded: recorded("withheld") }))).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ recorded: recorded("withheld"), chain: chain("stopped") }))).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ recorded: recorded("undecided"), pullRequest: OPEN }))).toEqual({ offers: "new" });
  });

  it("offers a first inspection where the head holds no inspection, the records hold no verdict, as no record or a daemon of an earlier build says, and the pull request is open (acceptance rows 5 and 8)", () => {
    expect(inspectionOffer(item({ recorded: recorded(null), pullRequest: OPEN }))).toEqual({ offers: "first" });
    expect(inspectionOffer(item({ pullRequest: OPEN }))).toEqual({ offers: "first" });
  });

  it("offers a first inspection of a branch that holds a build and no verdict with no pull request open, whatever route takes an inspection, and none of a branch that holds no build or whose route is direct (W3)", () => {
    expect(inspectionOffer(item({ built: true }))).toEqual({ offers: "first" });
    for (const route of ["whole", "left", "inspection"] as const) expect(inspectionOffer(item({ built: true, recorded: recorded(null), chain: chain("rested"), route: { route, destination: "stop" } })), route).toEqual({ offers: "first" });
    expect(inspectionOffer(item({ built: true, pullRequest: { ...OPEN, state: "closed" } }))).toEqual({ offers: "first" });
    expect(refused({ built: false })).toBe(NONE);
    expect(refused({ built: true, route: { route: "direct", destination: null } })).toBe(NONE);
  });

  it("offers to go on with a chain that stopped, whatever stopped it and whether or not the branch holds a build, under a route with no inspection too, and with the review alone whose rounds do not hold a build (W1, W4)", () => {
    for (const stages of [[], [failed("round")], [failed("build")], [failed("gate")], [failed("inspection")]]) {
      for (const built of [false, true, null]) expect(inspectionOffer(item({ built, chain: chain("stopped", { stages }) })), stages[0]?.kind).toEqual({ offers: "chain" });
    }
    expect(inspectionOffer(item({ pullRequest: OPEN, chain: chain("stopped") }))).toEqual({ offers: "chain" });
    // A cleared verdict the head does not hold clears nothing there, and the stopped chain is what goes on.
    expect(inspectionOffer(item({ recorded: recorded("cleared"), chain: chain("stopped") }))).toEqual({ offers: "chain" });
    expect(inspectionOffer(item({ route: REVIEW, chain: chain("stopped") }))).toEqual({ offers: "chain" });
    expect(inspectionOffer(item({ route: REVIEW, reviewed: COMMIT, built: true, chain: chain("stopped") }))).toEqual({ offers: "chain" });
    expect(inspectionOffer(item({ route: REVIEW, reviewed: null, built: true }))).toEqual({ offers: "chain" });
    expect(inspectionOffer(item({ route: REVIEW, reviewed: null, built: true, chain: chain("rested") }))).toEqual({ offers: "chain" });
    expect(refused({ route: REVIEW, reviewed: COMMIT, built: true })).toBe("The work item's route takes no inspection.");
    expect(refused({ route: REVIEW, reviewed: null, built: false })).toBe("The work item's route takes no inspection.");
  });

  it("offers to go on with a chain that stopped at a cleared head, and nothing where it stopped at its pull request stage, whose retry stands in its place, nor where GitHub refused a merge there and the chain did not stop, whose way on is the merge (W1, W7, #1641)", () => {
    expect(inspectionOffer(item({ inspection: CLEARED, chain: chain("stopped", { stages: [failed("fix-pass")] }) }))).toEqual({ offers: "chain" });
    expect(refused({ inspection: CLEARED, chain: chain("stopped", { stages: [failed("pull-request")] }) })).toBe("The work item's chain stopped where its pull request stage failed, and \"Retry pull request\" runs that stage again.");
    // The review alone, to which a person may have changed the route after the stop, offers the retry alone as well.
    expect(refused({ route: REVIEW, built: true, inspection: CLEARED, chain: chain("stopped", { stages: [failed("pull-request")] }) })).toBe("The work item's chain stopped where its pull request stage failed, and \"Retry pull request\" runs that stage again.");
    // A lapse after that stop takes the retry away, and the new inspection stands.
    expect(inspectionOffer(item({ inspection: LAPSED, chain: chain("stopped", { stages: [failed("pull-request")] }) }))).toEqual({ offers: "new" });
    for (const personHold of ["call", "base"] as const) {
      expect(refused({ inspection: CLEARED, built: true, pullRequest: { ...OPEN, held: "GitHub did not merge the pull request.", personHold }, chain: chain("rested", { atEnd: true }) }), personHold).toBe("The work item's inspection is cleared at its branch's head, so there is nothing to inspect again.");
    }
  });

  it("offers nothing while the chain rests on a hold, one that a later build names among them, whatever the branch holds, and offers again where it rests on none (W6)", () => {
    for (const waits of ["request", "prerequisites", "usage", "something later"] as const) {
      const held = { chain: chain("rested", { waits: waits as Chain["waits"] }) };
      for (const more of [{ inspection: LAPSED }, { recorded: recorded("withheld") }, { built: true }, { pullRequest: OPEN }, { route: REVIEW, built: true }]) expect(refused({ ...more, ...held }), waits).toBe("The work item's chain waits, and what it waits for starts it again.");
    }
    expect(inspectionOffer(item({ inspection: LAPSED, chain: chain("rested") }))).toEqual({ offers: "new" });
  });

  it("offers nothing on a branch whose head holds no records root, whatever else it holds, with a sentence that says to set the records up, and names the merge first where the pull request merged (W17)", () => {
    const none = "The work item's branch holds no place for work records that Owlery reads, so no chain runs for it. \"Records and check…\" in the repository's menu sets the records up, or moves the ones in the earlier form. Bring them onto this branch after that.";
    for (const more of [{ built: true }, { pullRequest: OPEN }, { chain: chain("stopped") }, { route: REVIEW, built: true }, { inspection: LAPSED }]) {
      expect("offers" in inspectionOffer(item(more)), JSON.stringify(more)).toBe(true);
      expect(refused({ ...more, noRecords: true }), JSON.stringify(more)).toBe(none);
    }
    expect(refused({ noRecords: true, pullRequest: { ...OPEN, state: "merged" } })).toContain("merged");
  });

  it("offers under the review alone and under a direct route whose records owe nothing more only the chain gone on with, whatever its inspection and its pull request, and under a direct route whose records owe a step what any route offers but a first inspection of its build (W1, W4 and W5)", () => {
    const DIRECT: WorkItem["route"] = { route: "direct", destination: null };
    // The review alone: a lapse is no new inspection, and an open pull request no first one.
    expect(inspectionOffer(item({ route: REVIEW, inspection: LAPSED, reviewed: null, built: true }))).toEqual({ offers: "chain" });
    expect(refused({ route: REVIEW, inspection: LAPSED, reviewed: COMMIT, built: true, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
    // A direct route whose records owe nothing more.
    expect(inspectionOffer(item({ route: DIRECT, reviewed: COMMIT, built: true, chain: chain("stopped") }))).toEqual({ offers: "chain" });
    expect(refused({ route: DIRECT, reviewed: COMMIT, built: true, inspection: LAPSED, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
    // And one whose records owe a step, or that has none.
    expect(inspectionOffer(item({ route: DIRECT, built: true, inspection: LAPSED }))).toEqual({ offers: "new" });
    expect(inspectionOffer(item({ route: DIRECT, built: true, chain: chain("stopped") }))).toEqual({ offers: "chain" });
    expect(inspectionOffer(item({ route: DIRECT, built: true, pullRequest: OPEN }))).toEqual({ offers: "first" });
  });

  it("offers to go on with a chain that rested for the person's commit once that commit stands: a build under a direct judged with nothing built, and the plan a named crafter builds to while a phase of it is still to build; and nothing before it, nor of a direct judged on a build, one the person chose, a frame another builds, or once a verdict stands (W19)", () => {
    const judged = (read: string | null): WorkItem["route"] => ({ route: "direct", destination: null, left: { judged: { day: "2026-11-29", read, by: "orchestrator", grounds: "Done is the person's eye." } } });
    const rested = chain("rested");
    expect(inspectionOffer(item({ route: judged(null), built: true, chain: rested }))).toEqual({ offers: "chain" });
    expect(refused({ route: judged(null), built: false, chain: rested })).toBe(NONE);
    expect(refused({ route: judged(COMMIT), built: true, chain: rested })).toBe(NONE);
    for (const left of [null, { judged: null }]) expect(refused({ route: { route: "direct", destination: null, left }, built: true, chain: rested })).toBe(NONE);
    expect(refused({ route: judged(null), built: true, recorded: recorded("cleared"), chain: rested })).toBe(NONE);
    expect(refused({ route: judged(null), built: true, chain: chain("running") })).toContain("is running already");

    const framed = { ...recorded(null), framed: true };
    const crafter: WorkItem["roles"] = { planning: "the session", implementation: "crafter" };
    expect(inspectionOffer(item({ roles: crafter, buildOwed: true, chain: rested }))).toEqual({ offers: "chain" });
    // A frame the worktree alone holds, and a plan whose phases are all built, leave a chain nothing to build, whatever the worktree's record says of the frame.
    for (const buildOwed of [false, undefined]) expect(refused({ roles: crafter, recorded: framed, buildOwed, chain: rested })).toBe(NONE);
    for (const roles of [null, { ...crafter, implementation: "the session" as const }]) expect(refused({ roles, buildOwed: true, chain: rested })).toBe(NONE);
    expect(refused({ roles: crafter, buildOwed: true, recorded: { ...framed, verdict: verdict("cleared") }, chain: rested })).toBe(NONE);
    expect(inspectionOffer(item({ route: REVIEW, reviewed: null, roles: crafter, buildOwed: true, chain: rested }))).toEqual({ offers: "chain" });
    expect(refused({ route: REVIEW, reviewed: null, roles: crafter, recorded: framed, buildOwed: false, chain: rested })).toBe("The work item's route takes no inspection.");
    // Once the build of a named crafter stands, the first inspection does.
    expect(inspectionOffer(item({ roles: crafter, buildOwed: true, built: true, chain: rested }))).toEqual({ offers: "first" });
    expect(refused({ roles: crafter, buildOwed: true, built: true, route: { route: "direct", destination: null }, chain: rested })).toBe(NONE);
  });

  it("offers of a daemon of an earlier build, which sends no `built`, only what that daemon takes: no first inspection of a build and no chain gone on with, and a new or a first inspection as before; and of a build git could not read nothing that stands on one or on none (W12)", () => {
    const { built: _built, reviewed: _reviewed, ...earlier } = item({ buildCommits: 3 });
    const frame: Partial<WorkItem> = { roles: { planning: "the session", implementation: "crafter" }, buildOwed: true };
    for (const unknown of [earlier, { ...earlier, built: null }]) {
      expect(inspectionOffer(unknown)).toEqual({ refused: NONE });
      expect(inspectionOffer({ ...unknown, ...frame })).toEqual({ refused: NONE });
      expect(inspectionOffer({ ...unknown, route: REVIEW })).toEqual({ refused: "The work item's route takes no inspection." });
      expect(inspectionOffer({ ...unknown, pullRequest: OPEN })).toEqual({ offers: "first" });
    }
    const stopped = { ...earlier, chain: chain("stopped") };
    expect(inspectionOffer(stopped)).toEqual({ refused: NONE });
    expect(inspectionOffer({ ...stopped, inspection: LAPSED })).toEqual({ offers: "new" });
    expect(inspectionOffer({ ...stopped, pullRequest: OPEN })).toEqual({ offers: "first" });
    expect(inspectionOffer({ ...stopped, inspection: CLEARED })).toHaveProperty("refused");
  });

  it("reads a build from `built` and from no count of commits, which a merge of the base raises: with nothing built it offers no first inspection and no chain of a direct route, and the plan of a named crafter still (W20)", () => {
    const judged: WorkItem["route"] = { route: "direct", destination: null, left: { judged: { day: "2026-11-29", read: null, by: "orchestrator", grounds: "Done is the person's eye." } } };
    const merged = { built: false, buildCommits: 2, chain: chain("rested") };
    expect(refused(merged)).toBe(NONE);
    expect(refused({ ...merged, route: judged })).toBe(NONE);
    expect(refused({ ...merged, route: REVIEW })).toBe("The work item's route takes no inspection.");
    expect(inspectionOffer(item({ ...merged, roles: { planning: "the session", implementation: "crafter" }, buildOwed: true }))).toEqual({ offers: "chain" });
  });

  it("offers nothing, with a sentence that says why, where the daemon read no branch, the work item is archived, the route takes no inspection, the chain runs or is parked, the pull request merged, the inspection is cleared, and where no verdict stands, the branch holds no build and no pull request is open (acceptance rows 7 and 10 of #66, W8 of #927)", () => {
    // A daemon that holds no reading of the branch, and one of an earlier build, send no `inspection`.
    const { inspection: _inspection, ...unread } = item({ pullRequest: OPEN });
    expect(inspectionOffer(unread)).toEqual({ refused: "Owlery has not read the work item's branch yet, so it offers no inspection." });
    expect(refused({ inspection: LAPSED, archivedAt: 5 })).toBe("The work item is archived, so it takes no inspection.");
    expect(refused({ reviewed: COMMIT, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
    // The review alone takes no inspection at any step, so its route refuses the press while rounds are still owed and `reviewed` is null.
    expect(refused({ route: REVIEW, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
    expect(refused({ inspection: LAPSED, chain: chain("running") })).toBe("The work item's chain is running already.");
    expect(refused({ inspection: LAPSED, chain: chain("parked") })).toBe("The work item's chain waits for the answers to its questions. Answer them first.");
    expect(refused({ inspection: CLEARED, pullRequest: OPEN })).toBe("The work item's inspection is cleared at its branch's head, so there is nothing to inspect again.");
    for (const state of ["running", "parked"] as const) expect(refused({ built: true, route: REVIEW, chain: chain(state) }), state).toContain(state === "running" ? "is running already" : "waits for the answers");
    expect(refused({ archivedAt: 5, built: true, chain: chain("stopped") })).toBe("The work item is archived, so it takes no inspection.");
    expect(refused({})).toBe(NONE);
    expect(refused({ recorded: recorded(null) })).toBe(NONE);
    // A pull request that merged leaves no step to run, so none is offered of a lapsed inspection, a verdict that clears nothing or a branch with neither (#1842).
    const merged: PullRequest = { ...OPEN, state: "merged" };
    const over = "The work item's pull request #7 merged, so no step of its route is left to run.";
    expect(refused({ pullRequest: merged })).toBe(over);
    expect(refused({ inspection: LAPSED, pullRequest: merged })).toBe(over);
    expect(refused({ recorded: recorded("withheld"), pullRequest: merged })).toBe(over);
    expect(refused({ built: true, chain: chain("stopped"), pullRequest: merged })).toBe(over);
    // One that closed offers no first inspection, and a new one where the inspection lapsed.
    expect(inspectionOffer(item({ inspection: LAPSED, pullRequest: { ...OPEN, state: "closed" } }))).toEqual({ offers: "new" });
    expect(refused({ pullRequest: { ...OPEN, state: "closed" } })).toBe(NONE);
    // A cleared verdict the head does not hold, as after a rebase, offers nothing either.
    expect(refused({ recorded: recorded("cleared"), built: true, pullRequest: OPEN })).toBe(NONE);
  });
});
