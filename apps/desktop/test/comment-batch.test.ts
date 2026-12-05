// layer: logic
// The record of a batch of the person's line comments
// (`src/daemon/comment-batch.ts`): the text the writer makes of the comments
// it is given, which the reader reads back to the same comments with every
// character of their lines and words, the comments the writer refuses, the
// records the reader refuses, and the comments a pass leaves open.
import { describe, expect, it } from "vitest";
import { type BatchComment, HEADING_CHARS, WORDS_LINE, batchRecordText, openComments, readBatchRecord } from "../src/daemon/comment-batch";

const HEAD = "c".repeat(40);
const F = "```";

/** Three comments on two files: a span of three lines of a branch's change, one line of the old side of a commit, and a line whose words are Korean and hold backticks and a fence. */
const COMMENTS: BatchComment[] = [
  {
    source: { kind: "branch" },
    sides: { from: { commit: "a".repeat(40) }, to: "worktree" },
    path: "src/greet.ts",
    side: "new",
    first: 3,
    last: 5,
    lines: [
      { kind: "context", text: "export function greet(name: string): string {" },
      { kind: "removed", text: '  return "Hello " + name;' },
      { kind: "added", text: "  return `Hello ${name}`;" },
    ],
    text: "The template string drops the full stop the old line never had either.\nEnd the greeting with one.",
  },
  {
    source: { kind: "commit", commit: "b".repeat(40) },
    sides: { from: { commit: "a".repeat(40) }, to: { commit: "b".repeat(40) } },
    path: "src/greet.ts",
    side: "old",
    first: 9,
    last: 9,
    lines: [{ kind: "removed", text: "// A comment that said what the code says" }],
    text: "Keep this comment: it says why, not what.",
  },
  {
    source: { kind: "staged" },
    sides: { from: { tree: "d".repeat(40) }, to: "index" },
    path: "docs/notes.md",
    side: "new",
    first: 1,
    last: 1,
    lines: [{ kind: "added", text: "```text" }],
    text: "이 줄은 `null`을 돌려주면 안 됩니다.\n```\n<div>두 번째 줄도 고쳐 주세요.</div>",
  },
];

/** The record of `COMMENTS` as batch 2 of the work item `1-x`. */
const written = (comments: readonly BatchComment[] = COMMENTS): string => batchRecordText({ workItem: "1-x", batch: 2, sent: "2026-12-05", head: HEAD, comments });

describe("the record of a batch of line comments", () => {
  it("reads back to the comments it was written from: its block, each comment's number, place, side and span, the span's lines each with its mark, and the person's words, Korean, backticks, a fence and an HTML opener among them, character for character (acceptance row 14)", () => {
    const text = written();
    const record = readBatchRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.batch).toEqual({ number: 2, sent: "2026-12-05", head: HEAD });
    expect(record.comments.map(({ number, path, first, last, side, close }) => ({ number, path, first, last, side, close }))).toEqual([
      { number: 1, path: "src/greet.ts", first: 3, last: 5, side: "new", close: null },
      { number: 2, path: "src/greet.ts", first: 9, last: 9, side: "old", close: null },
      { number: 3, path: "docs/notes.md", first: 1, last: 1, side: "new", close: null },
    ]);
    expect(text.split("\n")[0]).toBe("# Line comments, batch 2: 1-x");
    const [first, second, third] = record.comments;
    expect(first?.body).toBe(
      [
        `The new side's lines 3 to 5, in the branch against its base, read from commit \`${"a".repeat(40)}\` to the worktree.`,
        "",
        `${F}diff`,
        " export function greet(name: string): string {",
        '-  return "Hello " + name;',
        "+  return `Hello ${name}`;",
        F,
        "",
        WORDS_LINE,
        "",
        `${F}text`,
        "The template string drops the full stop the old line never had either.",
        "End the greeting with one.",
        F,
      ].join("\n"),
    );
    expect(second?.body.split("\n")[0]).toBe(`The old side's line 9, in commit \`${"b".repeat(40)}\`, read from commit \`${"a".repeat(40)}\` to commit \`${"b".repeat(40)}\`.`);
    // A fence one longer than the longest run of backticks a block holds keeps the line `\`\`\`text` and the words' fence and HTML opener as written.
    expect(third?.body).toBe(
      [
        `The new side's line 1, in the staged changes, read from tree \`${"d".repeat(40)}\` to the index.`,
        "",
        "````diff",
        "+```text",
        "````",
        "",
        WORDS_LINE,
        "",
        "````text",
        "이 줄은 `null`을 돌려주면 안 됩니다.",
        "```",
        "<div>두 번째 줄도 고쳐 주세요.</div>",
        "````",
      ].join("\n"),
    );
    expect(third?.heading).toBe("### 3. 이 줄은 `null`을 돌려주면 안 됩니다.");
  });

  it("heads a comment with the first line of its words, cut at the characters it keeps with an ellipsis, and counts a character outside the Basic Multilingual Plane as one", () => {
    const long = `${"가".repeat(HEADING_CHARS - 1)}😀${"나".repeat(10)}`;
    const record = readBatchRecord(written([{ ...COMMENTS[1]!, text: `${long}\nA second line.` }]));
    expect(record.comments[0]?.heading).toBe(`### 1. ${"가".repeat(HEADING_CHARS - 1)}😀…`);
    expect(readBatchRecord(written([{ ...COMMENTS[1]!, text: "가".repeat(HEADING_CHARS) }])).comments[0]?.heading).toBe(`### 1. ${"가".repeat(HEADING_CHARS)}`);
    expect(readBatchRecord(written([{ ...COMMENTS[1]!, text: "가".repeat(HEADING_CHARS + 1) }])).comments[0]?.heading).toBe(`### 1. ${"가".repeat(HEADING_CHARS)}…`);
  });

  it("refuses to write a record its reader refuses, as a batch block whose day or head does not read", () => {
    expect(() => batchRecordText({ workItem: "1-x", batch: 2, sent: "5 December", head: HEAD, comments: COMMENTS })).toThrow("the reader refuses line 5 of the batch's record: `sent: 5 December`");
    expect(() => batchRecordText({ workItem: "1-x", batch: 2, sent: "2026-12-05", head: "c0ffee", comments: COMMENTS })).toThrow("the reader refuses line 6 of the batch's record: `head: c0ffee`");
  });

  it("refuses to write a batch of no comment, and a comment its record cannot hold, naming the comment and what it holds", () => {
    expect(() => written([])).toThrow("a batch holds one comment or more, and it was given none");
    const one = COMMENTS[1]!;
    const refused: [Partial<BatchComment>, string][] = [
      [{ path: "src/a b.ts" }, "comment 2 is on `src/a b.ts`, and a `location:` line takes no path that holds white space"],
      [{ path: "src/a:b.ts" }, "comment 2 is on `src/a:b.ts`"],
      [{ path: "src/a#b.ts" }, "comment 2 is on `src/a#b.ts`"],
      [{ path: "/src/a.ts" }, "comment 2 is on `/src/a.ts`"],
      [{ first: 0, last: 0 }, "comment 2 names the lines 0 to 0, and a span runs from a line of 1 or more to one no lower"],
      [{ first: 4, last: 3 }, "comment 2 names the lines 4 to 3"],
      [{ lines: [] }, "comment 2 holds no line of its span"],
      [{ text: " \n\t" }, "comment 2 holds no words"],
      [{ text: "Fix it.\r\nNow." }, "comment 2 holds a carriage return in its words"],
      [{ lines: [{ kind: "added", text: "a\nb" }] }, "comment 2 holds a line of its span with a line end, or with a carriage return before its end"],
      [{ lines: [{ kind: "added", text: "a\rb\r" }] }, "comment 2 holds a line of its span with a line end, or with a carriage return before its end"],
    ];
    for (const [change, says] of refused) expect(() => written([COMMENTS[0]!, { ...one, ...change }]), says).toThrow(says);
  });

  it("leaves out the carriage return at the end of a line of a file whose lines end in `\\r\\n`, and writes the rest of the line as given (design H4, acceptance row 14)", () => {
    const crlf: BatchComment = { ...COMMENTS[1]!, side: "new", first: 2, last: 3, lines: [{ kind: "context", text: "first\r" }, { kind: "added", text: "둘째 줄\r" }] };
    const text = written([crlf]);
    expect(text).not.toContain("\r");
    expect(text).toContain(`${F}diff\n first\n+둘째 줄\n${F}`);
  });

  it("refuses a record with no batch block, a second batch block, and a comment whose `location:` names two places or no line", () => {
    const text = written();
    expect(readBatchRecord(text.replace(/```iadd\nbatch:[^`]*```\n/u, "")).refusals).toEqual([{ line: 0, why: expect.stringContaining("no batch block") as unknown }]);
    const twice = text.replace("## Findings", `${F}iadd\nbatch: 3\nsent: 2026-12-05\nhead: ${HEAD}\nby: the person\n${F}\n\n## Findings`);
    expect(readBatchRecord(twice).refusals).toEqual([{ line: 10, why: expect.stringContaining("a second batch block") as unknown }]);
    const placed = readBatchRecord(text.replace("location: `src/greet.ts:9`", "location: `src/greet.ts:9`, `docs/notes.md:1`"));
    expect(placed.refusals.map(({ why }) => why)).toEqual([expect.stringContaining("a comment's `location:` names one path with the line or the span of lines it is on")]);
    expect(placed.comments.map(({ number }) => number)).toEqual([1, 3]);
    const lineless = readBatchRecord(text.replace("location: `src/greet.ts:9`", "location: `src/greet.ts`"));
    expect(lineless.comments.map(({ number }) => number)).toEqual([1, 3]);
  });

  it("leaves open each comment with no close block, and reads a close block appended under a comment as its close", () => {
    const text = written();
    expect(openComments(readBatchRecord(text))).toEqual([1, 2, 3]);
    const closed = text.replace("### 3. ", `${F}iadd\nverdict: fixed ${"e".repeat(40)}\n${F}\n\n### 3. `);
    const record = readBatchRecord(closed);
    expect(record.refusals).toEqual([]);
    expect(openComments(record)).toEqual([1, 3]);
    expect(record.comments[1]?.close).toMatchObject({ verdict: "fixed", commit: "e".repeat(40) });
  });
});
