// layer: logic
// The words and the values of the merge button in a work item's view
// (`src/renderer/view/merge-pull-request.ts`).
import { describe, expect, it } from "vitest";
import { githubSentence, mergeShown } from "../src/renderer/view/merge-pull-request";
import { DRAFT_SAYS, NO_INSPECTION_SAYS, STAGE_STOPPED_SAYS, UNINSPECTED_SAYS, bodyStaleSays, branchNotPushedSays } from "../src/shared/merge-offer";
import type { Chain, ChainStage, Inspection } from "../src/shared/protocol-chain";
import type { CommentEvent, PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";
import { LOGIN } from "./view-fixtures";

const CLEARED: Inspection = { state: "cleared", commit: "c".repeat(40), why: null };
const OPEN: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
const FAILED_STAGE: ChainStage = { kind: "pull-request", round: 1, state: "failed", failure: "gh pr edit exited with code 1: no", startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null };
const STOPPED: Chain = { state: "stopped", says: "", stages: [{ ...FAILED_STAGE, kind: "inspection", state: "finished", failure: null }, FAILED_STAGE], since: 1 };
const IDLE = { pressing: false, refusal: null };
const item = (fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, pullRequest: OPEN, inspection: CLEARED, ...fields });
const MERGES = "Merges pull request #12 into main through your gh, at the head where the inspection is cleared.";

describe("mergeShown", () => {
  it("offers Merge at a cleared head, with a sentence that names the pull request and the base it merges into", () => {
    expect(mergeShown(item(), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: false, says: MERGES, refused: "", wayBack: false });
    const { base: _, ...older } = OPEN;
    expect(mergeShown(item({ pullRequest: older }), IDLE)?.says).toBe("Merges pull request #12 through your gh, at the head where the inspection is cleared.");
  });

  it("follows the sentence with what GitHub says of the merge, and keeps the button pressable", () => {
    const conflicting = mergeShown(item({ pullRequest: { ...OPEN, mergeState: { mergeable: "CONFLICTING", status: "DIRTY" } } }), IDLE);
    expect(conflicting).toEqual({ act: "merge", label: "Merge", disabled: false, says: `${MERGES} GitHub reports a conflict with main.`, refused: "", wayBack: false });
    expect(mergeShown(item({ pullRequest: { ...OPEN, mergeState: { mergeable: "MERGEABLE", status: "CLEAN" } } }), IDLE)?.says).toBe(MERGES);
  });

  it("ends the sentence with the logins whose request for changes stands over the review events the pull request stores, oldest first, and keeps the button pressable, at a cleared head and on a hotfix branch", () => {
    const review = (id: number, author: string | null, state: "approved" | "changes-requested" | "commented", written: string): CommentEvent => ({ kind: "review", id, author, bot: false, review: state, place: null, url: `https://github.com/owner/project/pull/12#pullrequestreview-${String(id)}`, written, since: 1, words: true, taken: null });
    const stored = (...comments: CommentEvent[]) => item({ pullRequest: { ...OPEN, comments } });
    const says = (workItem: WorkItem) => mergeShown(workItem, IDLE)?.says;
    expect(mergeShown(stored(review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z")), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: false, says: `${MERGES} It merges over the changes dana requested.`, refused: "", wayBack: false });
    expect(says(stored(review(2, "lee", "changes-requested", "2026-12-15T10:00:00Z"), review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z")))).toBe(`${MERGES} It merges over the changes dana and lee requested.`);
    expect(says(stored(review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z"), review(2, "lee", "changes-requested", "2026-12-15T10:00:00Z"), review(3, "kim", "changes-requested", "2026-12-15T11:00:00Z")))).toBe(`${MERGES} It merges over the changes dana, lee and kim requested.`);
    expect(says(stored(review(1, null, "changes-requested", "2026-12-15T09:00:00Z")))).toBe(`${MERGES} It merges over the changes a deleted account requested.`);
    // GitHub's own words come before it.
    const conflicting = item({ pullRequest: { ...OPEN, mergeState: { mergeable: "CONFLICTING", status: "DIRTY" }, comments: [review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z")] } });
    expect(says(conflicting)).toBe(`${MERGES} GitHub reports a conflict with main. It merges over the changes dana requested.`);
    const hotfix = item({ hotfix: { prefix: "hotfix/" }, inspection: null, pullRequest: { ...OPEN, comments: [review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z")] } });
    expect(mergeShown(hotfix, IDLE, 1)).toMatchObject({ disabled: false, says: "Merges pull request #12 into main through your gh without a cleared inspection, since the branch's name starts with the hotfix prefix `hotfix/`. 1 pull request has merged that way in this repository. It merges over the changes dana requested." });
  });

  it("says nothing of a request that a later approval of its login, or no request at all, leaves standing, nor on a button that is not offered", () => {
    const review = (id: number, author: string, state: "approved" | "changes-requested" | "commented", written: string): CommentEvent => ({ kind: "review", id, author, bot: false, review: state, place: null, url: "", written, since: 1, words: true, taken: null });
    const says = (...comments: CommentEvent[]) => mergeShown(item({ pullRequest: { ...OPEN, comments } }), IDLE)?.says;
    expect(says()).toBe(MERGES);
    expect(says(review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z"), review(2, "dana", "approved", "2026-12-15T10:00:00Z"))).toBe(MERGES);
    expect(says(review(1, "dana", "approved", "2026-12-15T09:00:00Z"), review(2, "lee", "commented", "2026-12-15T10:00:00Z"))).toBe(MERGES);
    expect(says(review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z"), review(2, "dana", "commented", "2026-12-15T10:00:00Z"))).toBe(`${MERGES} It merges over the changes dana requested.`);
    // A pull request an earlier build sent holds no events, and a button that is refused says why alone.
    expect(mergeShown(item({ pullRequest: OPEN }), IDLE)?.says).toBe(MERGES);
    expect(mergeShown(item({ inspection: null, pullRequest: { ...OPEN, comments: [review(1, "dana", "changes-requested", "2026-12-15T09:00:00Z")] } }), IDLE)?.says).toBe(NO_INSPECTION_SAYS);
  });

  it("disables Merge where the merge is not offered, and says why", () => {
    expect(mergeShown(item({ inspection: null }), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: true, says: NO_INSPECTION_SAYS, refused: "", wayBack: true });
    expect(mergeShown(item({ pullRequest: { ...OPEN, draft: true } }), IDLE)).toMatchObject({ disabled: true, says: DRAFT_SAYS, wayBack: true });
  });

  it("stands Merge disabled at a cleared head, saying that the chain stopped where its pull request stage failed and that \"Retry pull request\" runs it, or that GitHub's head is not the commit Owlery sent with the body, and offers Merge again once neither holds (S1, S3, S5)", () => {
    expect(mergeShown(item({ chain: STOPPED }), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: true, says: STAGE_STOPPED_SAYS, refused: "", wayBack: true });
    const later = "d4e5f6a".padEnd(40, "0");
    expect(mergeShown(item({ pullRequest: { ...OPEN, head: later } }), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: true, says: bodyStaleSays(later), refused: "", wayBack: true });
    expect(mergeShown(item({ chain: { ...STOPPED, state: "rested", stages: [...STOPPED.stages, { ...FAILED_STAGE, state: "finished", failure: null }] } }), IDLE)).toMatchObject({ disabled: false, says: MERGES });
    // The daemon's refusal of the last press stands beside the sentence.
    expect(mergeShown(item({ chain: STOPPED }), { pressing: false, refusal: STAGE_STOPPED_SAYS })).toMatchObject({ disabled: true, says: STAGE_STOPPED_SAYS, refused: STAGE_STOPPED_SAYS });
  });

  it("stands Merge disabled while the check the base names did not pass, naming the check and its state, and offers it once it passed (acceptance row 18 of #1795)", () => {
    const named = (state: "pending" | "passed") => mergeShown(item({ pullRequest: { ...OPEN, testRunner: { name: "suite", state } } }), IDLE);
    expect(named("pending")).toEqual({ act: "merge", label: "Merge", disabled: true, says: testRunnerHeldSays("suite", "pending"), refused: "", wayBack: true });
    expect(named("passed")).toMatchObject({ disabled: false, says: MERGES });
  });

  it("stands Merge disabled where the branch's head is not the pull request's head on GitHub, at a cleared head and on a hotfix branch, saying to push the branch, and offers it again once the two are one (S1, S3)", () => {
    const branch = "d4e5f6a".padEnd(40, "0");
    const says = branchNotPushedSays(branch, OPEN.head);
    expect(mergeShown(item({ branchHead: branch }), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: true, says, refused: "", wayBack: true });
    expect(mergeShown(item({ hotfix: { prefix: "hotfix/" }, inspection: null, branchHead: branch }), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: true, says, refused: "", wayBack: true });
    expect(mergeShown(item({ branchHead: OPEN.head }), IDLE)).toMatchObject({ disabled: false, says: MERGES });
    // The daemon's refusal of the last press stands beside the sentence.
    expect(mergeShown(item({ branchHead: branch }), { pressing: false, refusal: "refused" })).toMatchObject({ disabled: true, says, refused: "refused" });
  });

  it("offers Merge on a hotfix branch with no cleared inspection, with a sentence that says it merges without one because of the branch's prefix and how many pull requests merged that way in the repository, then what GitHub says (acceptance row 6)", () => {
    const hotfix = { prefix: "hotfix/" };
    const lead = "Merges pull request #12 into main through your gh without a cleared inspection, since the branch's name starts with the hotfix prefix `hotfix/`.";
    expect(mergeShown(item({ hotfix, inspection: null }), IDLE, 0)).toEqual({ act: "merge", label: "Merge", disabled: false, says: `${lead} No pull request has merged that way in this repository yet.`, refused: "", wayBack: true });
    expect(mergeShown(item({ hotfix, inspection: null }), IDLE, 1)?.says).toBe(`${lead} 1 pull request has merged that way in this repository.`);
    expect(mergeShown(item({ hotfix, inspection: null, pullRequest: { ...OPEN, mergeState: { mergeable: "CONFLICTING", status: "DIRTY" } } }), IDLE, 3)?.says).toBe(`${lead} 3 pull requests have merged that way in this repository. GitHub reports a conflict with main.`);
    expect(mergeShown(item({ hotfix, inspection: null }), { pressing: true, refusal: null }, 3)).toMatchObject({ label: "Merging…", disabled: true });
    // A cleared head on a hotfix branch merges under the inspection, and its sentence says so.
    expect(mergeShown(item({ hotfix }), IDLE, 3)?.says).toBe(MERGES);
    // A window whose daemon sends no count reads it as 0.
    expect(mergeShown(item({ hotfix, inspection: null }), IDLE)?.says).toBe(`${lead} No pull request has merged that way in this repository yet.`);
  });

  it("gives the place of the way back to the refusals and to a hotfix branch's merge, and not to a cleared head's merge nor to the archive, whatever #66's control would offer there (design *Scope* item 8)", () => {
    const lapsed: Inspection = { state: "lapsed", commit: "c".repeat(40), why: null };
    expect(mergeShown(item({ inspection: lapsed }), IDLE)).toMatchObject({ disabled: true, wayBack: true });
    expect(mergeShown(item({ inspection: null, reviewed: "c".repeat(40) }), IDLE)?.wayBack).toBe(true);
    expect(mergeShown(item({ hotfix: { prefix: "hotfix/" }, inspection: lapsed }), IDLE)).toMatchObject({ disabled: false, wayBack: true });
    expect(mergeShown(item({ hotfix: { prefix: "hotfix/" } }), IDLE)?.wayBack).toBe(false);
    expect(mergeShown(item({ inspection: lapsed, pullRequest: { ...OPEN, state: "merged" } }), IDLE)?.wayBack).toBe(false);
  });

  it("stands Merge disabled on a route that takes no inspection, saying that the person merges on GitHub, and gives the place of the way back to one that keeps records and not to the person's direct route, where the daemon refuses a start of the chain, on a hotfix branch too (#2064, S17)", () => {
    const direct: WorkItem["route"] = { route: "direct", destination: null };
    const says = { act: "merge", label: "Merge", disabled: true, says: UNINSPECTED_SAYS, refused: "" };
    expect(mergeShown(item({ inspection: null, route: direct }), IDLE)).toEqual({ ...says, wayBack: false });
    expect(mergeShown(item({ inspection: null, route: { route: "direct", destination: "pull-request" } }), IDLE)).toEqual({ ...says, wayBack: true });
    expect(mergeShown(item({ inspection: null, route: { route: "review", destination: "stop" } }), IDLE)).toEqual({ ...says, wayBack: true });
    expect(mergeShown(item({ inspection: null, route: direct, hotfix: { prefix: "hotfix/" } }), IDLE)).toMatchObject({ disabled: false, wayBack: false });
  });

  it("reads Merging… and stands disabled while the daemon has not answered a press", () => {
    expect(mergeShown(item(), { pressing: true, refusal: null })).toMatchObject({ label: "Merging…", disabled: true, says: MERGES });
  });

  it("puts the daemon's refusal of the last press under the button, which stands as before", () => {
    const said = "GitHub did not merge pull request #12: gh pr merge exited with code 1: Pull request is not mergeable: the merge commit cannot be cleanly created.";
    expect(mergeShown(item(), { pressing: false, refusal: said })).toEqual({ act: "merge", label: "Merge", disabled: false, says: MERGES, refused: said, wayBack: false });
  });

  it("offers Archive once the pull request merged, and nothing where the merge offers nothing", () => {
    expect(mergeShown(item({ pullRequest: { ...OPEN, state: "merged" } }), { pressing: false, refusal: "earlier" })).toEqual({ act: "archive", label: "Archive", disabled: false, says: "Pull request #12 merged.", refused: "", wayBack: false });
    expect(mergeShown(item({ pullRequest: null }), IDLE)).toBeNull();
    expect(mergeShown(item({ archivedAt: 5 }), IDLE)).toBeNull();
  });

  it("says beside Archive how many commits of the branch the merged pull request does not hold and what takes them on, or that Owlery cannot tell, and nothing of them of an open one (S8, S12 of #2013)", () => {
    const says = (sinceMerge: WorkItem["sinceMerge"], state: PullRequest["state"] = "merged") => mergeShown(item({ pullRequest: { ...OPEN, state }, sinceMerge }), IDLE)?.says;
    expect(mergeShown(item({ pullRequest: { ...OPEN, state: "merged" }, sinceMerge: { commits: 2 } }), IDLE)).toMatchObject({ act: "archive", label: "Archive", disabled: false });
    expect(says({ commits: 2 })).toBe("Pull request #12 merged. It does not hold 2 commits of the branch, which a new work item takes on.");
    expect(says({ commits: 1 })).toBe("Pull request #12 merged. It does not hold 1 commit of the branch, which a new work item takes on.");
    expect(says({ commits: null })).toBe("Pull request #12 merged. This clone does not hold the commit that merged, so Owlery cannot tell whether the branch goes on.");
    expect(says({ commits: 2 }, "open")).toBe(MERGES);
  });
});

describe("githubSentence", () => {
  it("names the base, or the base where the pull request names none, and says nothing where GitHub says nothing", () => {
    expect(githubSentence("blocked", "main")).toBe("GitHub reports that the rules of main block the merge.");
    expect(githubSentence("behind", "release/x")).toBe("GitHub reports that the head is out of date with release/x.");
    expect(githubSentence("conflict", undefined)).toBe("GitHub reports a conflict with the base.");
    expect(githubSentence(null, "main")).toBe("");
  });
});
