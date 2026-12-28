// layer: logic
// The record of a merge of the base that a work item's crafter resolved
// (`src/daemon/merge-record.ts`, H1 of #920): the text the writer makes of a
// merge and its account, which the reader reads back to the same values, the
// merges and the accounts the writer refuses, and the records the reader
// refuses; and the reading of a merge pass's answer
// (`src/daemon/merge-pass-stages.ts#mergeAccountOf`, `#noMergeSays`), called
// with the answer in this process. What the pass's stage does on a repository
// stands in `merge-pass-stages.test.ts`.
import { describe, expect, it } from "vitest";
import { mergeFile, mergeNumber, mergePassSubject } from "../src/daemon/chain/record-names";
import { ChainStop } from "../src/daemon/chain/says";
import { type Merge, type MergeAccount, mergeHeading, mergeRecordText, readMergeRecord } from "../src/daemon/merge-record";
import { mergeAccountOf, noMergeSays } from "../src/daemon/merge-pass-stages";

const BASE = "b".repeat(40);
const ONTO = "c".repeat(40);
const MERGED = "d".repeat(40);
const F = "```";

/** Merge 2 of the work item `1-x`: `release/next` merged into the branch, in conflict at two paths. */
const MERGE: Merge = { number: 2, base: "release/next", commit: BASE, onto: ONTO, merged: MERGED, paths: ["src/greet.ts", "docs/notes.md"] };
/** The crafter's account of it, with one case. */
const ACCOUNT: MergeAccount = {
  resolved: [
    { path: "src/greet.ts", how: "Keeps the name from the branch and the Korean greeting from the base." },
    { path: "docs/notes.md", how: "Keeps both notes, the base's first." },
  ],
  cases: ["test/greet.test.ts greets a person by name in Korean"],
  noCase: null,
};
const written = (): string => mergeRecordText({ workItem: "1-x", merge: MERGE, account: ACCOUNT });

/** A block of the lines given, opened as an `aicd` block. */
const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F].join("\n");
/** The merge block of `MERGE`, as its record writes it. */
const MERGE_LINES = ["merge: 2", "base: release/next", `commit: ${BASE}`, `onto: ${ONTO}`, `merged: ${MERGED}`, "path: src/greet.ts", "path: docs/notes.md"];
/** The lines of `ACCOUNT` after its opener. */
const ACCOUNT_LINES = ["resolved: src/greet.ts", "how: Keeps the name.", "resolved: docs/notes.md", "how: Keeps both notes.", "case: test/greet.test.ts greets"];

describe("the record of a merge the crafter resolved", () => {
  it("reads back to the merge and the account it was written from, under its heading, as two blocks and no other text", () => {
    const text = written();
    expect(text).toBe([mergeHeading(2, "1-x"), "", block(...MERGE_LINES), "", block("account: 2", "resolved: src/greet.ts", `how: ${ACCOUNT.resolved[0]?.how ?? ""}`, "resolved: docs/notes.md", `how: ${ACCOUNT.resolved[1]?.how ?? ""}`, `case: ${ACCOUNT.cases[0] ?? ""}`), ""].join("\n"));
    expect(readMergeRecord(text)).toEqual({ merge: MERGE, account: ACCOUNT, refusals: [], notices: [] });
    const reasoned: MergeAccount = { resolved: [ACCOUNT.resolved[0] ?? { path: "", how: "" }], cases: [], noCase: "The path in conflict is a document's sentence, which no case reads." };
    expect(readMergeRecord(mergeRecordText({ workItem: "1-x", merge: { ...MERGE, paths: ["src/greet.ts"] }, account: reasoned })).account).toEqual(reasoned);
  });

  it("refuses to write a merge or an account the reader would refuse: a commit that is not whole, a merge with no path, a path named twice, an account whose paths are not the merge's, and one with no case and no reason, or with both", () => {
    expect(() => mergeRecordText({ workItem: "1-x", merge: { ...MERGE, merged: MERGED.slice(0, 7) }, account: ACCOUNT })).toThrow("`merged: ddddddd` does not read whole as `merged: <value>`: it is the merge commit, as 40 hex digits");
    expect(() => mergeRecordText({ workItem: "1-x", merge: { ...MERGE, paths: [] }, account: { ...ACCOUNT, resolved: [] } })).toThrow("the merge block holds no `path:` line: it names each path git left in conflict");
    expect(() => mergeRecordText({ workItem: "1-x", merge: { ...MERGE, paths: ["src/greet.ts", "src/greet.ts"] }, account: ACCOUNT })).toThrow("a second `path:` line naming `src/greet.ts`: a merge block names each once");
    expect(() => mergeRecordText({ workItem: "1-x", merge: MERGE, account: { ...ACCOUNT, resolved: [...ACCOUNT.resolved].reverse() } })).toThrow("an account that does not account for its merge: its `resolved:` lines name `docs/notes.md`, `src/greet.ts`, and the paths in conflict are `src/greet.ts`, `docs/notes.md`, in that order");
    expect(() => mergeRecordText({ workItem: "1-x", merge: MERGE, account: { ...ACCOUNT, cases: [] } })).toThrow("the account block holds no `case:` line and no `no-case:` line: it names each case the pass added, or why none holds");
    expect(() => mergeRecordText({ workItem: "1-x", merge: MERGE, account: { ...ACCOUNT, noCase: "None." } })).toThrow("`no-case:` beside `case:`: a merge account block holds one of the two");
    expect(() => mergeRecordText({ workItem: "1-x", merge: MERGE, account: { ...ACCOUNT, resolved: [{ path: "src/greet.ts", how: "" }, ACCOUNT.resolved[1] ?? { path: "", how: "" }] } })).toThrow("`how:` does not read whole as `how: <value>`");
  });

  it("refuses a record with no merge block or no account, a second merge block, an account above the merge, a second account, an account of another number and one whose `resolved:` and `how:` lines do not pair, each at its line", () => {
    const merge = block(...MERGE_LINES);
    const account = block("account: 2", ...ACCOUNT_LINES);
    expect(readMergeRecord("# Merge 1: 1-x\n").refusals).toEqual([{ line: 0, why: "no merge block: a merge record opens with one `aicd` block that holds `merge:`, `base:`, `commit:`, `onto:`, `merged:` and a `path:` line for each path in conflict" }]);
    expect(readMergeRecord(merge).refusals).toEqual([{ line: 0, why: "no account block: a merge record holds the crafter's account under its merge block" }]);
    expect(readMergeRecord([merge, "", merge, "", account].join("\n")).refusals).toEqual([{ line: 11, why: "a second merge block: a merge record holds one" }]);
    expect(readMergeRecord([account, "", merge].join("\n")).refusals).toEqual([{ line: 1, why: "an account block before the merge block: a merge record's account stands under its merge block" }]);
    expect(readMergeRecord([merge, "", account, "", account].join("\n")).refusals).toEqual([{ line: 20, why: "a second account block: a merge record holds one account" }]);
    expect(readMergeRecord([merge, "", block("account: 3", ...ACCOUNT_LINES)].join("\n")).refusals).toEqual([{ line: 11, why: "an account that does not account for its merge: the account is opened by `account: 3`, and the merge is merge 2" }]);
    const unpaired = (...lines: string[]): string => readMergeRecord([merge, "", block("account: 2", ...lines)].join("\n")).refusals.map(({ why }) => why).join("; ");
    expect(unpaired("how: Keeps the name.", "resolved: src/greet.ts", "resolved: docs/notes.md", "how: Keeps both notes.", "case: x")).toBe("the account block opens with no `resolved:` line: it accounts for each path in conflict before its cases");
    expect(unpaired("resolved: src/greet.ts", "resolved: docs/notes.md", "how: Keeps the name.", "how: Keeps both notes.", "case: x")).toContain("the account block holds a `resolved:` line with no `how:` line under it");
    expect(unpaired("resolved: src/greet.ts", "how: Keeps the name.", "resolved: docs/notes.md", "how: Keeps both notes.", "case: x", "resolved: docs/notes.md")).toContain("`resolved: docs/notes.md` stands after `case:`");
  });

  it("names a record's file and its commit's subject by its number, and reads a number from a file's name alone where it is a record's", () => {
    expect([mergeFile(3), mergePassSubject(3)]).toEqual(["merge-3.md", "chore: record merge 3 of the base"]);
    expect([mergeNumber("merge-3.md"), mergeNumber("merge-12.md"), mergeNumber("merge-03.md"), mergeNumber("merge-0.md"), mergeNumber("merge-3.txt"), mergeNumber("failure-3.md"), mergeNumber("old-merge-3.md")]).toEqual([3, 12, null, null, null, null, null]);
  });
});

describe("the reading of a merge pass's answer", () => {
  /** An answer of prose around the blocks given. */
  const answered = (...blocks: string[]): string => ["The merge is made.", "", ...blocks.flatMap((each) => [each, ""])].join("\n");
  const ACCOUNT_BLOCK = block("account: 2", ...ACCOUNT_LINES);

  it("takes the one account block that accounts for the merge, beside a question of the answer", () => {
    const account = mergeAccountOf(answered(ACCOUNT_BLOCK, block("asks: Should the greeting wave?", "grounds: The base's frame does not say.")), MERGE);
    expect(account).toEqual({ resolved: [{ path: "src/greet.ts", how: "Keeps the name." }, { path: "docs/notes.md", how: "Keeps both notes." }], cases: ["test/greet.test.ts greets"], noCase: null });
  });

  it("refuses an answer with no account, with a second, with one the reader refuses, and with one that does not account for the merge, each as a stop that says which", () => {
    const refuses = (answer: string, sentence: string): void => {
      expect(() => mergeAccountOf(answer, MERGE)).toThrow(ChainStop);
      expect(() => mergeAccountOf(answer, MERGE)).toThrow(sentence);
    };
    refuses(answered(), "its answer holds no account block");
    refuses(answered(ACCOUNT_BLOCK, ACCOUNT_BLOCK), "its answer holds a second account block, at line 12");
    refuses(answered(block("account: 2", "resolved: src/greet.ts")), "the reader refuses line 3 of its answer's account: the account block holds a `resolved:` line with no `how:` line under it");
    refuses(answered(block("account: 1", ...ACCOUNT_LINES)), "its answer's account does not account for the merge: the account is opened by `account: 1`, and the merge is merge 2");
    refuses(answered(block("account: 2", "resolved: src/greet.ts", "how: Keeps the name.", "case: x")), "its answer's account does not account for the merge: its `resolved:` lines name `src/greet.ts`, and the paths in conflict are `src/greet.ts`, `docs/notes.md`, in that order");
  });

  it("says the reason a `no-merge:` block gives, with its full stop taken off, and nothing where the answer holds no such block", () => {
    expect(noMergeSays(answered(block("no-merge: The two greetings cannot both hold.")))).toBe("; the crafter's answer gives as its reason: The two greetings cannot both hold");
    expect([noMergeSays(answered()), noMergeSays("")]).toEqual(["", ""]);
  });

  it("says that the reason did not read, with the line of the answer, where the reader refuses the block, and gives the one that reads beside it (#2059 S9)", () => {
    const refused = answered(block("no-merge:"));
    expect(noMergeSays(refused)).toBe("; the crafter's answer gives a reason that did not read: the reader refuses line 4 of its answer's reason: `no-merge:` does not read whole as `no-merge: <value>`: it is text after the key, opening with a character that is no white space");
    expect(noMergeSays(`${refused}${block("no-merge: They disagree.")}`)).toBe("; the crafter's answer gives as its reason: They disagree");
  });
});
