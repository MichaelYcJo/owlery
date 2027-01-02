// layer: logic
// What each reader of a work item's records gives for a record whose folders
// of the person's machine the rule of `src/daemon/machine-paths.ts` took out
// (#2163, S27): the same place as before, its path from the repository's top,
// the same line, and no line refused. Each case writes the record with a path
// of a made-up worktree or home in every field a reader takes a place or words
// from, and hands the reader the text by the rule. That an inspection binds the
// commit it did is `machine-paths-commit.test.ts`'s, over git.
import { describe, expect, it } from "vitest";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { readClosingMemo } from "../src/daemon/closing-memo";
import { batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import { readDecisionRecord, withAnswer, withDecision, withQuestion, withStep } from "../src/daemon/decision-record-text";
import { failureRecordText, readFailureRecord, withFailureClose } from "../src/daemon/gate-failure-record";
import { gateText, readGate, readInspection } from "../src/daemon/inspection-records";
import { issueRecordText, readIssueRecord } from "../src/daemon/issue-record";
import { respelling } from "../src/daemon/machine-paths";
import { mergeRecordText, readMergeRecord } from "../src/daemon/merge-record";
import { readPhases } from "../src/daemon/plan-record";
import { readRoundRecord } from "../src/daemon/round-record";
import { A, B, HEADING, NAME, NOW } from "./chain-work-item";
import { inspectionWith, roundRecord } from "./chain-roles";

const HOME = "/Users/ada.b";
const WORKTREE = `${HOME}/trees/greet`;
const respell = respelling({ worktree: WORKTREE, main: `${HOME}/code/app`, worktrees: null, run: null, home: HOME, account: null });
/** The file a record names, as a session of the worktree spells it. */
const GREET = `${WORKTREE}/src/greet.ts`;
const block = (...lines: string[]): string => ["```aicd", ...lines, "```", ""].join("\n");

/** What the reader gives for the record by the rule. It fails where the record names no folder, or where the rule leaves one. */
function readBy<T>(record: string, read: (text: string) => T): T {
  expect(record).toContain(HOME);
  const text = respell(record);
  expect(text).not.toContain(HOME);
  expect(text.split("\n").length).toBe(record.split("\n").length);
  return read(text);
}

describe("a record by the rule of the machine's folders gives its reader", () => {
  it("each finding of a round and the places of its close, with their lines", () => {
    const close = block(`verdict: fixed ${A}`, `answer: ${GREET} ends its sentence.`, `location: \`${GREET}:7\``);
    const record = `${roundRecord(HEADING(1), `${A} against main`, [1]).replaceAll("feature.txt:1`", `${GREET}:12-14\``)}${close}`;
    const { findings, refusals } = readBy(record, readRoundRecord);
    expect(refusals).toEqual([]);
    expect(findings[0]).toMatchObject({ places: [{ path: "src/greet.ts", lines: "12-14" }], close: { commit: A, located: ["src/greet.ts"], answer: "src/greet.ts ends its sentence." } });
  });

  it("the person's comment with its path, its span and its words", () => {
    const text = batchRecordText({ workItem: NAME, batch: 1, sent: "2027-01-02", head: A, comments: [{ source: { kind: "branch" }, sides: { from: { commit: A }, to: "worktree" }, path: "src/greet.ts", first: 3, last: 4, side: "new", lines: [{ kind: "added", text: `const home = "${HOME}";` }], text: `As ${HOME}/notes.md says.` }] as never });
    const { comments, refusals } = readBy(text.replace("`src/greet.ts:", `\`${GREET}:`), readBatchRecord);
    expect(refusals).toEqual([]);
    expect(comments[0]).toMatchObject({ path: "src/greet.ts", first: 3, last: 4, side: "new", body: expect.stringContaining("As ~/notes.md says.") as string });
  });

  it("the plan's phases and the closing memo's rows", () => {
    const plan = ["# Plan", "", "## Phases", "", "| Phase | Delivers | Verified by | Status |", "|---|---|---|---|", `| 1 | ${GREET} | \`cd ${WORKTREE} && node --test\` | \`${A.slice(0, 8)}\` |`, `| 2 | ${HOME}/b | | |`, ""].join("\n");
    expect(readBy(plan, readPhases)).toEqual([{ phase: 1, open: false, commit: A.slice(0, 8) }, { phase: 2, open: true, commit: null }]);
    const memo = `# Closing memo: x\n\n${block("unverified: 1", `item: The run of ${GREET}.`, "answerer: the person", "state: closed", `closure: seen in ${HOME}/log`)}`;
    expect(readBy(memo, readClosingMemo)).toMatchObject({ rows: [{ id: 1, item: "The run of src/greet.ts.", closure: "seen in ~/log" }] });
  });

  it("each decision, question and step in its words", () => {
    let record = withDecision("", { kind: "chosen", decided: `Read ${GREET} first.`, grounds: `${HOME}/notes.md says so.`, by: "crafter" });
    record = withQuestion(record, { asks: `May ${GREET} greet twice?`, grounds: `It stands at ${GREET}:3.` });
    record = withAnswer(record, 2, `As ${HOME}/notes.md has it.`);
    record = withStep(record, { does: `Copy ${GREET}.`, how: `\`cp ${GREET} ${HOME}/out\``, grounds: "It leaves the machine.", by: "crafter" });
    const { decisions, questions, steps, refusals } = readBy(record, readDecisionRecord);
    expect(refusals).toEqual([]);
    expect(decisions[0]).toMatchObject({ decided: "Read src/greet.ts first.", grounds: "~/notes.md says so." });
    expect(questions[0]).toMatchObject({ asks: "May src/greet.ts greet twice?", state: { is: "answered", answer: "As ~/notes.md has it." } });
    expect(steps[0]).toMatchObject({ does: "Copy src/greet.ts.", how: "`cp src/greet.ts ~/out`" });
  });

  it("the run of the gate, a check's failure with the cases of its close, and a merge with its account", () => {
    expect(readBy(gateText(null, NAME, { head: A, base: B }, null, `The log is ${HOME}/log.`), readGate)).toMatchObject({ runs: [{ commit: A, base: B }], refusals: [] });
    const failed = withFailureClose(failureRecordText({ workItem: NAME, number: 1, check: "lint", head: A, exit: 1 }), { verdict: "fixed", commit: B, cases: [`${GREET} > greets`], answer: null });
    expect(readBy(failed, readFailureRecord)).toMatchObject({ failure: { number: 1, head: A }, close: { verdict: "fixed", commit: B, cases: ["src/greet.ts > greets"] }, refusals: [] });
    const merge = mergeRecordText({ workItem: NAME, merge: { number: 1, base: "main", commit: A, onto: B, merged: A, paths: ["src/greet.ts"] }, account: { resolved: [{ path: "src/greet.ts", how: `Keeps ${GREET}.` }], cases: [], noCase: `None of ${HOME}.` } });
    expect(readBy(merge, readMergeRecord)).toMatchObject({ merge: { commit: A, paths: ["src/greet.ts"] }, account: { resolved: [{ path: "src/greet.ts", how: "Keeps src/greet.ts." }], noCase: "None of ~." }, refusals: [] });
  });

  it("the verdict of an inspection with the commit it binds, and the issue a work item was picked from", () => {
    const inspection = inspectionWith(null, NAME, 1, `${A} against ${B}`).replace("| `feature.txt:1` | holds |", `| \`${GREET}:1\` | holds |`);
    expect(readBy(inspection, readInspection)).toMatchObject({ verdicts: [{ commit: A, base: B, is: "cleared" }], refusals: [] });
    const issue = issueRecordText({ number: 12, url: "https://github.com/owner/repo/issues/12", title: `A greeting of ${HOME}`, state: "open", labels: [], assignees: [], updatedAt: "", body: `It is in ${GREET}.`, author: null, createdAt: "2026-12-14T10:00:00Z", comments: [] }, NOW);
    expect(readBy(issue, readIssueRecord)).toEqual({ number: 12, title: "A greeting of ~", url: "https://github.com/owner/repo/issues/12" });
  });

  it("each finding a stage met outside its work, at its place", () => {
    const met = block("met: The greeting ends with no full stop.", "costs: misstates", `how: A person reads ${GREET}.`, `where: \`${GREET}:3\``, `shown: run \`cat ${GREET}\``);
    expect(JSON.stringify(readBy(met, (text) => metFindingsOf(text, "crafter")))).toContain("src/greet.ts:3");
  });
});
