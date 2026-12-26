// layer: logic
// The record of a batch of the person's line comments, or of comments and
// failed checks handed from the pull request (`src/daemon/comment-batch.ts`):
// the text the writer makes of the comments
// it is given, which the reader reads back to the same comments with every
// character of their lines and words, the comments the writer refuses, the
// records the reader refuses, and the comments a pass leaves open.
import { describe, expect, it } from "vitest";
import { type BatchComment, HANDED_WORDS_LINE, HEADING_CHARS, type HandedCheck, type HandedComment, WORDS_LINE, batchRecordText, checkSays, handedAuthor, handedSays, openComments, readBatchRecord } from "../src/daemon/comment-batch";
import { SIGN_SAYS, seenText } from "../src/shared/unseen-text";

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
const written = (comments: readonly (BatchComment | HandedComment | HandedCheck)[] = COMMENTS): string => batchRecordText({ workItem: "1-x", batch: 2, sent: "2026-12-05", head: HEAD, comments });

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
    expect(readBatchRecord(text.replace(/```aicd\nbatch:[^`]*```\n/u, "")).refusals).toEqual([{ line: 0, why: expect.stringContaining("no batch block: a batch's record opens with one `aicd` block that holds") as unknown }]);
    const twice = text.replace("## Findings", `${F}aicd\nbatch: 3\nsent: 2026-12-05\nhead: ${HEAD}\nby: the person\n${F}\n\n## Findings`);
    expect(readBatchRecord(twice).refusals).toEqual([{ line: 10, why: expect.stringContaining("a second batch block") as unknown }]);
    const placed = readBatchRecord(text.replace("location: `src/greet.ts:9`", "location: `src/greet.ts:9`, `docs/notes.md:1`"));
    expect(placed.refusals.map(({ why }) => why)).toEqual([expect.stringContaining("a comment's `location:` names one path with the line or the span of lines it is on")]);
    expect(placed.comments.map(({ number }) => number)).toEqual([1, 3]);
    const lineless = readBatchRecord(text.replace("location: `src/greet.ts:9`", "location: `src/greet.ts`"));
    expect(lineless.comments.map(({ number }) => number)).toEqual([1, 3]);
  });

  it("writes comments handed from the pull request under the heading of such a batch, a comment on lines at its span with its side, its commit whole, its author's line, GitHub's hunk and the words with their line ends kept, a comment on a file at its path and a review at the pull request as a whole, and reads each back as handed (H4)", () => {
    const at = "f".repeat(40);
    const lines: HandedComment = { event: { kind: "line", author: "kim", bot: false, review: null, place: { path: "src/greet.ts", lines: { first: 3, last: 4 }, side: "old", commit: at, outdated: true, resolved: false }, url: "https://github.com/o/p/pull/1#discussion_r7" }, text: "Why ``` here?\r\nAsk lee.", hunk: "@@ -1,4 +1,4 @@\r\n-a\n+b\n" };
    const file: HandedComment = { event: { kind: "line", author: "kim", bot: true, review: null, place: { path: "docs/notes.md", lines: null, side: "new", commit: at, outdated: false, resolved: false }, url: "https://github.com/o/p/pull/1#discussion_r8" }, text: "Split this file.", hunk: null };
    const review: HandedComment = { event: { kind: "review", author: null, bot: false, review: "changes-requested", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename the module.", hunk: null };
    const text = written([lines, file, review]);
    expect(text.split("\n")[0]).toBe("# Comments from the pull request, batch 2: 1-x");
    // GitHub ends a text's lines with a carriage return and a line feed, and the record keeps each as a line feed.
    expect(text).not.toContain("\r");
    expect(text).toContain("severity: must\nlocation: `src/greet.ts:3-4`\n");
    expect(text).toContain("severity: must\nlocation: `docs/notes.md`\n");
    expect(text).toContain("severity: must\nlocation: `.`\n");
    const record = readBatchRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.comments.map(({ number, path, first, last, side, handed }) => ({ number, path, first, last, side, handed }))).toEqual([
      { number: 1, path: "src/greet.ts", first: 3, last: 4, side: "old", handed: true },
      { number: 2, path: "docs/notes.md", first: null, last: null, side: null, handed: true },
      { number: 3, path: ".", first: null, last: null, side: null, handed: true },
    ]);
    expect(record.comments[0]?.heading).toBe("### 1. Why ``` here?");
    expect(record.comments[0]?.body).toBe(
      [
        `The old side's lines 3 to 4, at commit \`${at}\`, which GitHub reads as outdated.`,
        "",
        "Written on the pull request by `kim` as a comment on lines of the diff: https://github.com/o/p/pull/1#discussion_r7",
        "",
        `${F}diff`,
        "@@ -1,4 +1,4 @@",
        "-a",
        "+b",
        F,
        "",
        HANDED_WORDS_LINE,
        "",
        "````text",
        "Why ``` here?",
        "Ask lee.",
        "````",
      ].join("\n"),
    );
    expect(record.comments[1]?.body.split("\n")[0]).toBe("Written on the pull request by `kim`, which GitHub names a bot, as a comment on a file of the diff: https://github.com/o/p/pull/1#discussion_r8");
    expect(record.comments[2]?.body.split("\n")[0]).toBe("Written on the pull request by a deleted account as a request for changes: https://github.com/o/p/pull/1#pullrequestreview-9");
    expect(handedSays({ ...review.event, author: "lee", review: "approved" })).toBe("Written on the pull request by `lee` as an approval: https://github.com/o/p/pull/1#pullrequestreview-9");
    expect(handedSays({ ...review.event, author: "lee", review: "commented" })).toContain(" as a review's comment: ");
    expect(handedSays({ ...review.event, kind: "conversation", author: "lee", review: null })).toContain(" as a comment of the conversation: ");
    // A one-line comment names its line alone, and a person's own comment keeps its heading of line comments.
    expect(written([{ ...lines, event: { ...lines.event, place: { ...lines.event.place!, lines: { first: 5, last: 5 }, outdated: false } } }])).toContain(`location: \`src/greet.ts:5\`\n${F}\n\nThe old side's line 5, at commit \`${at}\`.\n`);
    expect(readBatchRecord(written()).comments.map(({ handed }) => handed)).toEqual([false, false, false]);
  });

  it("reads the login of a handed comment's author from its section, a bot's among them, and none for a deleted account, for a person's own comment and for the line inside a comment's fenced words (#72 H4)", () => {
    const lee: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "changes-requested", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename it.", hunk: null };
    const bot: HandedComment = { ...lee, event: { ...lee.event, author: "coverage[bot]", bot: true } };
    const gone: HandedComment = { ...lee, event: { ...lee.event, author: null } };
    const quoted: HandedComment = { ...gone, text: handedSays(lee.event) };
    // A comment on lines opens its section with the sentence of its side, so its author's line stands second.
    const onLines: HandedComment = { ...lee, event: { ...lee.event, kind: "line", author: "kim", review: null, place: { path: "src/greet.ts", lines: { first: 3, last: 4 }, side: "new", commit: HEAD, outdated: false, resolved: false } } };
    const record = readBatchRecord(written([lee, bot, gone, quoted, onLines]));
    expect(record.comments.map(({ body }) => handedAuthor(body))).toEqual(["lee", "coverage[bot]", null, null, "kim"]);
    expect(readBatchRecord(written()).comments.map(({ body }) => handedAuthor(body))).toEqual([null, null, null]);
  });

  it("refuses to write a handed comment its record cannot hold, and reads a person's own comment with no line as refused, though its words hold the handed comment's line inside their fence", () => {
    const review: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "commented", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename it.", hunk: null };
    const onLine: HandedComment = { ...review, event: { ...review.event, kind: "line", review: null, place: { path: "src/a b.ts", lines: { first: 1, last: 1 }, side: "new", commit: HEAD, outdated: false, resolved: false } } };
    const refused: [HandedComment, string][] = [
      [onLine, "comment 2 is on `src/a b.ts`, and a `location:` line takes no path that holds white space"],
      [{ ...onLine, event: { ...onLine.event, place: { ...onLine.event.place!, path: "src/a.ts", lines: { first: 4, last: 3 } } } }, "comment 2 names the lines 4 to 3"],
      [{ ...review, text: " \r\n" }, "comment 2 holds no words"],
      [{ ...review, event: { ...review.event, url: "https://github.com/o/p\n" } }, "comment 2 holds a line end in its author, its address or its commit"],
    ];
    for (const [comment, says] of refused) expect(() => written([review, comment]), says).toThrow(says);
    const mine = written([{ ...COMMENTS[1]!, text: `See:\n${HANDED_WORDS_LINE}` }]).replace("location: `src/greet.ts:9`", "location: `src/greet.ts`");
    expect(readBatchRecord(mine).refusals.map(({ why }) => why)).toEqual([expect.stringContaining("a comment's `location:` names one path with the line or the span of lines it is on")]);
  });

  it("writes a failed check handed from the pull request as a section headed with its name, at the pull request as a whole, with the line of its name, its head whole and its address and none of the failure's text, after the comments, and reads it back as a handed check (#72 H2, W2)", () => {
    const review: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "changes-requested", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename it.", hunk: null };
    const build: HandedCheck = { check: { name: "check (macos-14)", head: HEAD, link: "https://github.com/o/p/actions/runs/7/job/21" } };
    const lint: HandedCheck = { check: { name: "lint `strict`", head: HEAD, link: null } };
    const text = written([review, build, lint]);
    expect(text.split("\n")[0]).toBe("# What came back from the pull request, batch 2: 1-x");
    expect(text).toContain(`### 2. The check check (macos-14) failed\n\n${F}aicd\nseverity: must\nlocation: \`.\`\n${F}\n\nThe check \`check (macos-14)\` failed on the pull request at its head \`${HEAD}\`: https://github.com/o/p/actions/runs/7/job/21\n`);
    expect(text).toContain(`### 3. The check lint \`strict\` failed\n\n${F}aicd\nseverity: must\nlocation: \`.\`\n${F}\n\nThe check \`\` lint \`strict\` \`\` failed on the pull request at its head \`${HEAD}\`, and GitHub gave no address of it.\n`);
    const record = readBatchRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.comments.map(({ number, heading, path, first, side, handed, check }) => ({ number, heading, path, first, side, handed, check }))).toEqual([
      { number: 1, heading: "### 1. Rename it.", path: ".", first: null, side: null, handed: true, check: null },
      { number: 2, heading: "### 2. The check check (macos-14) failed", path: ".", first: null, side: null, handed: true, check: { name: "check (macos-14)", head: HEAD, address: "https://github.com/o/p/actions/runs/7/job/21" } },
      { number: 3, heading: "### 3. The check lint `strict` failed", path: ".", first: null, side: null, handed: true, check: { name: "lint `strict`", head: HEAD, address: null } },
    ]);
    expect(record.comments[1]?.body).toBe(checkSays(build.check));
    // A batch of failed checks alone takes the same heading, and a batch of comments alone keeps its own.
    expect(written([build]).split("\n")[0]).toBe("# What came back from the pull request, batch 2: 1-x");
    expect(written([review]).split("\n")[0]).toBe("# Comments from the pull request, batch 2: 1-x");
    // A line written above the check's line, as by a hand that edited the record, leaves the check read.
    expect(readBatchRecord(text.replace("\n\nThe check `check (macos-14)`", "\n\nA note.\n\nThe check `check (macos-14)`")).comments[1]?.check).toEqual({ name: "check (macos-14)", head: HEAD, address: "https://github.com/o/p/actions/runs/7/job/21" });
    // The line of a check inside a comment's fenced words is no check.
    expect(readBatchRecord(written([{ ...review, text: checkSays(build.check) }])).comments[0]?.check).toBeNull();
  });

  it("holds a sign in the place of each run of characters a person cannot see in a handed comment's heading, words and hunk and in a handed check's name, percent-encodes one of its address, says once what a sign stands for, and reads back so (#2044 S1, S4, H3)", () => {
    const hidden = "\u{E0072}\u{E0075}\u{E006E}";
    const place = { path: "src/greet.ts", lines: { first: 3, last: 3 }, side: "new" as const, commit: HEAD, outdated: false, resolved: false };
    const line: HandedComment = { event: { kind: "line", author: "kim", bot: true, review: null, place, url: "https://github.com/o/p/pull/1#discussion_r7" }, text: `Rename it.${hidden}\r\nThanks\u200B.\r\n`, hunk: "@@ -1 +1 @@\r\n+a\u202Eb\n" };
    const build: HandedCheck = { check: { name: `bu${hidden}ild`, head: HEAD, link: "https://ci.example/7\u200B" } };
    const text = written([line, build]);
    expect(seenText(text)).toBe(text);
    expect(text).toContain("\n### 1. Rename it.⟨U+E0072 and 2 more⟩\n");
    expect(text).toContain(`\n${F}text\nRename it.⟨U+E0072 and 2 more⟩\nThanks⟨U+200B⟩.\n${F}\n`);
    expect(text).toContain(`\n${F}diff\n@@ -1 +1 @@\n+a⟨U+202E⟩b\n${F}\n`);
    expect(text).toContain("\n### 2. The check bu⟨U+E0072 and 2 more⟩ild failed\n");
    expect(text.split(`\n\n${SIGN_SAYS}\n\n## Findings\n`)).toHaveLength(2);
    expect(text.split(SIGN_SAYS)).toHaveLength(2);
    const record = readBatchRecord(text);
    expect([record.refusals, record.notices, record.signed]).toEqual([[], [], true]);
    expect(record.comments[1]?.check).toEqual({ name: "bu⟨U+E0072 and 2 more⟩ild", head: HEAD, address: "https://ci.example/7%E2%80%8B" });
    // Each of the words, the hunk and the name alone has the record say it.
    const plain: HandedComment = { ...line, text: "Rename it.", hunk: "@@ -1 +1 @@\n+ab" };
    for (const comment of [{ ...plain, text: line.text }, { ...plain, hunk: line.hunk }, { check: { ...build.check, link: null } }]) expect(readBatchRecord(written([comment])).signed, JSON.stringify(comment)).toBe(true);
    // Neither a text that spells a sign itself nor the sentence inside a comment's fence has it say so, and the person's own words stand as typed.
    const mine = { ...COMMENTS[1]!, text: "Keep\u200B it." };
    const none = written([{ ...plain, text: `It shows \`⟨U+200B⟩\`.\n${SIGN_SAYS}` }, mine]);
    expect([readBatchRecord(none).signed, none.includes("\nKeep\u200B it.\n")]).toEqual([false, true]);
    expect(readBatchRecord("# Findings\n").signed).toBe(false);
  });

  it("cuts a heading's first line past a joined emoji without leaving its joiner at the end (#2044 S1)", () => {
    const joined = `${"x".repeat(HEADING_CHARS - 2)}\u{1F468}\u200D\u{1F469}`;
    const review: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "commented", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: joined, hunk: null };
    expect(readBatchRecord(written([review])).comments[0]?.heading).toBe(`### 1. ${"x".repeat(HEADING_CHARS - 2)}\u{1F468}…`);
  });

  it("refuses to write a failed check its record cannot hold: a name that is empty or holds a line end, a head that is no whole commit, and an address that holds a line end or white space", () => {
    const build: HandedCheck = { check: { name: "build", head: HEAD, link: "https://github.com/o/p/runs/1" } };
    const refused: [HandedCheck, string][] = [
      [{ check: { ...build.check, name: " " } }, "comment 1 names no check"],
      [{ check: { ...build.check, name: "build\nlint" } }, "comment 1 holds a line end in its check's name or its address"],
      [{ check: { ...build.check, head: "c".repeat(7) } }, "comment 1 names the head `ccccccc`, and a check's section names a commit whole"],
      [{ check: { ...build.check, link: "https://github.com/o/p/runs/1\r" } }, "comment 1 holds a line end in its check's name or its address"],
      [{ check: { ...build.check, link: "https://github.com/o/p/runs 1" } }, "comment 1 names an address with white space in it"],
    ];
    for (const [check, says] of refused) expect(() => written([check]), says).toThrow(says);
  });

  it("leaves open each comment with no close block, and reads a close block appended under a comment as its close", () => {
    const text = written();
    expect(openComments(readBatchRecord(text))).toEqual([1, 2, 3]);
    const closed = text.replace("### 3. ", `${F}aicd\nverdict: fixed ${"e".repeat(40)}\n${F}\n\n### 3. `);
    const record = readBatchRecord(closed);
    expect(record.refusals).toEqual([]);
    expect(openComments(record)).toEqual([1, 3]);
    expect(record.comments[1]?.close).toMatchObject({ verdict: "fixed", commit: "e".repeat(40) });
  });
});
