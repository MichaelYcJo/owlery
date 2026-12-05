// layer: logic
// A person's own git acts in the Changes tab apart from the page
// (`src/renderer/view/hand-git.ts`): which act each source offers, and the
// words and the name of each staging control.
import { describe, expect, it } from "vitest";
import { indexActOf, indexControlSays } from "../src/renderer/view/hand-git";
import type { DiffHunk } from "../src/shared/protocol-diff";

const HUNK: DiffHunk = { header: "@@ -8,5 +8,5 @@ line 7", oldStart: 8, oldLines: 5, newStart: 8, newLines: 5, lines: [] };

describe("the staging controls' words", () => {
  it("offers staging on the changes not staged and unstaging on the staged changes, and no act on the branch, a turn or a commit (scenario 1)", () => {
    expect([indexActOf({ kind: "unstaged" }), indexActOf({ kind: "staged" }), indexActOf({ kind: "branch" }), indexActOf({ kind: "turn" }), indexActOf({ kind: "commit", commit: "abcdef0" })]).toEqual(["stage", "unstage", null, null, null]);
  });

  it("names each control by its act and what it acts on, a whole file or the hunk at its line, so a control reached by keyboard says which it is (scenario 2)", () => {
    expect(indexControlSays("stage", "src/two.txt", null)).toEqual({ label: "Stage file", name: "Stage every change of src/two.txt" });
    expect(indexControlSays("unstage", "src/two.txt", null)).toEqual({ label: "Unstage file", name: "Unstage every change of src/two.txt" });
    expect(indexControlSays("stage", "src/two.txt", HUNK)).toEqual({ label: "Stage hunk", name: "Stage the hunk at line 8 of src/two.txt" });
    expect(indexControlSays("unstage", "src/two.txt", HUNK)).toEqual({ label: "Unstage hunk", name: "Unstage the hunk at line 8 of src/two.txt" });
  });
});
