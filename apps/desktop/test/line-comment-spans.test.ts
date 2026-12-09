// layer: logic
// The lines of a span of a work item's diff, as the daemon reads them for a
// line comment (`src/daemon/daemon-line-comments.ts#spanLines` and
// `#spanAddress`), each a call with no daemon and no process. The add of a
// comment on such a span, through a daemon's socket, stands in
// `daemon-line-comments.test.ts`.
import { describe, expect, it } from "vitest";
import { spanAddress, spanLines } from "../src/daemon/daemon-line-comments";

describe("the lines of a span", () => {
  const body = {
    kind: "text" as const,
    hunks: [
      { header: "@@ -1,3 +1,3 @@", oldStart: 1, oldLines: 3, newStart: 1, newLines: 3, lines: [{ kind: "context" as const, text: "a", old: 1, new: 1 }, { kind: "removed" as const, text: "b", old: 2, new: null }, { kind: "added" as const, text: "B", old: null, new: 2 }, { kind: "context" as const, text: "c", old: 3, new: 3 }] },
      { header: "@@ -9 +9 @@", oldStart: 9, oldLines: 1, newStart: 9, newLines: 1, lines: [{ kind: "context" as const, text: "i", old: 9, new: 9 }] },
    ],
  };

  const old = (line: number) => ({ side: "old" as const, line });
  const now = (line: number) => ({ side: "new" as const, line });
  const texts = (got: ReturnType<typeof spanLines>) => (typeof got === "string" ? got : got.map(({ text }) => text));

  it("takes each drawn line from the span's start to its end, each end named by its side and number, so a span that starts or ends on a removed line holds it, and refuses an end not drawn, an end before the start and a span over two hunks (acceptance rows 2 and 3)", () => {
    expect(texts(spanLines(body, now(1), now(2)))).toEqual(["a", "b", "B"]);
    expect(texts(spanLines(body, old(2), old(3)))).toEqual(["b", "B", "c"]);
    expect(texts(spanLines(body, now(2), now(2)))).toEqual(["B"]);
    // A removed line at either end of the span is the person's selection, named by its old number.
    expect(texts(spanLines(body, old(2), now(2)))).toEqual(["b", "B"]);
    expect(texts(spanLines(body, now(1), old(2)))).toEqual(["a", "b"]);
    expect(texts(spanLines(body, old(2), old(2)))).toEqual(["b"]);
    expect(spanLines(body, now(4), now(4))).toBe("gone");
    expect(spanLines(body, old(2), now(5))).toBe("gone");
    expect(spanLines(body, now(2), now(1))).toBe("reversed");
    expect(spanLines(body, now(2), old(2))).toBe("reversed");
    expect(spanLines(body, now(3), now(9))).toBe("across");
    expect(spanLines({ kind: "binary" }, now(1), now(1))).toBe("gone");
  });

  it("addresses a span on the new side, from its first to its last new-numbered line, where any of its lines has a new number, and on the old side otherwise (acceptance row 2)", () => {
    const lines = body.hunks[0]!.lines;
    expect(spanAddress(lines.slice(1, 3))).toEqual({ side: "new", first: 2, last: 2 });
    expect(spanAddress(lines.slice(0, 2))).toEqual({ side: "new", first: 1, last: 1 });
    expect(spanAddress(lines)).toEqual({ side: "new", first: 1, last: 3 });
    expect(spanAddress(lines.slice(1, 2))).toEqual({ side: "old", first: 2, last: 2 });
  });
});
