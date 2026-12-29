// layer: logic
// What a work item's view offers for its pull request's merge
// (`src/shared/merge-offer.ts`), read from the values of a `WorkItem` alone,
// which the daemon reads again at a press and the window reads to draw.
import { describe, expect, it } from "vitest";
import { DRAFT_SAYS, MARKS_UNSENT_SAYS, NO_INSPECTION_SAYS, STAGE_STOPPED_SAYS, UNINSPECTED_SAYS, bodyStaleSays, branchNotPushedSays, githubSays, lapsedSays, mergeOffer } from "../src/shared/merge-offer";
import { NO_RECORDS } from "../src/shared/new-inspection";
import type { Chain, ChainStage, Inspection } from "../src/shared/protocol-chain";
import type { MergeState, PullRequest, TestRunnerCheck } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";
import { LOGIN } from "./view-fixtures";

const CLEARED: Inspection = { state: "cleared", commit: "c".repeat(40), why: null };
const LAPSED: Inspection = { state: "lapsed", commit: "c".repeat(40), why: "The commit `d4e5f6a` changed `avatars.ts` after the cleared commit." };
const OPEN: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };

/** A stage of the kind and state given, and a chain in the state given whose stages end with those given. */
const stage = (kind: ChainStage["kind"], state: ChainStage["state"]): ChainStage => ({ kind, round: 1, state, failure: state === "failed" ? "gh pr edit exited with code 1: no" : null, startedAt: 1, endedAt: state === "working" ? null : 2, headlessId: null, refusals: 0, gate: null });
const chain = (state: Chain["state"], ...stages: ChainStage[]): Chain => ({ state, says: "", stages: [stage("inspection", "finished"), ...stages], since: 1 });
/** The chain whose pull request stage failed, which the work item offers the stage again for. */
const STOPPED = chain("stopped", stage("pull-request", "failed"));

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

  it("offers the merge of a cleared head whose check inspection failed on GitHub, which its base may not require, since the press is the person's own merge (#1542 S11)", () => {
    const failed: PullRequest = { ...OPEN, checks: "failed", list: [{ name: "inspection", state: "failed", link: null }], listCount: 1, inspectionCheck: { state: "failed", link: null } };
    expect(mergeOffer(item({ branchHead: OPEN.head, pullRequest: failed }))).toEqual({ is: "cleared", github: null });
    expect(mergeOffer(item({ branchHead: OPEN.head, pullRequest: { ...failed, mergeState: { mergeable: "MERGEABLE", status: "BLOCKED" } } }))).toEqual({ is: "cleared", github: "blocked" });
  });

  it("refuses a cleared head while the chain stands stopped where its pull request stage failed, with the sentence that names the retry, whether the pull request's head is its pushed commit or the watch rewrote the body since, and on a hotfix branch too (S1, S2, S4)", () => {
    expect(mergeOffer(item({ chain: STOPPED }))).toEqual({ is: "refused", why: STAGE_STOPPED_SAYS });
    expect(STAGE_STOPPED_SAYS).toContain('"Retry pull request"');
    // The watch's rewrite stored the head as pushed, and the chain still stands stopped.
    expect(mergeOffer(item({ chain: STOPPED, pullRequest: { ...OPEN, pushed: "c".repeat(40) } }))).toEqual({ is: "refused", why: STAGE_STOPPED_SAYS });
    expect(mergeOffer(item({ chain: STOPPED, hotfix: { prefix: "hotfix/" } }))).toEqual({ is: "refused", why: STAGE_STOPPED_SAYS });
    // The stage's sentence comes before the body's.
    expect(mergeOffer(item({ chain: STOPPED, pullRequest: { ...OPEN, pushed: "a".repeat(40) } }))).toEqual({ is: "refused", why: STAGE_STOPPED_SAYS });
  });

  it("offers the merge at a cleared head once the chain rests after the retry, or where it does not stand stopped at a failed pull request stage, or a daemon of an earlier build sends none (S3, S6)", () => {
    for (const other of [chain("rested", stage("pull-request", "finished")), chain("rested", stage("pull-request", "failed"), stage("pull-request", "finished")), chain("running", stage("pull-request", "working")), chain("parked"), chain("stopped", stage("gate", "failed")), chain("stopped", stage("pull-request", "finished")), null]) {
      expect(mergeOffer(item({ chain: other })), JSON.stringify(other)).toEqual({ is: "cleared", github: null });
    }
    const { chain: _, ...older } = item();
    expect(mergeOffer(older as WorkItem)).toEqual({ is: "cleared", github: null });
  });

  it("does not take the chain's refusal where the inspection is not cleared at the head: a lapsed inspection says its lapse, and a hotfix branch merges", () => {
    expect(mergeOffer(item({ chain: STOPPED, inspection: LAPSED }))).toEqual({ is: "refused", why: lapsedSays(LAPSED.why, null) });
    expect(mergeOffer(item({ chain: STOPPED, inspection: null, hotfix: { prefix: "hotfix/" } }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    expect(mergeOffer(item({ chain: STOPPED, pullRequest: { ...OPEN, draft: true } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
  });

  it("refuses a cleared head whose pull request the look found open, which stores no commit as sent (pushed as the empty string) until Owlery has written the inspection into its body, with the sentence of a head Owlery did not send, on a hotfix branch too (#1463)", () => {
    const found = "d4e5f6a".padEnd(40, "0");
    expect(mergeOffer(item({ pullRequest: { ...OPEN, head: found, pushed: "" } }))).toEqual({ is: "refused", why: bodyStaleSays(found) });
    expect(mergeOffer(item({ hotfix: { prefix: "hotfix/" }, pullRequest: { ...OPEN, head: found, pushed: "" } }))).toEqual({ is: "refused", why: bodyStaleSays(found) });
    // Once the body is written the head is stored as sent, and the merge is offered.
    expect(mergeOffer(item({ pullRequest: { ...OPEN, head: found, pushed: found } }))).toEqual({ is: "cleared", github: null });
  });

  it("refuses a cleared head whose pull request's head on GitHub is not the commit Owlery last sent with its body, naming that head by its first seven characters, on a hotfix branch too, and offers the merge again once the body is rewritten (S5)", () => {
    const sent = "a".repeat(40);
    const later = "d4e5f6a".padEnd(40, "0");
    expect(mergeOffer(item({ pullRequest: { ...OPEN, head: later, pushed: sent } }))).toEqual({ is: "refused", why: bodyStaleSays(later) });
    expect(bodyStaleSays(later)).toBe("The pull request's head on GitHub, `d4e5f6a`, is not a commit Owlery sent with the pull request's body, so the body does not carry the inspection cleared there and the pull request does not merge.");
    expect(mergeOffer(item({ hotfix: { prefix: "hotfix/" }, pullRequest: { ...OPEN, head: later, pushed: sent } }))).toEqual({ is: "refused", why: bodyStaleSays(later) });
    expect(mergeOffer(item({ pullRequest: { ...OPEN, head: later, pushed: later } }))).toEqual({ is: "cleared", github: null });
    // A lapsed head, a draft and a hotfix branch with no cleared head keep their offer whatever the body carries.
    expect(mergeOffer(item({ inspection: LAPSED, pullRequest: { ...OPEN, head: later, pushed: sent } }))).toEqual({ is: "refused", why: lapsedSays(LAPSED.why, null) });
    expect(mergeOffer(item({ inspection: null, hotfix: { prefix: "hotfix/" }, pullRequest: { ...OPEN, head: later, pushed: sent } }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    expect(mergeOffer(item({ pullRequest: { ...OPEN, draft: true, head: later, pushed: sent } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
  });

  it("refuses a cleared head whose branch's head, as the daemon last read it, is not the pull request's head on GitHub, naming both by their first seven characters and telling the person to push the branch, though the head is the commit Owlery sent (S1)", () => {
    const branch = "d4e5f6a".padEnd(40, "0");
    const why = branchNotPushedSays(branch, OPEN.head);
    expect(mergeOffer(item({ branchHead: branch }))).toEqual({ is: "refused", why });
    expect(why).toBe("The branch's head, `d4e5f6a`, is not the pull request's head on GitHub, `ccccccc`, as Owlery last read it, so the pull request does not merge. Push the branch, or bring GitHub's head into it.");
    // No "Retry pull request" is offered by this sentence.
    expect(why).not.toContain("Retry");
  });

  it("says that Owlery pushes the branch where marks of steps taken alone part it from the pull request, and asks for the person's push where the merge into that base came to be theirs, after two pushes that failed, and on a hotfix branch with no cleared head, where Owlery sends none (#2097, S11)", () => {
    const branch = "d4e5f6a".padEnd(40, "0");
    const why = branchNotPushedSays(branch, OPEN.head);
    const at = (more: Partial<PullRequest>, over: Partial<WorkItem> = {}) => mergeOffer(item({ branchHead: branch, pullRequest: { ...OPEN, marksUnsent: true, ...more }, ...over }));
    for (const more of [{}, { personHold: "step", held: "A step is left." }, { held: "Owlery could not send it." }] as const) expect(at(more)).toEqual({ is: "refused", why: MARKS_UNSENT_SAYS });
    expect(MARKS_UNSENT_SAYS).toBe("The branch holds steps you marked taken that GitHub does not have yet. Owlery pushes them to the pull request once nothing else it judges holds the merge, so the pull request does not merge until then.");
    for (const more of [{ personHold: "into" }, { marksUnsent: undefined, personHold: "head" }] as const) expect(at(more)).toEqual({ is: "refused", why });
    expect(at({}, { hotfix: { prefix: "hotfix/" }, inspection: null })).toEqual({ is: "refused", why });
    // Once the two are one commit, the flag of an older read says nothing.
    expect(at({}, { branchHead: OPEN.head })).toEqual({ is: "cleared", github: null });
  });

  it("offers the merge at a cleared head whose branch's head is the pull request's head, and where the daemon sends no branch's head, as a daemon of an earlier build sends none (S5, S6)", () => {
    expect(mergeOffer(item({ branchHead: OPEN.head }))).toEqual({ is: "cleared", github: null });
    expect(mergeOffer(item({ branchHead: undefined }))).toEqual({ is: "cleared", github: null });
  });

  it("says the branch is not pushed before the body's sentence where the pull request's head is also not its pushed commit, and after the stopped stage's sentence (S2, S4)", () => {
    const branch = "d4e5f6a".padEnd(40, "0");
    const later = "e5f6a7b".padEnd(40, "0");
    // Another push moved GitHub's head, and the branch's head stands elsewhere.
    expect(mergeOffer(item({ branchHead: branch, pullRequest: { ...OPEN, head: later, pushed: "a".repeat(40) } }))).toEqual({ is: "refused", why: branchNotPushedSays(branch, later) });
    // After the person pushed and the watch read it, the branch's head is GitHub's head, and the body's sentence stands until the body is rewritten.
    expect(mergeOffer(item({ branchHead: later, pullRequest: { ...OPEN, head: later, pushed: "a".repeat(40) } }))).toEqual({ is: "refused", why: bodyStaleSays(later) });
    expect(mergeOffer(item({ branchHead: later, pullRequest: { ...OPEN, head: later, pushed: later } }))).toEqual({ is: "cleared", github: null });
    // The stopped stage's sentence comes first, since the retry pushes the head.
    expect(mergeOffer(item({ chain: STOPPED, branchHead: branch }))).toEqual({ is: "refused", why: STAGE_STOPPED_SAYS });
  });

  it("refuses a hotfix branch whose head is not the pull request's head on GitHub with the sentence of the unpushed branch, and offers the hotfix merge where the two are one, and where no branch's head is sent (S3)", () => {
    const hotfix = { prefix: "hotfix/" };
    const branch = "d4e5f6a".padEnd(40, "0");
    expect(mergeOffer(item({ hotfix, inspection: null, branchHead: branch }))).toEqual({ is: "refused", why: branchNotPushedSays(branch, OPEN.head) });
    expect(mergeOffer(item({ hotfix, inspection: LAPSED, branchHead: branch }))).toEqual({ is: "refused", why: branchNotPushedSays(branch, OPEN.head) });
    expect(mergeOffer(item({ hotfix, inspection: null, branchHead: OPEN.head }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    expect(mergeOffer(item({ hotfix, inspection: null }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    // A draft, a merged pull request and a branch that is no hotfix branch keep their offer whatever the branch's head is.
    expect(mergeOffer(item({ hotfix, inspection: null, branchHead: branch, pullRequest: { ...OPEN, draft: true } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
    expect(mergeOffer(item({ hotfix, inspection: null, branchHead: branch, pullRequest: { ...OPEN, state: "merged" } }))).toEqual({ is: "archive" });
    expect(mergeOffer(item({ inspection: LAPSED, branchHead: branch }))).toEqual({ is: "refused", why: lapsedSays(LAPSED.why, null) });
    expect(mergeOffer(item({ inspection: null, branchHead: branch }))).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
  });

  it("refuses a cleared head whose named check is in any state but passed, with the sentence that names the check and the state, after the body's sentence, on a hotfix branch too; offers the merge where it passed; and reads no check on a hotfix branch with no cleared head (acceptance rows 18 and 19 of #1795)", () => {
    const named = (state: TestRunnerCheck["state"], more: Partial<PullRequest> = {}): PullRequest => ({ ...OPEN, ...more, testRunner: { name: "suite", state } });
    for (const state of ["absent", "failed", "pending", "neutral", "skipped"] as const) {
      expect(mergeOffer(item({ pullRequest: named(state) })), state).toEqual({ is: "refused", why: testRunnerHeldSays("suite", state) });
    }
    expect(mergeOffer(item({ pullRequest: named("passed") }))).toEqual({ is: "cleared", github: null });
    expect(mergeOffer(item({ hotfix: { prefix: "hotfix/" }, pullRequest: named("failed") }))).toEqual({ is: "refused", why: testRunnerHeldSays("suite", "failed") });
    expect(mergeOffer(item({ inspection: null, hotfix: { prefix: "hotfix/" }, pullRequest: named("failed") }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
    const later = "d".repeat(40);
    expect(mergeOffer(item({ pullRequest: named("failed", { head: later }) }))).toEqual({ is: "refused", why: bodyStaleSays(later) });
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

  it("refuses a draft, a lapsed inspection with the sentence that names the commit that lapsed it, and a head with no inspection", () => {
    expect(mergeOffer(item({ pullRequest: { ...OPEN, draft: true } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
    expect(mergeOffer(item({ inspection: LAPSED }))).toEqual({ is: "refused", why: `The inspection lapsed, so the pull request does not merge. ${LAPSED.why ?? ""}` });
    expect(mergeOffer(item({ inspection: LAPSED, commitMarks: [{ commit: "a".repeat(40), by: "gate" }, { commit: "d4e5f6a".padEnd(40, "0"), by: "lapse" }] }))).toEqual({ is: "refused", why: `The inspection lapsed at the commit \`d4e5f6a\`, so the pull request does not merge. ${LAPSED.why ?? ""}` });
    expect(mergeOffer(item({ inspection: { ...LAPSED, why: null } }))).toEqual({ is: "refused", why: "The inspection lapsed, so the pull request does not merge." });
    expect(mergeOffer(item({ inspection: null }))).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
    expect(mergeOffer(item({ inspection: null, reviewed: null }))).toEqual({ is: "refused", why: NO_INSPECTION_SAYS });
  });

  it("says beside a head with no inspection that the records have to be set up where the branch's head holds none, and merges a hotfix branch there (W17 of #927)", () => {
    const refused = { is: "refused", why: `${NO_INSPECTION_SAYS} ${NO_RECORDS}` };
    expect(mergeOffer(item({ inspection: null, noRecords: true }))).toEqual(refused);
    expect(mergeOffer(item({ inspection: null, noRecords: true, route: { route: "whole", destination: "pull-request" } }))).toEqual(refused);
    expect(mergeOffer(item({ inspection: null, noRecords: true, hotfix: { prefix: "hotfix/" } }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
  });

  it.each([
    ["the person's direct route", { route: { route: "direct", destination: null } }],
    ["a route judged direct", { route: { route: "direct", destination: "merge", left: { judged: { day: "2026-12-27", read: null, by: "orchestrator", grounds: "Done is the person's eye." } } } }],
    ["the review alone", { route: { route: "review", destination: "stop" } }],
    ["a head that owes the step `reviewed`", { reviewed: "c".repeat(40) }],
  ] as const)("refuses on %s, saying that it takes no inspection and that the person merges on GitHub, whatever the head holds but a cleared inspection, a draft too, and merges a cleared head and a hotfix branch there (#2064, S16 and S17)", (_which, route) => {
    const refused = { is: "refused", why: UNINSPECTED_SAYS };
    expect(UNINSPECTED_SAYS).toBe("The work item's route takes no inspection, so Owlery does not merge its pull request. Merge it on GitHub.");
    expect(mergeOffer(item({ ...route, inspection: null }))).toEqual(refused);
    expect(mergeOffer(item({ ...route, inspection: LAPSED }))).toEqual(refused);
    expect(mergeOffer(item({ ...route, inspection: null, noRecords: true }))).toEqual(refused);
    expect(mergeOffer(item({ ...route, inspection: null, pullRequest: { ...OPEN, draft: true } }))).toEqual(refused);
    expect(mergeOffer(item({ ...route }))).toEqual({ is: "cleared", github: null });
    expect(mergeOffer(item({ ...route, pullRequest: { ...OPEN, draft: true } }))).toEqual({ is: "refused", why: DRAFT_SAYS });
    expect(mergeOffer(item({ ...route, inspection: null, hotfix: { prefix: "hotfix/" } }))).toEqual({ is: "hotfix", prefix: "hotfix/", github: null });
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
