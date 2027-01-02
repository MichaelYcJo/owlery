// layer: logic
// The one writer of close blocks into a record of findings (#869 H2): where
// each close lands, the lines it writes and their order, the line ends it
// keeps, and what it refuses. Each case calls the writer with the text it is
// given. The settlement's own close blocks, written through it, stand in
// `chain-settlement.test.ts`.
import { describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { type RecordClose, withCloses } from "../src/daemon/record-closes";
import { readRoundRecord } from "../src/daemon/round-record";
import { closedRecord, roundRecord } from "./chain-roles";
import { A, B, HEADING } from "./chain-work-item";

const TARGET = `${A} against main`;
const ROUND = { read: readRoundRecord, record: "the round's record", item: "finding" };

/** The line a finding's section of `roundRecord` ends with before its close block. */
const why = (finding: number): string => `Why it matters: finding ${String(finding)} leaves a sentence with no end.`;

/** The record with the block's lines after one blank line below the last line of the finding's section that is not blank. */
const placed = (text: string, finding: number, lines: readonly string[]): string => text.replace(`${why(finding)}\n`, `${why(finding)}\n\n\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n`);

/** The message of the `ChainStop` the call throws, or `taken` where it throws none. */
function refused(write: () => unknown): string {
  try {
    write();
  } catch (error) {
    expect(error).toBeInstanceOf(ChainStop);
    return (error as Error).message;
  }
  return "taken";
}

describe("the writer of close blocks", () => {
  const text = roundRecord(HEADING(1), TARGET, [1, 2, 3]);
  const closes: RecordClose[] = [
    { finding: 3, verdict: "rejected", answer: "The full stop stands.", location: null },
    { finding: 1, verdict: `fixed ${B}`, answer: "The greeting ends with a full stop.", location: "`docs/greeting.md`, `src/greet.ts:4`" },
  ];

  it("places each close at the end of its finding's section, after one blank line, in whatever order the closes come, with its verdict, answer and location in that order, and every other line as it stood (S5)", () => {
    const expected = placed(placed(text, 1, [`verdict: fixed ${B}`, "answer: The greeting ends with a full stop.", "location: `docs/greeting.md`, `src/greet.ts:4`"]), 3, ["verdict: rejected", "answer: The full stop stands."]);
    expect(withCloses(text, closes, ROUND, "the pass's")).toBe(expected);
    expect(withCloses(text, [...closes].reverse(), ROUND, "the pass's")).toBe(expected);
    const read = readRoundRecord(expected);
    expect(read.refusals).toEqual([]);
    expect(read.findings.map(({ number, close }) => [number, close?.verdict ?? null, close?.located ?? null])).toEqual([
      [1, "fixed", ["docs/greeting.md", "src/greet.ts"]],
      [2, null, null],
      [3, "rejected", []],
    ]);
  });

  it("places a close below the HTML, the comment and the fence its finding's section holds, whose quoted heading opens no section, and reads it back (S8, S9 of #2104)", () => {
    const quoted = "\n<div>\n<!-- a note -->\n\n```md\n### 2. A quoted heading\n```\n";
    const written = withCloses(text.replace(`${why(1)}\n`, `${why(1)}\n${quoted}`), closes, ROUND, "the pass's");
    expect(written).toContain(`${quoted}\n\`\`\`aicd\nverdict: fixed ${B}\n`);
    expect(readRoundRecord(written).findings.map(({ number, close }) => [number, close?.verdict ?? null])).toEqual([[1, "fixed"], [2, null], [3, "rejected"]]);
  });

  it("writes only the lines a close holds, and leaves the record as it stood where it is given none", () => {
    expect(withCloses(text, [{ finding: 2, verdict: "deferred #7", answer: null, location: null }], ROUND, "the pass's")).toBe(placed(text, 2, ["verdict: deferred #7"]));
    // An empty answer is a line of its own, as the settlement writes the grounds it is given.
    expect(withCloses(text, [{ finding: 2, verdict: "rejected", answer: "", location: null }], ROUND, "the pass's")).toBe(placed(text, 2, ["verdict: rejected", "answer:"]));
    expect(withCloses(text, [], ROUND, "the pass's")).toBe(text);
  });

  it("keeps the line end the record uses, and ends a last line that has none before the block it places below it (S7)", () => {
    const crlf = text.replaceAll("\n", "\r\n");
    expect(withCloses(crlf, closes, ROUND, "the pass's")).toBe(withCloses(text, closes, ROUND, "the pass's").replaceAll("\n", "\r\n"));
    const bare = text.trimEnd();
    expect(withCloses(bare, [{ finding: 3, verdict: "rejected", answer: null, location: null }], ROUND, "the pass's")).toBe(`${bare}\n\n\`\`\`aicd\nverdict: rejected\n\`\`\`\n`);
    expect(withCloses(bare.replaceAll("\n", "\r\n"), [{ finding: 3, verdict: "rejected", answer: null, location: null }], ROUND, "the pass's")).toBe(`${bare}\n\n\`\`\`aicd\nverdict: rejected\n\`\`\`\n`.replaceAll("\n", "\r\n"));
  });

  it("refuses a finding the record holds no section of, a number two sections hold, and a finding the record closes already, naming the finding", () => {
    expect(refused(() => withCloses(roundRecord(HEADING(1), TARGET, [1, 2]), closes, ROUND, "the pass's"))).toBe("the round's record holds no section of finding 3");
    expect(refused(() => withCloses(roundRecord(HEADING(1), TARGET, [1, 2, 3, 3]), closes, ROUND, "the pass's"))).toBe("the round's record holds no section of finding 3");
    expect(refused(() => withCloses(closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: null, 3: null }), closes, ROUND, "the pass's"))).toBe("finding 1 of the round's record is closed already");
    // What a sentence calls the record and its findings is the caller's.
    expect(refused(() => withCloses(roundRecord(HEADING(1), TARGET, [1, 2]), closes, { ...ROUND, record: "the batch's record", item: "comment" }, "the pass's"))).toBe("the batch's record holds no section of comment 3");
  });

  it("reads the text it wrote back with the record's reader, and refuses it where the reader refuses a line, a second close of one finding among them", () => {
    const twice: RecordClose[] = [
      { finding: 2, verdict: "rejected", answer: null, location: null },
      { finding: 2, verdict: `fixed ${B}`, answer: null, location: null },
    ];
    expect(refused(() => withCloses(text, twice, ROUND, "the pass's"))).toMatch(/^the reader refuses line 33 of the round's record with the pass's close blocks: ### 2\. .* — a second close block: a finding holds one$/u);
    const commented = text.replace(`${why(1)}\n`, `${why(1)}\n\`\`\`aicd\n`);
    expect(refused(() => withCloses(commented, [{ finding: 2, verdict: "rejected", answer: null, location: null }], ROUND, "the settlement's"))).toMatch(/^the reader refuses line 18 of the round's record with the settlement's close blocks: ### 1\. .* — the block opened here has no closing line/u);
  });
});
