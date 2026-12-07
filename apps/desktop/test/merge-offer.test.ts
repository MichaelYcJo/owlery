// layer: logic
// What a work item's view offers for its pull request's merge
// (`src/shared/merge-offer.ts`), read from the values of a `WorkItem` alone,
// which the daemon reads again at a press and the window reads to draw.
import { describe, expect, it } from "vitest";
import { DRAFT_SAYS, NO_INSPECTION_SAYS, REVIEWED_SAYS, githubSays, lapsedSays, mergeOffer } from "../src/shared/merge-offer";
import type { Inspection } from "../src/shared/protocol-chain";
import type { MergeState, PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const CLEARED: Inspection = { state: "cleared", commit: "c".repeat(40), why: null };
const LAPSED: Inspection = { state: "lapsed", commit: "c".repeat(40), why: "The commit `d4e5f6a` changed `avatars.ts` after the cleared commit." };
const OPEN: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };

/** The work item `LOGIN` with an open pull request and a cleared inspection at its head, and the fields given. */
const item = (fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, pullRequest: OPEN, inspection: CLEARED, ...fields });

describe("mergeOffer", () => {
  it("offers the merge of an open pull request at a cleared head, whatever the routing's merge, the base the person chose or the branches the person merges", () => {
    expect(mergeOffer(item())).toEqual({ is: "cleared", github: null });
    expect(mergeOffer(item({ route: { route: "whole", destination: "merge" }, baseBranch: "main" }))).toEqual({ is: "cleared", github: null });
    // A pull request stored by a daemon of an earlier build names no base and no draft, and reads as no draft.
    const { base: _, draft: __, ...older } = OPEN;
    expect(mergeOffer(item({ pullRequest: older }))).toEqual({ is: "cleared", github: null });
  });

  it("offers nothing where the work item is archived, has no branch, stores no pull request or a closed one, or the daemon holds no reading of its branch", () => {
    expect(mergeOffer(item({ archivedAt: 5 }))).toBeNull();
    expect(mergeOffer(item({ branch: null }))).toBeNull();
    expect(mergeOffer(item({ pullRequest: null }))).toBeNull();
    expect(mergeOffer(item({ pullRequest: { ...OPEN, state: "closed" } }))).toBeNull();
    const { inspection: _, ...unread } = item();
    expect(mergeOffer(unread)).toBeNull();
    // A daemon of an earlier build sends no pull request.
    const { pullRequest: __, ...older } = item();
    expect(mergeOffer(older as WorkItem)).toBeNull();
  });

  it("offers the archive once the pull request merged", () => {
    expect(mergeOffer(item({ pullRequest: { ...OPEN, state: "merged" } }))).toEqual({ is: "archive" });
    expect(mergeOffer(item({ pullRequest: { ...OPEN, state: "merged" }, inspection: LAPSED }))).toEqual({ is: "archive" });
  });

  it("refuses a draft, a lapsed inspection with the sentence that names the commit that lapsed it, a route that took no inspection, and a head with no inspection", () => {
    expect(mergeOffer(item({ pullRequest: { ...OPEN, draft: true } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
    expect(mergeOffer(item({ inspection: LAPSED }))).toEqual({ is: "refused", why: `The inspection lapsed, so the pull request does not merge. ${LAPSED.why ?? ""}` });
    expect(mergeOffer(item({ inspection: LAPSED, commitMarks: [{ commit: "a".repeat(40), by: "gate" }, { commit: "d4e5f6a".padEnd(40, "0"), by: "lapse" }] }))).toEqual({ is: "refused", why: `The inspection lapsed at the commit \`d4e5f6a\`, so the pull request does not merge. ${LAPSED.why ?? ""}` });
    expect(mergeOffer(item({ inspection: { ...LAPSED, why: null } }))).toEqual({ is: "refused", why: "The inspection lapsed, so the pull request does not merge." });
    expect(mergeOffer(item({ inspection: null, reviewed: "c".repeat(40) }))).toEqual({ is: "refused", why: REVIEWED_SAYS });
    expect(mergeOffer(item({ inspection: null }))).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
    expect(mergeOffer(item({ inspection: null, reviewed: null }))).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
  });

  it("offers the merge on a hotfix branch whose head holds no cleared inspection, lapsed or none, with its prefix and what GitHub says; a cleared head merges under cleared and a draft is refused on a hotfix branch too, and a work item a daemon of an earlier build sends with no hotfix field reads as no hotfix branch (acceptance rows 6 and 11)", () => {
    const hotfix = { prefix: "hotfix/" };
    expect(mergeOffer(item({ hotfix, inspection: LAPSED }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    expect(mergeOffer(item({ hotfix: { prefix: "urgent/" }, inspection: null }))).toEqual({ is: "hotfix", prefix: "urgent/", github: null });
    expect(mergeOffer(item({ hotfix, inspection: null, reviewed: "c".repeat(40) }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    expect(mergeOffer(item({ hotfix, inspection: null, pullRequest: { ...OPEN, mergeState: { mergeable: "MERGEABLE", status: "BEHIND" } } }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: "behind" });
    expect(mergeOffer(item({ hotfix }))).toEqual({ is: "cleared", github: null });
    expect(mergeOffer(item({ hotfix, inspection: null, pullRequest: { ...OPEN, draft: true } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
    expect(mergeOffer(item({ hotfix, inspection: null, pullRequest: { ...OPEN, state: "merged" } }))).toEqual({ is: "archive" });
    expect(mergeOffer(item({ hotfix: null, inspection: null }))).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
    const { hotfix: _, ...older } = item({ inspection: null });
    expect(mergeOffer(older)).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
  });

  it("says what GitHub says of the merge beside an offer it does not disable", () => {
    expect(mergeOffer(item({ pullRequest: { ...OPEN, mergeState: { mergeable: "CONFLICTING", status: "DIRTY" } } }))).toEqual({ is: "cleared", github: "conflict" });
    expect(mergeOffer(item({ pullRequest: { ...OPEN, draft: true, mergeState: { mergeable: "CONFLICTING", status: "DIRTY" } } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
  });
});

describe("lapsedSays", () => {
  it("leads with the lapse and the commit that lapsed it where one is named, and follows with the daemon's sentence where it gave one", () => {
    expect(lapsedSays("`a.ts` changed after the cleared commit `b6e7771`.", null)).toBe("The inspection lapsed, so the pull request does not merge. `a.ts` changed after the cleared commit `b6e7771`.");
    expect(lapsedSays("", "d4e5f6a".padEnd(40, "0"))).toBe("The inspection lapsed at the commit `d4e5f6a`, so the pull request does not merge.");
    expect(lapsedSays(null, null)).toBe("The inspection lapsed, so the pull request does not merge.");
  });
});

describe("githubSays", () => {
  const state = (mergeable: MergeState["mergeable"], status: MergeState["status"]): MergeState => ({ mergeable, status });

  it("says a conflict where GitHub reads the pull request conflicting or its merge commit dirty, a merge the base's rules block, and a head out of date", () => {
    expect(githubSays(state("CONFLICTING", "UNKNOWN"))).toBe("conflict");
    expect(githubSays(state("UNKNOWN", "DIRTY"))).toBe("conflict");
    expect(githubSays(state("CONFLICTING", "BLOCKED"))).toBe("conflict");
    expect(githubSays(state("MERGEABLE", "BLOCKED"))).toBe("blocked");
    expect(githubSays(state("MERGEABLE", "BEHIND"))).toBe("behind");
  });

  it("says nothing where GitHub still computes it, reads it clean or of another kind, and where no state is stored", () => {
    for (const status of ["UNKNOWN", "UNSTABLE", "HAS_HOOKS", "CLEAN"] as const) expect(githubSays(state("MERGEABLE", status)), status).toBeNull();
    expect(githubSays(state("UNKNOWN", "UNKNOWN"))).toBeNull();
    expect(githubSays(undefined)).toBeNull();
  });
});
