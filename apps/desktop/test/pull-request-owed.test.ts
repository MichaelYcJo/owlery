// layer: logic
// Whether a cleared chain owes the pull request stage, and whether a pull
// request owes Owlery's merge (`src/daemon/chain/pull-request.ts`), each
// decided from a routing, the person's choice, the patterns, GitHub's answer,
// what the watch read of GitHub for the merge and the stored pull request
// given as values.
import { describe, expect, it } from "vitest";
import { OPEN_PULL_REQUEST, type MergeReads, type RepositoryFacts, UNINSPECTED_MERGE_SAYS, mergeOwed, pullRequestOwed } from "../src/daemon/chain/pull-request";
import { bodyRefusedSays, heavyUnreadSays, recordRefusedSays, reversalUnansweredSays, severalSays } from "../src/daemon/chain/says";
import type { MergeReviews } from "../src/daemon/merge-reviews";
import { checksOf } from "../src/daemon/pull-request-checks";
import type { BaseTestRunner } from "../src/daemon/test-runner";
import type { Inspection } from "../src/shared/protocol-chain";
import type { PersonHold, PullRequest, PullRequestCheck } from "../src/shared/protocol-github";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";

describe("whether a cleared chain owes the pull request stage", () => {
  const HEAD = "c".repeat(40);
  const stored = (state: PullRequest["state"], pushed = HEAD): PullRequest => ({ number: 3, url: "https://github.com/owner/project/pull/3", state, head: pushed, pushed, checks: "none", list: [], listCount: 0, readAt: 1, failure: null });

  it("owes it where the routing opens the pull request and no pull request is stored, the stored one is closed, or the stored one is open and was pushed at another commit than the head", () => {
    expect(OPEN_PULL_REQUEST).toBe("open the pull request");
    expect(pullRequestOwed(OPEN_PULL_REQUEST, null, HEAD)).toBe(true);
    expect(pullRequestOwed(OPEN_PULL_REQUEST, stored("closed"), HEAD)).toBe(true);
    expect(pullRequestOwed(OPEN_PULL_REQUEST, stored("open", "d".repeat(40)), HEAD)).toBe(true);
  });

  it("owes it where the open pull request is one the look found, whose stored pushed is the empty string, since Owlery sent no body with it (#1463)", () => {
    expect(pullRequestOwed(OPEN_PULL_REQUEST, { ...stored("open"), pushed: "" }, HEAD)).toBe(true);
  });

  it("owes nothing where the routing stops before the pull request or names no destination, where the stored pull request merged, and where the open one was pushed at the head", () => {
    for (const destination of ["stop before the pull request", null, "Open the pull request"]) expect(pullRequestOwed(destination, null, HEAD), String(destination)).toBe(false);
    expect(pullRequestOwed(OPEN_PULL_REQUEST, stored("merged", "d".repeat(40)), HEAD)).toBe(false);
    expect(pullRequestOwed(OPEN_PULL_REQUEST, stored("open"), HEAD)).toBe(false);
  });
});

describe("whether a pull request owes Owlery's merge (scenario 9)", () => {
  const HEAD = "c".repeat(40);
  const FACTS: RepositoryFacts = { defaultBranch: "main", methods: { allowed: ["squash", "merge", "rebase"], preferred: "merge" } };
  /** What the watch read of GitHub for a merge whose every condition but these holds: no request for changes standing, the method squash, every run of the head ended and passed, and the head at the base's tip. */
  const READS: MergeReads = { reviews: { holds: false, why: null }, method: { method: "squash", why: null }, runs: { ended: true, why: null }, tip: { holds: true, why: null } };
  const passed = (name: string): PullRequestCheck => ({ name, state: "passed", link: null });
  /** The mark of a hold only a person's act ends (#2017, round 2). */
  const PERSONS = { heldForPerson: true } as const;
  /** The marks of a hold only a person's act ends that the line waits on once the inspection is cleared (#2016, H1). */
  const waits = (personHold: PersonHold) => ({ personHold, ...PERSONS });
  /** The marks of a hold on the check `name` that GitHub does not list, which its first read leaves with no wait (#2016, H1's `check`). */
  const unlisted = (name: string) => ({ unlisted: name, ...PERSONS });
  /** The marks of the hold on the check `suite` that the base names, in each state but a pass. */
  const suiteIs = (state: "absent" | "failed" | "pending" | "neutral" | "skipped") => (state === "pending" ? { running: true } : state === "failed" ? PERSONS : state === "absent" ? unlisted("suite") : waits("check"));
  const CLEARED: Inspection = { state: "cleared", commit: "b".repeat(40), why: null };
  /** A routing that delegates the merge, the person's choice of the merge into `release/x` in the form, the repository's default patterns, and an open pull request into `release/x` at the branch's head, its checks passed with `inspection` among them concluded `SUCCESS`, read with the inspection cleared there: each case changes one of them. */
  const given = (more: Partial<Parameters<typeof mergeOwed>[0]> = {}, pullRequest: Partial<Parameters<typeof mergeOwed>[0]["pullRequest"]> = {}): Parameters<typeof mergeOwed>[0] => ({
    merge: "Owlery",
    destination: OPEN_PULL_REQUEST,
    chosen: true,
    chosenBase: "release/x",
    pullRequest: { state: "open", head: HEAD, base: "release/x", draft: false, checks: "passed", list: [passed("build"), passed("inspection")], inspected: true, ...pullRequest },
    head: HEAD,
    ahead: true,
    marks: false,
    uninspected: false,
    still: true,
    several: false,
    bodyRefused: false,
    pushed: HEAD,
    inspection: CLEARED,
    testRunner: { is: "local" },
    personMerges: ["~DEFAULT_BRANCH"],
    facts: FACTS,
    unread: { heavy: 0, steps: 0, refused: [] },
    releaseHold: null,
    reads: READS,
    ...more,
  });

  it("owes the merge, with the method the watch read for the base, into a base that is not the default branch and matches none of the patterns, at a cleared head whose every listed check passed with inspection among them", () => {
    expect(mergeOwed(given())).toEqual({ owed: true, method: "squash" });
    expect(mergeOwed(given({ chosenBase: "feature/y" }, { base: "feature/y" }))).toEqual({ owed: true, method: "squash" });
    expect(mergeOwed(given({ reads: { ...READS, method: { method: "rebase", why: null } } }))).toEqual({ owed: true, method: "rebase" });
    expect(mergeOwed(given({ personMerges: ["production"] }))).toEqual({ owed: true, method: "squash" });
  });

  it("owes the merge with a skipped check in the list, as a pull request into a release branch lists the jobs GitHub skipped (#1375, S3)", () => {
    const skipped = (name: string): PullRequestCheck => ({ name, state: "skipped", link: null });
    expect(mergeOwed(given({}, { list: [skipped("unit"), skipped("app"), passed("inspection")] }))).toEqual({ owed: true, method: "squash" });
    // A check other than inspection that concluded neutral holds nothing (#1383, S3).
    expect(mergeOwed(given({}, { list: [{ name: "lint", state: "neutral", link: null }, passed("inspection")] }))).toEqual({ owed: true, method: "squash" });
  });

  it("answers that the merge waits on the reads of GitHub where every other condition holds and they were not read, and holds it without them where another condition fails, so a merge held on git and the pull request asks GitHub nothing more (G16)", () => {
    expect(mergeOwed(given({ reads: null }))).toEqual({ owed: "read" });
    expect(mergeOwed(given({ reads: null }, { draft: true }))).toEqual({ owed: false, why: "The pull request is a draft, and Owlery merges none until it is marked ready for review.", ...waits("draft") });
    expect(mergeOwed(given({ reads: null, unread: { heavy: 1, steps: 0, refused: [] } }))).toEqual({ owed: false, why: heavyUnreadSays({ heavy: 1, steps: 0 }), personHold: "read", recordHold: {} });
    expect(mergeOwed(given({ reads: null, merge: "the person" }))).toEqual({ owed: false, why: null });
  });

  it("holds the merge with the read's sentence where no method stands for the base, the head lacks the base's tip, marked as the tip's hold, or a run of the head has not ended or did not pass, the method first and the tip before the runs (A2, A5, A6, A7, and #683 Scope item 4)", () => {
    const method = { method: null, why: "No merge method is allowed both by the repository and by the rules on release/x, so Owlery merges nothing into it.", disallowed: true } as const;
    const tip = { holds: false, behind: 2, why: "The pull request's head lacks 2 commits of release/x, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them." } as const;
    const runs = { ended: false, reason: "running", why: "The workflow check is in_progress on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go." } as const;
    expect(mergeOwed(given({ reads: { ...READS, method } }))).toEqual({ owed: false, why: `${method.why} Allow one on GitHub, and Owlery judges the merge again.`, ...waits("method") });
    expect(mergeOwed(given({ reads: { ...READS, tip } }))).toEqual({ owed: false, why: tip.why, tip: true });
    expect(mergeOwed(given({ reads: { ...READS, runs } }))).toEqual({ owed: false, why: runs.why });
    // One that ended without passing runs again only where a person asks, and rules that were not read are read again (#2017, round 2).
    const failed = { ended: false, reason: "failed", why: "The workflow check concluded failure on the pull request's head." } as const;
    const unread = { method: null, why: "Owlery could not read the rules for release/x." } as const;
    expect([mergeOwed(given({ reads: { ...READS, runs: failed } })), mergeOwed(given({ reads: { ...READS, method: unread } })), mergeOwed(given({ reads: { ...READS, runs: { ...failed, reason: "unread" } } }))]).toEqual([{ owed: false, why: failed.why, ...waits("check") },{ owed: false, why: unread.why, readFailed: true }, { owed: false, why: failed.why, readFailed: true }]);
    expect(mergeOwed(given({ reads: { ...READS, runs: { ...failed, reason: "base" } } }))).toEqual({ owed: false, why: failed.why, ...waits("check") });
    expect(mergeOwed(given({ reads: { ...READS, method, runs, tip } }))).toEqual({ owed: false, why: `${method.why} Allow one on GitHub, and Owlery judges the merge again.`, ...waits("method") });
    expect(mergeOwed(given({ reads: { ...READS, runs, tip } }))).toEqual({ owed: false, why: tip.why, tip: true });
  });

  it("does not mark as the tip's hold a hold whose comparison of the head with the base was not read, as it says nothing of what the head lacks (#683 Scope item 4)", () => {
    const unread = { holds: false, behind: null, why: "Owlery could not read how the pull request's head compares with release/x, so it does not merge it: gh api printed no comparison Owlery reads." } as const;
    const held = mergeOwed(given({ reads: { ...READS, tip: unread } }));
    expect([held, "tip" in held]).toEqual([{ owed: false, why: unread.why, readFailed: true }, false]);
  });

  it("holds the merge where a request for changes stands, with the read's sentence and the authors oldest first, before the method, the base's tip and the runs; holds it with the read's sentence and no authors where the reviews were not read; and holds nothing on reviews where another condition fails first or nothing was asked of Owlery (#1359 S1, S8, S11, S12, S13)", () => {
    const reviews: MergeReviews = { holds: true, changes: ["dana", null], why: "The changes dana and a deleted account requested hold the merge." };
    const unread: MergeReviews = { holds: true, changes: [], why: "Owlery could not read the reviews of the pull request, so it does not merge it: gh api graphql failed." };
    const method = { method: null, why: "No merge method is allowed both by the repository and by the rules on release/x, so Owlery merges nothing into it." } as const;
    const tip = { holds: false, behind: 2, why: "The pull request's head lacks 2 commits of release/x." } as const;
    const runs = { ended: false, reason: "running", why: "The workflow check is in_progress on the pull request's head." } as const;
    expect(mergeOwed(given({ reads: { ...READS, reviews } }))).toEqual({ owed: false, why: reviews.why, changes: ["dana", null] });
    expect(mergeOwed(given({ reads: { reviews, method, tip, runs } }))).toEqual({ owed: false, why: reviews.why, changes: ["dana", null] });
    const held = mergeOwed(given({ reads: { ...READS, reviews: unread, method } }));
    expect([held, "changes" in held]).toEqual([{ owed: false, why: unread.why, readFailed: true }, false]);
    expect(mergeOwed(given({ reads: { ...READS, reviews } }, { checks: "pending", list: [{ name: "build", state: "pending", link: null }, passed("inspection")] }))).toEqual({ owed: false, why: "A check on the pull request's head still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.", running: true });
    expect(mergeOwed(given({ merge: "the person", reads: { ...READS, reviews } }))).toEqual({ owed: false, why: null });
  });

  it("asks nothing where the routing does not delegate the merge, as where an edit of it took away the merge the person chose, or the pull request is no longer open", () => {
    for (const more of [{ merge: "the person" as const }, { destination: "stop before the pull request" }, { destination: null }]) expect(mergeOwed(given(more)), JSON.stringify(more)).toEqual({ owed: false, why: null });
    for (const state of ["merged", "closed"] as const) expect(mergeOwed(given({}, { state })), state).toEqual({ owed: false, why: null });
  });

  it("owes none where the person did not choose the merge in Owlery's window, in the form or in the view, though the routing at the head answers Merge Owlery, since any session on the branch can write that row: an edit of the routing never grants the merge (scenario 4)", () => {
    expect(mergeOwed(given({ chosen: false }))).toEqual({ owed: false, why: "The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it.", ...PERSONS });
  });

  it("owes none into a base other than the one the person chose the merge into, as a round's record, a pane's gh pr create --base or a gh pr edit --base can name, nor where the work item stores no base, and says which", () => {
    expect(mergeOwed(given({}, { base: "release/y" }))).toEqual({ owed: false, why: "The pull request merges into release/y, and the person chose the merge into release/x in Owlery's window, so Owlery does not merge it until it merges into that base.", ...waits("into") });
    expect(mergeOwed(given({ chosenBase: null }))).toEqual({ owed: false, why: "The pull request merges into release/x, and the work item stores no base the person chose the merge into, so Owlery leaves that merge to you.", ...waits("into") });
  });

  it("owes none into the default branch whatever the patterns hold, nor into a base a pattern matches, and says which", () => {
    // The person chose the merge into the base the pull request names, which GitHub's default branch or the patterns, changed after the creation, now cover.
    for (const personMerges of [["~DEFAULT_BRANCH"], ["release/*"], []]) {
      expect(mergeOwed(given({ personMerges, chosenBase: "main" }, { base: "main" })), personMerges.join(",")).toEqual({ owed: false, why: "Owlery never merges into main, the repository's default branch, so that merge is left to you.", ...waits("into") });
    }
    expect(mergeOwed(given({ personMerges: ["~DEFAULT_BRANCH", "release/*"] }))).toEqual({ owed: false, why: "Owlery never merges into release/x, which matches release/* of the branches you merge, so that merge is left to you.", ...waits("into") });
    expect(mergeOwed(given({ personMerges: ["hotfix/*", "release/*", "~DEFAULT_BRANCH", "release/**"] }))).toEqual({ owed: false, why: "Owlery never merges into release/x, which matches release/*, release/** of the branches you merge, so that merge is left to you.", ...waits("into") });
  });

  it("owes none where a pattern holds a part of the ruleset syntax Owlery does not read, and names that pattern as the one that matches (scenario 11)", () => {
    expect(mergeOwed(given({ personMerges: ["~DEFAULT_BRANCH", "~ALL"] }))).toEqual({ owed: false, why: "Owlery never merges into release/x, which matches ~ALL of the branches you merge, so that merge is left to you.", ...waits("into") });
  });

  it("names the hold the line waits for the person on only while the inspection is cleared at the head, each beside the mark a build that waits reads, whatever GitHub's head is (#2016, S1, S2)", () => {
    const method = { method: null, why: "No merge method.", disallowed: true } as const;
    const holds: [PersonHold, Parameters<typeof given>][] = [
      ["into", [{}, { base: "release/y" }]],
      ["into", [{ chosenBase: null }]],
      ["into", [{ personMerges: ["release/*"] }]],
      ["into", [{ chosenBase: "main" }, { base: "main" }]],
      ["local", [{ chosenBase: null, unnamedBase: "the clone has no remote to push the branch to" }]],
      ["draft", [{}, { draft: true }]],
      ["draft", [{ ahead: false }, { draft: true, head: "d".repeat(40) }]],
      ["method", [{ reads: { ...READS, method } }]],
    ];
    for (const [personHold, [more, pullRequest]] of holds) expect(mergeOwed(given(more, pullRequest)), personHold).toMatchObject({ owed: false, ...waits(personHold) });
    for (const [personHold, [more, pullRequest]] of holds.filter(([is]) => is !== "method")) {
      const before = mergeOwed(given({ ...more, inspection: null }, pullRequest));
      expect(before, personHold).toMatchObject({ owed: false, ...PERSONS });
      expect(before, personHold).not.toHaveProperty("personHold");
    }
    expect(mergeOwed(given({ chosenBase: null, unnamedBase: "the clone has no remote to push the branch to" }))).toMatchObject({ why: "Owlery cannot tell how GitHub names the base the person chose the merge into, as the clone has no remote to push the branch to. It judges the merge again once git names one remote for it." });
  });

  it("owes none where GitHub gave no default branch and merge methods, for a draft, for a head that moved, and without a cleared inspection at the head, and says why", () => {
    expect(mergeOwed(given({ facts: null }))).toEqual({ owed: false, why: "Owlery merges no pull request while gh repo view does not give the repository's default branch and the merge methods it allows.", readFailed: true });
    expect(mergeOwed(given({ facts: null, factsUnread: "HTTP 502" }))).toMatchObject({ why: "Owlery merges no pull request while gh repo view does not give the repository's default branch and the merge methods it allows: HTTP 502." });
    expect(mergeOwed(given({}, { draft: true }))).toEqual({ owed: false, why: "The pull request is a draft, and Owlery merges none until it is marked ready for review.", ...waits("draft") });
    expect(mergeOwed(given({}, { head: "d".repeat(40) }))).toEqual({ owed: false, why: "The pull request's head ddddddd is not the branch's head ccccccc, so Owlery does not merge it until the two are one commit." });
    // A commit GitHub holds and the branch does not is the person's to bring in, as one pushed from elsewhere (#2017, round 3).
    const apart = "The pull request's head ddddddd is not the branch's head ccccccc, so Owlery does not merge it until the two are one commit.";
    expect(mergeOwed(given({ ahead: false }, { head: "d".repeat(40) }))).toEqual({ owed: false, why: apart, ...waits("head") });
    // A head Owlery did not push is the person's to push (#2017, round 2).
    expect(mergeOwed(given({ pushed: "d".repeat(40) }, { head: "d".repeat(40) }))).toEqual({ owed: false, why: apart, ...waits("head") });
    // While something of the work item runs, or its chain stands stopped, and before the inspection is cleared, the line does not wait on it (#2016, H1).
    expect([{ still: false }, { inspection: null }].map((more) => mergeOwed(given({ ahead: false, ...more }, { head: "d".repeat(40) })))).toEqual([1, 2].map(() => ({ owed: false, why: apart, ...PERSONS })));
    for (const inspection of [null, { state: "lapsed", commit: "b".repeat(40), why: "`feature.txt` changed after the cleared commit `bbbbbbb`." } as const]) {
      expect(mergeOwed(given({ inspection })), String(inspection?.state)).toEqual({ owed: false, why: "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is." });
    }
  });

  it("passes over the two heads where marks alone part them, names the next hold the daemon itself judges, and answers that they are to be sent where none is, asking nothing of what GitHub lists at the old head (#2097, S3, S4)", () => {
    const failed: PullRequestCheck = { name: "build", state: "failed", link: null };
    const old = { head: "d".repeat(40), checks: "failed" as const, list: [failed], inspected: false };
    const marks = (more: Parameters<typeof given>[0] = {}, pullRequest: Parameters<typeof given>[1] = {}) => mergeOwed(given({ marks: true, pushed: old.head, reads: null, ...more }, { ...old, ...pullRequest }));
    expect(marks()).toEqual({ owed: "send" });
    // One another party pushed, whose body carries nothing of Owlery's, is no other case, since the send writes the body.
    expect(marks({ pushed: "" })).toEqual({ owed: "send" });
    expect(marks({ testRunner: { is: "named", name: "suite" }, several: true, bodyRefused: true })).toEqual({ owed: "send" });
    expect(marks({ unread: { heavy: 0, steps: 1, refused: [] } })).toMatchObject({ owed: false, ...waits("step") });
    expect(marks({ unread: { heavy: 1, steps: 0, refused: [] } })).toMatchObject({ owed: false, personHold: "read" });
    expect(marks({ releaseHold: { says: "Release 1.2.0 closes.", release: "1.2.0" } })).toEqual({ owed: false, why: "Release 1.2.0 closes.", release: "1.2.0" });
    expect(marks({}, { draft: true })).toMatchObject({ owed: false, ...waits("draft") });
    expect(marks({}, { base: "release/y" })).toMatchObject({ owed: false, ...waits("into") });
    expect(marks({ facts: null })).toMatchObject({ owed: false, readFailed: true });
    expect(marks({ inspection: null })).toEqual({ owed: false, why: "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is." });
    for (const none of [{ merge: "the person" as const }, { destination: null }]) expect(marks(none)).toEqual({ owed: false, why: null });
    expect(marks({ chosen: false })).toMatchObject({ owed: false, ...PERSONS });
    expect(marks({}, { state: "merged" })).toEqual({ owed: false, why: null });
  });

  it("leaves the merge to the person as `route` where the route takes no inspection and the head owes nothing more of it, whatever else holds it, once the work item stands still, and never at a cleared head (#2097, S18)", () => {
    const uninspected = { uninspected: true, inspection: null } as const;
    const route = { owed: false, why: UNINSPECTED_MERGE_SAYS, personHold: "route", ...PERSONS };
    expect(mergeOwed(given(uninspected))).toEqual(route);
    for (const more of [{ facts: null }, { chosenBase: null }]) expect(mergeOwed(given({ ...uninspected, ...more }))).toEqual(route);
    for (const pullRequest of [{ draft: true }, { head: "d".repeat(40) }, { base: "main" }]) expect(mergeOwed(given(uninspected, pullRequest))).toEqual(route);
    expect(mergeOwed(given({ ...uninspected, still: false }))).toEqual({ owed: false, why: UNINSPECTED_MERGE_SAYS, ...PERSONS });
    expect(mergeOwed(given({ uninspected: true }))).toEqual({ owed: true, method: "squash" });
    // A merge the person gave nobody is judged as before.
    expect(mergeOwed(given({ ...uninspected, chosen: false }))).not.toHaveProperty("personHold");
    expect(mergeOwed(given({ ...uninspected, merge: "the person" }))).toEqual({ owed: false, why: null });
  });

  it("holds a head with no one directory of the work item as the record's hold on a pull request Owlery has sent a cleared inspection with, after the conditions before the inspection, and as an inspection not cleared on any other (#2016, S8)", () => {
    const gone = { unplaced: "The head holds no directory.", inspection: null } as const;
    expect(mergeOwed(given(gone))).toEqual({ owed: false, why: "The head holds no directory.", personHold: "record" });
    expect(mergeOwed(given({ ...gone, pushed: "d".repeat(40) }))).toMatchObject({ personHold: "record" });
    expect(mergeOwed(given({ ...gone, pushed: "" }))).toEqual({ owed: false, why: "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is." });
    expect(mergeOwed(given(gone, { draft: true }))).toEqual({ owed: false, why: "The pull request is a draft, and Owlery merges none until it is marked ready for review.", ...PERSONS });
  });

  it("holds the merge with the sentence that says Owlery has not written the inspection into the body where GitHub's head is not the stored pushed, after the hold on an inspection not cleared and before every hold on the checks and the reads, so no read of GitHub is asked for it (#1463, H2)", () => {
    const says = "The pull request's body does not carry the inspection cleared at its head, so Owlery does not merge it until it has written that inspection there.";
    for (const pushed of ["", "d".repeat(40)]) expect(mergeOwed(given({ pushed, reads: null })), pushed).toEqual({ owed: false, why: says });
    // The checks and the reads are judged after it, so where both apply this sentence shows.
    expect(mergeOwed(given({ pushed: "" }, { checks: "pending", list: [{ name: "build", state: "pending", link: null }] }))).toEqual({ owed: false, why: says });
    expect(mergeOwed(given({ pushed: "", unread: { heavy: 1, steps: 0, refused: [] } }))).toEqual({ owed: false, why: says });
    // An inspection not cleared at the head holds first, and a routing that delegates no merge asks nothing.
    expect(mergeOwed(given({ pushed: "", inspection: null }))).toEqual({ owed: false, why: "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is." });
    expect(mergeOwed(given({ pushed: "", merge: "the person" }))).toEqual({ owed: false, why: null });
  });

  it("holds such a head as the person's where the branch has more than one open pull request, and holds nothing on them once the body carries the inspection (#2016, H1's several)", () => {
    expect(mergeOwed(given({ pushed: "", several: true, reads: null }))).toEqual({ owed: false, why: severalSays, ...waits("several") });
    expect(mergeOwed(given({ several: true }))).toEqual({ owed: true, method: "squash" });
    expect(mergeOwed(given({ pushed: "", several: true, inspection: null }))).not.toHaveProperty("personHold");
  });

  it("holds such a head as the person's where the write of the inspection into the body was refused for what only they end, with no wait of the line while the work item does not stand still, and names the more than one open pull request first (#2016, H1's body)", () => {
    expect(mergeOwed(given({ pushed: "", bodyRefused: true, reads: null }))).toEqual({ owed: false, why: bodyRefusedSays, ...waits("body") });
    expect(mergeOwed(given({ pushed: "", bodyRefused: true, still: false }))).toEqual({ owed: false, why: bodyRefusedSays, ...PERSONS });
    expect(mergeOwed(given({ pushed: "", bodyRefused: true, several: true }))).toMatchObject({ why: severalSays });
    expect(mergeOwed(given({ pushed: "", bodyRefused: true, inspection: null }))).not.toHaveProperty("personHold");
    expect(mergeOwed(given({ bodyRefused: true }))).toEqual({ owed: true, method: "squash" });
  });

  it("says of a check that asks for an act on GitHub, such as a sign-off, that it failed, and names no approval, since GitHub does not say what it asks (#2016, H1's check)", () => {
    const { checks, list } = checksOf([{ __typename: "CheckRun", name: "DCO", status: "COMPLETED", conclusion: "ACTION_REQUIRED", detailsUrl: "https://github.com/owner/project/runs/1", workflowName: "" }], new Map());
    expect(mergeOwed(given({}, { checks, list }))).toEqual({ owed: false, why: "The check DCO failed on the pull request's head, so Owlery does not merge it until that check passes.", ...PERSONS });
  });

  it("owes none while a check runs, where a check failed, where GitHub lists no check, where none of the checks it lists is inspection, and where the check inspection concluded other than SUCCESS, and says why", () => {
    expect(mergeOwed(given({}, { checks: "pending", list: [{ name: "build", state: "pending", link: null }, passed("inspection")] }))).toEqual({ owed: false, why: "A check on the pull request's head still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.", running: true });
    expect(mergeOwed(given({}, { checks: "failed", list: [{ name: "lint", state: "failed", link: null }, passed("inspection")] }))).toEqual({ owed: false, why: "The check lint failed on the pull request's head, so Owlery does not merge it until that check passes.", ...PERSONS });
    const none = "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it until one does.";
    for (const list of [[], [passed("build")]]) {
      expect(mergeOwed(given({}, { checks: list.length === 0 ? "none" : "passed", list, inspected: false })), String(list.length)).toEqual({ owed: false, why: none, ...unlisted("inspection") });
    }
    // A SKIPPED or failed inspection, and one the read gave no verdict of, holds with this sentence, and the line waits on the skipped one alone, as the others name themselves (#2016, H1's check).
    expect(mergeOwed(given({}, { inspected: false }))).toEqual({ owed: false, why: none, ...unlisted("inspection") });
    for (const state of ["skipped", "failed", "pending"] as const) expect(mergeOwed(given({}, { inspected: false, inspectionCheck: { state, link: null } })), state).toEqual({ owed: false, why: none, ...(state === "skipped" ? waits("check") : PERSONS) });
  });

  describe("for a pull request in conflict with its base, for which GitHub starts no workflow of the event pull_request (#1903)", () => {
    const CONFLICT: PullRequest["mergeState"] = { mergeable: "CONFLICTING", status: "DIRTY" };
    const NO_INSPECTION = "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it until one does.";
    const suite: BaseTestRunner = { is: "named", name: "suite" };
    const behind = { holds: false, behind: 2, why: "The pull request's head lacks 2 commits of release/x." } as const;
    type Read = Parameters<typeof given>[1];
    /** Each way a check the merge needs is missing with nothing else among the checks holding it, and the hold of the missing check. */
    const missing: [string, BaseTestRunner, Read, string][] = [
      ["no check", { is: "local" }, { checks: "none", list: [], inspected: false }, NO_INSPECTION],
      ["no inspection among passed checks", { is: "local" }, { list: [passed("build")], inspected: false }, NO_INSPECTION],
      ["no named check", suite, { list: [passed("inspection")], testRunner: { name: "suite", state: "absent" } }, testRunnerHeldSays("suite", "absent")],
      ["neither the named check nor the inspection", suite, { checks: "none", list: [], inspected: false, testRunner: { name: "suite", state: "absent" } }, testRunnerHeldSays("suite", "absent")],
    ];

    it("goes on past a check GitHub does not list to the base's tip, and is held there as a head that lacks the tip (S1, S2)", () => {
      for (const [name, testRunner, read] of missing) {
        expect(mergeOwed(given({ testRunner, reads: null }, { ...read, mergeState: CONFLICT })), name).toEqual({ owed: "read" });
        expect(mergeOwed(given({ testRunner, reads: { ...READS, tip: behind } }, { ...read, mergeState: CONFLICT })), name).toEqual({ owed: false, why: behind.why, tip: true });
      }
      // The conditions between the checks and the tip hold as ever.
      const [, , none] = missing[0]!;
      expect(mergeOwed(given({ reads: null, unread: { heavy: 1, steps: 0, refused: [] } }, { ...none, mergeState: CONFLICT }))).toEqual({ owed: false, why: heavyUnreadSays({ heavy: 1, steps: 0 }), personHold: "read", recordHold: {} });
    });

    it("merges nothing where the head holds the base's tip, and holds with the missing check's sentence (S3)", () => {
      for (const [name, testRunner, read, why] of missing) expect(mergeOwed(given({ testRunner }, { ...read, mergeState: CONFLICT })), name).toEqual({ owed: false, why, ...unlisted(testRunner === suite ? "suite" : "inspection") });
    });

    it("holds on the missing check with no read asked where GitHub has not worked the merge out, says it merges, or said nothing of it", () => {
      const states: PullRequest["mergeState"][] = [{ mergeable: "UNKNOWN", status: "UNKNOWN" }, { mergeable: "MERGEABLE", status: "BLOCKED" }, undefined];
      for (const mergeState of states) for (const [name, testRunner, read, why] of missing) expect(mergeOwed(given({ testRunner, reads: null }, { ...read, mergeState })), `${name}, ${String(mergeState?.mergeable)}`).toEqual({ owed: false, why, ...unlisted(testRunner === suite ? "suite" : "inspection") });
    });

    it("holds as without the conflict on a check that failed, still runs or judged nothing, though the other needed check is missing (S2)", () => {
      const why = (testRunner: BaseTestRunner, read: Read): unknown => {
        const [held, without] = [CONFLICT, undefined].map((mergeState) => mergeOwed(given({ testRunner, reads: null }, { ...read, mergeState })));
        expect(held).toEqual(without);
        return held;
      };
      expect(why({ is: "local" }, { checks: "pending", list: [{ name: "build", state: "pending", link: null }], inspected: false })).toMatchObject({ owed: false, why: expect.stringMatching(/^A check on the pull request's head still runs/u) as string });
      expect(why({ is: "local" }, { checks: "failed", list: [{ name: "build", state: "failed", link: null }], inspected: false })).toEqual({ owed: false, why: "The check build failed on the pull request's head, so Owlery does not merge it until that check passes.", ...PERSONS });
      for (const state of ["failed", "pending", "neutral", "skipped"] as const) expect(why(suite, { inspected: false, testRunner: { name: "suite", state } }), state).toEqual({ owed: false, why: testRunnerHeldSays("suite", state), ...suiteIs(state) });
      expect(why({ is: "local" }, { inspected: false, inspectionCheck: { state: "skipped", link: null } })).toEqual({ owed: false, why: NO_INSPECTION, ...waits("check") });
      expect(why({ is: "local" }, { inspected: false, inspectionCheck: { state: "neutral", link: null } })).toMatchObject({ owed: false, why: expect.stringContaining("judged nothing") as string });
    });

    it("holds on a check that failed or still runs beside a named check GitHub does not list (S2)", () => {
      const testRunner = { name: "suite", state: "absent" } as const;
      expect(mergeOwed(given({ testRunner: suite, reads: null }, { checks: "pending", list: [{ name: "build", state: "pending", link: null }], testRunner, mergeState: CONFLICT }))).toMatchObject({ owed: false, why: expect.stringMatching(/^A check on the pull request's head still runs/u) as string });
      expect(mergeOwed(given({ testRunner: suite, reads: null }, { checks: "failed", list: [{ name: "build", state: "failed", link: null }], testRunner, mergeState: CONFLICT }))).toMatchObject({ owed: false, why: "The check build failed on the pull request's head, so Owlery does not merge it until that check passes." });
    });
  });

  it("holds a head whose inspection reads neutral, a hotfix branch's status that GitHub lists success among them, with the sentence that the check judged nothing, and one whose verdict reads passed while the head is not inspected with the sentence that Owlery could not read it (round 1 of #1640, H3)", () => {
    // A hotfix branch whose head holds a cleared inspection while another arm of the check refuses it: GitHub lists the status inspection success, titled "Skipped for a hotfix branch: cleared at the head commit, with other refusals", which Owlery reads neutral.
    const neutral = given({}, { list: [passed("build"), { name: "inspection", state: "neutral", link: null }], inspectionCheck: { state: "neutral", link: null }, inspected: false });
    expect(mergeOwed(neutral)).toEqual({ owed: false, why: "The check inspection on the pull request's head judged nothing, as a draft's or a hotfix branch's result does, so Owlery does not merge it until a run of it judges the work.", ...waits("check") });
    // A status success whose description the read of the head's statuses did not give (`github.ts#viewPullRequestUpdated`).
    expect(mergeOwed(given({}, { inspectionCheck: { state: "passed", link: null }, inspected: false }))).toEqual({ owed: false, why: "Owlery could not read from GitHub whether the check inspection on the pull request's head judged the work, so it does not merge it until a later read does.", readFailed: true });
    expect(mergeOwed(given({}, { inspectionCheck: { state: "passed", link: null } }))).toEqual({ owed: true, method: "squash" });
  });

  it("owes none while a heavy decision the person has not read stands decided, or a step stands left, and says so, naming the hold the person's read ends only where a decision is unread; and owes it once the person has read the one and taken the other (#55, scenarios 9 and 10)", () => {
    for (const unread of [{ heavy: 1, steps: 0, refused: [] }, { heavy: 0, steps: 1, refused: [] }, { heavy: 2, steps: 3, refused: [] }]) expect(mergeOwed(given({ unread })), JSON.stringify(unread)).toEqual({ owed: false, why: heavyUnreadSays(unread), ...(unread.heavy > 0 ? { personHold: "read" } : waits("step")), recordHold: {} });
    // A check that runs or failed holds it before the record is judged, so the hold is not the person's read (#548, S20).
    expect(mergeOwed(given({ unread: { heavy: 1, steps: 0, refused: [] } }, { checks: "failed", list: [{ name: "lint", state: "failed", link: null }] }))).not.toHaveProperty("personHold");
    expect(mergeOwed(given({ unread: { heavy: 0, steps: 0, refused: [] } }))).toEqual({ owed: true, method: "squash" });
    // A line of the record its reader refused holds it too, after what the person has to read (#548, S25).
    const refused = [{ line: 9, why: "the block holds no `decided:` line" }];
    expect(mergeOwed(given({ unread: { heavy: 0, steps: 0, refused } }))).toEqual({ owed: false, why: recordRefusedSays([refused[0]!]), personHold: "record", recordHold: {} });
    expect(mergeOwed(given({ unread: { heavy: 1, steps: 0, refused } }))).toEqual({ owed: false, why: `${heavyUnreadSays({ heavy: 1, steps: 0 })} ${recordRefusedSays([refused[0]!])}`, personHold: "read", recordHold: {} });
    expect(mergeOwed(given({ unread: { heavy: 0, steps: 1, refused: [], marked: 1, reversed: 1, apart: "The head's." } }))).toMatchObject({ owed: false, personHold: "record", recordHold: { marked: 1, reversed: 1, apart: "The head's." } });
    // A step the person marked taken, and a reversal, wait for a commit Owlery makes by itself (#2017, round 2).
    const owing = (more: { steps: number; marked: number; reversed?: number }) => mergeOwed(given({ unread: { heavy: 0, refused: [], ...more } }));
    expect([owing({ steps: 1, marked: 1, reversed: 1 }), owing({ steps: 2, marked: 1 })].map((hold) => ["heldForPerson" in hold, "personHold" in hold])).toEqual([[false, false], [true, true]]);
    // A reversal the head holds is the person's to end, and its count is stored apart from those no commit holds (#2048 S15).
    expect(mergeOwed(given({ unread: { heavy: 0, steps: 0, refused: [], unanswered: 1 } }))).toEqual({ owed: false, why: reversalUnansweredSays(1), ...waits("reversal"), recordHold: { unanswered: 1 } });
    expect(mergeOwed(given({ merge: "the person", unread: { heavy: 0, steps: 0, refused } }))).toEqual({ owed: false, why: null });
    // Where nothing was asked of Owlery, a heavy decision holds nothing either.
    expect(mergeOwed(given({ merge: "the person", unread: { heavy: 1, steps: 1, refused: [] } }))).toEqual({ owed: false, why: null });
  });

  it("owes the merge where the base names a check only where the pull request holds that check's state as passed, and says the check and its state otherwise, before any other check that runs or failed (acceptance row 17 of #1795)", () => {
    const testRunner: BaseTestRunner = { is: "named", name: "suite" };
    expect(mergeOwed(given({ testRunner }, { testRunner: { name: "suite", state: "passed" } }))).toEqual({ owed: true, method: "squash" });
    for (const state of ["absent", "failed", "pending", "neutral", "skipped"] as const) {
      for (const reads of [READS, null]) expect(mergeOwed(given({ testRunner, reads }, { testRunner: { name: "suite", state } })), state).toEqual({ owed: false, why: testRunnerHeldSays("suite", state), ...suiteIs(state) });
      expect(mergeOwed(given({ testRunner }, { testRunner: { name: "suite", state }, checks: "pending", list: [{ name: "suite", state: "pending", link: null }] })), state).toEqual({ owed: false, why: testRunnerHeldSays("suite", state), ...suiteIs(state) });
    }
    // No state, and the state of another check, are no pass of the named one.
    expect(mergeOwed(given({ testRunner }))).toEqual({ owed: false, why: testRunnerHeldSays("suite", "absent"), ...suiteIs("absent") });
    expect(mergeOwed(given({ testRunner }, { testRunner: { name: "unit", state: "passed" } }))).toEqual({ owed: false, why: testRunnerHeldSays("suite", "absent"), ...suiteIs("absent") });
    // The conditions of a merge without a named check still hold beside it.
    const failed = given({ testRunner }, { testRunner: { name: "suite", state: "passed" }, checks: "failed", list: [{ name: "lint", state: "failed", link: null }] });
    expect(mergeOwed(failed)).toEqual({ owed: false, why: "The check lint failed on the pull request's head, so Owlery does not merge it until that check passes.", ...PERSONS });
    expect(mergeOwed(given({ testRunner, merge: "the person" }))).toEqual({ owed: false, why: null });
  });

  it("holds the merge while a release's close holds the merges into the base, with the hold's sentence and the release's version, after each condition of the work item itself and before what GitHub is read for, and holds nothing where nothing was asked of Owlery (#1739, Scope item 4)", () => {
    const releaseHold = { release: "0.8.0", says: "Release 0.8.0 is closing." };
    const held = { owed: false, why: releaseHold.says, release: "0.8.0" };
    expect(mergeOwed(given({ releaseHold, reads: null }))).toEqual(held);
    // Whether the release's close waits for a person goes with the hold (#2017, round 3).
    expect(mergeOwed(given({ releaseHold: { ...releaseHold, heldForPerson: true }, reads: null }))).toEqual({ ...held, ...PERSONS });
    // Asked again in the merge's turn, it goes before the tip, so a held work item is not brought up to its base.
    expect(mergeOwed(given({ releaseHold, reads: { ...READS, tip: { holds: false, behind: 2, why: "The head lacks 2 commits." } } }))).toEqual(held);
    expect(mergeOwed(given({ releaseHold, unread: { heavy: 1, steps: 0, refused: [] } }))).toEqual({ owed: false, why: heavyUnreadSays({ heavy: 1, steps: 0 }), personHold: "read", recordHold: {} });
    expect(mergeOwed(given({ releaseHold }, { checks: "failed", list: [{ name: "lint", state: "failed", link: null }] }))).toEqual({ owed: false, why: "The check lint failed on the pull request's head, so Owlery does not merge it until that check passes.", ...PERSONS });
    expect(mergeOwed(given({ releaseHold, merge: "the person" }))).toEqual({ owed: false, why: null });
  });

  it("holds the merge where git could not read the base's config.json, and holds nothing on a value there that does not read, which means the local run (#1795, H1)", () => {
    expect(mergeOwed(given({ testRunner: { is: "unreadable", says: "The base was not read." } }))).toEqual({ owed: false, why: "The base was not read.", readFailed: true, ...PERSONS });
    // Two bases that name different checks were both read, so no later read ends that.
    expect(mergeOwed(given({ testRunner: { is: "unreadable", says: "They differ.", differ: true } }))).toEqual({ owed: false, why: "They differ.", ...waits("check") });
    expect(mergeOwed(given({ testRunner: { is: "unread", unread: "empty", says: "It holds an empty string" } }))).toEqual({ owed: true, method: "squash" });
  });
});
