// layer: logic
// The path of a work item as its committed records give it
// (`src/daemon/work-path.ts`, #724's `frame/design.md` H1): which steps it
// holds, where each stands, which stand apart since git gives them no place,
// and what a record that does not read leaves out. Each case composes the
// path from texts and a list of commits.
import { describe, expect, it } from "vitest";
import { AGAIN, lineOf as gateLine, since } from "../../../scripts/gate-record.mjs";
import { type NewStageQuestion, withAnswer, withAnsweredQuestion, withBatchQuestion, withDecision, withQuestion, withStageQuestion } from "../src/daemon/decision-record-text";
import { batchRecordText } from "../src/daemon/comment-batch";
import { stageRulingGrounds } from "../src/daemon/chain/stage-rulings";
import { failureRecordText, withFailureClose } from "../src/daemon/gate-failure-record";
import { RAN_IN_WORKTREE, ignoredSays, ranWhere, whereDecision } from "../src/daemon/gate-where";
import { gateText } from "../src/daemon/inspection-records";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { readPath } from "../src/daemon/work-path";
import { everyNode } from "../src/shared/path-short";
import { stepWords } from "../src/shared/path-words";
import type { PathStep } from "../src/shared/protocol-path";
import { withCloses } from "./batch-closes";
import { crafterRouting, gateRecord, linedRecord } from "./chain-roles";
import { HEADING, NAME } from "./chain-work-item";
import { planOf } from "./part-records";
import { LONG_WORK, SHORT_WORK, commit, heldPath, inspectionsOf, lineOf, pathOf, reviewOf, shown } from "./path-records";

const COMMENT = { source: { kind: "branch" }, sides: { from: { commit: commit(1) }, to: { commit: commit(2) } }, path: "a.ts", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "a" }], text: "Say it." } as const;
const PLAN = "frame/plan.md";
const DESIGN = "frame/design.md";
const GATE = "trail/gate.md";
/** The broad gate's record with a run at each commit. */
const gateAt = (...at: string[]): Record<string, string> => ({ [GATE]: gateRecord(NAME, at.map((each) => [each, commit(999)] as const)) });
/** The line of a run of the broad gate at the commit, and of the run of the files that had failed after it. */
const ranAt = (at: string, failed: string[] = []): string => gateLine({ head: at, typecheck: true, files: "every", range: since("origin/main", commit(999)), failed, held: [], load: "" });
const againAt = (at: string, failed: string[] = []): string => gateLine({ head: at, typecheck: false, files: 2, range: AGAIN, failed, held: [], load: "" });
/** A record of a failed run of the broad gate at the commit, closed as given. */
const failureAt = (at: string, close?: Parameters<typeof withFailureClose>[1]): Record<string, string> => {
  const text = failureRecordText({ workItem: NAME, number: 1, check: "broad gate", head: at, exit: 1 });
  return { "trail/gate-failures/failure-1.md": close === undefined ? text : withFailureClose(text, close) };
};
/** Comments sent back at the commit, with the verdict of each, or null while it is open. */
const batchOf = (at: string, ...verdicts: (string | null)[]): Record<string, string> => ({
  "trail/comments/batch-1.md": withCloses(batchRecordText({ workItem: NAME, batch: 1, sent: "2026-12-31", head: at, comments: verdicts.map(() => COMMENT) }), verdicts.map((verdict) => (verdict === null ? null : `verdict: ${verdict}\nanswer: Done.`))),
});
const linesOf = (steps: readonly PathStep[]): (string | undefined)[] => steps.map((step) => stepWords(step)?.whole);
/** A design whose foot says that the frame was changed after each round given. */
const reframed = (...rounds: (number | string)[]): string => `# Design: x\n\nFramed 2026-12-31 by the framer, before the build.\n${rounds.map((round) => `Reframed 2026-12-31 by the framer, after round ${String(round)}.\n`).join("")}`;

describe("the steps of the path", () => {
  it("holds one step for each thing the records say ended, in the order of the commits they name, and names the review a problem came back from (S1)", () => {
    const again = linedRecord(HEADING(2), `${commit(5)} against main`, [1, 2], { lines: { 1: "reopens: round-1#2", 2: "regression: round-1" } });
    const path = pathOf({
      "routing.md": crafterRouting("feat/x"),
      [PLAN]: planOf(`\`${commit(1).slice(0, 9)}\``, `built \`${commit(2)}\``),
      ...reviewOf(1, commit(3), { 1: `fixed ${commit(4).slice(0, 9)}`, 2: `fixed ${commit(5)}` }),
      "trail/rounds/round-2.md": `${again}\n\`\`\`aicd\nverdict: fixed ${commit(6)}\nanswer: Done.\n\`\`\`\n`,
      ...gateAt(commit(7)),
      ...inspectionsOf([commit(7), "cleared"]),
    });
    expect(shown(path.steps)).toEqual(["Route: Review only", "Plan: 2 phases", "Phase 1", "Phase 2", "Review 1: 2 problems", "Fixes: 2 fixed, 1 came back", "Review 2: 2 problems", "Fixes: 1 fixed", "Tests: passed", "Inspection: cleared"]);
    expect(path.steps.find((step) => step.kind === "review" && step.number === 2)).toMatchObject({ returns: [{ problem: 1, how: "again", round: 1, number: 2 }, { problem: 2, how: "by-fix", round: 1, number: null }] });
    expect([path.earlier, path.unplaced, path.unread, path.unverified, path.head]).toEqual([[], [], [], null, commit(20)]);
  });

  it("holds the steps of a merged work item of this repository, none missing and none added (S1)", () => {
    const path = heldPath(SHORT_WORK);
    expect(shown(path.steps)).toEqual(["Route: Whole Owl Chain", "Plan: 1 phase", "Phase 1", "Review 1: 4 problems", "Fixes: 4 fixed", "Review 2: no problem", "Tests: passed on a rerun", "Inspection: cleared"]);
    expect([path.earlier, path.unplaced, path.unread, path.unverified, path.orderInWords]).toEqual([[], [], [], null, 0]);
  });

  it("holds the steps of a work item whose first part merged, that part in its group and the rest in the order of the branch (S1, S3)", () => {
    const path = heldPath(LONG_WORK);
    expect(shown(path.earlier)).toEqual(["Phase 1", "Phase 2", "Review 1: 4 problems", "Review 2: 2 problems", "Review 3: 3 problems", "Review 4: no problem", "Review 5: no problem", "Tests: passed on a rerun", "Tests: passed", "Inspection: cleared"]);
    expect(shown(path.steps).slice(2)).toEqual([
      ...["Phase 3", "Phase 4", "Review 6: 6 problems", "Fixes: 6 fixed", "Review 7: 1 problem", "Fixes: 1 fixed, came back", "Review 8: 1 problem", "Tests: passed", "Inspection: withheld"],
      ...["Review 9: 1 problem", "Tests: passed on a rerun", "Inspection: withheld", "Review 10: 2 problems", "Fixes: 1 fixed", "Review 11: 2 problems", "Fixes: 2 fixed", "Review 12: 1 problem"],
    ]);
    expect([path.unplaced, path.unread, path.unverified]).toEqual([[], [], null]);
    expect(path.order.filter(({ first }) => first === "this").map(({ issue }) => issue)).toEqual([314, 2028, 2048]);
  });

  it("holds the plan and the one built phase alone where no review ran (S2)", () => {
    expect(shown(pathOf({ [PLAN]: planOf(`\`${commit(1)}\``) }).steps)).toEqual(["Plan: 1 phase", "Phase 1"]);
  });

  it("holds no step for work with no record, and the plan for a frame of prose alone", () => {
    expect(pathOf({ "issue.md": "# Issue #1: x\n" }).steps).toEqual([]);
    expect(pathOf({ [DESIGN]: "# Design: x\n" }).steps).toEqual([{ kind: "plan", record: DESIGN, phases: 0 }]);
  });

  it("reads a phase as built at the commit its Status cell names with or without backticks, sets one that says `done` apart, and holds none for an empty cell or a phase handed to an issue (S4)", () => {
    const path = pathOf({ [PLAN]: planOf(commit(1), "done", "", "deferred #7") });
    expect(shown(path.steps)).toEqual(["Plan: 4 phases", "Phase 1"]);
    expect(shown(path.unplaced)).toEqual(["Phase 2"]);
    expect(everyNode(path).at(-1)).toMatchObject({ keyword: "Order unknown", whole: expect.stringMatching(/ Phase 2, built/u) as unknown });
    expect(path.phases.map(({ state }) => state)).toEqual(["built", "built", "open", "deferred"]);
  });

  it("names the record a phase left where it left one, and the plan otherwise", () => {
    const path = pathOf({ [PLAN]: planOf(commit(1), commit(2)), "trail/phases/phase-2.md": undefined });
    expect(path.steps.slice(1).map(({ record }) => record)).toEqual([PLAN, "trail/phases/phase-2.md"]);
  });

  it("draws no review the records lack (S6)", () => {
    expect(shown(pathOf({ ...reviewOf(1, commit(1)), ...reviewOf(4, commit(3)), ...reviewOf(2, commit(2)) }).steps)).toEqual(["Review 1: no problem", "Review 2: no problem", "Review 4: no problem"]);
  });

  it("counts a review's problems by how grave they are and how each ended, with where one was put off to", () => {
    const text = reviewOf(1, commit(1), { 1: `fixed ${commit(2)}`, 2: "deferred #2006", 3: "rejected", 4: null })["trail/rounds/round-1.md"]!;
    const should = text.replace("severity: must\nlocation: `feature.txt:2`", "severity: should\nlocation: `feature.txt:2`");
    expect(pathOf({ "trail/rounds/round-1.md": should }).steps[0]).toMatchObject({ must: 3, should: 1, fixed: 1, putOff: 1, putOffTo: ["#2006"], rejected: 1, open: 1 });
  });

  it("says how many comments came back, how many of them are failed checks, and whether the person or the pull request sent them", () => {
    const sent = (batch: number, comments: Parameters<typeof batchRecordText>[0]["comments"]): string => batchRecordText({ workItem: NAME, batch, sent: "2026-12-31", head: commit(batch), comments });
    const path = pathOf({
      "trail/comments/batch-1.md": sent(1, [COMMENT]),
      "trail/comments/batch-2.md": sent(2, [{ check: { name: "records", head: commit(2), link: null } }]),
    });
    expect(path.steps.map((step) => step.kind === "sent-back" && [step.from, step.count, step.checks])).toEqual([["person", 1, 0], ["pull request", 1, 1]]);
  });

  it("tells a run of the broad gate from another check's, and says a run that failed on the base branch too", () => {
    const gate = `${gateRecord(NAME, [[commit(3), commit(999)]])}\n\`\`\`aicd\nrun: ${commit(4)} against ${commit(999)}\non-base: \`test/a.test.ts\`\n\`\`\`\n\n\`\`\`aicd\nrun: ${commit(5)} against ${commit(999)}\ncheck: lint\n\`\`\`\n`;
    const path = pathOf({ [GATE]: gate, ...failureAt(commit(3)) });
    expect(path.steps.map((step) => step.kind === "tests" && [step.outcome, step.check, step.onBase])).toEqual([["failed", null, false], ["passed", null, false], ["failed", null, true], ["passed", "lint", false]]);
  });
});

describe("the order of the steps", () => {
  it("puts the phase, the fixes, the review, the tests, the inspection and the comments sent back in that order at one commit", () => {
    const at = commit(5);
    const batch = batchRecordText({ workItem: NAME, batch: 1, sent: "2026-12-31", head: at, comments: [COMMENT] });
    const path = pathOf({ "trail/comments/batch-1.md": batch, ...inspectionsOf([at, "cleared"]), ...gateAt(at), ...reviewOf(2, at), ...reviewOf(1, commit(2), { 1: `fixed ${at}` }), [PLAN]: planOf(at) });
    expect(shown(path.steps)).toEqual(["Plan: 1 phase", "Review 1: 1 problem", "Phase 1", "Fixes: 1 fixed", "Review 2: no problem", "Tests: passed", "Inspection: cleared", "Sent back: 1 comment"]);
  });

  it("puts fixes at the newest of their commits, whatever the order they are named in", () => {
    const path = pathOf({ ...reviewOf(1, commit(1), { 1: `fixed ${commit(6)}`, 2: `fixed ${commit(3)}` }), ...gateAt(commit(4)) });
    expect(shown(path.steps)).toEqual(["Review 1: 2 problems", "Tests: passed", "Fixes: 2 fixed"]);
  });

  it("puts fixes right after their review where the review had read the commit that closes its problem", () => {
    for (const closedBy of [commit(2), commit(5)]) {
      const path = pathOf({ ...reviewOf(1, commit(5), { 1: `fixed ${closedBy}` }), ...gateAt(commit(5)), [PLAN]: planOf(commit(3)) });
      expect(shown(path.steps)).toEqual(["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Fixes: 1 fixed", "Tests: passed"]);
    }
  });

  it("puts a changed plan after the fixes of its review, after the review where it has none, and apart where the record names no review", () => {
    const path = pathOf({ [DESIGN]: reframed(1, 2, "the last"), ...reviewOf(1, commit(1), { 1: `fixed ${commit(2)}` }), ...reviewOf(2, commit(3), { 1: null }), ...gateAt(commit(4)) });
    expect(shown(path.steps)).toEqual(["Plan", "Review 1: 1 problem", "Fixes: 1 fixed", "Plan changed: after review 1", "Review 2: 1 problem", "Plan changed: after review 2", "Tests: passed"]);
    expect(path.unplaced).toEqual([{ kind: "plan-changed", record: DESIGN, round: null }]);
  });

  it("puts a phase at the commit that built it and not at a later fix its cell names too, and at the latest where each of them closes a problem (S45)", () => {
    const of = (cell: string, ...fixed: string[]) => shown(pathOf({ [PLAN]: planOf(cell), ...reviewOf(1, commit(3), Object.fromEntries(fixed.map((at, index) => [index + 1, `fixed ${at}`]))) }).steps);
    expect(of(`built \`${commit(1)}\`, fixed \`${commit(4)}\``, commit(4))).toEqual(["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Fixes: 1 fixed"]);
    expect(of(`${commit(4)} ${commit(5)}`, commit(4), commit(5))).toEqual(["Plan: 1 phase", "Review 1: 2 problems", "Phase 1", "Fixes: 2 fixed"]);
  });

  it("puts a step at no commit of a name two of them open with", () => {
    const line = [`${"a".repeat(7)}1${"0".repeat(32)}`, `${"a".repeat(7)}2${"0".repeat(32)}`];
    expect(shown(pathOf({ [PLAN]: planOf("a".repeat(7), "a".repeat(7) + "2") }, {}, line).unplaced)).toEqual(["Phase 1"]);
  });
});

describe("the links of a problem", () => {
  const second = linedRecord(HEADING(3), `${commit(5)} against main`, [1, 2, 3, 4, 5], {
    lines: { 1: "reopens: round-1#2\nrecurs: round-1#2", 2: "regression: round-1#1", 3: "regression: round-2", 4: "recurs: round-1#1", 5: "regression: round-2\nrecurs: round-1#2" },
  });

  it("are held one by one with their problem, and said once for each review a problem goes back to (S37)", () => {
    const [step] = pathOf({ "trail/rounds/round-3.md": second }).steps;
    expect(step).toMatchObject({
      returns: [
        ...[{ problem: 1, how: "again", round: 1, number: 2 }, { problem: 1, how: "same-place", round: 1, number: 2 }, { problem: 2, how: "by-fix", round: 1, number: 1 }, { problem: 3, how: "by-fix", round: 2, number: null }],
        ...[{ problem: 4, how: "same-place", round: 1, number: 1 }, { problem: 5, how: "by-fix", round: 2, number: null }, { problem: 5, how: "same-place", round: 1, number: 2 }],
      ],
    });
    expect(linesOf([step!])[0]).toMatch(/^Review round 3 found 5 problems, which must all be fixed\. 1 came back from round 1\. 1 came from the fixes of round 1\. 2 came from a change made after round 2\. 2 are in the same place as problems of round 1\. All are still open\./u);
  });

  it("are the ones the records of a real work item give, each review's own (S37)", () => {
    const links = heldPath(LONG_WORK).steps.flatMap((step) => (step.kind === "review" ? step.returns.map(({ how, round, number, problem }) => `${String(step.number)}#${String(problem)} ${how} ${String(round)}#${String(number)}`) : []));
    expect(links).toEqual(["6#1 same-place 2#2", "7#1 by-fix 6#4", "7#1 same-place 6#4", "8#1 again 7#1", "8#1 same-place 7#1", "11#1 same-place 10#1", "11#2 by-fix 9#null", "12#1 by-fix 11#1", "12#1 same-place 11#2"]);
  });

  it("say on the earlier review and on its fixes that a problem came back, and on the review alone where it was turned down (S38)", () => {
    const one = reviewOf(1, commit(1), { 1: `fixed ${commit(2)}`, 2: `fixed ${commit(2)}`, 3: "rejected" });
    const back = (...lines: string[]) => ({ ...one, "trail/rounds/round-2.md": linedRecord(HEADING(2), `${commit(3)} against main`, lines.map((_, at) => at + 1), { lines: Object.fromEntries(lines.map((line, at) => [at + 1, line])) }) });
    const of = (...lines: string[]) => pathOf(back(...lines)).steps.slice(0, 2);
    expect(shown(of("reopens: round-1#1"))).toEqual(["Review 1: 3 problems", "Fixes: 2 fixed, 1 came back"]);
    expect(linesOf(of("reopens: round-1#1"))).toEqual([expect.stringContaining(" 1 was turned down. 1 came back in round 2. The problems:"), expect.stringMatching(/ were fixed: .* 1 came back in round 2\.$/u)]);
    expect(shown(of("reopens: round-1#1", "reopens: round-1#1", "reopens: round-1#2"))).toEqual(["Review 1: 3 problems", "Fixes: 2 fixed, came back"]);
    expect(shown(of("reopens: round-1#3"))).toEqual(["Review 1: 3 problems", "Fixes: 2 fixed"]);
    expect(linesOf(of("reopens: round-1#3"))).toEqual([expect.stringContaining(" 1 came back in round 2."), expect.not.stringContaining("came back")]);
    // A record that names a review of the same number or a later one tells of no problem that came back.
    expect(shown(of("reopens: round-2#1", "reopens: round-2#1"))).toEqual(["Review 1: 3 problems", "Fixes: 2 fixed"]);
    expect(pathOf(back("reopens: round-2#1")).steps.map((step) => step.kind === "review" && step.cameBack)).toEqual([[], false, []]);
  });
});

describe("a passed run of the tests", () => {
  it("says what the paragraph of where it ran names, as Owlery's gate writes both, and the decision in its words gives no step", () => {
    const line = ranWhere(ignoredSays({ folders: [{ folder: "dist/", counts: { new: 40, changed: 0, gone: 0 }, paths: null }], unread: ["The build of phase 1"], read: true }, `/work/${NAME}`));
    const of = (where: string) => gateText(null, NAME, { head: commit(3), base: commit(999) }, null, null, null, where);
    const path = pathOf({ [GATE]: of(line), [RECORD_FILE]: withDecision("", whereDecision(line, "owlery")!) });
    expect(path.steps).toEqual([{ kind: "tests", record: GATE, outcome: "passed", check: null, onBase: false, rerun: false, failedIn: null, answer: null, notes: false, ignoredChanged: true, ignoredUnread: true, commit: commit(3) }]);
    expect([path.unread, pathOf({ [GATE]: of(RAN_IN_WORKTREE) }).steps[0]]).toMatchObject([[], { notes: false, ignoredChanged: false, ignoredUnread: false }]);
  });
});

describe("a failed run of the tests", () => {
  const closed = (close?: Parameters<typeof withFailureClose>[1]) => pathOf({ ...failureAt(commit(2), close), ...gateAt(commit(5)) }).steps;

  it("is followed at the fix's commit by the fixes that answered it, and says how it was answered (S39)", () => {
    const steps = closed({ verdict: "fixed", commit: commit(4), cases: ["a > b", "c"], answer: null });
    expect(shown(steps)).toEqual(["Tests: failed", "Fixes: 2 fixed", "Tests: passed"]);
    expect(steps[1]).toMatchObject({ answers: "tests", number: 1, commits: [commit(4)], record: "trail/gate-failures/failure-1.md" });
    expect(linesOf(steps).slice(0, 2)).toEqual(["The broad gate, the run of all the tests, failed. A fix answered it.", "2 cases of a failed run were fixed: “a > b”, “c”."]);
    expect(linesOf(closed({ verdict: "rejected", answer: "It is the machine's." }))).toEqual(["The broad gate, the run of all the tests, failed. The answer to it made no change of the work.", expect.any(String)]);
    expect(linesOf(closed())).toEqual(["The broad gate, the run of all the tests, failed. Nothing has answered it yet.", expect.any(String)]);
  });

  it("is one step where the gate's lines tell of it too, with the count of the files they name (S41)", () => {
    const path = pathOf({ ...failureAt(commit(2)), [GATE]: `# Broad gate: x\n\n${ranAt(commit(2), ["a", "b"])}\n\n${ranAt(commit(3), ["a"])}\n` });
    expect(path.steps.map((step) => step.kind === "tests" && [step.record, step.failedIn, step.answer])).toEqual([["trail/gate-failures/failure-1.md", 2, "open"], [GATE, 1, null]]);
    const twice = pathOf({ ...failureAt(commit(2)), [GATE]: `# Broad gate: x\n\n${ranAt(commit(2), ["a"])}\n\n${ranAt(commit(2), ["a"])}\n` });
    expect(twice.steps.map(({ record }) => record)).toEqual(["trail/gate-failures/failure-1.md", GATE]);
    const lint = pathOf({ "trail/gate-failures/failure-1.md": failureRecordText({ workItem: NAME, number: 1, check: "lint", head: commit(2), exit: 1 }), [GATE]: `# Broad gate: x\n\n${ranAt(commit(2), ["a"])}\n` });
    expect(shown(lint.steps)).toEqual(["Check: failed", "Tests: failed"]);
    expect([path.unread, linesOf(path.steps)[1]]).toEqual([[], "The broad gate, the run of all the tests, failed in 1 test file. Its record does not say what was done about it."]);
  });

  it("told by the gate's lines stands at its commit, before a run that passed there (S41)", () => {
    const [failed, block] = [`${ranAt(commit(3), ["a"])}\n\n${againAt(commit(3), ["a"])}`, (at: string) => `\`\`\`aicd\nrun: ${at} against ${commit(999)}\n\`\`\`\n`];
    const of = (...parts: string[]) => pathOf({ [GATE]: `# Broad gate: x\n\n${parts.join("\n\n")}`, ...reviewOf(1, commit(4)) });
    expect(shown(of(failed, ranAt(commit(5)), block(commit(5))).steps)).toEqual(["Tests: failed", "Review 1: no problem", "Tests: passed"]);
    expect(shown(of(failed, block(commit(3))).steps)).toEqual(["Tests: failed", "Tests: passed", "Review 1: no problem"]);
    expect([shown(of(failed).steps), of(failed).unread]).toEqual([["Tests: failed", "Review 1: no problem"], []]);
    expect([shown(of(ranAt(commit(3))).steps), of(ranAt(commit(3))).unread]).toEqual([["Review 1: no problem"], [GATE]]);
    expect(linesOf(of(ranAt(commit(3), ["a", "b"]), againAt(commit(3)), block(commit(3))).steps)[0]).toBe("The broad gate, the run of all the tests, passed. It failed at first in 2 test files, which passed when they ran again.");
    expect(shown(of("It hung once.", block(commit(3))).steps)[0]).toBe("Tests: passed, with notes");
  });

  it("names the commit it ran on, as each run of a passed gate and each inspection does, whichever record tells of it", () => {
    const path = pathOf({ ...failureAt(commit(2)), [GATE]: `# Broad gate: x\n\n${ranAt(commit(3), ["a"])}\n\n\`\`\`aicd\nrun: ${commit(5)} against ${commit(999)}\n\`\`\`\n`, ...inspectionsOf([commit(5), "withheld reason: No."], [commit(7), "cleared"]) });
    expect(path.steps.map((step) => "commit" in step && [step.kind, step.commit])).toEqual([["tests", commit(2)], ["tests", commit(3).slice(0, 12)], ["tests", commit(5)], ["inspection", commit(5)], ["inspection", commit(7)]]);
  });

  it("told by lines alone belongs to the part that merged where the base's record tells of it too", () => {
    const records = { [GATE]: `# Broad gate: x\n\n${ranAt(commit(900), ["a"])}\n` };
    expect([shown(pathOf(records, records).earlier), shown(pathOf(records).unplaced)]).toEqual([["Tests: failed"], ["Tests: failed"]]);
    // A run that passed at the same commit is another run.
    const passed = { [GATE]: `\`\`\`aicd\nrun: ${commit(900).slice(0, 12)} against ${commit(999)}\n\`\`\`\n` };
    expect(shown(pathOf(records, passed).unplaced)).toEqual(["Tests: failed"]);
  });
});

describe("comments sent back", () => {
  it("count how each was answered, and are followed by the fixes at their commit (S40)", () => {
    const answered = pathOf({ ...batchOf(commit(2), `fixed ${commit(4)}`, "rejected"), ...reviewOf(1, commit(3)) }).steps;
    expect(shown(answered)).toEqual(["Sent back: 2 comments, answered", "Review 1: no problem", "Fixes: 1 fixed"]);
    expect(linesOf(answered)[0]).toBe("2 comments from the person were sent back to be answered. 1 was fixed. 1 was turned down.");
    expect(answered[2]).toMatchObject({ answers: "sent-back", number: 1, commits: [commit(4)] });
    expect(shown(pathOf(batchOf(commit(2), `fixed ${commit(4)}`, null)).steps)).toEqual(["Sent back: 2 comments", "Fixes: 1 fixed"]);
  });

  it("stand in the part that merged with no step of their own fixes", () => {
    const records = batchOf(commit(900), `fixed ${commit(901)}`);
    expect(shown(pathOf(records, records).earlier)).toEqual(["Sent back: 1 comment, answered"]);
  });
});

describe("a step whose commit the branch does not hold", () => {
  const gone = commit(900);
  const records = { [PLAN]: planOf(gone, commit(2)), ...reviewOf(1, gone, { 1: `fixed ${commit(901)}` }), ...gateAt(gone), ...inspectionsOf([gone, "cleared"]) };

  it("belongs to the part that merged where the base's record says the same, in the order of the kinds, with the fixes counted by their review (S3)", () => {
    const path = pathOf({ ...records, ...reviewOf(2, commit(3)) }, records);
    expect(shown(path.earlier)).toEqual(["Phase 1", "Review 1: 1 problem", "Tests: passed", "Inspection: cleared"]);
    expect(shown(path.steps)).toEqual(["Plan: 2 phases", "Phase 2", "Review 2: no problem"]);
    expect(path.unplaced).toEqual([]);
  });

  it("stands apart where the base holds no such record or one that says another thing (S5)", () => {
    const all = ["Phase 1", "Review 1: 1 problem", "Fixes: 1 fixed", "Tests: passed", "Inspection: cleared"];
    expect([shown(pathOf(records).unplaced), pathOf(records).earlier]).toEqual([all, []]);
    const other = { [PLAN]: planOf(commit(902)), ...reviewOf(1, commit(902)), ...gateAt(commit(902)), ...inspectionsOf([gone, "withheld reason: No."]) };
    expect(shown(pathOf(records, other).unplaced)).toEqual(all);
  });

  it("asks the base for the records of those steps and of fixes on the line, for the plan where a phase is one of them, and for none where each step has its place", () => {
    const read = (given: Record<string, string>): string[] => readPath({ head: commit(1), line: lineOf(5), texts: new Map(Object.entries({ ...given, "trail/phases/phase-1.md": undefined })) }).ofBase;
    expect(read(records).sort()).toEqual([PLAN, GATE, "inspection.md", "trail/rounds/round-1.md"].sort());
    expect(read({ ...inspectionsOf([gone, "cleared"]), ...reviewOf(1, commit(2), { 1: `fixed ${commit(3)}` }), ...reviewOf(2, commit(4)) }).sort()).toEqual(["inspection.md", "trail/rounds/round-1.md"]);
    expect(read({ [PLAN]: planOf(commit(1), "done"), ...reviewOf(1, commit(2), { 1: `fixed ${commit(3)}` }) })).toEqual([]);
  });
});

describe("a record that does not read", () => {
  it.each([
    ["trail/rounds/round-1.md", (text: string) => text.replace("severity: must", "gravity: must"), ["Plan: 1 phase", "Phase 1", "Tests: passed", "Inspection: cleared"]],
    ["inspection.md", (text: string) => text.replace("Verdict: cleared", "Verdict: fine"), ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Tests: passed"]],
    [GATE, () => null, ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Inspection: cleared"]],
    [GATE, () => "", ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Inspection: cleared"]],
    [GATE, () => "# Broad gate: x\n\nThe run failed.\n", ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Inspection: cleared"]],
    ["inspection.md", () => "", ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Tests: passed"]],
    ["inspection.md", () => "# Inspection: x\n\nWithheld.\n", ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Tests: passed"]],
  ])("gives no step and is named, and every other step stands: %s (S7)", (record, broken, steps) => {
    const records: Record<string, string | null> = { [PLAN]: planOf(commit(1)), ...reviewOf(1, commit(2), { 1: null }), ...gateAt(commit(3)), ...inspectionsOf([commit(3), "cleared"]) };
    const path = pathOf({ ...records, [record]: broken(records[record] ?? "") });
    expect([shown(path.steps), path.unread]).toEqual([steps, [record]]);
  });

  it("is named by its path where a numbered folder holds it under a name of no form (S7)", () => {
    const odd = { "trail/rounds/review-2.md": undefined, "trail/comments/round-1.md": undefined, "trail/gate-failures/notes.txt": undefined };
    const path = pathOf({ ...reviewOf(1, commit(2)), ...odd, "trail/phases/notes.md": undefined });
    expect([shown(path.steps), path.unread]).toEqual([["Review 1: no problem"], Object.keys(odd).sort()]);
  });

  it("gives its runs and is named where a gate record holds words below the last of them", () => {
    const path = pathOf({ [GATE]: `${gateAt(commit(3))[GATE]!}\nThe next run hung.\n` });
    expect([shown(path.steps), path.unread]).toEqual([["Tests: passed"], [GATE]]);
  });

  it("gives the phases of a plan that read, and names the plan, where a Phase cell holds no number", () => {
    const path = pathOf({ [PLAN]: planOf(commit(1), commit(2)).replace("| 2 |", "| two |") });
    expect([shown(path.steps), path.unread]).toEqual([["Plan: 1 phase", "Phase 1"], [PLAN]]);
  });
});

describe("a question on the path", () => {
  const OPTIONS = [{ label: "On hover", implies: "It hides." }, { label: "Always", implies: "It stands." }];
  const TABLE = (...rows: string[]): string => ["# Questions", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", ...rows, ""].join("\n");
  const row = (summary: string, status: string, who = "a person", number = "Q1", words = "Whole words of it"): string => `| ${number} | ${summary} | ${words} | ${who} | **On hover**: hides. **Always**: stands. | **Always**: as today. | ${status} |`;

  it("stands before the plan where it was asked at the outset, after it where the framer left it, and apart where the work was parked with it", () => {
    const asked = withBatchQuestion(withBatchQuestion("", { asks: "Show the count?", grounds: "It is new.", options: OPTIONS, default: "Always" }), { asks: "Which colour?", grounds: "The frame.", by: "framer" });
    const text = withQuestion(withAnswer(asked, 1, "On hover"), { asks: "Go on?", grounds: "It stopped." });
    const path = pathOf({ "decisions.md": text, [PLAN]: planOf("") });
    expect(path.steps).toEqual([
      { kind: "question", record: "decisions.md", asks: "Show the count?", answer: "On hover", fallback: "Always", others: ["Always"] },
      { kind: "plan", record: PLAN, phases: 1 },
      { kind: "question", record: "decisions.md", asks: "Which colour?", answer: null, fallback: null, others: [] },
    ]);
    expect(shown(path.unplaced)).toEqual(["Go on?: no answer yet"]);
  });

  it("is read from the frame's table with the person's answer, but for one another party answers and one the record of decisions holds", () => {
    const rows = [row("Show the count?", "answered 2026-12-31 by the owner: **On hover**"), row("Which face?", "open"), row("How long?", "open", "a measurement"), row("Held already?", "open"), row("In short", "open", "a person", "Q1", "Held already?")];
    const path = pathOf({ "frame/questions.md": TABLE(...rows), "decisions.md": withBatchQuestion("", { asks: "Held already?", grounds: "x", by: "framer" }), [PLAN]: planOf("") }, {}, lineOf(20), { Q1: commit(1) });
    expect(shown(path.steps)).toEqual(["Plan: 1 phase", "Held already?: no answer yet", "Show the count?: On hover", "Which face?: no answer yet"]);
    expect(path.steps[2]).toMatchObject({ record: "frame/questions.md", fallback: "Always", others: ["Always"] });
  });

  it("gives no open row of the table where the record of decisions does not read, since the answer may stand there", () => {
    const path = pathOf({ "frame/questions.md": TABLE(row("Which face?", "open"), row("Show it?", "answered 2026-12-31 by the owner: **Always**")), "decisions.md": "```aicd\nquestion: one\n```\n" });
    expect([shown(path.earlier), path.unread]).toEqual([["Show it?: Always"], ["decisions.md"]]);
  });

  it("of the frame's table stands before every other step of the commit that added its row, with the part that merged where none did, and apart where its row has no number", () => {
    const rows = [row("One?", "open", "a person", "Q1"), row("Two?", "open", "a person", "Q2"), row("Three?", "open", "a person", "Q3"), row("Four?", "open", "a person", "")];
    const path = pathOf({ "frame/questions.md": TABLE(...rows), [PLAN]: planOf(commit(2), commit(4)), ...reviewOf(1, commit(3)) }, {}, lineOf(20), { Q1: commit(1), Q2: commit(4), Q3: commit(900) });
    expect(shown(path.steps)).toEqual(["Plan: 2 phases", "One?: no answer yet", "Phase 1", "Review 1: no problem", "Two?: no answer yet", "Phase 2"]);
    expect([shown(path.earlier), shown(path.unplaced)]).toEqual([["Three?: no answer yet"], ["Four?: no answer yet"]]);
    // A table with no such column names no row, whatever its first cell holds.
    const unnamed = TABLE(row("One?", "open", "a person", "Q1")).replace("| # |", "| Name |");
    expect(shown(pathOf({ "frame/questions.md": unnamed }, {}, lineOf(20), { Q1: commit(1) }).unplaced)).toEqual(["One?: no answer yet"]);
  });

  it("names no option as passed over where the answer neither is nor opens with one, and has no answer while its status opens with open in any letters (S46)", () => {
    const of = (status: string) => pathOf({ "frame/questions.md": TABLE(row("Show it?", status)) }, {}, lineOf(20), { Q1: commit(1) }).steps[0];
    expect(of("answered 2026-12-31 by the owner: option 1")).toMatchObject({ answer: "option 1", others: [] });
    expect(of("answered 2026-12-31 by the owner: Always, from now on")).toMatchObject({ answer: "Always, from now on", others: ["On hover"] });
    for (const status of ["open, the default stands", "Open", ""]) expect(of(status)).toMatchObject({ answer: null, others: [] });
    expect(of("Opened wide")).toMatchObject({ answer: "Opened wide" });
  });

  it("of a stage stands after the step it was asked at, with its ruling as its answer, and apart where that step is not on the path", () => {
    const ask = (asks: string, at: NewStageQuestion["at"]): NewStageQuestion => ({ asks, grounds: "x", by: "crafter", at, options: OPTIONS, default: null });
    let text = [ask("At the build?", { stage: "build", number: 1 }), ask("At the review?", { stage: "round", number: 1 }), ask("At the fixes?", { stage: "fix-pass", number: 1 }), ask("Nowhere?", { stage: "round", number: 7 })].reduce(withStageQuestion, "");
    text = withDecision(text, { kind: "chosen", decided: "Always: the frame names it.", grounds: stageRulingGrounds(1, "x"), by: "orchestrator" });
    text = withDecision(text, { kind: "chosen", decided: "Neither of the two.", grounds: stageRulingGrounds(2, "x"), by: "orchestrator" });
    // The person's answer to a stage's question is written as a question of its own, which is no second one.
    text = withAnsweredQuestion(text, { asks: "At the fixes?", grounds: stageRulingGrounds(3, "the crafter asked it.") }, "On hover");
    const path = pathOf({ "decisions.md": text, [PLAN]: planOf(commit(1)), ...reviewOf(1, commit(2), { 1: `fixed ${commit(3)}` }) });
    expect(shown(path.steps)).toEqual(["Plan: 1 phase", "Phase 1", "At the build?: Always", "Review 1: 1 problem", "At the review?: Neither of the two.", "Fixes: 1 fixed", "At the fixes?: On hover"]);
    expect(path.steps.flatMap((step) => (step.kind === "question" ? [step.others] : []))).toEqual([["On hover"], [], ["Always"]]);
    expect(shown(path.unplaced)).toEqual(["Nowhere?: no answer yet"]);
  });
});

describe("the newest fixes nobody read (S20)", () => {
  const of = (answers: string, number = 1) => ({ answers, number });
  const fixed = reviewOf(1, commit(1), { 1: `fixed ${commit(4)}` });
  it.each([
    ["names it where no later review and no cleared inspection stands at the fixes or after them", { ...fixed, ...inspectionsOf([commit(2), "cleared"]) }, of("review")],
    ["names none once a later review read them", { ...fixed, ...reviewOf(2, commit(4)) }, null],
    ["names it still where a later review stands before them", { ...fixed, ...reviewOf(2, commit(3)) }, of("review")],
    ["names none once an inspection cleared them", { ...fixed, ...inspectionsOf([commit(5), "cleared"]) }, null],
    ["names it still where the inspection withheld", { ...fixed, ...inspectionsOf([commit(5), "withheld reason: No."]) }, of("review")],
    ["names none where a later review has no place, since it may have read them", { ...fixed, ...reviewOf(2, commit(900)) }, null],
    ["names none where no problem was fixed", reviewOf(1, commit(1), { 1: "rejected" }), null],
    ["names those of a failed run, though the review before them has its own read", { ...reviewOf(1, commit(1)), ...failureAt(commit(2), { verdict: "fixed", commit: commit(3), cases: ["a"], answer: null }) }, of("tests")],
    ["names those that stand at the commit their own review read, which did not read them", reviewOf(1, commit(3), { 1: `fixed ${commit(3)}` }), of("review")],
    ["names none of a failed run once a review of any number stands after them", { ...reviewOf(1, commit(4)), ...failureAt(commit(2), { verdict: "fixed", commit: commit(3), cases: ["a"], answer: null }) }, null],
    ["names those of comments sent back, the newest of all", { ...fixed, ...batchOf(commit(5), `fixed ${commit(6)}`) }, of("sent-back")],
  ])("%s", (_, records, says) => {
    expect(pathOf(records).unverified).toEqual(says);
  });

  describe("beside a part that merged before", () => {
    const cleared = inspectionsOf([commit(900), "cleared"]);
    const failed = failureAt(commit(2), { verdict: "fixed", commit: commit(3), cases: ["a"], answer: null });
    it.each([
      ["names it where the base's record of its review closes no problem by it, so the part did not hold it", { ...fixed, ...cleared }, cleared, of("review")],
      ["names it where the base's record closes the problem by another commit, so the part did not hold it", { ...fixed, ...cleared }, { ...cleared, ...reviewOf(1, commit(1), { 1: `fixed ${commit(901)}` }) }, of("review")],
      ["names it after the part's reviews, which are of a lower number", { ...reviewOf(2, commit(1), { 1: `fixed ${commit(4)}` }), ...reviewOf(1, commit(900)) }, reviewOf(1, commit(900)), of("review", 2)],
      ["names none where the part holds a review of a higher number, which stands after it", { ...fixed, ...reviewOf(2, commit(900)) }, reviewOf(2, commit(900)), null],
      ["names none where the part held it and was cleared", { ...fixed, ...cleared }, { ...fixed, ...cleared }, null],
      ["names none where the base's record of its review does not read", { ...fixed, ...cleared }, { ...cleared, "trail/rounds/round-1.md": "x" }, null],
      ["names those of a failed run that the part did not hold, whatever the number of its review", { ...failed, ...reviewOf(5, commit(900)) }, reviewOf(5, commit(900)), of("tests")],
      ["names none of a failed run that the part held beside a review, since no record says which came first", { ...failed, ...reviewOf(5, commit(900)) }, { ...failed, ...reviewOf(5, commit(900)) }, null],
    ])("%s", (_, records, onBase, says) => {
      const path = pathOf(records, onBase);
      expect([path.earlier.length, path.unplaced, path.unverified]).toEqual([1, [], says]);
    });
  });

  it("names none where an inspection has no known order, since it may have cleared them", () => {
    expect(pathOf({ ...fixed, ...inspectionsOf([commit(900), "cleared"]) }).unverified).toBeNull();
  });
});
