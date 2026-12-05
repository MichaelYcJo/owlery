// layer: logic
// The line comments of the Changes tab apart from the page
// (`src/renderer/view/line-comments.ts`): the ends of a span the window names
// in an add, the comments drawn on the source the tab shows, the line a card
// stands under, the key that comments on the selected lines, and what the
// count, a comment's lines, the composer and a send's answer say.
import { describe, expect, it } from "vitest";
import type { DiffSource } from "../src/shared/protocol-diff";
import type { LineComment } from "../src/shared/protocol-line-comments";
import { cardLine, commentKey, commentLineSays, commentsOn, countSays, linesSay, pendingCount, sentSays, spanEnd, spanSays } from "../src/renderer/view/line-comments";

const COMMIT = "0123456789abcdef0123456789abcdef01234567";

/** A pending comment on `path` of `source`, its other fields as an add of one added line leaves them. */
function comment(id: number, source: DiffSource, path = "feature.txt"): LineComment {
  return { id, source, path, side: "new", first: 1, last: 1, sides: { from: { commit: "b".repeat(40) }, to: source.kind === "commit" ? { commit: source.commit } : "worktree" }, lines: [{ kind: "added", text: "A greeting", old: null, new: 1 }], text: "End it.", at: 1, edited: null };
}

describe("the line comments apart from the page", () => {
  it("names each end of a span by its new number where the line has one, and a removed line by its old number (acceptance row 2)", () => {
    expect(spanEnd({ old: 3, new: 4 })).toEqual({ side: "new", line: 4 });
    expect(spanEnd({ old: null, new: 2 })).toEqual({ side: "new", line: 2 });
    expect(spanEnd({ old: 2, new: null })).toEqual({ side: "old", line: 2 });
    expect(commentLineSays({ old: 3, new: 4 })).toBe("Comment on new line 4");
    expect(commentLineSays({ old: 2, new: null })).toBe("Comment on old line 2");
  });

  it("draws a comment on the source of its kind and path, and one on a commit only where the source's answer was read to that commit whole, whatever spelling the tab's source holds (acceptance row 16)", () => {
    const onBranch = comment(1, { kind: "branch" });
    const onCommit = comment(2, { kind: "commit", commit: COMMIT });
    const elsewhere = comment(3, { kind: "branch" }, "docs/notes.md");
    const all = [onBranch, onCommit, elsewhere];
    expect(commentsOn(all, { kind: "branch" }, "worktree", "feature.txt")).toEqual([onBranch]);
    expect(commentsOn(all, { kind: "branch" }, "worktree", "docs/notes.md")).toEqual([elsewhere]);
    expect(commentsOn(all, { kind: "commit", commit: COMMIT.slice(0, 7) }, { commit: COMMIT }, "feature.txt")).toEqual([onCommit]);
    expect(commentsOn(all, { kind: "commit", commit: COMMIT }, { commit: COMMIT }, "feature.txt")).toEqual([onCommit]);
    expect(commentsOn(all, { kind: "commit", commit: COMMIT }, { commit: "c".repeat(40) }, "feature.txt")).toEqual([]);
    expect(commentsOn(all, { kind: "commit", commit: COMMIT }, "worktree", "feature.txt")).toEqual([]);
    expect(commentsOn(all, { kind: "staged" }, "index", "feature.txt")).toEqual([]);
  });

  it("puts a card under the last of its comment's lines, a removed line among them, only where the drawn line with its numbers still reads as it did at the add", () => {
    const drawn = new Map([["1/1", "a"], ["2/null", "b"], ["null/2", "B"]]);
    const at = (numbers: { old: number | null; new: number | null }): string | null => drawn.get(`${String(numbers.old)}/${String(numbers.new)}`) ?? null;
    const lines = [{ kind: "context" as const, text: "a", old: 1, new: 1 }, { kind: "removed" as const, text: "b", old: 2, new: null }];
    expect(cardLine({ lines }, at)).toEqual({ old: 2, new: null });
    expect(cardLine({ lines: [] }, at)).toBeNull();
    // A commit moved another line to the comment's numbers, or took them away: the card stands nowhere in the drawing.
    expect(cardLine({ lines: [{ kind: "added", text: "C", old: null, new: 2 }] }, at)).toBeNull();
    expect(cardLine({ lines: [{ kind: "added", text: "D", old: null, new: 4 }] }, at)).toBeNull();
  });

  it("comments on the selected lines at C with the Command and the Option keys on a Mac, and with the Control and the Alt keys elsewhere, and at no other key", () => {
    const key = (code: string, meta: boolean, ctrl: boolean, alt: boolean, shift = false) => ({ code, meta, ctrl, alt, shift });
    expect(commentKey(key("KeyC", true, false, true), true)).toBe(true);
    expect(commentKey(key("KeyC", false, true, true), false)).toBe(true);
    expect(commentKey(key("KeyC", true, false, false), true)).toBe(false);
    expect(commentKey(key("KeyC", false, true, true), true)).toBe(false);
    expect(commentKey(key("KeyC", true, true, true), true)).toBe(false);
    expect(commentKey(key("KeyC", true, false, true, true), true)).toBe(false);
    expect(commentKey(key("KeyX", true, false, true), true)).toBe(false);
    expect(commentKey(key("KeyC", true, false, true), false)).toBe(false);
  });

  it("counts the comments the daemon answered once it has, and the work item's count before that, which a daemon of an earlier build sends none of (acceptance row 13)", () => {
    expect(pendingCount([comment(1, { kind: "branch" })], 3)).toBe(1);
    expect(pendingCount([], 3)).toBe(0);
    expect(pendingCount(null, 3)).toBe(3);
    expect(pendingCount(null, undefined)).toBe(0);
  });

  it("says the count, a comment's lines on its side, the composer's span and a send's answer", () => {
    expect([countSays(0), countSays(1), countSays(3)]).toEqual(["0 comments", "1 comment", "3 comments"]);
    expect(linesSay({ side: "new", first: 2, last: 2 })).toBe("line 2");
    expect(linesSay({ side: "new", first: 2, last: 3 })).toBe("lines 2–3");
    expect(linesSay({ side: "old", first: 5, last: 5 })).toBe("old line 5");
    expect([spanSays(1), spanSays(2), spanSays(null)]).toEqual(["A comment on 1 line", "A comment on 2 lines", "These lines changed while you wrote. Press a line again to place the comment."]);
    expect(sentSays({ batch: 1, to: "chain", started: null })).toBe("Sent as batch 1. The crafter's pass on it has started.");
    expect(sentSays({ batch: 2, to: "chain", started: "The chain waits for the person." })).toBe("Sent as batch 2. The chain did not start: The chain waits for the person.");
    expect(sentSays({ batch: 1, to: "pane", started: null })).toBe("Sent as batch 1. It waits for the pane's chain, which runs it at its next `owed`.");
  });
});
