// layer: logic
// What a person's press of the view's control offers for a work item's
// pull request (`src/shared/pull-request-offer.ts`, H5 of #64): nothing, a
// cleared head, a hotfix branch, or a refusal with its sentence, read from
// the work item as the daemon lists it alone.
import { describe, expect, it } from "vitest";
import { pullRequestOffer } from "../src/shared/pull-request-offer";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const CLEARED = "c".repeat(40);
const LAPSED_BY = "d".repeat(40);
const STORED: PullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open", head: CLEARED, pushed: CLEARED, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
const PANE = "The work item's pane takes the inspection through its chain.";

/** LOGIN with its head read and the fields given. */
const item = (fields: Partial<WorkItem>): WorkItem => ({ ...LOGIN, inspection: null, hotfix: null, commitMarks: [], pullRequest: null, archivedAt: null, ...fields });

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

  it("refuses a head that holds no cleared inspection on a branch that is no hotfix branch, saying why and that the pane's chain takes the inspection, and reads an absent `hotfix` as none (acceptance rows 3 and 12)", () => {
    expect(pullRequestOffer(item({}))).toEqual({ offers: "refused", says: `The head commit holds no inspection, so the pull request does not open. ${PANE}` });
    const { hotfix: _none, ...older } = item({});
    expect(pullRequestOffer(older)).toEqual({ offers: "refused", says: `The head commit holds no inspection, so the pull request does not open. ${PANE}` });
    for (const is of ["withheld", "undecided"] as const) {
      expect(pullRequestOffer(item({ commitMarks: [{ commit: CLEARED, by: "verdict", is }] }))).toEqual({ offers: "refused", says: `The newest verdict, \`${is}\` at \`ccccccc\`, clears nothing, so the pull request does not open. ${PANE}` });
    }
    // A cleared verdict the records name at another commit than the head is no verdict that clears nothing: the head holds no inspection.
    expect(pullRequestOffer(item({ commitMarks: [{ commit: CLEARED, by: "verdict", is: "cleared" }] }))).toEqual({ offers: "refused", says: `The head commit holds no inspection, so the pull request does not open. ${PANE}` });
    const why = "`x` changed after the cleared commit `ccccccc`.";
    const lapsed = item({ inspection: { state: "lapsed", commit: CLEARED, why }, commitMarks: [{ commit: CLEARED, by: "verdict", is: "cleared" }, { commit: LAPSED_BY, by: "lapse" }] });
    expect(pullRequestOffer(lapsed)).toEqual({ offers: "refused", says: `The inspection cleared at \`ccccccc\` lapsed at \`ddddddd\`, so the pull request does not open. ${why} ${PANE}` });
    expect(pullRequestOffer({ ...lapsed, commitMarks: [], inspection: { state: "lapsed", commit: CLEARED, why: null } })).toEqual({ offers: "refused", says: `The inspection cleared at \`ccccccc\` lapsed, so the pull request does not open. ${PANE}` });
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
});
