// layer: logic
// The words and values of the control that starts a work item's chain, at the
// work item's view's foot and in the places of the way back (`renderer/view/new-inspection.ts`): its button's words and
// title for what the work item offers, whether a press waits for the
// daemon's answer, the refusal that stands under it, and whether the bar's
// place stands (#66, H2, acceptance rows 1, 5, 7, 9 and 13; #927, H2, W13),
// and that the policy documents name the words the button draws (#927, W14).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONTINUE_CHAIN, FIRST_INSPECTION, NEW_INSPECTION, newInspectionShown, wayBackStands } from "../src/renderer/view/new-inspection";
import type { Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { ownFile, ownPath } from "./own-repository";
import { LOGIN } from "./view-fixtures";

const COMMIT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const LAPSED: Inspection = { state: "lapsed", commit: COMMIT, why: "`src/app.ts` changed after the cleared commit `3f2a9c1`." };
const OPEN: PullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "open", head: COMMIT, pushed: COMMIT, checks: "none", list: [], listCount: 0, readAt: 1, failure: null };
const lapsed: WorkItem = { ...LOGIN, inspection: LAPSED, chain: null, pullRequest: null, archivedAt: null, buildCommits: 0 };
const first: WorkItem = { ...LOGIN, inspection: null, chain: null, pullRequest: OPEN, archivedAt: null, buildCommits: 0 };
const stopped: WorkItem = { ...first, pullRequest: null, chain: { state: "stopped", says: "Review round 1 failed: it ended.", stages: [], since: 1 } };

describe("the control that starts a work item's chain", () => {
  it("names the start the work item offers on its button, with a title that says what a press starts, and nothing where it offers none", () => {
    expect([NEW_INSPECTION, FIRST_INSPECTION, CONTINUE_CHAIN]).toEqual(["New inspection", "First inspection", "Continue chain"]);
    expect(newInspectionShown(lapsed, null)).toEqual({ offered: "new", words: "New inspection", title: "Start the work item's chain for a new inspection of its branch's head: a review round over what changed where one is owed, each check owed on this machine and the inspector", waiting: false, refusal: "" });
    expect(newInspectionShown(first, null)).toEqual({ offered: "first", words: "First inspection", title: "Start the work item's chain for its branch's first inspection: each step its records owe, as a review round over the branch since its base, then each check owed on this machine and the inspector", waiting: false, refusal: "" });
    expect(newInspectionShown(stopped, null)).toEqual({ offered: "chain", words: "Continue chain", title: "Start the work item's chain at the step its records owe: what they hold as done does not run again", waiting: false, refusal: "" });
    expect(newInspectionShown({ ...lapsed, inspection: { ...LAPSED, state: "cleared", why: null } }, null)).toBeNull();
    expect(newInspectionShown({ ...lapsed, chain: { state: "running", says: "", stages: [], since: 1 } }, null)).toBeNull();
  });

  it("draws the words docs/architecture.md gives each start of the chain in its one rule, and that docs/design.md names wherever it names the button, in both editions (W14)", () => {
    const quoted = (text: string): Set<string> => new Set([...text.matchAll(/"([^"]+)"/gu)].map(([, words]) => words ?? ""));
    const WORDS = [NEW_INSPECTION, FIRST_INSPECTION, CONTINUE_CHAIN];
    for (const [file, opens] of [["docs/architecture.md", "**A work item whose chain does not run has one way on"], ["docs/architecture.ko.md", "**체인이 돌지 않는 작업에는 나아갈 길이 하나 있고"]] as const) {
      const rules = readFileSync(ownPath(file, __filename), "utf8").split("\n").filter((line) => line.startsWith(opens));
      expect(rules, file).toHaveLength(1);
      expect(quoted(rules[0] ?? ""), file).toEqual(new Set([...WORDS, "Retry pull request", "Merge"]));
    }
    for (const file of ["docs/design.md", "docs/design.ko.md"]) {
      const sentences = readFileSync(ownFile(file, __filename), "utf8").split(/(?<=\.) /u).filter((sentence) => sentence.includes(`"${FIRST_INSPECTION}"`));
      expect(sentences.length, file).toBeGreaterThan(0);
      for (const sentence of sentences) expect([...quoted(sentence)], sentence).toEqual(expect.arrayContaining(WORDS));
    }
  });

  it("waits for the daemon's answer to a press of the work item, and shows its refusal under the button until the next press, for that work item alone (acceptance row 9)", () => {
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id, requestId: 4, refusal: null })).toMatchObject({ waiting: true, refusal: "" });
    const said = "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.";
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id, requestId: null, refusal: said })).toMatchObject({ waiting: false, refusal: said });
    // A press of another work item neither waits here nor leaves its refusal here.
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id + 1, requestId: 4, refusal: null })).toMatchObject({ waiting: false, refusal: "" });
    expect(newInspectionShown(lapsed, { workItemId: lapsed.id + 1, requestId: null, refusal: said })).toMatchObject({ waiting: false, refusal: "" });
  });

  it("stands the commit bar's place of the way back where it says the lapse or where the work item offers a start of its chain, whose control it then holds, and nowhere else (acceptance row 13)", () => {
    expect(wayBackStands(lapsed)).toBe(true);
    // A first inspection is offered with no lapse to say: the place holds the control alone.
    expect(wayBackStands(first)).toBe(true);
    expect(wayBackStands(stopped)).toBe(true);
    // A lapse while the chain runs offers nothing, and the place still says the lapse.
    expect(wayBackStands({ ...lapsed, chain: { state: "running", says: "", stages: [], since: 1 } })).toBe(true);
    expect(wayBackStands({ ...lapsed, inspection: { ...LAPSED, state: "cleared", why: null } })).toBe(false);
    expect(wayBackStands({ ...first, pullRequest: null })).toBe(false);
  });
});
