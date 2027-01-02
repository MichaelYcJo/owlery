// layer: logic
// The record of a failure of a check (`src/daemon/gate-failure-record.ts`,
// H1 and H2 of #147): the text the writer makes of a failure, which the
// reader reads back to the same failure, the close the writer puts under it,
// the failures and the closes the writer refuses, and the records the
// reader refuses. The standing's read of the records in a repository stands
// in `chain-standing.test.ts`, and what the chain does with them in
// `chain-failed-gate.test.ts`.
import { describe, expect, it } from "vitest";
import { FAILURE_SAYS, failureHeading, failureRecordText, readFailureRecord, withFailureClose } from "../src/daemon/gate-failure-record";
import { failureFile, failureNumber } from "../src/daemon/chain/record-names";

const HEAD = "c".repeat(40);
const FIX = "d".repeat(40);
const F = "```";

/** Failure 2 of the work item `1-x`: the broad gate at `HEAD`, exited with code 1. */
const FAILURE = { number: 2, check: "broad gate", head: HEAD, exit: 1 };
const written = (): string => failureRecordText({ workItem: "1-x", ...FAILURE });

describe("the record of a failure of a check", () => {
  it("reads back to the failure it was written from, open, under its heading and its sentence, and holds no other block", () => {
    const text = written();
    expect(text.split("\n").slice(0, 3)).toEqual([failureHeading(2, "1-x"), "", FAILURE_SAYS]);
    expect(readFailureRecord(text)).toEqual({ failure: FAILURE, close: null, refusals: [], notices: [] });
    expect(readFailureRecord(failureRecordText({ workItem: "1-x", number: 1, check: "lint", head: HEAD, exit: 127 })).failure).toEqual({ number: 1, check: "lint", head: HEAD, exit: 127 });
  });

  it("reads a `fixed` close with each case in its order and the pass's answer, and a `rejected` close with its answer, under the failure", () => {
    const fixed = withFailureClose(written(), { verdict: "fixed", commit: FIX, cases: ["test/greet.test.ts > greets", "`lint` in src/a.ts"], answer: null });
    expect(readFailureRecord(fixed)).toEqual({ failure: FAILURE, close: { verdict: "fixed", commit: FIX, cases: ["test/greet.test.ts > greets", "`lint` in src/a.ts"], answer: null }, refusals: [], notices: [] });
    expect(fixed.startsWith(written())).toBe(true);
    const said = withFailureClose(`${written()}\n\n\n`, { verdict: "fixed", commit: FIX.slice(0, 7), cases: ["greets"], answer: "The greeting ends with a full stop again." });
    expect(readFailureRecord(said).close).toEqual({ verdict: "fixed", commit: FIX.slice(0, 7), cases: ["greets"], answer: "The greeting ends with a full stop again." });
    expect(said).not.toMatch(/\n\n\n/u);
    const rejected = withFailureClose(written(), { verdict: "rejected", answer: "The case fails on the base too: the clock of the machine, not the work." });
    expect(readFailureRecord(rejected).close).toEqual({ verdict: "rejected", answer: "The case fails on the base too: the clock of the machine, not the work." });
  });

  it("refuses to write a failure the reader would refuse: a code of 0, a check's name the inspector module does not spell, and a head that is not whole", () => {
    expect(() => failureRecordText({ workItem: "1-x", ...FAILURE, exit: 0 })).toThrow("`exit: 0` does not read whole as `exit: <value>`");
    expect(() => failureRecordText({ workItem: "1-x", ...FAILURE, check: "Broad Gate" })).toThrow("`check: Broad Gate` does not read whole");
    expect(() => failureRecordText({ workItem: "1-x", ...FAILURE, head: HEAD.slice(0, 7) })).toThrow("as 40 hex digits");
    // A heading the reader would refuse, as a name that breaks the line, is refused at its line too.
    expect(() => failureRecordText({ workItem: "1-x\n```aicd", ...FAILURE })).toThrow("the reader refuses line 2 of the failure record: the block opened here has no closing line");
  });

  it("refuses a close the reader would refuse: a `fixed` close with no case, a case named twice or holding a line break, a `rejected` close with no answer, and a second close", () => {
    expect(() => withFailureClose(written(), { verdict: "fixed", commit: FIX, cases: [], answer: null })).toThrow("the close block reads `fixed` and holds no `case:` line");
    expect(() => withFailureClose(written(), { verdict: "fixed", commit: FIX, cases: ["greets", "greets"], answer: null })).toThrow("a second `case:` line naming `greets`");
    expect(() => withFailureClose(written(), { verdict: "fixed", commit: FIX, cases: ["greets\nand waves"], answer: null })).toThrow("`and waves` is no field of a close block");
    expect(() => withFailureClose(written(), { verdict: "rejected", answer: "" })).toThrow("`answer:` does not read whole");
    const closed = withFailureClose(written(), { verdict: "rejected", answer: "Not the work's." });
    expect(() => withFailureClose(closed, { verdict: "rejected", answer: "Again." })).toThrow("the failure record already holds a close block");
  });

  it("refuses a record with no failure block, a second failure block, a close above the failure, a second close, a `rejected` close that names a case and a `deferred` close, each at its line", () => {
    const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F].join("\n");
    const failure = block("failure: 1", "check: broad gate", `head: ${HEAD}`, "exit: 1");
    const close = block("verdict: rejected", "answer: Not the work's.");
    expect(readFailureRecord("# Failure 1 of a check: 1-x\n").refusals).toEqual([{ line: 0, why: "no failure block: a failure record opens with one `aicd` block that holds `failure:`, `check:`, `head:` and `exit:`" }]);
    expect(readFailureRecord([failure, "", failure].join("\n")).refusals).toEqual([{ line: 8, why: "a second failure block: a failure record holds one" }]);
    expect(readFailureRecord([close, "", failure].join("\n")).refusals).toEqual([{ line: 1, why: "a close block before the failure block: a failure record's close stands under its failure block" }]);
    expect(readFailureRecord([failure, "", close, "", close].join("\n")).refusals).toEqual([{ line: 13, why: "a second close block: a failure record holds one close" }]);
    expect(readFailureRecord([failure, "", block("verdict: rejected", "case: greets", "answer: No.")].join("\n")).refusals).toEqual([{ line: 8, why: "the close block reads `rejected` and holds a `case:` line: a `rejected` close names no case" }]);
    expect(readFailureRecord([failure, "", block("verdict: rejected")].join("\n")).refusals).toEqual([{ line: 8, why: "the close block reads `rejected` and holds no `answer:` line: a `rejected` close holds the crafter's answer" }]);
    // The refusals stand in the order of their lines, a block's own and one's refused for where it stands alike.
    expect(readFailureRecord([failure, "", failure, "", `- ${F}aicd`].join("\n")).refusals.map(({ line }) => line)).toEqual([8, 15]);
    expect(readFailureRecord([failure, "", block("verdict: deferred #9")].join("\n")).refusals).toEqual([{ line: 9, why: "`verdict: deferred #9` does not read whole as `verdict: <value>`: a failure's verdict is `fixed <commit>` or `rejected`" }]);
  });

  it("names a record's file by its number, and reads a number from a file's name alone where it is a record's", () => {
    expect(failureFile(3)).toBe("failure-3.md");
    expect([failureNumber("failure-3.md"), failureNumber("failure-12.md"), failureNumber("failure-03.md"), failureNumber("failure-0.md"), failureNumber("failure-3.txt"), failureNumber("batch-3.md"), failureNumber("old-failure-3.md"), failureNumber("failure-3.md.bak")]).toEqual([3, 12, null, null, null, null, null, null]);
  });
});
