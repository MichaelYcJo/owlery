// layer: logic
// The words and values of the control of the way back to a cleared
// inspection at a work item's view's foot and in the commit bar's place of
// the way back (`renderer/view/new-inspection.ts`): its button's words and
// title for what the work item offers, whether a press waits for the
// daemon's answer, the refusal that stands under it, and whether the bar's
// place stands (#66, H2, acceptance rows 1, 5, 7, 9 and 13).
import { describe, expect, it } from "vitest";
import { FIRST_INSPECTION, NEW_INSPECTION, newInspectionShown, wayBackStands } from "../src/renderer/view/new-inspection";
import type { Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
const OPEN: PullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open", head: COMMIT, pushed: COMMIT, checks: "none", list: [], listCount: 0, readAt: 1, failure: null };
const lapsed: WorkItem = { ...LOGIN, inspection: LAPSED, chain: null, pullRequest: null, archivedAt: null };
const first: WorkItem = { ...LOGIN, inspection: null, chain: null, pullRequest: OPEN, archivedAt: null };

describe("the control of the way back to a cleared inspection", () => {
  it("names the inspection the work item offers on its button, with a title that says what a press starts, and nothing where it offers none", () => {
    expect([NEW_INSPECTION, FIRST_INSPECTION]).toEqual(["New inspection", "First inspection"]);
    expect(newInspectionShown(lapsed, null)).toEqual({ offered: "new", words: "New inspection", title: "Start the work item's chain for a new inspection of its branch's head: a review round over what changed where one is owed, each check owed on this machine and the inspector", waiting: false, refusal: "" });
    expect(newInspectionShown(first, null)).toEqual({ offered: "first", words: "First inspection", title: "Start the work item's chain for its branch's first inspection: round 1 over the branch since its base, each check owed on this machine and the inspector", waiting: false, refusal: "" });
    expect(newInspectionShown({ ...lapsed, inspection: { ...LAPSED, state: "cleared", why: null } }, null)).toBeNull();
    expect(newInspectionShown({ ...lapsed, chain: { state: "running", says: "", stages: [], since: 1 } }, null)).toBeNull();
  });

  it("waits for the daemon's answer to a press of the work item, and shows its refusal under the button until the next press, for that work item alone (acceptance row 9)", () => {
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id, requestId: 4, refusal: null })).toMatchObject({ waiting: true, refusal: "" });
    const said = "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.";
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id, requestId: null, refusal: said })).toMatchObject({ waiting: false, refusal: said });
    // A press of another work item neither waits here nor leaves its refusal here.
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id + 1, requestId: 4, refusal: null })).toMatchObject({ waiting: false, refusal: "" });
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id + 1, requestId: null, refusal: said })).toMatchObject({ waiting: false, refusal: "" });
  });

  it("stands the commit bar's place of the way back where it says the lapse or where the work item offers an inspection, whose control it then holds, and nowhere else (acceptance row 13)", () => {
    expect(wayBackStands(lapsed)).toBe(true);
    // A first inspection is offered with no lapse to say: the place holds the control alone.
    expect(wayBackStands(first)).toBe(true);
    // A lapse while the chain runs offers nothing, and the place still says the lapse.
    expect(wayBackStands({ ...lapsed, chain: { state: "running", says: "", stages: [], since: 1 } })).toBe(true);
    expect(wayBackStands({ ...lapsed, inspection: { ...LAPSED, state: "cleared", why: null } })).toBe(false);
    expect(wayBackStands({ ...first, pullRequest: null })).toBe(false);
  });
});
