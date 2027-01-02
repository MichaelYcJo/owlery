// layer: logic
// The nodes the path is drawn as (`src/shared/path-short.ts`, #724's
// `frame/design.md` H3): every step, and the short form of a path of more
// than twelve, which keeps the plan, the newest steps, each inspection that
// did not clear and each change of the plan, and joins what stands between
// under a note that names the open questions and the failed runs in it. Past
// fourteen nodes the oldest become one, the kept ones among them.
import { describe, expect, it } from "vitest";
import type { PathStep, WorkPath } from "../src/shared/protocol-path";
import { type PathNode, everyNode, isLong, rangesOf, shortNodes } from "../src/shared/path-short";
import { LONG_WORK, SHORT_WORK, fixesStep, heldPath, reviewStep, testsStep } from "./path-records";

const record = "x.md";
const phase = (number: number): PathStep => ({ kind: "phase", record, number, says: `It does ${String(number)}.` });
const phases = (count: number): PathStep[] => Array.from({ length: count }, (_, at) => phase(at + 1));
const review = (number: number, problems = 0): PathStep => reviewStep(number, { should: problems, open: problems, problems: Array.from({ length: problems }, () => "a problem") });
const fixes = (round: number, fixed: number): PathStep => fixesStep(round, fixed);
const TESTS = testsStep();
const inspection = (outcome: "cleared" | "withheld" | "undecided"): PathStep => ({ kind: "inspection", record, outcome, says: null, commit: "1" });
const plan = (count: number): PathStep => ({ kind: "plan", record, phases: count });
const changed = (round: number): PathStep => ({ kind: "plan-changed", record, round });
const question = (asks: string): PathStep => ({ kind: "question", record, asks, answer: "Yes", fallback: null, others: [] });
const OPEN: PathStep = { ...question("Open?"), answer: null } as PathStep;
const FAILED = testsStep({ outcome: "failed" });
const AS_BASE = testsStep({ outcome: "failed", onBase: true });
const ROUTE: PathStep = { kind: "route", record, label: "Whole Owl Chain" };
const path = (steps: PathStep[], more: Partial<WorkPath> = {}): WorkPath => ({ head: "", steps, earlier: [], unplaced: [], unread: [], phases: [], unverified: null, buildAfter: null, order: [], orderInWords: 0, ...more });
/** The nodes as they read, each joined one after a mark. */
const drawn = (nodes: readonly PathNode[]): string[] => nodes.map(({ keyword, note, group }) => `${group === null ? "" : "▣ "}${keyword}${note === null ? "" : `: ${note}`}`);
/** The steps of the nodes, which hold each step of the path once. */
const held = (nodes: readonly PathNode[]): PathStep[] => nodes.flatMap(({ steps }) => steps);

describe("every step", () => {
  it("is a node of its own in the order of the path, with the part that merged after the plan and the questions it left, and the steps of no known order last", () => {
    const given = path([ROUTE, question("One?"), plan(2), question("Two?"), phase(2)], { earlier: [phase(1), review(1)], unplaced: [review(9)] });
    expect(drawn(everyNode(given))).toEqual(["Route: Whole Owl Chain", "One?: Yes", "Plan: 2 phases", "Two?: Yes", "▣ Earlier part: merged", "Phase 2", "▣ Order unknown: 1 step"]);
    expect(everyNode(given)[4]).toMatchObject({ steps: [phase(1), review(1)], whole: expect.stringMatching(/^An earlier part of this work merged\. .* Phase 1, built: It does 1\. Review round 1 found no problem\.$/u) as unknown });
    expect(everyNode(given).at(-1)?.whole).toBe("Owlery does not know when these steps happened, since it found no commit of this branch for them. Review round 9 found no problem.");
  });

  it("puts a question of the frame's table that stands on the branch after the part that merged, since it was asked later", () => {
    const late = { ...question("Late?"), record: "frame/questions.md" };
    expect(drawn(everyNode(path([plan(2), question("Two?"), late, phase(2)], { earlier: [phase(1)] })))).toEqual(["Plan: 2 phases", "Two?: Yes", "▣ Earlier part: merged", "Late?: Yes", "Phase 2"]);
  });

  describe("where the branch was cut from a part before that part was done", () => {
    const own = [plan(3), phase(1), review(1, 2), fixes(1, 2), review(2), phase(3), review(5, 1), fixes(5, 1)];
    const upToReview2 = ["Plan: 3 phases", "Phase 1", "Review 1: 2 problems", "Fixes: 2 fixed", "Review 2: no problem"];
    const PART = "▣ Earlier part: merged";

    it("puts the part after the reviews that are older than its last, and before the newer ones and the phases between", () => {
      expect(drawn(everyNode(path(own, { earlier: [phase(2), review(3), review(4), inspection("cleared")] })))).toEqual([...upToReview2, PART, "Phase 3", "Review 5: 1 problem", "Fixes: 1 fixed"]);
      expect(drawn(everyNode(path(own.slice(0, 5), { earlier: [review(3)] })))).toEqual([...upToReview2, PART]);
      // Two parts that merged stand in one group, which the later of them places.
      expect(drawn(everyNode(path(own, { earlier: [review(0), review(20)] }))).at(-1)).toBe(PART);
    });

    it("keeps with the last older review its fixes, the change of the plan and the questions after it, and no fixes made after a newer review or after one the part holds", () => {
      const late = { ...question("Late?"), record: "frame/questions.md" };
      const after = (...steps: PathStep[]): string[] => drawn(everyNode(path([plan(1), review(2, 1), ...steps], { earlier: [review(3)] })));
      expect(after(phase(2), fixes(2, 1), changed(2), question("Go?"), late, phase(4)).slice(2)).toEqual(["Phase 2", "Fixes: 1 fixed", "Plan changed: after review 2", "Go?: Yes", PART, "Late?: Yes", "Phase 4"]);
      expect(after(review(5, 1), fixes(2, 1), fixes(5, 1)).slice(2)).toEqual([PART, "Review 5: 1 problem", "Fixes: 1 fixed", "Fixes: 1 fixed"]);
      expect(after(fixes(3, 1)).slice(2)).toEqual([PART, "Fixes: 1 fixed"]);
      expect(after(fixesStep(1, 1, { answers: "tests" })).slice(2)).toEqual([PART, "Fixes: 1 fixed"]);
    });

    it("puts a part that holds no review after the review its fixes answer, and after the plan where it holds no such fixes either", () => {
      expect(drawn(everyNode(path(own, { earlier: [fixes(2, 1), TESTS, inspection("cleared")] }))).indexOf(PART)).toBe(5);
      expect(drawn(everyNode(path(own, { earlier: [phase(2), TESTS, inspection("cleared")] }))).indexOf(PART)).toBe(1);
      expect(drawn(everyNode(path(own, { earlier: [fixesStep(9, 1, { answers: "tests" })] }))).indexOf(PART)).toBe(1);
    });

    it("puts the part there in the short form too, and joins no step before it with one after it", () => {
      const more = [6, 7, 8, 9, 10, 11, 12].map((number) => review(number));
      const shown = (steps: PathStep[], last: number): PathNode[] => shortNodes(path(steps, { earlier: [review(last)] }));
      expect(drawn(shown([...own, ...more], 4)).slice(0, 6)).toEqual(["Plan: 3 phases", "Phase 1", "▣ Reviews 1–2: 2 problems", PART, "Phase 3", "▣ Reviews 5–6: 1 problem"]);
      expect(drawn(shown([...own, ...more], 20)).slice(-2)).toEqual(["Review 12: no problem", PART]);
      // A kind this build does not know stands in no node and moves no place.
      expect(drawn(shown([plan(3), { kind: "a later one", record } as never, ...own.slice(1), ...more], 4)).slice(0, 5)).toEqual(["Plan: 3 phases", "Phase 1", "▣ Reviews 1–2: 2 problems", PART, "Phase 3"]);
    });

    it("makes one node of the oldest before the part, and one of the oldest after it where too many are left still", () => {
      const parts = (count: number): PathStep[] => Array.from({ length: count }, (_, at) => [phase(at + 4), inspection("withheld")]).flat();
      const shown = (count: number): PathNode[] => shortNodes(path([...own.slice(0, 5), ...parts(count)], { earlier: [review(3)] }));
      expect([5, 6, 9].map((count) => shown(count).length)).toEqual([14, 14, 14]);
      expect(drawn(shown(5)).slice(0, 4)).toEqual(["Plan: 3 phases", "Phase 1", "▣ Reviews 1–2: 2 problems", PART]);
      expect(drawn(shown(6)).slice(0, 5)).toEqual(["Plan: 3 phases", "▣ Earlier steps: 4 steps", PART, "▣ Earlier steps: 2 steps", "Phase 5"]);
      const nodes = shown(9);
      expect(drawn(nodes).slice(0, 5)).toEqual(["Plan: 3 phases", "▣ Earlier steps: 4 steps", PART, "▣ Earlier steps: 8 steps", "Phase 8"]);
      expect([nodes[1]?.whole, nodes[3]?.whole]).toEqual([expect.stringMatching(/^The oldest 4 steps after the plan, with phases 1 and reviews 1–2\. /u), expect.stringMatching(/^The oldest 8 steps after the part that merged, with phases 4–7\. /u)]);
      expect(held(nodes)).toEqual([...own.slice(0, 5), review(3), ...parts(9)]);
    });
  });

  it("reads a run whose failures the base has too as no new failure, beside the inspection that cleared after it, and still says that it failed (S36)", () => {
    const nodes = everyNode(path([testsStep({ outcome: "failed", onBase: true }), inspection("cleared")]));
    expect(drawn(nodes)).toEqual(["Tests: no new failure", "Inspection: cleared"]);
    expect(nodes[0]?.whole).toBe("The broad gate, the run of all the tests, failed, only in tests that fail without this work too.");
  });

  it("holds the group of a part that merged before the first step where the work has no plan, and passes over a kind this build does not know", () => {
    expect(drawn(everyNode(path([ROUTE, { kind: "a later one", record } as never, review(2)], { earlier: [review(1)] })))).toEqual(["Route: Whole Owl Chain", "▣ Earlier part: merged", "Review 2: no problem"]);
  });
});

describe("the short form", () => {
  it("is the whole path up to twelve steps, the route left out of the count, and is shorter from the thirteenth on (S11)", () => {
    const twelve = path([ROUTE, plan(11), ...phases(11)]);
    expect([isLong(twelve), shortNodes(twelve)]).toEqual([false, everyNode(twelve)]);
    const thirteen = path([ROUTE, plan(12), ...phases(12)]);
    expect([isLong(thirteen), drawn(shortNodes(thirteen))]).toEqual([true, ["Route: Whole Owl Chain", "Plan: 12 phases", "▣ Phases 1–6", "Phase 7", "Phase 8", "Phase 9", "Phase 10", "Phase 11", "Phase 12"]]);
  });

  it("keeps the newest six of the steps this build knows", () => {
    const given = path([plan(12), ...phases(12), ...[1, 2, 3].map(() => ({ kind: "a later one", record }) as never)]);
    expect(drawn(shortNodes(given)).slice(1, 3)).toEqual(["▣ Phases 1–6", "Phase 7"]);
  });

  it("counts each group as one of the twelve", () => {
    const eleven = path([plan(10), ...phases(10)]);
    expect([isLong(eleven), isLong({ ...eleven, earlier: [review(1), review(2)] }), isLong({ ...eleven, earlier: [review(1)], unplaced: [review(3)] })]).toEqual([false, false, true]);
  });

  it("gives the drawing of a merged work item of this repository whole, and of one of twelve reviews in twelve nodes after the route", () => {
    expect(drawn(shortNodes(heldPath(SHORT_WORK)))).toEqual(["Route: Whole Owl Chain", "Plan: 1 phase", "Phase 1", "Review 1: 4 problems", "Fixes: 4 fixed", "Review 2: no problem", "Tests: passed on a rerun", "Inspection: cleared"]);
    expect(drawn(shortNodes(heldPath(LONG_WORK)))).toEqual([
      ...["Route: Whole Owl Chain", "Plan: 4 phases", "▣ Earlier part: merged", "▣ Phases 3–4", "▣ Reviews 6–8: 8 problems", "Inspection: withheld", "▣ Review 9: 1 problem", "Inspection: withheld"],
      ...["Review 10: 2 problems", "Fixes: 1 fixed", "Review 11: 2 problems", "Fixes: 2 fixed", "Review 12: 1 problem"],
    ]);
  });

  it("gives eleven phases and ten reviews in nine nodes, with the problems of the reviews summed", () => {
    const eight = [3, 3, 3, 3, 3, 3, 2, 1].flatMap((problems, at) => [review(at + 1, problems), fixes(at + 1, problems)]);
    const given = path([plan(11), ...phases(11), ...eight, TESTS, inspection("withheld"), review(9, 1), fixes(9, 1), review(10), TESTS, inspection("cleared")]);
    expect(drawn(shortNodes(given))).toEqual(["Plan: 11 phases", "▣ Phases 1–11", "▣ Reviews 1–8: 21 problems", "Inspection: withheld", "Review 9: 1 problem", "Fixes: 1 fixed", "Review 10: no problem", "Tests: passed", "Inspection: cleared"]);
  });

  it("keeps each change of the plan and each inspection that did not clear where it stood, and joins one that cleared with the reviews", () => {
    const given = path([plan(3), ...phases(2), review(1), changed(1), phase(3), review(2), TESTS, inspection("cleared"), review(3), inspection("undecided"), ...[4, 5, 6, 7, 8, 9].map((number) => review(number))]);
    expect(drawn(shortNodes(given)).slice(0, 7)).toEqual(["Plan: 3 phases", "▣ Phases 1–2", "Review 1: no problem", "Plan changed: after review 1", "Phase 3", "▣ Reviews 2–3: no problem", "Inspection: undecided"]);
    expect(held(shortNodes(given))).toEqual(given.steps);
  });

  it("puts a question before the newest steps into the phases' node, whose whole line says it with its answer", () => {
    const given = path([question("One?"), plan(8), question("Two?"), ...phases(4), review(1), ...[2, 3, 4, 5, 6, 7].map((number) => review(number))]);
    const nodes = shortNodes(given);
    expect(drawn(nodes).slice(0, 3)).toEqual(["Plan: 8 phases", "▣ Phases 1–4", "Review 1: no problem"]);
    expect(nodes[1]?.whole).toMatch(/^A question: One\? The answer: Yes\. A question: Two\? The answer: Yes\. Phase 1, built:/u);
  });

  it("leaves a question a node of its own where nothing else stands between two kept steps, and joins it with the reviews where no phase does", () => {
    const after = [1, 2, 3, 4, 5, 6].map((number) => review(number));
    const shown = (...between: PathStep[]): string[] => drawn(shortNodes(path([plan(1), ...between, changed(1), ...phases(5), ...after]))).slice(1, 3);
    expect(shown(question("One?"))).toEqual(["One?: Yes", "Plan changed: after review 1"]);
    expect(shown(question("One?"), question("Two?"))).toEqual(["One?: Yes", "Two?: Yes"]);
    expect(shown(question("One?"), review(9, 2))).toEqual(["▣ Review 9: 2 problems", "Plan changed: after review 1"]);
  });

  it("takes the words of the last step where no review stands among those it joins", () => {
    const given = path([plan(1), TESTS, inspection("cleared"), changed(1), ...phases(5), ...[1, 2, 3, 4, 5, 6].map((number) => review(number))]);
    expect(drawn(shortNodes(given)).slice(0, 3)).toEqual(["Plan: 1 phase", "▣ Inspection: cleared", "Plan changed: after review 1"]);
  });

  it("names in a group's note the questions nobody answered and the runs that failed, and neither an answered question nor a run that failed as the base does", () => {
    const after = [11, 12, 13, 14, 15, 16].map((number) => review(number));
    const shown = (...between: PathStep[]): string[] => drawn(shortNodes(path([plan(4), ...phases(4), ...between, changed(1), ...after]))).slice(1, -7);
    expect(shown(OPEN, question("Two?"), review(1, 7), review(2))).toEqual(["▣ Phases 1–4: 1 question open", "▣ Reviews 1–2: 7 problems"]);
    expect(shown(OPEN, OPEN, review(1), FAILED, AS_BASE)).toEqual(["▣ Phases 1–4: 2 questions open", "▣ Review 1: no problem, 1 run failed"]);
    expect(shown(review(1, 1), AS_BASE, FAILED, FAILED)).toEqual(["▣ Phases 1–4", "▣ Review 1: 1 problem, 2 runs failed"]);
    // Where no phase stands among them, a question joins the reviews.
    expect(shown(changed(1), OPEN, review(1, 7), FAILED).at(-1)).toBe("▣ Review 1: 7 problems, 1 question open, 1 run failed");
  });

  it("counts the last step once where a group takes its words from it", () => {
    const after = [1, 2, 3, 4, 5, 6].map((number) => review(number));
    const shown = (...between: PathStep[]): string | undefined => drawn(shortNodes(path([plan(1), ...between, changed(1), ...phases(5), ...after])))[1];
    expect(shown(FAILED, FAILED)).toBe("▣ Tests: 2 runs failed");
    expect(shown(FAILED, OPEN)).toBe("▣ Open?: 1 question open, 1 run failed");
    expect(shown(FAILED, TESTS)).toBe("▣ Tests: passed, 1 run failed");
  });

  it("names them in the oldest steps, in the part that merged and in the steps of no known order too", () => {
    const parts = Array.from({ length: 9 }, (_, at) => [phase(at + 1), inspection("withheld")]).flat();
    const given = path([plan(9), OPEN, ...parts.slice(0, 2), FAILED, ...parts.slice(2)], { earlier: [phase(1), OPEN], unplaced: [FAILED, FAILED] });
    expect(drawn(shortNodes(given)).filter((node) => node.startsWith("▣"))).toEqual(["▣ Earlier part: merged, 1 question open", expect.stringMatching(/^▣ Earlier steps: \d+ steps, 1 question open, 1 run failed$/u), "▣ Order unknown: 2 steps, 2 runs failed"]);
  });

  it("makes one node of the oldest where more than fourteen are left, and holds each step once", () => {
    const parts = Array.from({ length: 9 }, (_, at) => [phase(at + 1), review(at + 1, 1), inspection("withheld")]).flat();
    const given = path([ROUTE, plan(9), ...parts], { earlier: [review(1)], unplaced: [review(99)] });
    const nodes = shortNodes(given);
    expect(nodes).toHaveLength(15);
    expect(drawn(nodes).slice(0, 5)).toEqual(["Route: Whole Owl Chain", "Plan: 9 phases", "▣ Earlier part: merged", "▣ Earlier steps: 17 steps", "Inspection: withheld"]);
    expect(nodes[3]?.whole).toMatch(/^The oldest 17 steps after the plan, with phases 1–6 and reviews 1–6\. Phase 1, built/u);
    expect(held(nodes)).toEqual([ROUTE, plan(9), review(1), ...parts, review(99)]);
  });

  it("keeps fourteen nodes as they are", () => {
    const parts = Array.from({ length: 4 }, () => [phase(1), inspection("withheld")]).flat();
    const given = path([plan(9), ...parts.slice(1), ...[1, 2, 3, 4, 5, 6].map((number) => review(number))]);
    expect(drawn(shortNodes(given))).toHaveLength(14);
    expect(drawn(shortNodes(given))).not.toContainEqual(expect.stringContaining("Earlier steps"));
  });
});

describe("numbers as a list", () => {
  it("names each run by its ends and none that is missing", () => {
    expect([rangesOf([3, 1, 2]), rangesOf([1, 2, 4, 6, 7, 8]), rangesOf([5, 5])]).toEqual(["1–3", "1–2, 4, 6–8", "5"]);
  });
});
