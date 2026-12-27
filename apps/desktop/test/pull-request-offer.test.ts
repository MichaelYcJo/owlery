// layer: logic
// What a person's press of the view's control offers for a work item's
// pull request (`src/shared/pull-request-offer.ts`, H5 of #64): nothing, a
// cleared head, a hotfix branch, or a refusal with its sentence and the way
// back #66's control offers beside it, read from the work item as the daemon
// lists it alone, and nothing where the retry of a stopped pull request stage
// stands in its place (#1374).
import { describe, expect, it } from "vitest";
import { NO_RECORDS } from "../src/shared/new-inspection";
import { pullRequestOffer } from "../src/shared/pull-request-offer";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const CLEARED = "c".repeat(40);
const LAPSED_BY = "d".repeat(40);
const STORED: PullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open", head: CLEARED, pushed: CLEARED, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
const PANE = "The work item's pane takes the inspection through its chain.";
/** A refusal of the press with its sentence, and the way back #66's H2 offers beside it, null where it offers none. */
const refused = (says: string, wayBack: "new" | "first" | "chain" | null = null) => ({ offers: "refused", says, wayBack });
/** The records at the head with a newest verdict block of `is` (`WorkItem.recorded`). */
const recorded = (is: "withheld" | "undecided"): NonNullable<WorkItem["recorded"]> => ({ framed: false, rounds: 1, gate: CLEARED, verdict: { is, commit: CLEARED, says: null } });

/** LOGIN with its head read, a branch that holds no build and the fields given. */
const item = (fields: Partial<WorkItem>): WorkItem => ({ ...LOGIN, inspection: null, hotfix: null, commitMarks: [], pullRequest: null, archivedAt: null, built: false, ...fields });

describe("what the press offers for a work item's pull request", () => {
  it("offers the cleared head where the head holds a cleared inspection, on a hotfix branch too (acceptance rows 1 and 4)", () => {
    const cleared = item({ inspection: { state: "cleared", commit: CLEARED, why: null } });
    expect(pullRequestOffer(cleared)).toEqual({ offers: "cleared", commit: CLEARED });
    expect(pullRequestOffer({ ...cleared, hotfix: { prefix: "hotfix/" } })).toEqual({ offers: "cleared", commit: CLEARED });
  });

  it("offers the hotfix branch with its prefix where the head holds no cleared inspection, whatever it holds (acceptance row 4)", () => {
    for (const inspection of [null, { state: "lapsed" as const, commit: CLEARED, why: "`x` changed after the cleared commit `ccccccc`." }]) {
      expect(pullRequestOffer(item({ inspection, hotfix: { prefix: "urgent/" } }))).toEqual({ offers: "hotfix", prefix: "urgent/" });
    }
  });

  it("refuses a head that holds no cleared inspection on a branch that is no hotfix branch, saying why and, where #66's control offers no way back, that the pane's chain takes the inspection, and reads an absent `hotfix` as none (acceptance rows 3 and 12)", () => {
    expect(pullRequestOffer(item({}))).toEqual(refused(`The head commit holds no inspection, so the pull request does not open. ${PANE}`));
    const { hotfix: _none, ...older } = item({});
    expect(pullRequestOffer(older)).toEqual(refused(`The head commit holds no inspection, so the pull request does not open. ${PANE}`));
    for (const is of ["withheld", "undecided"] as const) {
      expect(pullRequestOffer(item({ commitMarks: [{ commit: CLEARED, by: "verdict", is }] }))).toEqual(refused(`The newest verdict, \`${is}\` at \`ccccccc\`, clears nothing, so the pull request does not open. ${PANE}`));
    }
    // A cleared verdict the records name at another commit than the head is no verdict that clears nothing: the head holds no inspection.
    expect(pullRequestOffer(item({ commitMarks: [{ commit: CLEARED, by: "verdict", is: "cleared" }] }))).toEqual(refused(`The head commit holds no inspection, so the pull request does not open. ${PANE}`));
  });

  it("names #66's way back where its control offers one beside the refusal, a new inspection of a lapsed head or of one whose newest verdict clears nothing, and leaves the pane's chain out of the sentence then; and says the chain's own state where it runs, is parked or waits, in place of the pane's chain (acceptance row 3, phase 3)", () => {
    const why = "`x` changed after the cleared commit `ccccccc`.";
    const lapsed = item({ inspection: { state: "lapsed", commit: CLEARED, why }, commitMarks: [{ commit: CLEARED, by: "verdict", is: "cleared" }, { commit: LAPSED_BY, by: "lapse" }] });
    expect(pullRequestOffer(lapsed)).toEqual(refused(`The inspection cleared at \`ccccccc\` lapsed at \`ddddddd\`, so the pull request does not open. ${why}`, "new"));
    expect(pullRequestOffer({ ...lapsed, commitMarks: [], inspection: { state: "lapsed", commit: CLEARED, why: null } })).toEqual(refused("The inspection cleared at `ccccccc` lapsed, so the pull request does not open.", "new"));
    for (const is of ["withheld", "undecided"] as const) {
      expect(pullRequestOffer(item({ recorded: recorded(is), commitMarks: [{ commit: CLEARED, by: "verdict", is }] }))).toEqual(refused(`The newest verdict, \`${is}\` at \`ccccccc\`, clears nothing, so the pull request does not open.`, "new"));
    }
    const states: readonly [Pick<Chain, "state" | "waits">, string][] = [
      [{ state: "running" }, "The work item's chain is running already."],
      [{ state: "parked" }, "The work item's chain waits for the answers to its questions. Answer them first."],
      [{ state: "rested", waits: "usage" }, "The work item's chain waits, and what it waits for starts it again."],
    ];
    for (const [chain, says] of states) expect(pullRequestOffer({ ...lapsed, chain: { says: "", stages: [], since: 1, ...chain } }), chain.state).toEqual(refused(`The inspection cleared at \`ccccccc\` lapsed at \`ddddddd\`, so the pull request does not open. ${why} ${says}`));
    // A chain that rests on no hold and offers nothing is no way to the inspection, and the pane's is.
    expect(pullRequestOffer(item({ chain: { state: "rested", says: "", stages: [], since: 1 } }))).toEqual(refused(`The head commit holds no inspection, so the pull request does not open. ${PANE}`));
  });

  it("names the first inspection beside the refusal on a branch that holds a build and no verdict, and the chain gone on with beside it where that stopped, and leaves the pane's chain out of the sentence then (W1, W3, W13 of #927)", () => {
    const why = "The head commit holds no inspection, so the pull request does not open.";
    expect(pullRequestOffer(item({ built: true }))).toEqual(refused(why, "first"));
    expect(pullRequestOffer(item({ built: true, chain: { state: "stopped", says: "Review round 1 failed: it ended.", stages: [], since: 1 } }))).toEqual(refused(why, "chain"));
  });

  it("ends the refusal with the sentence that says to set up the records on a branch whose head holds none, where no pane's chain runs either, the chain stopped or not, and says nothing of them on the direct route, where no inspection follows (W17 of #927)", () => {
    const says = `The head commit holds no inspection, so the pull request does not open. ${NO_RECORDS}`;
    expect(pullRequestOffer(item({ noRecords: true }))).toEqual(refused(says));
    expect(pullRequestOffer(item({ noRecords: true, built: true, chain: { state: "stopped", says: "", stages: [], since: 1 } }))).toEqual(refused(says));
    expect(pullRequestOffer(item({ noRecords: true, route: { route: "review", destination: "stop" } }))).toEqual(refused(says));
    expect(pullRequestOffer(item({ noRecords: true, built: true, route: { route: "direct", destination: null } }))).toEqual(refused("The head commit holds no inspection, so the pull request does not open."));
  });

  it("names no pane's chain where the route takes no inspection, direct or the review alone, and names it where a route that takes one offers nothing (W18 of #927)", () => {
    const why = "The head commit holds no inspection, so the pull request does not open.";
    expect(pullRequestOffer(item({ built: true, route: { route: "direct", destination: null } }))).toEqual(refused(why));
    expect(pullRequestOffer(item({ route: { route: "review", destination: "stop" } }))).toEqual(refused(why));
    expect(pullRequestOffer(item({ built: true, reviewed: CLEARED }))).toEqual(refused(why));
    for (const route of ["direct", "review"] as const) expect(pullRequestOffer(item({ route: { route, destination: route === "direct" ? null : "stop" }, chain: { state: "running", says: "", stages: [], since: 1 } })), route).toEqual(refused(why));
    for (const route of ["whole", "inspection", "left"] as const) expect(pullRequestOffer(item({ route: { route, destination: "stop" } })), route).toEqual(refused(`${why} ${PANE}`));
  });

  it("names no pane's chain where the routing names a crafter and the branch holds no build, which a pane hands to none, and names it for the person's own session; and says the chain's own state there while it runs (W18 of #927)", () => {
    const why = "The head commit holds no inspection, so the pull request does not open.";
    const crafter: WorkItem["roles"] = { planning: "the session", implementation: "crafter" };
    const rested: Chain = { state: "rested", says: "", stages: [], since: 1 };
    expect(pullRequestOffer(item({ roles: crafter, chain: rested }))).toEqual(refused(why));
    expect(pullRequestOffer(item({ roles: crafter, chain: { ...rested, state: "running" } }))).toEqual(refused(`${why} The work item's chain is running already.`));
    expect(pullRequestOffer(item({ roles: { ...crafter, implementation: "the session" }, chain: rested }))).toEqual(refused(`${why} ${PANE}`));
    // A merge of the base is no build, whatever it counts, and a build git could not read is none a pane is known to go on from.
    for (const built of [false, null]) expect(pullRequestOffer(item({ roles: crafter, built, buildCommits: 2, chain: rested })), String(built)).toEqual(refused(why));
    // A build whose records hold a cleared verdict at another commit offers no start, and what is left of its chain a pane runs.
    const cleared = { framed: true, rounds: 1, gate: CLEARED, verdict: { is: "cleared" as const, commit: CLEARED, says: null } };
    expect(pullRequestOffer(item({ roles: crafter, recorded: cleared, built: true, chain: rested }))).toEqual(refused(`${why} ${PANE}`));
  });

  it("offers nothing for an archived work item, one with no branch, one whose stored pull request is open or merged, and one whose branch the daemon has not read; and offers again where it was closed (H5)", () => {
    const cleared = { inspection: { state: "cleared" as const, commit: CLEARED, why: null } };
    expect(pullRequestOffer(item({ ...cleared, archivedAt: 5 }))).toBeNull();
    expect(pullRequestOffer(item({ ...cleared, branch: null }))).toBeNull();
    expect(pullRequestOffer(item({ ...cleared, pullRequest: STORED }))).toBeNull();
    expect(pullRequestOffer(item({ ...cleared, pullRequest: { ...STORED, state: "merged" } }))).toBeNull();
    expect(pullRequestOffer(item({ ...cleared, pullRequest: { ...STORED, state: "closed" } }))).toEqual({ offers: "cleared", commit: CLEARED });
    const { inspection: _unread, ...unread } = item({ hotfix: { prefix: "hotfix/" } });
    expect(pullRequestOffer(unread)).toBeNull();
  });

  it("offers nothing where the work item offers its stopped pull request stage again, with no pull request stored or a closed one, on a hotfix branch too, and offers the cleared head again once its chain no longer stands stopped at that stage (#1374, S10)", () => {
    const failed: ChainStage = { kind: "pull-request", round: 1, state: "failed", failure: "git push to origin failed: refused", startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null };
    const stopped: Chain = { state: "stopped", says: "The pull request stage failed: git push to origin failed: refused.", stages: [failed], since: 2 };
    const retried = item({ inspection: { state: "cleared", commit: CLEARED, why: null }, chain: stopped });
    for (const pullRequest of [null, { ...STORED, state: "closed" as const }]) {
      expect(pullRequestOffer({ ...retried, pullRequest }), String(pullRequest?.state)).toBeNull();
      expect(pullRequestOffer({ ...retried, pullRequest, hotfix: { prefix: "hotfix/" } }), String(pullRequest?.state)).toBeNull();
    }
    expect(pullRequestOffer({ ...retried, chain: { ...stopped, state: "rested" } })).toEqual({ offers: "cleared", commit: CLEARED });
  });
});
