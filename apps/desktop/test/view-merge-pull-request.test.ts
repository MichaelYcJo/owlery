// layer: logic
// The words and the values of the merge button in a work item's view
// (`src/renderer/view/merge-pull-request.ts`).
import { describe, expect, it } from "vitest";
import { githubSentence, mergeShown } from "../src/renderer/view/merge-pull-request";
import { DRAFT_SAYS, NO_INSPECTION_SAYS } from "../src/shared/merge-offer";
import type { Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const CLEARED: Inspection = { state: "cleared", commit: "c".repeat(40), why: null };
const OPEN: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "passed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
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

  it("disables Merge where the merge is not offered, and says why", () => {
    expect(mergeShown(item({ inspection: null }), IDLE)).toEqual({ act: "merge", label: "Merge", disabled: true, says: NO_INSPECTION_SAYS, refused: "", wayBack: true });
    expect(mergeShown(item({ pullRequest: { ...OPEN, draft: true } }), IDLE)).toMatchObject({ disabled: true, says: DRAFT_SAYS, wayBack: true });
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
});

describe("githubSentence", () => {
  it("names the base, or the base where the pull request names none, and says nothing where GitHub says nothing", () => {
    expect(githubSentence("blocked", "main")).toBe("GitHub reports that the rules of main block the merge.");
    expect(githubSentence("behind", "release/x")).toBe("GitHub reports that the head is out of date with release/x.");
    expect(githubSentence("conflict", undefined)).toBe("GitHub reports a conflict with the base.");
    expect(githubSentence(null, "main")).toBe("");
  });
});
