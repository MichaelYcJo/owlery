// layer: logic
// What the strip of a work item's path holds (`src/renderer/view/path.ts`,
// #724's `frame/design.md` S8, S9, S11, S12, S33 and S36): when the path is
// asked for again, whose paths are kept, the nodes with their marks, a long path short and whole,
// what is said where no path stands, and the line of the inspection sheet a
// step stands at. The words of a step are ./path-words.test.ts's, and which
// steps the short form joins ./path-short.test.ts's.
import { describe, expect, it } from "vitest";
import { type PathChoice, asksPath, besideOf, EVERY_STEP, FEWER_STEPS, keepLast, markOf, NO_RECORDS_SAYS, pathKey, pathShown, type StripNode, stepLine } from "../src/renderer/view/path";
import { type Back, composeBack } from "../src/shared/inspection-sheet";
import type { BackRecords } from "../src/shared/protocol-back-records";
import type { PathStep, WorkPath } from "../src/shared/protocol-path";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { fixesStep, heldPath, LONG_WORK, reviewStep, sentBackStep, SHORT_WORK, testsStep } from "./path-records";
import { LOGIN, MACHINE, secondRow } from "./view-fixtures";

const WORK: WorkItem = { ...LOGIN, recorded: { framed: true, rounds: 1, gate: null, verdict: null }, branchHead: "a".repeat(40) };
const FEWEST: PathChoice = { every: false, turned: new Set() };
const EVERY: PathChoice = { every: true, turned: new Set() };
const inspection = (outcome: "cleared" | "withheld" | "undecided", commit = "1"): PathStep => ({ kind: "inspection", record: "inspection.md", outcome, says: null, commit });
const question = (asks: string, answer: string | null): PathStep => ({ kind: "question", record: "decisions.md", asks, answer, fallback: null, others: [] });
const plan: PathStep = { kind: "plan", record: "frame/plan.md", phases: 1 };
const pathOf = (steps: PathStep[], more: Partial<WorkPath> = {}): WorkPath => ({ head: "a", steps, earlier: [], unplaced: [], unread: [], phases: [], unverified: null, buildAfter: null, order: [], orderInWords: 0, ...more });
const BESIDE = { workItems: [WORK], turn: null, now: 0 };
const read = (path: WorkPath | null, choice = FEWEST, workItem = WORK) => pathShown(workItem, { path }, choice, BESIDE);
const words = ({ mark, keyword, note, answer }: StripNode): string => [mark, keyword, note, answer].filter((each) => each !== null).join(" / ");

describe("when the path is asked for", () => {
  it("is anew where the branch's head is another, and not where a list changes something else of the work item (S10)", () => {
    const key = pathKey(WORK);
    for (const more of [{ title: "Another" }, { behindBase: 4 }, { inspection: null }, { newCommits: 7 }, { commits: [] }] as Partial<WorkItem>[]) expect(pathKey({ ...WORK, ...more })).toBe(key);
    expect(pathKey({ ...WORK, branchHead: "b".repeat(40) })).not.toBe(key);
  });

  it("is anew by the newest commit or by what the records say, where the lists name no head", () => {
    const { branchHead: _, ...archived } = WORK;
    const key = pathKey(archived);
    expect(pathKey({ ...archived, title: "Another" })).toBe(key);
    expect(pathKey({ ...archived, commits: [{ hash: "1234567", subject: "x" }] as WorkItem["commits"] })).not.toBe(key);
    expect(pathKey({ ...archived, recorded: { framed: true, rounds: 2, gate: null, verdict: null } })).not.toBe(key);
  });

  it("is never for a work item with no approval line, such as one on the direct route", () => {
    expect(asksPath(WORK)).toBe(true);
    const direct: WorkItem = { ...WORK, route: { route: "direct", destination: null } };
    expect(asksPath(direct)).toBe(false);
    expect(read(pathOf([plan]), FEWEST, direct)).toEqual({ nodes: [], button: null, unread: null, says: null });
  });
});

describe("the paths a strip keeps", () => {
  it("are those of the last 20 work items the person looked at, one they came back to among them", () => {
    const kept = new Map<number, string>();
    for (let id = 1; id <= 20; id++) keepLast(kept, id, "first");
    keepLast(kept, 1, "again");
    keepLast(kept, 21, "first");
    expect([...kept.keys()]).toEqual([...Array.from({ length: 18 }, (_, at) => at + 3), 1, 21]);
    expect(kept.get(1)).toBe("again");
  });
});

describe("the nodes of the strip", () => {
  it("are the steps of a short path, the route left out, with no button (S9)", () => {
    const shown = read(heldPath(SHORT_WORK));
    expect(shown.nodes.map(words)).toEqual(["finished / Plan / 1 phase", "finished / Phase 1", "finished / Review 1 / 4 problems", "return / Fixes / 4 fixed", "finished / Review 2 / no problem", "finished / Tests / passed on a rerun", "finished / Inspection / cleared"]);
    expect([shown.button, shown.unread, shown.says]).toEqual([null, null, null]);
    expect(shown.nodes[2]?.whole).toMatch(/^Review round 1 found 4 problems/u);
  });

  it.each<[string, PathStep, string]>([
    ["a run that failed", testsStep({ outcome: "failed" }), "failed"],
    ["a run that failed only where the base fails too (S36)", testsStep({ outcome: "failed", onBase: true }), "finished"],
    ["a run that passed", testsStep(), "finished"],
    ["an inspection that withheld", inspection("withheld"), "failed"],
    ["an inspection that asks", inspection("undecided"), "waiting"],
    ["an inspection that cleared", inspection("cleared"), "finished"],
    ["a question", question("Which?", null), "question"],
    ["fixes", fixesStep(1, 1), "return"],
    ["comments sent back", sentBackStep(1), "return"],
    ["a changed plan", { kind: "plan-changed", record: "frame/design.md", round: 2 }, "return"],
  ])("give %s its mark", (_, step, mark) => expect(markOf(step)).toBe(mark));

  it("hold an answer apart from the note, and a question nobody answered with its note alone", () => {
    expect(read(pathOf([question("Show it?", "On hover"), question("Which?", null)])).nodes.map(words)).toEqual(["question / Show it? / On hover", "question / Which? / no answer yet"]);
  });

  it("cut a question that is a paragraph and an answer of a sentence, each at a word's end, and hold both whole in the step's line", () => {
    const [asks, answer] = [`${"letters ".repeat(100)}shown?`, "Only where the pointer stands on the line of the file"];
    const [node] = read(pathOf([question(asks, answer)])).nodes;
    expect([node?.keyword, node?.answer]).toEqual([`${"letters ".repeat(9)}letters…`, "Only where the pointer stands on the…"]);
    expect([node?.whole.includes(asks), node?.whole.includes(answer)]).toEqual([true, true]);
    const [korean] = read(pathOf([question("가".repeat(841), null)])).nodes;
    expect(korean?.keyword).toBe(`${"가".repeat(80)}…`);
  });

  it("are the short form of a long path until the person shows every step, which opens each group too (S11)", () => {
    const path = heldPath(LONG_WORK);
    const short = read(path);
    expect(short.button).toBe(EVERY_STEP);
    expect(short.nodes.filter(({ group }) => group !== null).map(({ keyword, group }) => [keyword, group?.open])).toEqual([["Earlier part", false], ["Phases 3–4", false], ["Reviews 6–8", false], ["Review 9", false]]);
    const every = read(path, EVERY);
    expect([every.button, every.nodes.length > short.nodes.length]).toEqual([FEWER_STEPS, true]);
    expect(every.nodes.filter(({ group }) => group !== null).map(({ keyword, group }) => [keyword, group?.open, group?.ordered])).toEqual([["Earlier part", true, false]]);
  });

  it("open the one group the person pressed, with its steps in it, and close it at the next press", () => {
    const path = heldPath(LONG_WORK);
    const group = read(path).nodes.find(({ keyword }) => keyword === "Phases 3–4")!;
    const turned = read(path, { every: false, turned: new Set([group.id]) }).nodes;
    expect(turned.filter((node) => node.group?.open).map(({ keyword, group: held }) => [keyword, held?.ordered, held?.inside.map(words)])).toEqual([["Phases 3–4", true, ["finished / Phase 3", "finished / Phase 4"]]]);
    const earlier = read(path, EVERY).nodes.find(({ keyword }) => keyword === "Earlier part")!;
    expect(read(path, { every: true, turned: new Set([earlier.id]) }).nodes.find(({ id }) => id === earlier.id)?.group?.open).toBe(false);
  });

  it("each have a name of their own that stays as the path goes on, the runs of one record among them", () => {
    const steps = [plan, testsStep({ outcome: "failed" }), inspection("withheld"), testsStep(), inspection("cleared")];
    const ids = (path: WorkPath): string[] => read(path).nodes.map(({ id }) => id);
    const before = ids(pathOf(steps));
    expect(new Set(before).size).toBe(steps.length);
    expect(ids(pathOf([...steps, reviewStep(4)])).slice(0, steps.length)).toEqual(before);
    for (const work of [SHORT_WORK, LONG_WORK]) for (const choice of [FEWEST, EVERY]) {
      const all = read(heldPath(work), choice).nodes.flatMap((node) => [node, ...(node.group?.inside ?? [])]).map(({ id }) => id);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it("end in what happens now, after the steps whose order is not known and whether or not every step stands, and make no path long (S18, H5)", () => {
    const working: WorkItem = { ...WORK, paneStage: { kind: "round", round: 2, since: 5 }, pullRequest: { number: 1, url: "https://github.com/a/b/pull/1", state: "open", head: "a", pushed: "a", checks: "none", list: [], listCount: 0, readAt: 1, failure: null } };
    const path = pathOf([plan], { unplaced: [reviewStep(1)] });
    const shown = read(path, FEWEST, working);
    expect([shown.nodes.map(words), shown.button]).toEqual([["finished / Plan / 1 phase", "stack / Order unknown / 1 step", "working / Reviewing", "finished / Pull request / open"], null]);
    expect(shown.nodes.map(({ to, steps }) => [to, steps.length])).toEqual([[null, 1], [null, 1], [null, 0], [{ url: "https://github.com/a/b/pull/1" }, 0]]);
    expect(read(path, EVERY, working).nodes.map(({ keyword }) => keyword).slice(-2)).toEqual(["Reviewing", "Pull request"]);
    // A path that did not read, and one of a work item with no records, says nothing of now.
    expect([pathShown(working, { refusal: "No." }, FEWEST, BESIDE).nodes, read(null, FEWEST, working).nodes]).toEqual([[], []]);
  });

  it("say that a stage waits for the machine in the words of the work item's line, and nothing of it once the wait ended", () => {
    const stage = { kind: "build", round: 1, state: "working", failure: null, startedAt: 5, endedAt: null, headlessId: null, refusals: 0, gate: null } as const;
    const waits: WorkItem = { ...WORK, chain: { state: "running", says: "Phase 1 is being built.", stages: [stage], since: 5 }, machineWait: { name: "test", since: 5, ahead: 2 } };
    const live = (workItem: WorkItem): string[] => pathShown(workItem, { path: pathOf([]) }, FEWEST, besideOf(workItem, { workItems: [workItem], headless: [], machine: MACHINE }, 5)).nodes.map(words);
    expect(live(waits)).toEqual(["working / Building / phase 1, waiting for the machine (2 ahead)"]);
    expect(secondRow(waits, undefined, false, 2).text).toBe("Waiting for the machine (2 ahead)");
    expect(live({ ...waits, machineWait: null })).toEqual(["working / Building / phase 1"]);
  });

  it("show an answer the lists hold while its commit waits, so a question is not open in the strip and answered beside it", () => {
    const listed = (...answers: (string | null)[]): WorkItem => ({ ...WORK, questions: answers.map((answer, at) => ({ id: at, asks: "Which?", grounds: "", by: null, options: [], default: null, answer, since: 5 })) });
    const asks = (workItem: WorkItem, step = question("Which?", null)): string[] => read(pathOf([step]), FEWEST, workItem).nodes.map(words);
    expect(asks(listed("Both"))).toEqual(["question / Which? / Both"]);
    expect(asks(listed(null))).toEqual(["question / Which? / no answer yet"]);
    // Two questions in the same words: nothing says which of them the step is.
    expect(asks(listed("Both", null))).toEqual(["question / Which? / no answer yet"]);
    expect(asks(listed("Another"), question("Which?", "Both"))).toEqual(["question / Which? / Both"]);
    // An answer to a question in other words is none of this one's.
    expect(asks(listed("Both"), question("Whose?", null))).toEqual(["question / Whose? / no answer yet"]);
    // So too where the question stands in a group: one the work is parked with has no known order, and one of an earlier part stands with it.
    const grouped = pathOf([], { unplaced: [question("Which?", null)], earlier: [question("Which?", null)] });
    expect(read(grouped, EVERY, listed("Both")).nodes.flatMap(({ group }) => group?.inside.map(words))).toEqual(["question / Which? / Both", "question / Which? / Both"]);
  });

  it("pass over a step of a kind this build does not know, in a group too", () => {
    const later = { kind: "vote", record: "votes.md" } as unknown as PathStep;
    expect(read(pathOf([plan, later], { unplaced: [later, reviewStep(1)] }), EVERY).nodes.map(({ keyword, group }) => [keyword, group?.inside.length])).toEqual([["Plan", undefined], ["Order unknown", 1]]);
  });
});

describe("what the strip says in place of a path or under it", () => {
  it("is nothing for a work item that has no records yet, and that there are none to read for one that ended (S8)", () => {
    expect(read(null)).toEqual({ nodes: [], button: null, unread: null, says: null });
    expect(read(null, FEWEST, { ...WORK, archivedAt: 5 }).says).toBe(NO_RECORDS_SAYS);
    const merged = { ...WORK, pullRequest: { number: 1, url: "https://github.com/a/b/pull/1", state: "merged" } as WorkItem["pullRequest"] };
    expect(read(null, FEWEST, merged).says).toBe(NO_RECORDS_SAYS);
  });

  it("is the daemon's own sentence where it refused (S33)", () => {
    expect(pathShown(WORK, { refusal: "The folder is gone." }, FEWEST, BESIDE)).toEqual({ nodes: [], button: null, unread: null, says: "The folder is gone." });
  });

  it("is how many records did not read, with the path of each", () => {
    expect(read(pathOf([plan], { unread: ["trail/gate.md"] })).unread).toEqual({ says: "Owlery could not read 1 record of this work whole.", paths: ["trail/gate.md"] });
    expect(read(pathOf([plan], { unread: ["a", "b"] })).unread?.says).toBe("Owlery could not read 2 records of this work whole.");
  });
});

describe("the line of the inspection sheet a step stands at", () => {
  const C = (letter: string): string => letter.repeat(40);
  const left = (kind: string, round: number | null, path: string, commit: string | null) => ({ kind, round, paths: [path], read: commit });
  const NONE = { head: C("f"), record: null, lapsedBy: null, earlier: [], refusals: [], unreadRefusals: 0 };
  /** A sheet of the records alone, with a line for each of the stages. */
  const sheet = (...stages: ReturnType<typeof left>[]): Back => composeBack({ ...NONE, rounds: [1, 2].map((round) => ({ round, target: C("a"), findings: [], confirms: [], unread: 0 })), left: stages } as unknown as BackRecords, { entries: [], unread: 0 }.entries, 0);
  const ROUNDS = [left("frame", null, "frame/plan.md", null), left("build", 1, "trail/phases/phase-1.md", null), left("round", 1, "trail/rounds/round-1.md", C("a")), left("fix-pass", 1, "trail/rounds/round-1.md", null), left("round", 2, "trail/rounds/round-2.md", C("b"))];
  const at = (step: PathStep, back = sheet(...ROUNDS)) => {
    const line = stepLine(step, back);
    return line === null ? null : [line.kind, line.round];
  };

  it("is the stage that left the step's record, a review and its fixes each at their own (S12)", () => {
    expect(at(plan)).toEqual(["frame", 0]);
    expect(at({ kind: "phase", record: "trail/phases/phase-1.md", number: 1, says: null })).toEqual(["build", 1]);
    expect(at(reviewStep(1, { record: "trail/rounds/round-1.md" }))).toEqual(["round", 1]);
    expect(at(fixesStep(1, 1, { record: "trail/rounds/round-1.md" }))).toEqual(["fix-pass", 1]);
    expect(at(reviewStep(2, { record: "trail/rounds/round-2.md" }))).toEqual(["round", 2]);
  });

  it("is none for a question, for comments sent back and for the record of a failed run (S12)", () => {
    expect(at({ ...question("Which?", null), record: "frame/plan.md" })).toBeNull();
    expect(at(sentBackStep(1, { record: "trail/comments/batch-1.md" }))).toBeNull();
    expect(at(testsStep({ outcome: "failed", record: "trail/gate-failures/failure-1.md" }))).toBeNull();
    expect(at(fixesStep(1, 1, { answers: "tests", record: "trail/gate-failures/failure-1.md" }))).toBeNull();
  });

  it("is the run's own among several of one record, by the commit it read, and the newest where no line read it (S12)", () => {
    const lines = (kind: string, record: string) => ["a", "b"].map((letter) => ({ kind, round: 1, record: [record], read: C(letter) }));
    const back = { before: [], rounds: [], after: [...lines("gate", "trail/gate.md"), ...lines("inspection", "inspection.md")] } as unknown as Back;
    const reads = (step: PathStep) => stepLine(step, back)?.read;
    expect([inspection("withheld", C("a").slice(0, 9)), inspection("cleared", C("b")), inspection("cleared", C("c"))].map(reads)).toEqual([C("a"), C("b"), C("b")]);
    expect([C("a"), C("b").slice(0, 12), C("c")].map((commit) => reads(testsStep({ record: "trail/gate.md", commit })))).toEqual([C("a"), C("b"), C("b")]);
  });
});
