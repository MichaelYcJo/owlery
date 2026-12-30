// layer: logic
// How a step of the path is said to a person (`src/shared/path-words.ts`,
// #724's `frame/design.md` H2): its keyword and its note, which say its kind
// and how it ended with no colour, and its whole line.
import { describe, expect, it } from "vitest";
import type { PathStep, ReviewStep } from "../src/shared/protocol-path";
import { stepWords } from "../src/shared/path-words";
import { LONG_WORK, SHORT_WORK, heldPath } from "./path-records";

const of = { record: "x.md" };
const review = (more: Partial<ReviewStep> = {}): ReviewStep => ({ ...of, kind: "review", number: 7, must: 0, should: 0, fixed: 0, putOff: 0, putOffTo: [], rejected: 0, open: 0, problems: [], returns: [], ...more });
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
  [{ ...of, kind: "fixes", round: 7, fixed: 2, problems: ["a", "b"] }, "Fixes", "2 fixed"],
  [{ ...of, kind: "sent-back", from: "person", count: 1, checks: 0 }, "Sent back", "1 comment"],
  [{ ...of, kind: "sent-back", from: "pull request", count: 2, checks: 2 }, "Sent back", "2 checks"],
  [{ ...of, kind: "sent-back", from: "pull request", count: 3, checks: 1 }, "Sent back", "2 comments, 1 check"],
  [{ ...of, kind: "tests", outcome: "passed", check: null, onBase: false }, "Tests", "passed"],
  [{ ...of, kind: "tests", outcome: "failed", check: null, onBase: false }, "Tests", "failed"],
  [{ ...of, kind: "tests", outcome: "failed", check: "lint", onBase: false }, "Check", "failed"],
  [{ ...of, kind: "tests", outcome: "failed", check: null, onBase: true }, "Tests", "no new failure"],
  [{ ...of, kind: "tests", outcome: "failed", check: "lint", onBase: true }, "Check", "no new failure"],
  [{ ...of, kind: "inspection", outcome: "cleared", says: null }, "Inspection", "cleared"],
  [{ ...of, kind: "inspection", outcome: "withheld", says: "It lacks a case." }, "Inspection", "withheld"],
  [{ ...of, kind: "inspection", outcome: "undecided", says: "Which?" }, "Inspection", "undecided"],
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
    const back = { how: "again", round: 6, number: 1 } as const;
    expect(whole(review())).toBe("Review round 7 found no problem.");
    expect(whole(review({ must: 1, fixed: 1, problems: ["The lists stand still"], returns: [back] }))).toBe("Review round 7 found 1 problem, which must be fixed. It came back from round 6. It was fixed. The problem: “The lists stand still”.");
    const all = review({ must: 2, should: 3, fixed: 2, putOff: 1, putOffTo: ["#2006"], rejected: 1, open: 1, problems: ["a", "b", "c", "d", "e"], returns: [back, { ...back, round: 2 }, { how: "by-fix", round: 6, number: null }] });
    expect(whole(all)).toBe("Review round 7 found 5 problems, 2 of which must be fixed. 2 came back from rounds 2 and 6. 1 came from the fixes of round 6. 2 were fixed. 1 was put off to #2006. 1 was turned down. 1 is still open. The problems: “a”, “b”, “c”, “d”, “e”.");
    expect(whole(review({ putOff: 1, problems: ["a"] }))).toBe("Review round 7 found 1 problem. It was put off. The problem: “a”.");
    expect(whole(review({ must: 2, putOff: 2, putOffTo: ["#1", "#2"], problems: ["a", "b"] }))).toBe("Review round 7 found 2 problems, which must all be fixed. All were put off to #1 and #2. The problems: “a”, “b”.");
  });

  it.each<[PathStep, string]>([
    [{ ...of, kind: "phase", number: 3, says: "The window waits" }, "Phase 3, built: The window waits."],
    [{ ...of, kind: "phase", number: 3, says: null }, "Phase 3, built."],
    [{ ...of, kind: "fixes", round: 7, fixed: 1, problems: ["a"] }, "1 problem of review round 7 was fixed: “a”."],
    [{ ...of, kind: "question", asks: "Show the count?", answer: "On hover", fallback: "Always", others: ["Always", "Never"] }, "A question: Show the count? The answer: On hover. Not taken: “Always”, “Never”."],
    [{ ...of, kind: "question", asks: "Show the count?", answer: null, fallback: "Always", others: [] }, "A question: Show the count? It has no answer yet. The option named for when nobody answers is “Always”."],
    [{ ...of, kind: "sent-back", from: "pull request", count: 3, checks: 1 }, "2 comments and 1 failed check from the pull request were sent back to be answered."],
    [{ ...of, kind: "sent-back", from: "person", count: 1, checks: 0 }, "1 comment from the person was sent back to be answered."],
    [{ ...of, kind: "tests", outcome: "passed", check: null, onBase: false }, "The broad gate, the run of all the tests, passed."],
    [{ ...of, kind: "tests", outcome: "failed", check: null, onBase: true }, "The broad gate, the run of all the tests, failed, only in tests that fail without this work too."],
    [{ ...of, kind: "tests", outcome: "passed", check: "lint", onBase: false }, "The check “lint” passed."],
    [{ ...of, kind: "tests", outcome: "failed", check: "lint", onBase: true }, "The check “lint” failed, only in tests that fail without this work too."],
    [{ ...of, kind: "inspection", outcome: "withheld", says: "It lacks a case" }, "The inspection did not clear the work. It lacks a case."],
    [{ ...of, kind: "inspection", outcome: "undecided", says: "Which of the two?" }, "The inspection could not decide, and asks: Which of the two?"],
    [{ ...of, kind: "plan-changed", round: 3 }, "The plan was changed after review round 3."],
  ])("says what its short words leave out: %j (S36)", (step, line) => {
    expect(whole(step)).toBe(line);
  });

  it("says of a real review what a person asks of it", () => {
    const step = heldPath(LONG_WORK).steps.find((each) => each.kind === "review" && each.number === 7);
    expect(step && whole(step)).toMatch(/^Review round 7 found 1 problem, which must be fixed\. It came from the fixes of round 6\. It was fixed\. The problem: “Owlery holds an answer's route after /u);
  });
});
