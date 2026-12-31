// layer: logic
// What a work item's chain reads of a stage's answer: a round's answer and
// the references it makes, the closes a pass hands back in its answer and
// the record they make, the questions an answer asks and the steps it
// leaves, the record of the calls a role's rule refused, and whether a fix
// pass whose record is committed fails its stage. Each case calls the reader with the text it is given.
import { describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { ROUND_PASS, asksOf, closesOf, leftOpen, leftOpenAgain, leftStepsOf, passFails, passedRecord, readRefusals, refusalsText, roundRecordOf } from "../src/daemon/chain/answers";
import { askBlock, closeBlock, closedRecord, leavesBlock, round, roundRecord } from "./chain-roles";
import { A, B, HEADING, NAME } from "./chain-work-item";

const HEAD = "c".repeat(40);

describe("a round's answer", () => {
  const TARGET = `${A} against main`;
  const given = { round: 1, workItem: NAME, target: TARGET, earlier: [] };
  const refused = (answer: string, more: Partial<Parameters<typeof roundRecordOf>[1]> = {}): string => {
    try {
      roundRecordOf(answer, { ...given, ...more });
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("is taken from its first line that opens the record to its end, unchanged, whatever the answer says before it", () => {
    const record = roundRecord(HEADING(1), TARGET, [1, 2]);
    expect(roundRecordOf(record, given)).toBe(record);
    expect(roundRecordOf(`I read the branch.\n\nThe record follows.\n${record}`, given)).toBe(record);
    // The text is the proofer's: a record with no line end at its end is taken with none.
    expect(roundRecordOf(record.trimEnd(), given)).toBe(record.trimEnd());
  });

  it("is refused where it holds no record, and where the record's heading names another round or another directory", () => {
    expect(refused("I found nothing to say.")).toBe(`its answer holds no round record: no line of it reads \`${HEADING(1)}\``);
    expect(refused(roundRecord(HEADING(2), TARGET))).toBe(`its record is headed \`${HEADING(2)}\`, and the round was given \`${HEADING(1)}\``);
    expect(refused(roundRecord("# Review round 1: another-work-item", TARGET))).toBe(`its record is headed \`# Review round 1: another-work-item\`, and the round was given \`${HEADING(1)}\``);
  });

  it("is refused where the reader refuses a line of it, with the line and the reader's reason", () => {
    const record = roundRecord(HEADING(1), TARGET, [1]).replace("severity: must", "severity: must\nseverity: should");
    expect(refused(record)).toMatch(/^the reader refuses line 13 of its record: .*a second `severity:` line: a finding block holds one$/u);
    expect(refused(roundRecord(HEADING(1), TARGET, [1]).replace("location: `feature.txt:1`", "location: feature.txt"))).toMatch(/^the reader refuses line 13 of its record: .*a location is one or more of `path`, `path:line` or `path:first-last`, each backticked, joined by `, `$/u);
    expect(refused(`${HEADING(1)}\n\nNo block stands here.\n`)).toMatch(/^the reader refuses its record: no round block: /u);
  });

  it("is refused where a fix pass's close could not be read below a finding, with the line and what to change, and taken once that line is mended (S11 of #2104)", () => {
    const F = "```";
    const lost = "the fence opened here never closes, so a block written below it could not be read: close it with as many marks as it opens with, or delete it";
    const whole = roundRecord(HEADING(1), TARGET, [1, 2]);
    const record = (...tail: string[]): string => `${whole}${tail.join("\n")}\n`;
    const led = (from: string): string => `### 2. ${/^### 2\. (?<symptom>.*)$/mu.exec(whole)?.groups?.symptom ?? ""} — ${from}`;
    const at = whole.split("\n").length;
    // The last finding's fix, with nothing below it that the reader could refuse.
    for (const opener of [`${F}\`ts`, `${F}ts`, "~~~ts"]) expect(refused(record(opener, "greet();", ...(opener === `${F}ts` ? [] : [F]))), opener).toBe(`the reader refuses line ${String(at)} of its record: ${led(lost)}`);
    expect(refused(record(`${F}\`ts`, "greet();", `${F}\``))).toBe("taken");
    // What hides a close there though the record itself reads: the close stands between the line and what ends it.
    const sample = ["", "## Not judged", "", F, "ok", F];
    expect(refused(record(`- ${F}sh`, "  greet", ...sample))).toContain(`its record would not take the fix pass's close of finding 2: ${led(`the block may be an example, since the fence at line ${String(at)} is still open here`)}`);
    expect(refused(record(`- ${F}sh`, "  greet", `  ${F}`, ...sample))).toBe("taken");
    expect(refused(record("<!-- a note", "", "## Not judged", "", "<!-- another -->"))).toContain(`its record would not take the fix pass's close of finding 2: ${led(`the block may be commented out, since an HTML comment opens at line ${String(at)}`)}`);
    expect(refused(record("<!-- a note -->", "", "## Not judged", "", "<!-- another -->"))).toBe("taken");
    // A finding above the last one, with the comment's end in the next heading.
    expect(refused(whole.replace("### 2. ", "<!-- a note\n\n### 2. From a --> b, "))).toMatch(/^its record would not take the fix pass's close of finding 1: ### 1\. .* — the block may be commented out/u);
  });

  it("is refused where its target line is another than the one the prompt gave", () => {
    expect(refused(roundRecord(HEADING(1), `${B} against main`))).toBe(`its record's target line reads \`${B} against main\`, and the round was given \`${TARGET}\``);
    // The commit shortened is another text than the prompt's.
    expect(refused(roundRecord(HEADING(1), `${A.slice(0, 7)} against main`))).toContain("and the round was given");
  });

  it("is refused where a finding of it holds a close block", () => {
    expect(refused(closedRecord(1, TARGET, { 1: null, 2: `fixed ${B}` }))).toBe("its record holds a close block under finding 2, and a round writes none: the fix pass closes a finding");
  });

  it("is refused in a verifying round where it names no line for a fixed or a rejected finding of the record before it, and taken where a confirms, a reopens or a regression line names each", () => {
    const before = round(1, closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: "rejected", 3: "deferred #4" }));
    const target = `${HEAD}, fixes ${A}..${HEAD}`;
    const verifying = { round: 2, target, earlier: [before] };
    expect(refused(roundRecord(HEADING(2), target), verifying)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for findings 1 and 2 of round 1, which the fix pass closed");
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1"]), verifying)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for finding 2 of round 1, which the fix pass closed");
    // A reference to an earlier round's finding of the same number names nothing of the record before this one.
    const third = { round: 3, target, earlier: [round(1, closedRecord(1, TARGET, { 1: "deferred #4", 2: "deferred #4" })), { ...before, round: 2 }] };
    expect(refused(roundRecord(HEADING(3), target, [], ["round-2#1", "round-1#2"]), third)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for finding 2 of round 2, which the fix pass closed");
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1", "round-1#2"]), verifying)).toBe("taken");
    const reopening = roundRecord(HEADING(2), target, [1, 2], ["round-1#1"]).replace("evidence: read `feature.txt:2`", "evidence: read `feature.txt:2`\nreopens: round-1#2");
    expect(refused(reopening, verifying)).toBe("taken");
    const regressing = roundRecord(HEADING(2), target, [1], ["round-1#2"]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nregression: round-1#1");
    expect(refused(regressing, verifying)).toBe("taken");
  });
});

describe("a reference a round's answer makes", () => {
  const TARGET = `${A} against main`;
  const refused = (answer: string, given: Parameters<typeof roundRecordOf>[1]): string => {
    try {
      roundRecordOf(answer, given);
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };
  const first = round(1, closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: "deferred #4" }));
  const target = `${HEAD}, fixes ${A}..${HEAD}`;
  const verifying = { round: 2, workItem: NAME, target, earlier: [first] };

  it("is refused in the first record, which names no earlier round: on a confirms, a reopens and a regression line alike, with the line", () => {
    const given = { round: 1, workItem: NAME, target: TARGET, earlier: [] };
    expect(refused(roundRecord(HEADING(1), TARGET, [], ["round-1#1"]), given)).toBe("its record names `round-1#1` at line 12, and the first record names no earlier round: what it confirms is prose");
    const reopening = roundRecord(HEADING(1), TARGET, [1]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nreopens: round-1#1");
    expect(refused(reopening, given)).toBe("its record names `round-1#1` at line 15, and the first record names no earlier round: what it confirms is prose");
    const regressing = roundRecord(HEADING(1), TARGET, [1]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nregression: round-2");
    expect(refused(regressing, given)).toBe("its record names `round-2` at line 15, and the first record names no earlier round: what it confirms is prose");
  });

  it("is refused where it names a round that is no earlier record of the work item: the round itself, a later one, and a number no record holds", () => {
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1", "round-2#1"]), verifying)).toBe("its record names `round-2#1` at line 17, which is not an earlier record of this work item");
    expect(refused(roundRecord(HEADING(2), target, [], ["round-3#2", "round-1#1"]), verifying)).toBe("its record names `round-3#2` at line 12, which is not an earlier record of this work item");
    // Round 2 was never written: the records before round 4 are those of rounds 1 and 3.
    const fourth = { round: 4, workItem: NAME, target, earlier: [first, { ...first, round: 3 }] };
    expect(refused(roundRecord(HEADING(4), target, [], ["round-3#1", "round-2#1"]), fourth)).toBe("its record names `round-2#1` at line 17, which is not an earlier record of this work item");
    expect(refused(roundRecord(HEADING(4), target, [], ["round-3#1", "round-1#2"]), fourth)).toBe("taken");
  });

  it("is refused where the record it names holds no finding of that number, and taken where a regression line names a record alone", () => {
    expect(refused(roundRecord(HEADING(2), target, [], ["round-1#1", "round-1#9"]), verifying)).toBe("its record names `round-1#9` at line 17, and round-1.md holds no finding 9");
    const regressing = roundRecord(HEADING(2), target, [1], ["round-1#1"]).replace("evidence: read `feature.txt:1`", "evidence: read `feature.txt:1`\nregression: round-1");
    expect(refused(regressing, verifying)).toBe("taken");
    expect(refused(regressing.replace("regression: round-1", "regression: round-1#3"), verifying)).toBe("its record names `round-1#3` at line 15, and round-1.md holds no finding 3");
  });

  it("holds a recurs line to the rules of the other three, with their sentences, and takes it as no answer to a close: a closed finding it alone names is refused as unnamed, and one beside a regression or a reopens line is taken (S6 and S7 of #543)", () => {
    const recurring = (record: string, line: string): string => record.replace("evidence: read `feature.txt:1`", `evidence: read \`feature.txt:1\`\n${line}`);
    // In the first record, at a round that is no earlier record, and at a finding the record it names does not hold.
    expect(refused(recurring(roundRecord(HEADING(1), TARGET, [1]), "recurs: round-1#1"), { round: 1, workItem: NAME, target: TARGET, earlier: [] })).toBe("its record names `round-1#1` at line 15, and the first record names no earlier round: what it confirms is prose");
    expect(refused(recurring(roundRecord(HEADING(2), target, [1], ["round-1#1"]), "recurs: round-2#1"), verifying)).toBe("its record names `round-2#1` at line 15, which is not an earlier record of this work item");
    expect(refused(recurring(roundRecord(HEADING(2), target, [1], ["round-1#1"]), "recurs: round-1#9"), verifying)).toBe("its record names `round-1#9` at line 15, and round-1.md holds no finding 9");
    // A deferred finding is a finding its record holds, whatever its close.
    expect(refused(recurring(roundRecord(HEADING(2), target, [1], ["round-1#1"]), "recurs: round-1#2"), verifying)).toBe("taken");
    const before = round(1, closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: "rejected" }));
    const closing = { round: 2, workItem: NAME, target, earlier: [before] };
    expect(refused(recurring(roundRecord(HEADING(2), target, [1], ["round-1#1"]), "recurs: round-1#2"), closing)).toBe("its record names no `confirms:`, `reopens:` or `regression:` line for finding 2 of round 1, which the fix pass closed");
    expect(refused(recurring(roundRecord(HEADING(2), target, [1], ["round-1#1"]), "regression: round-1#2\nrecurs: round-1#2"), closing)).toBe("taken");
    expect(refused(recurring(roundRecord(HEADING(2), target, [1], ["round-1#1"]), "reopens: round-1#2\nrecurs: round-1#1"), closing)).toBe("taken");
  });
});

describe("the record a pass's closes make (#869 S1, S2, S4, S5)", () => {
  const TARGET = `${A} against main`;
  const committed = roundRecord(HEADING(1), TARGET, [1, 2]);
  const PATH = `agentory/threads/${NAME}/trail/rounds/round-1.md`;
  const RULE = "a pass hands back one `closes:` block for each open finding it answers and none for a closed one, and it edits no line of the round record";
  const closing = (finding: number, ...lines: string[]): string => ["```aicd", `closes: ${String(finding)}`, ...lines, "```", ""].join("\n");
  const said = "answer: The greeting ends with a full stop.";
  const passed = (answer: string, left: string | null = committed, before = committed): ReturnType<typeof passedRecord> => passedRecord({ committed: before, left, path: PATH, answer }, ROUND_PASS);
  const refused = (answer: string, left: string | null = committed): string => {
    try {
      passed(answer, left);
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("places each close of the answer in its finding's section of the committed record, in any order, every other line as it was, and names each close with its finding's places and the findings still open (S1, S5)", () => {
    const both = passed(`I fixed one and rejected one.\n\n${closing(2, `verdict: fixed ${B}`, said)}\n${closing(1, "verdict: rejected", said)}`);
    expect(both.text).toBe(closedRecord(1, TARGET, { 1: "rejected", 2: `fixed ${B}` }));
    expect(both.closes.map(({ finding, located, close }) => [finding, located, close.verdict, close.commit, close.located])).toEqual([
      [1, ["feature.txt"], "rejected", null, []],
      [2, ["feature.txt"], "fixed", B, []],
    ]);
    expect(both.open).toEqual([]);
    // A close block's own location stands beside its finding's.
    const elsewhere = passed(closing(2, `verdict: fixed ${B}`, "location: `docs/greeting.md`, `src/greet.ts:4`"));
    expect(elsewhere.closes.map(({ finding, located, close }) => [finding, located, close.located])).toEqual([[2, ["feature.txt"], ["docs/greeting.md", "src/greet.ts"]]]);
    expect(elsewhere.open).toEqual([1]);
    // A close the committed record already holds, as the settlement leaves one, is no close of the pass.
    const settled = closedRecord(1, TARGET, { 1: "rejected", 2: null });
    const after = passed(closing(2, `verdict: fixed ${B}`), settled, settled);
    expect(after.closes.map(({ finding }) => finding)).toEqual([2]);
    expect(after.open).toEqual([]);
    // An answer that closes nothing leaves the record as it was, and every finding open (S6).
    expect(passed("I could fix none of them.")).toEqual({ text: committed, closes: [], open: [1, 2] });
    // A second pass on the record closes what the first left open, and names none of the first pass's closes.
    const first = closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: null });
    const second = passed(closing(2, "verdict: deferred #7", said), first, first);
    expect(second.text).toBe(closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: "deferred #7" }));
    expect(second.closes.map(({ finding }) => finding)).toEqual([2]);
  });

  it("is refused where a line of the record in the worktree is not the committed one's, naming the first line that differs and saying what the pass writes instead, a close block appended by hand among it, and taken where the two differ in their line ends alone (S4, round 1's finding 1)", () => {
    const answer = closing(1, `verdict: fixed ${B}`);
    expect(refused(answer, closedRecord(1, TARGET, { 1: `fixed ${B}`, 2: null }))).toBe(`the round record at ${PATH} differs from the committed one at line 19: ${RULE}`);
    // A block appended after the record's last line is named at the blank line above it.
    expect(refused(answer, closedRecord(1, TARGET, { 1: null, 2: "rejected" }))).toBe(`the round record at ${PATH} differs from the committed one at line ${String(committed.split("\n").length)}: ${RULE}`);
    expect(refused(answer, committed.replace("severity: must", "severity: should"))).toBe(`the round record at ${PATH} differs from the committed one at line 12: ${RULE}`);
    // A blank line is a line of the record too.
    expect(refused(answer, committed.replace("## Findings\n", "## Findings\n\n"))).toBe(`the round record at ${PATH} differs from the committed one at line 9: ${RULE}`);
    // A line's end is none: a checkout that converts line ends, whole or in part, changes no line of the record.
    expect(refused(answer, committed.replaceAll("\n", "\r\n"))).toBe("taken");
    expect(refused(answer, committed.replace("## Findings\n\n", "## Findings\r\n\r"))).toBe("taken");
    // And the other way: a record committed with CRLF that the checkout wrote with LF.
    expect(passed(answer, committed, committed.replaceAll("\n", "\r\n")).open).toEqual([2]);
    expect(refused(answer, `${committed}The finding was wrong from the start.\n`)).toMatch(new RegExp(`^the round record at ${PATH} differs from the committed one at line \\d+: `, "u"));
    // A record that lost its last line's end, or its last lines, changed a line.
    expect(refused(answer, committed.slice(0, -1))).toMatch(new RegExp(`^the round record at ${PATH} differs from the committed one at line \\d+: `, "u"));
    const cut = committed.indexOf("### 2.");
    expect(refused(answer, committed.slice(0, cut))).toBe(`the round record at ${PATH} differs from the committed one at line ${String(committed.slice(0, cut).split("\n").length)}: ${RULE}`);
    // One that lost the blank line too is named at that blank line.
    expect(refused(answer, committed.slice(0, cut - 1))).toBe(`the round record at ${PATH} differs from the committed one at line ${String(committed.slice(0, cut - 1).split("\n").length)}: ${RULE}`);
    expect(refused(answer, null)).toBe(`the round record no longer stands at ${PATH}: ${RULE}`);
    expect(refused(answer)).toBe("taken");
  });

  it("is refused with the reader's sentence where the answer closes one finding twice or one that is not open, and places none of its closes (S2, S3)", () => {
    expect(refused(`${closing(1, `verdict: fixed ${B}`)}\n${closing(2, "verdict: rejected")}\n${closing(1, "verdict: rejected")}`)).toBe(`its answer closes finding 1 twice: ${RULE}`);
    expect(refused(closing(3, "verdict: rejected"))).toBe(`its answer closes finding 3, and the round record holds no finding 3; its open findings are 1 and 2: ${RULE}`);
  });
});

describe("a pass's closes in its answer (#869 H1, H4)", () => {
  const findings = round(1, closedRecord(1, `${A} against main`, { 1: null, 2: "rejected", 3: null, 4: null })).findings;
  const closing = (finding: number | string, ...lines: string[]): string => ["```aicd", `closes: ${String(finding)}`, ...lines, "```", ""].join("\n");
  const RULE = "a pass hands back one `closes:` block for each open finding it answers and none for a closed one, and it edits no line of the round record";
  const refused = (answer: string, of?: Parameters<typeof closesOf>[2]): string => {
    try {
      closesOf(answer, findings, of);
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("gives one close for each block, by its finding's number, the lowest first, with its verdict and the answer and location it holds, whatever prose stands around the blocks (S5)", () => {
    const answer = `I fixed two findings.\n\n${closing(4, "verdict: deferred #7")}\nAnd the first:\n\n${closing(1, `verdict: fixed ${B}`, "answer: The greeting ends with a full stop.", "location: `docs/greeting.md`")}\n${leavesBlock("Publish.", "`make`", "It leaves.")}`;
    expect(closesOf(answer, findings)).toEqual([
      { finding: 1, verdict: `fixed ${B}`, answer: "The greeting ends with a full stop.", location: "`docs/greeting.md`" },
      { finding: 4, verdict: "deferred #7", answer: null, location: null },
    ]);
    // An answer that closes nothing gives no close, and the open findings stay open (S6).
    expect(closesOf("I could fix none of them.", findings)).toEqual([]);
  });

  it("is refused where two blocks close one finding, naming it and saying what the pass hands back (S2)", () => {
    expect(refused(`${closing(1, `verdict: fixed ${B}`)}\n${closing(3, "verdict: rejected")}\n${closing(1, "verdict: rejected")}`)).toBe(`its answer closes finding 1 twice: ${RULE}`);
  });

  it("is refused where a block closes a finding the record closes already, or a number the record holds no finding of, naming it and why (S3)", () => {
    expect(refused(`${closing(1, "verdict: rejected")}\n${closing(2, `verdict: fixed ${B}`)}`)).toBe(`its answer closes finding 2, which the round record closes already: ${RULE}`);
    expect(refused(closing(9, "verdict: rejected"))).toBe(`its answer closes finding 9, and the round record holds no finding 9; its open findings are 1, 3 and 4: ${RULE}`);
    const one = round(1, closedRecord(1, `${A} against main`, { 1: null, 2: "rejected" })).findings;
    expect(() => closesOf(closing(9, "verdict: rejected"), one)).toThrow(`its answer closes finding 9, and the round record holds no finding 9; its open finding is 1: ${RULE}`);
    expect(() => closesOf(closing(1, "verdict: rejected"), one.slice(1))).toThrow(`its answer closes finding 1, and the round record holds no finding 1; it holds no open finding: ${RULE}`);
    // What a sentence calls the record and its findings is the caller's.
    expect(refused(closing(9, "verdict: rejected"), { record: "the batch's record", item: "comment" })).toBe(
      "its answer closes comment 9, and the batch's record holds no comment 9; its open comments are 1, 3 and 4: a pass hands back one `closes:` block for each open comment it answers and none for a closed one, and it edits no line of the batch's record",
    );
  });

  it("is refused where the reader refuses a block that opens as a close, with the line and the reader's reason", () => {
    expect(refused(`One block.\n\n${closing(1, "verdict: done")}`)).toMatch(/^the reader refuses line 5 of its answer's close: `verdict: done` does not read whole as `verdict: <value>`: /u);
    expect(refused(closing("one", "verdict: rejected"))).toMatch(/^the reader refuses line 2 of its answer's close: `closes: one` does not read whole/u);
  });
});

describe("the questions a stage's answer asks", () => {
  const BASE = askBlock({ asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [["main", "The release's fixes are not in it."], ["release", ""]], default: "main" });
  const FREE = askBlock({ asks: "May the pass change the protocol?", grounds: "The frame names no such change." });

  it("are its asks blocks, in its order, each with its grounds, its options and its default, and none where it holds no such block", () => {
    expect(asksOf(`The pass met two questions.\n\n${BASE}\nAnd one more.\n\n${FREE}`)).toEqual([
      { asks: "Which base does the fix start from?", grounds: "No document names the base of a hotfix.", options: [{ label: "main", implies: "The release's fixes are not in it." }, { label: "release", implies: "" }], default: "main" },
      { asks: "May the pass change the protocol?", grounds: "The frame names no such change.", options: [], default: null },
    ]);
    expect(asksOf("The fix pass is done. May it also change the protocol?")).toEqual([]);
    expect(asksOf("")).toEqual([]);
  });

  it("leave each action that leaves the machine as a step: what it does, how and why, in the answer's order, and none where the answer holds no such block; and stand beside the refusal of each one the reader refuses, which says that those steps stand in no record (#55, scenario 10, S6)", () => {
    const publish = leavesBlock("Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine.");
    const notes = leavesBlock("Write the release notes on GitHub.", "Paste `changelog.md` into the release.", "A write to an outside service.");
    const steps = [
      { does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine." },
      { does: "Write the release notes on GitHub.", how: "Paste `changelog.md` into the release.", grounds: "A write to an outside service." },
    ];
    expect(leftStepsOf(`The build is done.\n\n${publish}\nAnd:\n\n${notes}\n${FREE}`)).toEqual({ steps, refused: null });
    expect(leftStepsOf("The build is done.")).toEqual({ steps: [], refused: null });
    const refused = "```aicd\nleaves: Publish.\ngrounds: It leaves.\n```\n";
    const why = "of its answer's step: the leaves block holds no `how:` line, and it holds one";
    expect(leftStepsOf(refused)).toEqual({ steps: [], refused: new ChainStop(`the reader refuses line 1 ${why}; that step stands in no record`) });
    expect(leftStepsOf(`${refused}${publish}${refused}${notes}`)).toEqual({ steps, refused: new ChainStop(`the reader refuses line 1 ${why}; the reader refuses line 10 ${why}; those steps stand in no record`) });
  });

  it("leave an act whose grounds open as the step beside a returned decision does behind words of Owlery's, so that opening tells Owlery's step alone (#2048 H3)", () => {
    const grounds = (written: string) => leftStepsOf(leavesBlock("Sign them.", "`git rebase -S`", written)).steps.map((step) => step.grounds);
    expect(grounds("On the reversal of decision 4: no key.")).toEqual(["The stage says why: On the reversal of decision 4: no key."]);
    expect(grounds("On the reversal of a decision.")).toEqual(["On the reversal of a decision."]);
  });

  it("are read past what else an answer holds: a block of another kind, a comment's line and a fence that never closes are no question and stop nothing", () => {
    const answer = `<!-- a note -->\n\nI appended this block:\n\n${closeBlock("rejected")}\n${FREE}\n\`\`\`\nan open fence\n`;
    expect(asksOf(answer).map(({ asks }) => asks)).toEqual(["May the pass change the protocol?"]);
  });

  it("stop the stage where the reader refuses an asks block, with the line and the reader's reason", () => {
    const refused = (text: string): string => {
      try {
        asksOf(text);
      } catch (error) {
        expect(error).toBeInstanceOf(ChainStop);
        return (error as Error).message;
      }
      return "taken";
    };
    expect(refused("Prose.\n\n```aicd\nasks: May it?\n```\n")).toBe("the reader refuses line 3 of its answer's question: the question block holds no `grounds:` line, and it holds one");
    expect(refused("```aicd\nasks: May it?\ngrounds: None.\noption: `a` One.\noption: `a` Two.\n```\n")).toBe("the reader refuses line 1 of its answer's question: two `option:` lines hold the label `a`: a question block holds each label once");
    expect(refused("```aicd\nasks: May it?\ngrounds: None.\noption: `a` One.\ndefault: `b`\n```\n")).toBe("the reader refuses line 1 of its answer's question: `default:` names `b`, and no `option:` line of the block holds that label");
    expect(refused("```aicd\nasks:\ngrounds: None.\n```\n")).toContain("the reader refuses line 2 of its answer's question: `asks:` does not read whole");
  });

  it("are a proofer's only above its record: a record that holds an asks block is one the record's reader refuses", () => {
    const record = roundRecord(HEADING(1), `${HEAD} against main`, [1]);
    const given = { round: 1, workItem: NAME, target: `${HEAD} against main`, earlier: [] };
    expect(roundRecordOf(`${FREE}\n${record}`, given)).toBe(record);
    expect(() => roundRecordOf(`${record}\n${FREE}`, given)).toThrow(/^the reader refuses line 20 of its record: .*`asks: May the pass change the protocol\?` opens no `aicd` block this record holds/u);
  });
});

describe("the record of the calls a role's rule refused", () => {
  const HEAD_LINES = [`# Refused calls: ${NAME}`, "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|"];

  it("opens with a heading and one table, and holds one row for each call: the stage, the role, the tool, what the call does and the rule", () => {
    const text = refusalsText(null, NAME, { kind: "round", round: 2, role: "proofer", calls: [{ tool: "Write", action: "write", rule: "no-write" }, { tool: "Bash", action: "run", rule: "no-command" }] });
    expect(text.split("\n")).toEqual([...HEAD_LINES, "| round 2 | proofer | Write | writes a file | no-write |", "| round 2 | proofer | Bash | runs a command | no-command |", ""]);
  });

  it("adds the rows of a later stage below the ones the file holds, whether or not the file ends with a line end, and names a fix pass, a judgment and a ruling by their rounds", () => {
    const first = refusalsText(null, NAME, { kind: "fix-pass", round: 1, role: "crafter", calls: [{ tool: "Write", action: "write", rule: "outside-worktree" }] });
    const second = refusalsText(first, NAME, { kind: "judgment", round: 2, role: "orchestrator", calls: [{ tool: "WebFetch", action: "other", rule: "other" }, { tool: "Read", action: "read", rule: "other" }] });
    const rows = ["| fix pass 1 | crafter | Write | writes a file | outside-worktree |", "| judgment 2 | orchestrator | WebFetch | something else | other |", "| judgment 2 | orchestrator | Read | reads a file | other |"];
    expect(second.split("\n")).toEqual([...HEAD_LINES, ...rows, ""]);
    expect(refusalsText(first.trimEnd(), NAME, { kind: "judgment", round: 2, role: "orchestrator", calls: [{ tool: "WebFetch", action: "other", rule: "other" }, { tool: "Read", action: "read", rule: "other" }] })).toBe(second);
    expect(refusalsText(second, NAME, { kind: "ruling", round: 2, role: "orchestrator", calls: [{ tool: "Bash", action: "run", rule: "no-command" }] }).split("\n")).toEqual([...HEAD_LINES, ...rows, "| ruling 2 | orchestrator | Bash | runs a command | no-command |", ""]);
  });

  it("names a build stage's row by the phase it builds, `build 2`, and reads that row back as the stage of kind `build` and round 2 (Scope item 1 of #54)", () => {
    const text = refusalsText(null, NAME, { kind: "build", round: 2, role: "crafter", calls: [{ tool: "Write", action: "write", rule: "outside-worktree" }] });
    expect(text.split("\n")).toEqual([...HEAD_LINES, "| build 2 | crafter | Write | writes a file | outside-worktree |", ""]);
    expect(readRefusals(text)).toEqual({ refusals: [{ kind: "build", round: 2, rule: "outside-worktree" }], unread: 0 });
  });

  it("writes a tool's name on one line of one cell, 100 characters of it at most", () => {
    const text = refusalsText(null, NAME, { kind: "round", round: 1, role: "proofer", calls: [{ tool: " mcp|a\nb\t c ", action: "other", rule: "other" }, { tool: "x".repeat(101), action: "other", rule: "other" }] });
    expect(text.split("\n").slice(4)).toEqual(["| round 1 | proofer | mcp/a b c | something else | other |", `| round 1 | proofer | ${"x".repeat(100)} | something else | other |`, ""]);
  });
});

describe("whether a fix pass whose record is committed fails its stage", () => {
  const ASK = { asks: "Which store holds the drafts?", grounds: "Two would do.", options: [], default: null };

  it("fails a pass that leaves findings open and asks nothing, naming each, and goes on where it asks a question or leaves none open", () => {
    expect(passFails([2], [], false)).toBe("it left finding 2 open and raised no question");
    expect(passFails([1, 3], [], false)).toBe("it left findings 1 and 3 open and raised no question");
    expect(passFails([2], [ASK], false)).toBeNull();
    expect(passFails([], [], false)).toBeNull();
    expect(leftOpen([2])).toBe("it left finding 2 open and raised no question");
  });

  it("fails a second pass on one record that leaves findings open whatever it asks, and goes on where it leaves none open", () => {
    expect(passFails([2], [ASK], true)).toBe("it left finding 2 open, as the fix pass before it on this record did");
    expect(passFails([1, 3], [], true)).toBe("it left findings 1 and 3 open, as the fix pass before it on this record did");
    expect(passFails([], [ASK], true)).toBeNull();
    expect(leftOpenAgain([2])).toBe("it left finding 2 open, as the fix pass before it on this record did");
  });
});
