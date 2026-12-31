// layer: logic
// How a step of the path is said to a person (`src/shared/path-words.ts`,
// #724's `frame/design.md` H2): its keyword and its note, which say its kind
// and how it ended with no colour, and its whole line.
import { describe, expect, it } from "vitest";
import type { PathReturn, PathStep, ReviewStep } from "../src/shared/protocol-path";
import { stepWords } from "../src/shared/path-words";
import { LONG_WORK, SHORT_WORK, fixesStep, heldPath, reviewStep, sentBackStep, testsStep } from "./path-records";

const of = { record: "x.md" };
const review = (more: Partial<ReviewStep> = {}): ReviewStep => reviewStep(7, more);
/** A link of a problem to a later review that found it again. */
const back = (problem: number, round = 8) => ({ problem, round });
const says = (step: PathStep): [string | undefined, string | null | undefined] => [stepWords(step)?.keyword, stepWords(step)?.note];

/** Each kind of step in each way it can end, with its keyword and its note. */
const KINDS: [PathStep, keyword: string, note: string | null][] = [
  [{ ...of, kind: "route", label: "Whole Owl Chain" }, "Route", "Whole Owl Chain"],
  [{ ...of, kind: "question", asks: "Show the count?", answer: "On hover", fallback: null, others: [] }, "Show the count?", "On hover"],
  [{ ...of, kind: "question", asks: "Show the count?", answer: null, fallback: "Always", others: [] }, "Show the count?", "no answer yet"],
  [{ ...of, kind: "plan", phases: 0 }, "Plan", null],
  [{ ...of, kind: "plan", phases: 1 }, "Plan", "1 phase"],
  [{ ...of, kind: "plan", phases: 4 }, "Plan", "4 phases"],
  [{ ...of, kind: "plan-changed", round: 3 }, "Plan changed", "after review 3"],
  [{ ...of, kind: "plan-changed", round: null }, "Plan changed", null],
  [{ ...of, kind: "phase", number: 3, says: null }, "Phase 3", null],
  [review(), "Review 7", "no problem"],
  [review({ problems: ["a"] }), "Review 7", "1 problem"],
  [review({ problems: ["a", "b"] }), "Review 7", "2 problems"],
  [fixesStep(7, 2), "Fixes", "2 fixed"],
  [fixesStep(7, 1, { cameBack: [back(1), back(1, 9)] }), "Fixes", "1 fixed, came back"],
  [fixesStep(7, 5, { cameBack: [back(1), back(1, 9)] }), "Fixes", "5 fixed, 1 came back"],
  [fixesStep(1, 0, { answers: "tests" }), "Fixes", null],
  [sentBackStep(1), "Sent back", "1 comment"],
  [sentBackStep(2, { checks: 2, open: 1, fixed: 1 }), "Sent back", "2 checks"],
  [sentBackStep(3, { checks: 1 }), "Sent back", "2 comments, 1 check"],
  [sentBackStep(3, { checks: 1, open: 0, fixed: 3 }), "Sent back", "2 comments, 1 check, answered"],
  [testsStep(), "Tests", "passed"],
  [testsStep({ rerun: true, notes: true }), "Tests", "passed on a rerun"],
  [testsStep({ notes: true }), "Tests", "passed, with notes"],
  [testsStep({ ignoredChanged: true, ignoredUnread: true, notes: true }), "Tests", "passed, ignored files changed"],
  [testsStep({ ignoredUnread: true, notes: true, check: "lint" }), "Check", "passed, ignored files not read"],
  [testsStep({ rerun: true, ignoredChanged: true }), "Tests", "passed on a rerun"],
  [testsStep({ outcome: "failed", notes: true }), "Tests", "failed"],
  [testsStep({ outcome: "failed", check: "lint" }), "Check", "failed"],
  [testsStep({ outcome: "failed", onBase: true, notes: true }), "Tests", "no new failure"],
  [testsStep({ outcome: "failed", check: "lint", onBase: true }), "Check", "no new failure"],
  [{ ...of, kind: "inspection", outcome: "cleared", says: null, commit: "1" }, "Inspection", "cleared"],
  [{ ...of, kind: "inspection", outcome: "withheld", says: "It lacks a case.", commit: "1" }, "Inspection", "withheld"],
  [{ ...of, kind: "inspection", outcome: "undecided", says: "Which?", commit: "1" }, "Inspection", "undecided"],
];

describe("the keyword and the note of a step", () => {
  it.each(KINDS)("say the kind and how it ended: %j (S14, S36)", (step, keyword, note) => {
    expect(says(step)).toEqual([keyword, note]);
  });

  it("hold no commit, no address and no word of the method, in each kind and in both works of this repository", () => {
    const steps = [...KINDS.map(([step]) => step), ...[SHORT_WORK, LONG_WORK].map(heldPath).flatMap((path) => [...path.steps, ...path.earlier])];
    for (const step of steps) for (const word of says(step)) expect(word ?? "").not.toMatch(/\b[0-9a-f]{7,}\b|:\/\/|\.md|\b(?:must|should|gate|frame|finding|round|verdict|chain record)\b/iu);
  });

  it("are none for a kind this build does not know", () => {
    expect(stepWords({ ...of, kind: "a later one" } as never)).toBeNull();
  });
});

describe("the whole line of a step", () => {
  const whole = (step: PathStep): string => stepWords(step)?.whole ?? "";

  it("says of a review how many problems must be fixed, where they come from, how each ended and what they were", () => {
    const back = { problem: 1, how: "again", round: 6, number: 1 } as const;
    expect(whole(review())).toBe("Review round 7 found no problem.");
    expect(whole(review({ must: 1, fixed: 1, problems: ["The lists stand still"], returns: [back] }))).toBe("Review round 7 found 1 problem, which must be fixed. It came back from round 6. It was fixed. The problem: “The lists stand still”.");
    const all = review({ must: 2, should: 3, fixed: 2, putOff: 1, putOffTo: ["#2006"], rejected: 1, open: 1, problems: ["a", "b", "c", "d", "e"], returns: [back, { ...back, problem: 2, round: 2 }, { problem: 3, how: "by-fix", round: 6, number: 4 }] });
    expect(whole(all)).toBe("Review round 7 found 5 problems, 2 of which must be fixed. 2 came back from rounds 2 and 6. 1 came from the fixes of round 6. 2 were fixed. 1 was put off to #2006. 1 was turned down. 1 is still open. The problems: “a”, “b”, “c”, “d”, “e”.");
    expect(whole(review({ putOff: 1, problems: ["a"] }))).toBe("Review round 7 found 1 problem. It was put off. The problem: “a”.");
    expect(whole(review({ must: 2, putOff: 2, putOffTo: ["#1", "#2"], problems: ["a", "b"] }))).toBe("Review round 7 found 2 problems, which must all be fixed. All were put off to #1 and #2. The problems: “a”, “b”.");
  });

  it("says a link back to an earlier review by its kind, one of a shared place where no other link of the problem names that review, and one of a kind it does not know as that (S37)", () => {
    const link = (problem: number, how: string, number: number | null = 1, round = 6) => ({ problem, how, round, number }) as PathReturn;
    const says = (all: number, ...returns: PathReturn[]): string => whole(review({ open: all, problems: Array.from({ length: all }, () => "a"), returns })).replace(/^.*? problems?\. | (?:It is|All are) still open\..*$/gu, "");
    expect(says(1, link(1, "by-fix", null))).toBe("It came from a change made after round 6.");
    expect(says(1, link(1, "same-place"))).toBe("It is in the same place as a problem of round 6.");
    expect(says(2, link(1, "same-place"), link(2, "same-place", 1, 4))).toBe("All are in the same place as problems of rounds 4 and 6.");
    expect(says(2, link(1, "again"), link(1, "same-place", 2), link(2, "same-place"))).toBe("1 came back from round 6. 1 is in the same place as a problem of round 6.");
    expect(says(1, link(1, "again"), link(1, "same-place", 2, 4))).toBe("It came back from round 6. It is in the same place as a problem of round 4.");
    expect(says(3, link(1, "a later word"))).toBe("1 goes back to round 6 in a way this version of Owlery does not know.");
    expect(says(3, link(1, "a later word"), link(2, "a later word"), link(2, "same-place"))).toBe("2 go back to round 6 in a way this version of Owlery does not know.");
  });

  it.each<[PathStep, string]>([
    [{ ...of, kind: "phase", number: 3, says: "The window waits" }, "Phase 3, built: The window waits."],
    [{ ...of, kind: "phase", number: 3, says: null }, "Phase 3, built."],
    [fixesStep(7, 1, { problems: ["a"] }), "1 problem of review round 7 was fixed: “a”."],
    [fixesStep(7, 1, { problems: ["a"], cameBack: [back(1), back(1, 9)] }), "1 problem of review round 7 was fixed: “a”. It came back in rounds 8 and 9."],
    [fixesStep(2, 0, { answers: "tests" }), "A failed run was answered with a fix."],
    [fixesStep(2, 2, { answers: "sent-back", problems: ["a", "b"] }), "Of the comments sent back, 2 were fixed: “a”, “b”."],
    [review({ fixed: 1, problems: ["a"], cameBack: [back(1)] }), "Review round 7 found 1 problem. It was fixed. It came back in round 8. The problem: “a”."],
    [{ ...of, kind: "question", asks: "Show the count?", answer: "On hover", fallback: "Always", others: ["Always", "Never"] }, "A question: Show the count? The answer: On hover. Not taken: “Always”, “Never”."],
    [{ ...of, kind: "question", asks: "Show the count?", answer: null, fallback: "Always", others: [] }, "A question: Show the count? It has no answer yet. The option named for when nobody answers is “Always”."],
    [sentBackStep(3, { from: "pull request", checks: 1, open: 1, fixed: 1, putOff: 1, putOffTo: ["#5"] }), "2 comments and 1 failed check from the pull request were sent back to be answered. 1 was fixed. 1 was put off to #5. 1 is still open."],
    [sentBackStep(1), "1 comment from the person was sent back to be answered. It is still open."],
    [testsStep(), "The broad gate, the run of all the tests, passed."],
    [testsStep({ rerun: true, failedIn: 3 }), "The broad gate, the run of all the tests, passed. It failed at first in 3 test files, which passed when they ran again."],
    [testsStep({ rerun: true, failedIn: 1 }), "The broad gate, the run of all the tests, passed. It failed at first in 1 test file, which passed when it ran again."],
    [testsStep({ rerun: true, notes: true }), "The broad gate, the run of all the tests, passed. It failed at first, and passed when it ran again. Its record holds words about the run that Owlery does not read."],
    [testsStep({ ignoredChanged: true }), "The broad gate, the run of all the tests, passed. Files that git ignores changed while an agent worked, so the run may have loaded one that no review saw. Its record says where."],
    [testsStep({ rerun: true, ignoredChanged: true, ignoredUnread: true }), "The broad gate, the run of all the tests, passed. It failed at first, and passed when it ran again. Files that git ignores changed while an agent worked, so the run may have loaded one that no review saw. Its record says where. Owlery did not read those files around all of the work, so others may have changed."],
    [testsStep({ ignoredUnread: true }), "The broad gate, the run of all the tests, passed. Owlery did not read the files that git ignores around all of the work, so some may have changed, and no review saw them."],
    [testsStep({ outcome: "failed", failedIn: 2, answer: "fixed" }), "The broad gate, the run of all the tests, failed in 2 test files. A fix answered it."],
    [testsStep({ outcome: "failed", onBase: true, failedIn: 2 }), "The broad gate, the run of all the tests, failed in 2 test files, only in tests that fail without this work too."],
    [testsStep({ check: "lint" }), "The check “lint” passed."],
    [testsStep({ outcome: "failed", check: "lint", onBase: true }), "The check “lint” failed, only in tests that fail without this work too."],
    [{ ...of, kind: "inspection", outcome: "withheld", says: "it lacks a case", commit: "1" }, "The inspection did not clear the work: it lacks a case."],
    [{ ...of, kind: "inspection", outcome: "withheld", says: null, commit: "1" }, "The inspection did not clear the work."],
    [{ ...of, kind: "inspection", outcome: "withheld", says: `${"word ".repeat(39)}ended here`, commit: "1" }, `The inspection did not clear the work: ${"word ".repeat(39)}ended…`],
    [{ ...of, kind: "inspection", outcome: "withheld", says: `${"word ".repeat(39)}words here`.slice(0, 200), commit: "1" }, `The inspection did not clear the work: ${"word ".repeat(39)}words.`],
    [{ ...of, kind: "inspection", outcome: "withheld", says: `${"word ".repeat(38)}clause, cut in the middle`, commit: "1" }, `The inspection did not clear the work: ${"word ".repeat(38)}clause…`],
    [{ ...of, kind: "inspection", outcome: "undecided", says: "가".repeat(201), commit: "1" }, `The inspection could not decide, and asks: ${"가".repeat(200)}…`],
    [{ ...of, kind: "inspection", outcome: "undecided", says: "Which of the two?", commit: "1" }, "The inspection could not decide, and asks: Which of the two?"],
    [{ ...of, kind: "plan-changed", round: 3 }, "The plan was changed after review round 3."],
    [{ ...of, kind: "plan-changed", round: null }, "The plan was changed, and its record names no review it was changed after."],
  ])("says what its short words leave out: %j (S36, S46)", (step, line) => {
    expect(whole(step)).toBe(line);
  });

  it("says of a real review what a person asks of it", () => {
    const step = heldPath(LONG_WORK).steps.find((each) => each.kind === "review" && each.number === 7);
    expect(step && whole(step)).toMatch(/^Review round 7 found 1 problem, which must be fixed\. It came from the fixes of round 6\. It was fixed\. It came back in round 8\. The problem: “Owlery holds an answer's route after /u);
  });
});
