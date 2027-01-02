// layer: logic
// The reader of a work item's closing memo (`src/daemon/closing-memo.ts`),
// on text each case gives: the rows a memo holds as `aicd` blocks, wherever
// they stand in the file, the memo of the form before this one, the memo with
// no block, what the readers refuse, and the reasons each reading gives the
// settle to keep the work item's directory.
import { describe, expect, it } from "vitest";
import { memoKeeps, readClosingMemo, withMemoRowClosed } from "../src/daemon/closing-memo";
import { MISPLACED, NO_CLOSER, inCommentSays } from "../src/daemon/record-lines";

const F = "```";
/** An `aicd` block of those lines. */
const block = (...lines: string[]): string[] => [`${F}aicd`, ...lines, F];
/** A memo of those lines, after its title and a blank line. */
const memo = (...lines: string[]): string => ["# Closing memo: x", "", ...lines, ""].join("\n");
const OPEN = block("unverified: 1", "item: The run on GitHub's runner.", "answerer: the orchestrator, at the checks", "state: open");
const CLOSED = block("unverified: 2", "item: The screenshot run.", "answerer: the orchestrator", "state: closed", "closure: seen at 0123abc");
const NONE = block("unverified: none", "grounds: Every run was taken, the run on the real path among them.");
/** The reason an open row keeps its directory, at the line of its block's opener. */
const OPEN_SAYS = (line: number): string => `row 1 of gaps.md is open at line ${String(line)}; item: The run on GitHub's runner.; answerer: the orchestrator, at the checks`;

describe("the reader of a closing memo", () => {
  it("reads each row block with its fields and the line of its opener, and a memo of closed rows alone, or of `unverified: none` alone, keeps nothing (A1)", () => {
    const both = readClosingMemo(memo("## Not verified", "", ...OPEN, "", ...CLOSED, "", "## Not done", "", "Nothing."));
    expect(both).toEqual({
      is: "rows",
      rows: [
        { id: 1, item: "The run on GitHub's runner.", answerer: "the orchestrator, at the checks", state: "open", closure: null, line: 5 },
        { id: 2, item: "The screenshot run.", answerer: "the orchestrator", state: "closed", closure: "seen at 0123abc", line: 12 },
      ],
    });
    expect(memoKeeps(both)).toEqual([OPEN_SAYS(5)]);
    const closed = readClosingMemo(memo("## Not verified", "", ...CLOSED));
    expect([closed.is, memoKeeps(closed)]).toEqual(["rows", []]);
    const none = readClosingMemo(memo("## Not verified", "", ...NONE));
    expect(none).toEqual({ is: "none", grounds: "Every run was taken, the run on the real path among them." });
    expect(memoKeeps(none)).toEqual([]);
  });

  it("reads an open row wherever it stands, under no heading, under a heading spelt with an entity, a letter of another script or a tag, under a second heading or under `## Not done`, and keeps its directory for it (A2, #1608)", () => {
    const shapes: [string, string[], number][] = [
      ["no heading", [...OPEN], 3],
      ["an entity", ["## Not&nbsp;verified", "", ...OPEN], 5],
      ["a letter of another script", ["## Not vеrified", "", ...OPEN], 5],
      ["a tag", ["## Not<br>verified", "", ...OPEN], 5],
      ["a second heading", ["## Not verified", "", ...CLOSED, "", "## Not verified", "", ...OPEN], 15],
      ["`## Not done`", ["## Not verified", "", ...CLOSED, "", "## Not done", "", ...OPEN], 15],
      ["a heading of another level", ["## Not verified", "", ...CLOSED, "", "### Phase 2", "", ...OPEN], 15],
    ];
    for (const [shape, lines, line] of shapes) expect(memoKeeps(readClosingMemo(memo(...lines))), shape).toEqual([OPEN_SAYS(line)]);
    // A block inside another fence is quoted text and no row, so a memo that holds no other block holds none.
    expect(readClosingMemo(memo("````", ...OPEN, "````")), "a quoted block").toEqual({ is: "no block" });
  });

  it("refuses a row block or a block `unverified: none` that does not hold its lines as the form gives them, naming the line and why, and keeps its directory for each (A3)", () => {
    const refused: [string, string[], number, string][] = [
      ["a state no row holds", block("unverified: 1", "item: The run.", "answerer: the orchestrator", "state: done"), 7, "`state: done` does not read whole as `state: <value>`: a row's state is `open` or `closed`"],
      ["a closed row with no closure", block("unverified: 1", "item: The run.", "answerer: the orchestrator", "state: closed"), 3, "the row's state is `closed` and it holds no `closure:` line: a closed row says what closed it"],
      ["an open row with a closure", block("unverified: 1", "item: The run.", "answerer: the orchestrator", "state: open", "closure: seen"), 3, "the row holds a `closure:` line and its state is `open`: an open row holds none"],
      ["a row with no answerer", block("unverified: 1", "item: The run.", "state: open"), 3, "the closing memo block is a row and holds no `answerer:` line, and a row holds one"],
      ["a row with grounds", block("unverified: 1", "item: The run.", "answerer: the orchestrator", "state: open", "grounds: None."), 3, "the closing memo block is a row and holds a `grounds:` line: only `unverified: none` holds one"],
      ["a row's lines out of order", block("unverified: 1", "answerer: the orchestrator", "item: The run.", "state: open"), 3, "the closing memo block holds `item:` after a key that follows it: it holds `unverified:`, `item:`, `answerer:`, `state:`, `closure:` and `grounds:`, in that order"],
      ["a placeholder", block("unverified: 1", "item: <what was not verified>", "answerer: the orchestrator", "state: open"), 5, "`item: <what was not verified>` does not read whole as `item: <value>`: it is text after the key, opening with a character that is no white space, and no placeholder between `<` and `>` alone"],
      ["an id with a leading zero", block("unverified: 01", "item: The run.", "answerer: the orchestrator", "state: open"), 4, "`unverified: 01` does not read whole as `unverified: <value>`: it is the row's id, a whole number from 1 with no leading zero and at most 15 digits, or `none` for a memo with nothing unverified"],
      ["`none` with an item", block("unverified: none", "item: The run.", "grounds: None."), 3, "the closing memo block reads `unverified: none` and holds the key `item:`, and a memo with nothing unverified holds its `grounds:` line alone"],
      ["`none` with no grounds", block("unverified: none"), 3, "the closing memo block reads `unverified: none` and holds no `grounds:` line: it says why nothing is unverified"],
      ["`none` with a placeholder", block("unverified: none", "grounds: <why>"), 5, "`grounds: <why>` does not read whole as `grounds: <value>`: it is text after the key, opening with a character that is no white space, and no placeholder between `<` and `>` alone"],
    ];
    for (const [shape, lines, line, why] of refused) {
      const reading = readClosingMemo(memo(...lines));
      expect(reading, shape).toEqual({ is: "unread", problems: [{ line, why }] });
      expect(memoKeeps(reading), shape).toEqual([`gaps.md cannot be read at line ${String(line)}: ${why}`]);
    }
    // Two blocks the memo's own reader refuses: an id a block above holds, and `unverified: none` beside a row or after another.
    expect(readClosingMemo(memo(...OPEN, ...block("unverified: 1", "item: The other run.", "answerer: the person", "state: open")))).toEqual({
      is: "unread",
      problems: [{ line: 9, why: "a block above holds the id 1: an id is given once over the memo, so this block is not read" }],
    });
    expect(readClosingMemo(memo(...NONE, ...CLOSED))).toEqual({ is: "unread", problems: [{ line: 3, why: "the memo holds a row block, so this `unverified: none` block is not read: a memo holds its rows or says it holds none" }] });
    expect(readClosingMemo(memo(...NONE, ...NONE))).toEqual({ is: "unread", problems: [{ line: 7, why: "a block above reads `unverified: none` too: a memo holds one, so this block is not read" }] });
    // The problems stand in line order, a refusal of the memo's own reader above one of the block reader's among them.
    expect(readClosingMemo(memo(...NONE, ...NONE, "", "<!--", ...OPEN, "-->"))).toEqual({
      is: "unread",
      problems: [
        { line: 7, why: "a block above reads `unverified: none` too: a memo holds one, so this block is not read" },
        { line: 13, why: inCommentSays(12) },
      ],
    });
  });

  it("keeps its directory where the block reader refuses a block for where it stands, in a list item, inside a comment or with no closing line, or names a fence like a block as not read, beside a row that reads (A3)", () => {
    const like = `not read: \`${F}aicd row\` opens a fence like an \`aicd\` block and is not one, so its lines are no fields; an \`aicd\` block opens with three backticks and \`aicd\` or \`iadd\` alone on the line`;
    // The closed row stands at lines 3 to 9 and a blank line at 10, so the lines of each shape open at line 11.
    const shapes: [string, string[], [number, string][]][] = [
      ["a block in a list item", ["- A row:", `  ${F}aicd`, "  unverified: 3", `  ${F}`], [[12, MISPLACED]]],
      ["a block inside a comment", ["<!-- a row", ...OPEN, "-->"], [[12, inCommentSays(11)]]],
      ["a block that never closes", [`${F}aicd`, "unverified: 3"], [[11, NO_CLOSER]]],
      ["a fence like a block", [`${F}aicd row`, "unverified: 3", F], [[11, like]]],
    ];
    for (const [shape, lines, problems] of shapes) {
      const reading = readClosingMemo(memo(...CLOSED, "", ...lines));
      expect(reading, shape).toEqual({ is: "unread", problems: problems.map(([line, why]) => ({ line, why })) });
      expect(memoKeeps(reading), shape).toEqual(problems.map(([line, why]) => `gaps.md cannot be read at line ${String(line)}: ${why}`));
    }
  });

  it("reads each row below a line of HTML, a comment that holds none and a fence in a list, and keeps its directory for the open one alone (S8, S9 of #2104)", () => {
    const reading = readClosingMemo(memo("<h2>Not verified</h2>", "", "<!-- a note -->", ...CLOSED, "", "- Ran:", `  ${F}`, "  pnpm test", `  ${F}`, "", ...OPEN));
    expect(memoKeeps(reading)).toEqual([OPEN_SAYS(19)]);
  });

  it("reads a memo that holds the table's head of the form before this one as that form, whatever else it holds, and a memo with no block as one with no row, each keeping its directory with why (A4)", () => {
    const old = "gaps.md is in the closing memo's form before this one, whose table's head `| Item | Who must answer |` stands at line 5: each row is rewritten as an `aicd` block of the closing memo's form";
    const forms: [string, string][] = [
      ["the table", memo("## Not verified", "", "| Item | Who must answer |", "|---|---|", "| closed The run | seen |")],
      ["the head with white space after it, beside closed rows and a refused block", memo("## Not verified", "", "| Item | Who must answer | \t", ...CLOSED, ...block("unverified: x"))],
    ];
    for (const [shape, text] of forms) {
      const reading = readClosingMemo(text);
      expect(reading, shape).toEqual({ is: "old form", line: 5 });
      expect(memoKeeps(reading), shape).toEqual([old]);
    }
    // Another spelling of the head, or the head inside a line, is no head of the old form.
    expect(readClosingMemo(memo(...CLOSED, "", "| Item | Who answers |", " | Item | Who must answer |", "The head `| Item | Who must answer |` is the old form's.")).is).toBe("rows");
    const noBlock = "gaps.md holds no row block and no `unverified: none` block of the closing memo's form";
    const unrowed: [string, string][] = [
      ["the block `- nothing`", memo("## Not verified", "", "- nothing", "  why: Every run was taken.")],
      ["prose alone", memo("## Not verified", "", "The run on GitHub's runner waits for the orchestrator.")],
      ["nothing", ""],
    ];
    for (const [shape, text] of unrowed) {
      const reading = readClosingMemo(text);
      expect(reading, shape).toEqual({ is: "no block" });
      expect(memoKeeps(reading), shape).toEqual([noBlock]);
    }
  });
});

describe("the close of a closing memo's row by a person", () => {
  const TEXT = memo("## Not verified", "", ...OPEN, "", ...CLOSED);

  it("writes the row `closed` with its closure and changes no other line, in a memo whose lines end with a carriage return and a line feed among them (#2023, H4)", () => {
    const closed = TEXT.replace("state: open", "state: closed\nclosure: the person, at a settle: Given up.");
    expect(withMemoRowClosed(TEXT, 1, "the person, at a settle: Given up.")).toBe(closed);
    expect(withMemoRowClosed(TEXT.replaceAll("\n", "\r\n"), 1, "the person, at a settle: Given up.")).toBe(closed.replaceAll("\n", "\r\n"));
  });

  it("throws for a row that is closed, one the memo does not hold, and a memo that does not read as rows (#2023)", () => {
    expect(() => withMemoRowClosed(TEXT, 2, "seen")).toThrow("the memo holds no open row 2");
    expect(() => withMemoRowClosed(TEXT, 3, "seen")).toThrow("the memo holds no open row 3");
    expect(() => withMemoRowClosed(memo(...OPEN, "", ...block("unverified: 4", "item: The run.", "state: open")), 1, "seen")).toThrow("the memo holds no open row 1");
  });
});
