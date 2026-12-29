// layer: logic
// The person's word at the message, decided from what the word's and the
// route's subjects read (`src/daemon/word-taken.ts`): whether an answer to the
// questions that park and the answers of a request's batch are taken, checked
// against the record as it stands at the write, the routing a route answer
// rewrites, and the models the answers to the questions of a model choose.
// Each case gives the functions what the subjects read, notes each read a
// function asks for, and reads what they answer; none starts a command. The
// cases that run the answers end to end through a daemon stand in
// `daemon-word-questions.test.ts`, `daemon-word.test.ts` and
// `daemon-route-commit-panes.test.ts`.
import { describe, expect, it } from "vitest";
import type { WordOwed } from "../src/shared/protocol-work-item";
import type { ModelChoice, StageName } from "../src/shared/stage-models";
import { dayOf, judgedRoutingText, modelQuestions, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withAnswer, withBatchQuestion, withDecision, withQuestion } from "../src/daemon/decision-record-text";
import { routeRows, withModels } from "../src/daemon/routing-declaration";
import { type BatchRead, type ItemReads, type ModelChosen, BATCH_SHAPE, PARK_SHAPE, batchAnswered, batchGiven, batchItemTaken, batchTaken, inBatchSays, modelsChosen, modelsWritten, noCommitSays, parkAnswered, parkGiven, routeRewrite } from "../src/daemon/word-taken";

const CLOCK = Date.UTC(2026, 10, 30, 12);
const DAY = dayOf(CLOCK);
const NAME = "1-routed";
const BRANCH = "owlery/routed";
/** A routing whose route the person left to the orchestrator, which opens the pull request, as a first chain start writes it. */
const LEFT = routingText(NAME, BRANCH, DAY, null, { route: "left", destination: "pull-request", answered: DAY });

describe("an answer to the questions that park", () => {
  const BASE = { asks: "Which base does the branch start from?", grounds: "No document names the base of a hotfix.", by: "inspector", options: [{ label: "main", implies: "" }, { label: "release", implies: "" }], default: "main" };
  const FREE = { asks: "May the session push to the remote?", grounds: "A push needs the person's approval.", by: "inspector" };
  /** A record whose decision takes the id 1, so the two questions that park are 2 and 3. */
  const PARKED = withQuestion(withQuestion(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }), BASE), FREE);
  const BOTH = [{ questionId: 2, answer: "main" }, { questionId: 3, answer: "둘 다 아니고" }];
  const states = (text: string) => readDecisionRecord(text).questions.map(({ id, state }) => [id, state]);

  it("refuses an `answerQuestions` of another shape, and takes the work item and the answers of one that names a work item and gives an answer of text to each question it names", () => {
    for (const message of [
      { workItemId: "7", answers: BOTH },
      { workItemId: 7, answers: { 2: "main" } },
      { workItemId: 7, answers: [BOTH[0], null] },
      { workItemId: 7, answers: [BOTH[0], { questionId: "3", answer: "x" }] },
      { workItemId: 7, answers: [BOTH[0], { questionId: 3, answer: 3 }] },
    ]) {
      expect(parkGiven(message)).toEqual({ refused: PARK_SHAPE });
    }
    expect(PARK_SHAPE).toBe("an answer names a work item and gives an answer to each of its open questions");
    expect(parkGiven({ workItemId: 7, answers: BOTH })).toEqual({ workItemId: 7, given: BOTH });
    expect(parkGiven({ workItemId: 7, answers: [] })).toEqual({ workItemId: 7, given: [] });
  });

  it("writes each answer over the record's text, trimmed and cut as every text is, and leaves a question answered before as it stood", () => {
    const taken = parkAnswered(PARKED, 7, [{ questionId: 3, answer: `  ${"가".repeat(2001)}\n` }, { questionId: 2, answer: "main" }]);
    expect(states("text" in taken ? taken.text : "")).toEqual([
      [2, { is: "answered", answer: "main" }],
      [3, { is: "answered", answer: "가".repeat(2000) }],
    ]);
    // The answered questions need no answer again: the answer to the open one alone is taken.
    const later = withQuestion(withAnswer(withAnswer(PARKED, 2, "main"), 3, "Yes."), { asks: "And the credential?", grounds: "An approval.", by: "proofer" });
    const again = parkAnswered(later, 7, [{ questionId: 4, answer: "No." }]);
    expect(states("text" in again ? again.text : "")).toEqual([
      [2, { is: "answered", answer: "main" }],
      [3, { is: "answered", answer: "Yes." }],
      [4, { is: "answered", answer: "No." }],
    ]);
  });

  it("refuses an answer left out, an id that is no open question of the record or one answered twice, an empty answer, and a work item that waits for no answer, against the text it is given", () => {
    const refusals = [
      [PARKED, [BOTH[0]!], "Question 3 has no answer."],
      [PARKED, [], "Question 2 has no answer."],
      [PARKED, [...BOTH, { questionId: 9, answer: "a third" }], "Work item 7 holds no open question 9."],
      [PARKED, [...BOTH, { questionId: 1, answer: "a decision's id" }], "Work item 7 holds no open question 1."],
      [PARKED, [...BOTH, { questionId: 3, answer: "again" }], "Question 3 is answered twice."],
      [PARKED, [BOTH[0]!, { questionId: 3, answer: " \n\t" }], "Give an answer to question 3."],
      ["", BOTH, "Work item 7 waits for no answer."],
      // A record whose questions an earlier answer took, which the writer applies the change to where two answers came at once.
      [withAnswer(withAnswer(PARKED, 2, "main"), 3, "Yes."), BOTH, "Work item 7 waits for no answer."],
    ] as const;
    for (const [text, given, says] of refusals) expect(parkAnswered(text, 7, given)).toEqual({ refused: says });
  });

  it("refuses an answer to an open question of the batch, which its request's answer takes, where a question that parks stands open beside it and where none does, and answers the question that parks beside open questions of the batch", () => {
    const route = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }], default: "Whole Owl Chain" };
    const draft = { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" };
    /** Two questions of the batch, 1 and 2, and one that parks, 3. */
    const twice = withQuestion(withBatchQuestion(withBatchQuestion("", draft), route), FREE);
    expect(inBatchSays(1)).toBe("Question 1 is asked in the batch, and is answered with the rest of its request on the question screen.");
    expect(parkAnswered(twice, 7, [{ questionId: 1, answer: "No." }, { questionId: 3, answer: "Yes." }])).toEqual({ refused: inBatchSays(1) });
    // A work item whose open questions are all the batch's is no work item that waits for no answer.
    expect(parkAnswered(withBatchQuestion("", route), 7, [{ questionId: 1, answer: "Whole Owl Chain" }])).toEqual({ refused: inBatchSays(1) });
    // A question of the batch its request's answer took is no open question.
    expect(parkAnswered(withAnswer(twice, 1, "No."), 7, [{ questionId: 1, answer: "Yes." }, { questionId: 3, answer: "Yes." }])).toEqual({ refused: "Work item 7 holds no open question 1." });
    const taken = parkAnswered(twice, 7, [{ questionId: 3, answer: "Yes." }]);
    expect(readDecisionRecord("text" in taken ? taken.text : "").questions.map(({ id, asked, state }) => [id, asked, state.is])).toEqual([
      [1, "batch", "open"],
      [2, "batch", "open"],
      [3, "park", "answered"],
    ]);
  });
});

describe("the answers of a request's batch", () => {
  const WHOLE = { label: "Whole Owl Chain", implies: "" };
  const ALONE = { label: "Inspection only", implies: "" };
  const ROUTE_QUESTION = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [WHOLE, ALONE, { label: "Review only", implies: "" }], default: WHOLE.label };
  const DRAFT = { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" };
  const BASE = { asks: "Which base does the work start from?", grounds: "No document names it.", by: "framer", options: [{ label: "main", implies: "" }, { label: "release", implies: "" }], default: "main" };
  const PUSH = { asks: "May the session push?", grounds: "A push needs the person's approval.", by: "inspector" };
  const TYPED = "초안은 남기지 않습니다";
  /** The record of work item 1: the route question and a question of the framer's, ids 1 and 2. */
  const ROUTED = withBatchQuestion(withBatchQuestion("", ROUTE_QUESTION), DRAFT);
  /** The record of work item 2: two questions of the batch, ids 1 and 2, and a question that parks it, id 3. */
  const TWICE = withQuestion(withBatchQuestion(withBatchQuestion("", DRAFT), BASE), PUSH);
  const ALL = [
    { workItemId: 1, questionId: 1, answer: ALONE.label },
    { workItemId: 1, questionId: 2, answer: TYPED },
    { workItemId: 2, questionId: 1, answer: "No." },
    { workItemId: 2, questionId: 2, answer: "main" },
  ];
  /** A work item of request 1 as the batch reads it from its record's text, or with no record. */
  const item = (id: number, text: string | null, title = `Item ${String(id)}`): BatchRead => {
    const record = text === null ? null : readDecisionRecord(text);
    return { id, archivedAt: null, request: 1, title, noBatch: null, record, questions: (record?.questions ?? []).map(({ asked, state }) => ({ asked, answer: state.is === "open" ? null : state.answer })) };
  };
  /** Each record the batch reads, noted in `read` by the work item's id. */
  const reading = (read: number[]) => (held: BatchRead): BatchRead => (read.push(held.id), held);

  it("refuses an `answerBatch` of another shape, and takes the request and the answers of one that names a request and gives each answer's work item, question and text", () => {
    for (const message of [
      { request: "1", answers: ALL },
      { request: 1, answers: { 1: ALONE.label } },
      { request: 1, answers: [...ALL, { workItemId: 1, questionId: "1", answer: "x" }] },
      { request: 1, answers: [...ALL, null] },
      { request: 1, answers: [...ALL, { workItemId: "1", questionId: 1, answer: "x" }] },
      { request: 1, answers: [...ALL, { workItemId: 1, questionId: 1, answer: 3 }] },
    ]) {
      expect(batchGiven(message)).toEqual({ refused: BATCH_SHAPE });
    }
    expect(BATCH_SHAPE).toBe("an answer of a batch names its request, and gives the work item, the question and an answer for each open question of its batch");
    expect(batchGiven({ request: 1, answers: ALL })).toEqual({ request: 1, given: ALL });
  });

  it("refuses a request no work item bears before it reads a record, a batch a work item of which is still being framed, named by their titles, and one that waits for no answer", () => {
    const none: number[] = [];
    expect(batchTaken(9, ALL, [], reading(none))).toEqual({ refused: "no request 9" });
    expect(none).toEqual([]);
    const read: number[] = [];
    expect(batchTaken(1, [], [item(1, ROUTED), item(3, "", "Framing")], reading(read))).toEqual({ refused: "The request's batch is not ready: Framing is still being framed." });
    expect(read).toEqual([1, 3]);
    expect(batchTaken(1, [], [item(1, ROUTED), item(3, null, "Framing"), item(4, "", "Drafting")], reading([]))).toEqual({ refused: "The request's batch is not ready: Framing and Drafting are still being framed." });
    const answered = withAnswer(withAnswer(ROUTED, 1, ALONE.label), 2, TYPED);
    expect(batchTaken(1, [], [item(1, answered)], reading([]))).toEqual({ refused: "Request 1 waits for no answer." });
  });

  it("refuses each answer that names no open question of the batch of a work item of the request, answers one twice, is empty, or names none of the options of a question that sets something, in the order given, and an open question of the batch left without an answer, in the order of the work items", () => {
    const members = [item(1, ROUTED), item(2, TWICE)];
    const [route, ...rest] = ALL as [(typeof ALL)[0], ...typeof ALL];
    const refusals = [
      [rest, "Question 1 of work item 1 has no answer."],
      [[], "Question 1 of work item 1 has no answer."],
      [[...ALL.slice(0, 3)], "Question 2 of work item 2 has no answer."],
      [[...ALL, { workItemId: 2, questionId: 3, answer: "Yes." }], "Work item 2 holds no open question 3 of the batch of request 1."],
      [[...ALL, { workItemId: 5, questionId: 1, answer: "Yes." }], "Work item 5 holds no open question 1 of the batch of request 1."],
      [[...ALL, route], "Question 1 of work item 1 is answered twice."],
      [[{ ...route, answer: " \n\t" }, ...rest], "Give an answer to question 1 of work item 1."],
      [[{ ...route, answer: "inspection only" }, ...rest], "Question 1 of work item 1 takes one of its options: Whole Owl Chain, Inspection only or Review only."],
    ] as const;
    for (const [given, says] of refusals) expect(batchTaken(1, given, members, reading([]))).toEqual({ refused: says });
    // A question of the batch answered before is no open question, and leaves none without an answer.
    const half = [item(1, withAnswer(ROUTED, 1, WHOLE.label)), item(2, TWICE)];
    expect(batchTaken(1, ALL, half, reading([]))).toEqual({ refused: "Work item 1 holds no open question 1 of the batch of request 1." });
    expect(batchTaken(1, rest, half, reading([]))).toMatchObject({ said: new Map([[1, new Map([[2, TYPED]])], [2, new Map([[1, "No."], [2, "main"]])]]) });
  });

  it("takes the answers of every work item of a ready request, each trimmed and cut, with the request's batch in the order of its work items, an archived one left out", () => {
    const archived = { ...item(3, ROUTED), archivedAt: 5 };
    const taken = batchTaken(1, [ALL[2]!, ALL[0]!, { ...ALL[1]!, answer: `  ${TYPED}\n` }, { ...ALL[3]!, answer: "x".repeat(2001) }], [item(2, TWICE), archived, item(1, ROUTED)], reading([]));
    if ("refused" in taken) throw new Error(taken.refused);
    expect(taken.batch.workItems.map(({ id, held }) => [id, held.id])).toEqual([[1, 1], [2, 2]]);
    expect([...taken.said].map(([id, own]) => [id, [...own]])).toEqual([
      [2, [[1, "No."], [2, "x".repeat(2000)]]],
      [1, [[1, ALONE.label], [2, TYPED]]],
    ]);
  });

  describe("a work item of the batch once git has said where its worktree stands", () => {
    const MODELLED = withBatchQuestion(withBatchQuestion(ROUTED, { asks: "Which model runs the rounds?", grounds: "The change is small.", by: "orchestrator", sets: "model round", options: [{ label: "Sonnet", implies: "" }], default: "Sonnet" }), { asks: "Which model inspects?", grounds: "It is copy.", by: "orchestrator", sets: "model inspection", options: [{ label: "Haiku", implies: "" }], default: "Haiku" });
    const record = readDecisionRecord(MODELLED);
    const OWN = new Map([[1, ALONE.label], [2, TYPED], [3, "Sonnet"], [4, "Haiku"]]);
    const WAITING: WordOwed = { waits: "session", why: "a session of the work item, or an agent it started, is working" };
    /** What the work item reads, with each read it asks for noted in `read`. */
    const itemReads = (read: string[], given: { directory?: string | null; viewed?: { routeChange: unknown } | undefined; owed?: WordOwed | null } = {}): ItemReads<{ routeChange: unknown }> => ({
      directory: () => (read.push("directory"), given.directory === undefined ? "/worktree/agentory/threads/1-routed" : given.directory),
      viewed: () => (read.push("viewed"), "viewed" in given ? given.viewed : { routeChange: null }),
      routeOwed: () => (read.push("routeOwed"), given.owed === undefined ? WAITING : given.owed),
    });

    it("refuses with git's reason the worktree takes no commit, reading nothing, and a worktree that holds no directory of the work item, reading nothing after it", () => {
      const git: string[] = [];
      expect(noCommitSays("the worktree is not on its branch")).toBe("Nothing was written: the worktree is not on its branch. Send it again once the worktree is on its branch and nothing is under way in it.");
      expect(batchItemTaken(1, record, OWN, "the worktree is not on its branch", itemReads(git))).toEqual({ refused: noCommitSays("the worktree is not on its branch") });
      const none: string[] = [];
      expect(batchItemTaken(1, record, OWN, null, itemReads(none, { directory: null }))).toEqual({ refused: "Work item 1 has no record of decisions." });
      expect([git, none]).toEqual([[], ["directory"]]);
    });

    it("refuses an answer to the route while the person's change of the route in the view waits, with what it waits for, and with its commit under way where it waits for nothing the lists carry", () => {
      const read: string[] = [];
      expect(batchItemTaken(1, record, OWN, null, itemReads(read, { viewed: { routeChange: { grounds: "g", at: 0 } } }))).toEqual({ refused: "Your change of work item 1's route in its view is not in routing.md yet: a session of the work item, or an agent it started, is working. Answer its route once Owlery has committed it." });
      expect(read).toEqual(["directory", "viewed", "routeOwed"]);
      expect(batchItemTaken(1, record, OWN, null, itemReads([], { viewed: { routeChange: { grounds: "g", at: 0 } }, owed: null }))).toEqual({ refused: "Your change of work item 1's route in its view is not in routing.md yet: its commit is under way. Answer its route once Owlery has committed it." });
    });

    it("takes the directory, the route answered and each stage's model answered in the order of the record, reading what the change of the route waits for only where the route is answered and a change waits", () => {
      const read: string[] = [];
      expect(batchItemTaken(1, record, OWN, null, itemReads(read))).toEqual({ directory: "/worktree/agentory/threads/1-routed", route: ALONE.label, models: [{ stage: "round", label: "Sonnet" }, { stage: "inspection", label: "Haiku" }] });
      expect(read).toEqual(["directory", "viewed"]);
      // No route answered: a change of the route in the view is no refusal.
      const unrouted = new Map([[2, TYPED], [3, "Sonnet"]]);
      const waits: string[] = [];
      expect(batchItemTaken(1, record, unrouted, null, itemReads(waits, { viewed: { routeChange: { grounds: "g", at: 0 } } }))).toEqual({ directory: "/worktree/agentory/threads/1-routed", route: null, models: [{ stage: "round", label: "Sonnet" }] });
      expect(waits).toEqual(["directory", "viewed"]);
      // A work item the store no longer holds and one with no record take the answers as given.
      expect(batchItemTaken(1, record, OWN, null, itemReads([], { viewed: undefined }))).toMatchObject({ route: ALONE.label });
      expect(batchItemTaken(1, null, OWN, null, itemReads([]))).toEqual({ directory: "/worktree/agentory/threads/1-routed", route: null, models: [] });
    });
  });

  describe("the routing a route answer rewrites", () => {
    /** A routing the orchestrator judged direct, with nothing built, under a destination that opens the pull request. */
    const JUDGED = judgedRoutingText(LEFT, { route: "direct", grounds: "One line of the README changes.", look: null }, null, DAY);

    it("refuses an answer that names no route the batch rewrites a routing to, before it reads the routing", () => {
      const read: string[] = [];
      expect(routeRewrite("inspection only", () => (read.push("routing"), LEFT), DAY)).toEqual({ refused: "The answer inspection only names no route the batch rewrites a routing to: Whole Owl Chain, Inspection only, Review only, Direct, left to your look." });
      expect(read).toEqual([]);
    });

    it("owes no rewrite where the routing's rows hold the route the answer names, so a judged direct keeps its `route` block, its judgment made with nothing built to be made again on a build (scenario 6)", () => {
      const asked = routeQuestion(JUDGED);
      expect(asked?.default).toBe("Direct, left to your look");
      expect(routeRewrite(asked?.default ?? "", () => JUDGED, DAY)).toEqual({ rewrite: null });
      expect(routeRows(JUDGED)).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "open the pull request", left: { judged: { read: null, by: "orchestrator" } } });
    });

    it("rewrites the routing to another route the answer names, said in the batch on the day given, and refuses a route the routing's destination does not take with the writer's reason", () => {
      const owed = routeRewrite("Inspection only", () => LEFT, DAY);
      const routing = "rewrite" in owed && owed.rewrite !== null ? owed.rewrite(LEFT) : "";
      expect(routeRows(routing)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", destination: "open the pull request" });
      expect(routing).toContain(`\n\nChanged ${DAY} by the person, in the batch: Inspection only.\n`);
      expect(routeRewrite("Review only", () => LEFT, DAY)).toEqual({ refused: "the review alone stops at the branch, and the routing's destination is `open the pull request`" });
      // A routing whose rows do not read holds no route, so the answer owes the rewrite, which the writer refuses.
      expect(routeRewrite("Inspection only", () => "# Routing\n", DAY)).toEqual({ refused: "the routing declares no branch" });
    });
  });

  describe("the models the answers to the questions of a model choose", () => {
    /** The Owl Chain's rounds and inspection run on Opus. */
    const OWL_CHAIN = { stages: { "proofer at round": { model: "opus" }, "inspector at inspection": { model: "opus" } } };
    /** The person's default and range of each stage, noted in `read` by the stage. */
    const own = (read: string[], defaults: Partial<Record<StageName, ModelChoice>> = {}, highest: Partial<Record<StageName, ModelChoice>> = {}) => ({
      defaults: (stage: StageName) => (read.push(`default ${stage}`), defaults[stage] ?? null),
      ranges: (stage: StageName) => (read.push(`range ${stage}`), highest[stage] === undefined ? null : { lowest: null, highest: highest[stage] }),
    });
    const chosen = (answered: { stage: StageName; label: string }[], workflow: typeof OWL_CHAIN | { stages: object } | null, read: string[] = [], defaults: Partial<Record<StageName, ModelChoice>> = {}, highest: Partial<Record<StageName, ModelChoice>> = {}) => {
      const { defaults: d, ranges } = own(read, defaults, highest);
      return modelsChosen(answered, workflow, d, ranges);
    };

    it("sets a stage on the answer's model where it differs from the model the stage runs on in its workflow, and keeps it where it is that model, reading the person's default and range of each stage", () => {
      const read: string[] = [];
      expect(chosen([{ stage: "round", label: "Sonnet" }, { stage: "inspection", label: "Opus" }], OWL_CHAIN, read)).toEqual({ chosen: [{ stage: "round", model: "sonnet", kept: false }, { stage: "inspection", model: "opus", kept: true }] });
      expect(read).toEqual(["default round", "range round", "default inspection", "range inspection"]);
      // A workflow whose rounds run on Sonnet keeps an answer of Sonnet, where the Owl Chain's would set it (acceptance row 10 of #347), and so does an inspector module's model of the inspection, as the work item's workflow carries it (acceptance row 11 of #348).
      expect(chosen([{ stage: "round", label: "Sonnet" }, { stage: "inspection", label: "Sonnet" }], { stages: { "proofer at round": { model: "sonnet" }, "inspector at inspection": { model: "sonnet" } } })).toEqual({ chosen: [{ stage: "round", model: "sonnet", kept: true }, { stage: "inspection", model: "sonnet", kept: true }] });
    });

    it("weighs the person's default over the workflow's model, and the nearest end of the person's range over both (#699)", () => {
      expect(chosen([{ stage: "round", label: "Haiku" }], OWL_CHAIN, [], { round: "haiku" })).toEqual({ chosen: [{ stage: "round", model: "haiku", kept: true }] });
      expect(chosen([{ stage: "round", label: "Sonnet" }, { stage: "inspection", label: "Opus" }], OWL_CHAIN, [], {}, { round: "sonnet" })).toEqual({ chosen: [{ stage: "round", model: "sonnet", kept: true }, { stage: "inspection", model: "opus", kept: true }] });
      expect(chosen([{ stage: "round", label: "Opus" }], OWL_CHAIN, [], {}, { round: "sonnet" })).toEqual({ chosen: [{ stage: "round", model: "opus", kept: false }] });
    });

    it("gives a stage the work item's workflow does not run, and a work item with no workflow, no model of a workflow, so an answer sets it as an entry that changes no launch (acceptance row 7)", () => {
      expect(chosen([{ stage: "round", label: "Sonnet" }], { stages: { "inspector at inspection": { model: "opus" } } })).toEqual({ chosen: [{ stage: "round", model: "sonnet", kept: false }] });
      expect(chosen([{ stage: "round", label: "Sonnet" }], null)).toEqual({ chosen: [{ stage: "round", model: "sonnet", kept: false }] });
    });

    it("refuses an answer that names no model a stage runs on, and a stage that is none, reading nothing of either", () => {
      const read: string[] = [];
      const says = "names no model a stage runs on: Fable, Opus, Sonnet, Haiku.";
      expect(chosen([{ stage: "inspection", label: "Opus" }, { stage: "round", label: "sonnet" }], OWL_CHAIN, read)).toEqual({ refused: `The answer sonnet ${says}` });
      expect(read).toEqual(["default inspection", "range inspection"]);
      expect(chosen([{ stage: "nothing" as StageName, label: "Opus" }], OWL_CHAIN, read)).toEqual({ refused: `The answer Opus ${says}` });
      expect(read).toHaveLength(2);
    });
  });

  describe("the `Models` row the models chosen write", () => {
    const JUDGED = withModels(judgedRoutingText(LEFT, { route: "whole", grounds: "It changes the protocol.", look: null }, null, DAY, [{ stage: "round", model: "sonnet", grounds: "The change is small." }]), new Map([["inspection", "fable"]]));
    const set = (stage: StageName, model: ModelChoice): ModelChosen => ({ stage, model, kept: false });
    const kept = (stage: StageName, model: ModelChoice): ModelChosen => ({ stage, model, kept: true });
    const models = (written: ReturnType<typeof modelsWritten>) => ("text" in written ? routeRows(written.text)?.models : written);

    it("writes each stage set beside the stages the row names, in the order of the stages, and takes a stage kept out of the row, the row with it where it holds no other (scenario 12)", () => {
      expect(models(modelsWritten(JUDGED, [set("round", "sonnet")]))).toEqual({ reads: true, choice: new Map([["round", "sonnet"], ["inspection", "fable"]]) });
      const haiku = withModels(JUDGED, new Map([["round", "haiku"]]));
      expect(haiku).toContain("| Models | round: haiku |");
      const out = modelsWritten(haiku, [kept("round", "opus")]);
      expect("text" in out ? out.text : out).not.toContain("| Models |");
    });

    it("leaves a routing with no row as it stands where every answer keeps the stage's model, and keeps the routing's `Workflow` row through the orchestrator's judgment and the rewrite (acceptance row 12 of #347)", () => {
      const plain = judgedRoutingText(LEFT, { route: "whole", grounds: "It changes the protocol.", look: null }, null, DAY);
      expect(modelsWritten(plain, [kept("round", "opus")])).toEqual({ text: plain });
      const mine = judgedRoutingText(LEFT.replace("| Branch |", "| Workflow | mine |\n| Branch |"), { route: "whole", grounds: "It changes the protocol.", look: null }, null, DAY, [{ stage: "round", model: "sonnet", grounds: "The change is small." }]);
      expect(routeRows(mine)?.workflow).toEqual(["mine"]);
      const written = modelsWritten(mine, [set("round", "haiku")]);
      expect(routeRows("text" in written ? written.text : "")?.workflow).toEqual(["mine"]);
    });

    it("refuses a routing that declares no route, and one whose `Models` row does not read, with the row's reason", () => {
      expect(modelsWritten("# Routing\n", [set("round", "sonnet")])).toEqual({ refused: "The routing declares no route, so no model of a stage is written into it." });
      const unread = JUDGED.replace("| Models | inspection: fable |", "| Models | inspection: nothing |");
      expect(unread).not.toBe(JUDGED);
      const refused = modelsWritten(unread, [set("round", "sonnet")]);
      expect("refused" in refused ? refused.refused : refused).toMatch(/^The routing's row `Models` does not read/u);
    });

    it("asks the questions of a model the judgment recommends, which the batch's answers answer", () => {
      expect(modelQuestions(JUDGED).map(({ sets, options }) => [sets, options?.map(({ label }) => label)])).toEqual([["model round", ["Fable", "Opus", "Sonnet", "Haiku"]]]);
    });
  });

  describe("the answers of a work item of the batch at the write", () => {
    const OWN = new Map([[1, ALONE.label], [2, TYPED]]);

    it("writes each answer over the record's text, and leaves a question that parks open", () => {
      const written = batchAnswered(TWICE, 2, 1, new Map([[2, "release"], [1, "No."]]));
      expect(readDecisionRecord("text" in written ? written.text : "").questions.map(({ id, asked, state }) => [id, asked, state])).toEqual([
        [1, "batch", { is: "answered", answer: "No." }],
        [2, "batch", { is: "answered", answer: "release" }],
        [3, "park", { is: "open" }],
      ]);
    });

    it("refuses an answer to a question another answer took since the message, and an open question of the batch asked since, against the text it is given", () => {
      expect(batchAnswered(withAnswer(ROUTED, 1, WHOLE.label), 1, 1, OWN)).toEqual({ refused: "Work item 1 holds no open question 1 of the batch of request 1." });
      expect(batchAnswered(withBatchQuestion(ROUTED, DRAFT), 1, 1, OWN)).toEqual({ refused: "Question 3 of work item 1 has no answer." });
    });
  });
});
