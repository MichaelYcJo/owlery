// layer: logic
// Where a row of a file's diff is found in a later diff of the file
// (`src/renderer/view/found-row.ts`): by its text and the rows around it, and
// by the place it stood in where it is gone.
import { describe, expect, it } from "vitest";
import { type DiffRow, foundRow, nearestRow } from "../src/renderer/view/found-row";

/** The rows of a diff that adds a file of these lines, under one hunk's head, so line `n` stands at the place `n`. */
const added = (...texts: string[]): DiffRow[] => [{ kind: "hunk", text: `@@ -0,0 +1,${String(texts.length)} @@` }, ...texts.map((text, at): DiffRow => ({ kind: "added", text, old: null, new: at + 1 }))];

describe("a row of a diff found in a later diff of the file", () => {
  it("finds a line by the rows around it where an equal line now has its number", () => {
    const before = added("one", "}", "two", "}", "three", "}", "four");
    // Two lines put in above give the number 4 to the line that was 2.
    const after = added("new", "new too", "one", "}", "two", "}", "three", "}", "four");
    expect([2, 4, 6].map((at) => foundRow(before, at, after))).toEqual([4, 6, 8]);
    expect(nearestRow(before, 4, after)).toBe(6);
  });

  it("reads the rows on past a hunk's head, whose numbers moved with the lines above it", () => {
    const head = (text: string): DiffRow => ({ kind: "hunk", text });
    const line = (text: string, at: number): DiffRow => ({ kind: "context", text, old: at, new: at });
    const before = [line("one", 1), head("@@ -20 +20 @@"), line("x", 20), line("two", 40), head("@@ -60 +60 @@"), line("x", 60)];
    const after = [line("two", 70), head("@@ -90 +90 @@"), line("x", 90), line("one", 21), head("@@ -40 +40 @@"), line("x", 40)];
    expect(foundRow(before, 5, after)).toBe(2);
    expect(foundRow(before, 2, after)).toBe(5);
  });

  it("finds the equal line nearest the number where the rows around tell nothing apart, by the old side for a line that stands on it", () => {
    const line = (at: number, old: number | null): DiffRow => ({ kind: old === null ? "added" : "context", text: "x", old, new: at });
    const gap: DiffRow = { kind: "removed", text: "gap", old: 1, new: null };
    expect(foundRow([line(5, null)], 0, [line(1, null), gap, line(6, null), gap, line(40, null)])).toBe(2);
    expect(foundRow([line(5, 30)], 0, [line(5, 10), gap, line(20, 30)])).toBe(2);
  });

  it("finds no line of another kind or another text, and no hunk's head", () => {
    const before = added("one", "two");
    expect(foundRow(before, 1, [{ kind: "removed", text: "one", old: 1, new: null }, ...added("on", "two")])).toBeNull();
    expect(foundRow(before, 0, before)).toBeNull();
    expect(foundRow(before, 9, before)).toBeNull();
  });

  it("stands a line that is gone as far under the last line found before it as it stood, and not past the first found after it", () => {
    const before = added("a", "b", "c", "d", "e", "f");
    expect(nearestRow(before, 4, added("0", "a", "b", "C", "D", "e", "f"))).toBe(5);
    expect(nearestRow(before, 4, added("a", "e", "f"))).toBe(2);
    expect(nearestRow(before, 2, added("new", "c", "d"))).toBe(1);
    expect(nearestRow(before, 1, added("c"))).toBe(0);
  });

  it("keeps the place where no line is found, or the last where there are fewer", () => {
    const before = added("a", "b", "c", "d");
    expect(nearestRow(before, 3, added("1", "2", "3", "4", "5"))).toBe(3);
    expect(nearestRow(before, 4, added("1", "2"))).toBe(2);
  });

  it("stands a hunk's head over the line that follows it", () => {
    const before = added("a", "b");
    const after = [...added("x"), ...added("a", "b")];
    expect(nearestRow(before, 0, after)).toBe(2);
  });
});
