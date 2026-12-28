// layer: logic
// A person's own git acts in the Changes tab apart from the page
// (`src/renderer/view/hand-git.ts`): which act each source offers, the words
// and the name of each staging control, and what the commit bar says of a
// commit, a push and an inspection a commit lapsed.
import { describe, expect, it } from "vitest";
import { committedSays, indexActOf, indexControlSays, pushedSays, wayBackSays } from "../src/renderer/view/hand-git";
import type { DiffHunk } from "../src/shared/protocol-diff";

const HUNK: DiffHunk = { header: "@@ -8,5 +8,5 @@ line 7", oldStart: 8, oldLines: 5, newStart: 8, newLines: 5, lines: [] };

describe("the staging controls' words", () => {
  it("offers staging on the changes not staged and unstaging on the staged changes, and no act on the branch, a turn or a commit, nor on a submodule whose commit did not move (scenario 1)", () => {
    expect([indexActOf({ kind: "unstaged" }), indexActOf({ kind: "staged" }), indexActOf({ kind: "branch" }), indexActOf({ kind: "turn" }), indexActOf({ kind: "commit", commit: "abcdef0" })]).toEqual(["stage", "unstage", null, null, null]);
    // A file, a submodule whose commit moved among them, and a submodule whose files alone changed or that was not looked inside (W5).
    expect([indexActOf({ kind: "unstaged" }, {}), indexActOf({ kind: "unstaged" }, { submodule: "changed" }), indexActOf({ kind: "unstaged" }, { submodule: "unread" })]).toEqual(["stage", null, null]);
  });

  it("names each control by its act and what it acts on, a whole file or the hunk at its line, so a control reached by keyboard says which it is (scenario 2)", () => {
    expect(indexControlSays("stage", "src/two.txt", null)).toEqual({ label: "Stage file", name: "Stage every change of src/two.txt" });
    expect(indexControlSays("unstage", "src/two.txt", null)).toEqual({ label: "Unstage file", name: "Unstage every change of src/two.txt" });
    expect(indexControlSays("stage", "src/two.txt", HUNK)).toEqual({ label: "Stage hunk", name: "Stage the hunk at line 8 of src/two.txt" });
    expect(indexControlSays("unstage", "src/two.txt", HUNK)).toEqual({ label: "Unstage hunk", name: "Unstage the hunk at line 8 of src/two.txt" });
  });
});

const TIP = "0123456789abcdef0123456789abcdef01234567";
const CLEARED = "fedcba9876543210fedcba9876543210fedcba98";

describe("the commit bar's words", () => {
  it("says a commit by its short hash", () => {
    expect(committedSays(TIP)).toBe("Committed 0123456.");
  });

  it("says what a push sent where, and that the remote's branch held it already (row 11)", () => {
    const workItem = { inspection: null, pullRequest: null };
    expect(pushedSays({ remote: "origin", branch: "owlery/fix", commit: TIP, upToDate: false }, workItem)).toBe("Pushed 0123456 to owlery/fix on origin.");
    expect(pushedSays({ remote: "origin", branch: "owlery/fix", commit: TIP, upToDate: true }, workItem)).toBe("owlery/fix on origin is up to date at 0123456.");
  });

  it("says that the open pull request's check inspection fails at the pushed head where the inspection is lapsed, and says nothing of it otherwise (row 14)", () => {
    const pushed = { remote: "origin", branch: "owlery/fix", commit: TIP, upToDate: false };
    const lapsed = { state: "lapsed" as const, commit: CLEARED, why: "A later commit changed `a.ts`." };
    expect(pushedSays(pushed, { inspection: lapsed, pullRequest: { number: 42, state: "open" } })).toBe("Pushed 0123456 to owlery/fix on origin. The check `inspection` of pull request #42 fails at 0123456 until a new inspection clears it.");
    expect(pushedSays(pushed, { inspection: lapsed, pullRequest: { number: 42, state: "merged" } })).toBe("Pushed 0123456 to owlery/fix on origin.");
    expect(pushedSays(pushed, { inspection: { state: "cleared", commit: TIP, why: null }, pullRequest: { number: 42, state: "open" } })).toBe("Pushed 0123456 to owlery/fix on origin.");
    expect(pushedSays(pushed, { pullRequest: { number: 42, state: "open" } })).toBe("Pushed 0123456 to owlery/fix on origin.");
  });

  it("says in the place of the way back which cleared commit's inspection lapsed, and nothing while it holds or is none (H3)", () => {
    expect(wayBackSays({ state: "lapsed", commit: CLEARED, why: null })).toBe("The inspection that cleared fedcba9 lapsed.");
    expect([wayBackSays({ state: "cleared", commit: CLEARED, why: null }), wayBackSays(null), wayBackSays(undefined)]).toEqual([null, null, null]);
  });
});
