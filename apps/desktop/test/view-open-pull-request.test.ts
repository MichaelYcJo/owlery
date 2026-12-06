// layer: logic
// The words of the control that opens a work item's pull request
// (`src/renderer/view/open-pull-request.ts`, H5 and H7 of #64): its sentence
// for a cleared head, for a hotfix branch with the repository's count, and
// for a refusal, the label while a press is under way, and the daemon's
// refusal of a press, an earlier build's among them.
import { describe, expect, it } from "vitest";
import { hotfixCountSays, openPullRequestWords } from "../src/renderer/view/open-pull-request";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const CLEARED = "c".repeat(40);
const IDLE = { pressing: false, answer: null };
const item = (fields: Partial<WorkItem>): WorkItem => ({ ...LOGIN, inspection: null, hotfix: null, commitMarks: [], pullRequest: null, archivedAt: null, ...fields });

describe("the control that opens a work item's pull request", () => {
  it("offers Open pull request at a cleared head, naming the commit and that the body carries the inspection (acceptance row 1)", () => {
    expect(openPullRequestWords(item({ inspection: { state: "cleared", commit: CLEARED, why: null } }), 0, IDLE)).toEqual({ label: "Open pull request", enabled: true, says: "The head commit `ccccccc` holds a cleared inspection, so the pull request opens with the inspection in its body.", answer: "" });
  });

  it("says on a hotfix branch that the pull request opens without a cleared inspection because of the prefix, and how many have opened so in the repository (acceptance row 4)", () => {
    const words = openPullRequestWords(item({ hotfix: { prefix: "hotfix/" } }), 2, IDLE);
    expect(words?.says).toBe("The branch's name starts with the hotfix prefix `hotfix/`, so the pull request opens without a cleared inspection, and its check `inspection` concludes neutral until one is cleared. 2 pull requests have opened that way in this repository.");
    expect(words?.label).toBe("Open pull request");
    expect([0, 1, 3].map(hotfixCountSays)).toEqual(["No pull request has opened that way in this repository yet.", "1 pull request has opened that way in this repository.", "3 pull requests have opened that way in this repository."]);
  });

  it("keeps the control pressable beside the refusal's sentence, since the daemon reads the head again at the press (acceptance row 3)", () => {
    const words = openPullRequestWords(item({}), 0, IDLE);
    expect(words).toEqual({ label: "Open pull request", enabled: true, says: "The head commit holds no inspection, so the pull request does not open. The work item's pane takes the inspection through its chain.", answer: "" });
  });

  it("leaves the pane's chain out of the refusal's sentence where #66's control stands beside it with a new inspection (acceptance row 3, phase 3)", () => {
    const lapsed = item({ inspection: { state: "lapsed", commit: CLEARED, why: null } });
    expect(openPullRequestWords(lapsed, 0, IDLE)?.says).toBe("The inspection cleared at `ccccccc` lapsed, so the pull request does not open.");
  });

  it("turns the control off while its press is under way, shows the daemon's refusal under it and the window's own sentence for a daemon of an earlier build, and offers nothing for a work item whose pull request is open (acceptance rows 9 and 12)", () => {
    const cleared = item({ inspection: { state: "cleared", commit: CLEARED, why: null } });
    expect(openPullRequestWords(cleared, 0, { pressing: true, answer: null })).toMatchObject({ label: "Opening…", enabled: false });
    expect(openPullRequestWords(cleared, 0, { pressing: false, answer: "The pull request does not open: git push to origin failed: refused." })?.answer).toBe("The pull request does not open: git push to origin failed: refused.");
    expect(openPullRequestWords(cleared, 0, { pressing: false, answer: UNKNOWN_REQUEST_SAYS })?.answer).toBe(UNKNOWN_REQUEST_SAYS);
    const open = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open" as const, head: CLEARED, pushed: CLEARED, checks: "none" as const, list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    expect(openPullRequestWords({ ...cleared, pullRequest: open }, 0, IDLE)).toBeNull();
  });
});
