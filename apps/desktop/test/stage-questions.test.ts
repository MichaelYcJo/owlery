// layer: logic
// The questions a work item's stages asked, in its record of decisions: how the
// record writes and reads one (`src/daemon/decision-record-text.ts`), how
// those of a stage's answer are added
// (`src/daemon/chain/stage-questions.ts`), which of them have their ruling
// (`src/daemon/chain/stage-rulings.ts`), the person's answer at a settle
// among the rulings, and what the
// readers of the person's own questions make of a stage's. Each case hands a
// function a record's text built with the record's writers; none starts a
// process or reads a file.
import { describe, expect, it } from "vitest";
import { NOTHING_RECORDED } from "../src/daemon/chain-records";
import { questionsOfStage, withStageQuestions } from "../src/daemon/chain/stage-questions";
import { stageRulingGrounds, unruledQuestions } from "../src/daemon/chain/stage-rulings";
import { type NewStageQuestion, holdsWords, owedWords, readDecisionRecord, withApplied, withAnswer, withAnsweredQuestion, withDecision, withQuestion, withReversal, withStageQuestion, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { recordSent } from "../src/daemon/records-sent";
import { askBlock } from "./chain-roles";
import { HEAD, RECORD, ROUTE, block, openerOf } from "./record-texts";

const ask = (asks: string, more: Partial<NewStageQuestion> = {}): NewStageQuestion => ({ asks, grounds: "The frame does not say.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null, ...more });
/** A record of one question, whose id is 1. */
const ASKED = withStageQuestion("", ask("Rename the file?"));
const unruled = (text: string): number[] => unruledQuestions(readDecisionRecord(text)).map(({ id }) => id);
const decision = (text: string, grounds: string, by: string | null = "orchestrator"): string => withDecision(text, { kind: "chosen", decided: "Keep the name.", grounds, by });
const step = (text: string, grounds: string, by: string | null = "orchestrator"): string => withStep(text, { does: "Publish the page.", how: "`make`", grounds, by });

describe("the questions a work item's stages asked, in its record", () => {
  const RENAME = { asks: "Rename the file?", grounds: "The frame names it.", by: "crafter", at: { stage: "build", number: 1 }, options: [{ label: "yes", implies: "The import moves." }, { label: "no", implies: "" }], default: "no" } as const;
  const ASK = block("ask: 2", "asks: Rename the file?", "grounds: The frame names it.", "by: crafter", "at: build 1", "option: `yes` The import moves.", "option: `no`", "default: `no`");
  const question = (at: "build" | "round" | "fix-pass", number: number) => ({ ...RENAME, options: [...RENAME.options], at: { stage: at, number } });

  it("writes one at the end under the next id, each text on one line, and reads it back whole and apart from the questions", () => {
    const text = withStageQuestion(`${HEAD}${ROUTE}`, { ...question("build", 1), asks: " Rename\nthe file? " });
    expect(text).toBe(`${HEAD}${ROUTE}${ASK}`.trimEnd() + "\n");
    const record = readDecisionRecord(text);
    expect([record.questions, record.refusals]).toEqual([[], []]);
    expect(record.stageQuestions).toEqual([{ id: 2, ...question("build", 1), line: openerOf(text, "ask: 2") }]);
  });

  it("writes the stage that asked and the role, and reads each, a pass before any round among them", () => {
    const text = [question("round", 12), question("fix-pass", 0)].reduce((record, asked) => withStageQuestion(record, { ...asked, by: asked.at.stage === "round" ? "proofer" : "crafter", options: [], default: null }), "");
    expect(readDecisionRecord(text).stageQuestions.map(({ id, by, at, options, default: taken }) => [id, by, at, options, taken])).toEqual([[1, "proofer", { stage: "round", number: 12 }, [], null], [2, "crafter", { stage: "fix-pass", number: 0 }, [], null]]);
  });

  it("gives the next block an id past a stage's question, one the reader refuses among them", () => {
    expect(readDecisionRecord(withDecision(ASK, { kind: "chosen", decided: "Keep it.", grounds: "Easiest." })).decisions.map(({ id }) => id)).toEqual([3]);
    const refused = block("ask: 5", "asks: Rename the file?");
    expect(readDecisionRecord(withStep(refused, { does: "Publish.", how: "`make`", grounds: "It leaves.", by: null })).steps.map(({ id }) => id)).toEqual([6]);
  });

  it("reads a step and a stage's question that hold one id, as a build that does not read the question leaves them, and refuses the second of two questions with one id", () => {
    const step = block("step: 2", "does: Publish.", "how: `make`", "grounds: It leaves.", "state: left");
    for (const text of [`${ASK}${step}`, `${step}${ASK}`]) {
      const record = readDecisionRecord(text);
      expect([record.refusals, record.stageQuestions.map(({ id }) => id), record.steps.map(({ id }) => id)]).toEqual([[], [2], [2]]);
    }
    const twice = readDecisionRecord(`${ASK}${ASK}`);
    expect([twice.stageQuestions.length, twice.refusals.map(({ why }) => why)]).toEqual([1, ["a block above holds the id 2: an id is given once over the record, so this block is not read"]]);
  });
});

describe("the questions of a stage's answer", () => {
  const ANSWER = `${askBlock({ asks: "Rename the file?", grounds: "The frame names it.", options: [["yes", "The import moves."]], default: "yes" })}\nThe rest is done.\n\n${askBlock({ asks: "Keep the flag?", grounds: "A comment names it." })}`;

  it("are read in the answer's order with the role and the stage that asked, and are none of a stage of another kind", () => {
    expect(questionsOfStage("fix-pass", 0, ANSWER)).toEqual([
      { asks: "Rename the file?", grounds: "The frame names it.", by: "crafter", at: { stage: "fix-pass", number: 0 }, options: [{ label: "yes", implies: "The import moves." }], default: "yes" },
      { asks: "Keep the flag?", grounds: "A comment names it.", by: "crafter", at: { stage: "fix-pass", number: 0 }, options: [], default: null },
    ]);
    expect([questionsOfStage("build", 2, ANSWER)[0], questionsOfStage("round", 2, ANSWER)[0]].map((asked) => [asked?.by, asked?.at])).toEqual([["crafter", { stage: "build", number: 2 }], ["proofer", { stage: "round", number: 2 }]]);
    expect((["frame", "inspection", "judgment"] as const).flatMap((kind) => questionsOfStage(kind, 1, ANSWER))).toEqual([]);
  });

  it("are added but for one the record holds whole at the same stage, whatever its ruling and the lines it was written on, and one asked in its words on other grounds, with other options or another default is another question (Q9)", () => {
    const ruled = decision(ASKED, stageRulingGrounds(1, "The frame."));
    expect(withStageQuestions(ruled, [ask(" Rename\nthe file? ", { grounds: "The frame\ndoes not say. " })])).toBe(ruled);
    const options = [{ label: "yes", implies: "" }];
    const others = [ask("Rename the file?", { grounds: "The case of failure 2 names it." }), ask("Rename the file?", { options }), ask("Rename the file?", { options, default: "yes" })];
    const more = withStageQuestions(ruled, others);
    expect([unruled(more), withStageQuestions(more, others) === more]).toEqual([[3, 4, 5], true]);
    const asked = withStageQuestions(ruled, [ask("Rename the file?", { at: { stage: "build", number: 2 } }), ask("Rename the file?", { at: { stage: "round", number: 1 } }), ask("Rename a file?"), ask("Rename a file?")]);
    expect(readDecisionRecord(asked).stageQuestions.map(({ id, asks, at }) => [id, asks, at.stage, at.number])).toEqual([[1, "Rename the file?", "build", 1], [3, "Rename the file?", "build", 2], [4, "Rename the file?", "round", 1], [5, "Rename a file?", "build", 1]]);
  });
});

describe("the questions of a work item's stages that have no ruling", () => {
  it("are each until a decision or a step by the orchestrator opens its grounds with the question's id, in the record's order", () => {
    let text = ["First?", "Second?", "Third?"].reduce((record, asks) => withStageQuestion(record, ask(asks)), "");
    expect(unruledQuestions(readDecisionRecord(text)).map(({ id, asks }) => [id, asks])).toEqual([[1, "First?"], [2, "Second?"], [3, "Third?"]]);
    text = decision(text, stageRulingGrounds(2, "The easiest to undo."));
    expect(readDecisionRecord(text).decisions[0]?.grounds).toBe("On question 2: The easiest to undo.");
    expect(unruled(text)).toEqual([1, 3]);
    text = step(text, stageRulingGrounds(1, "It leaves the machine."));
    expect(unruled(text)).toEqual([3]);
  });

  it("keep one whose ruling's opening another party wrote, that a ruling's grounds name later than their opening, or that another question's id opens with", () => {
    const opening = stageRulingGrounds(1, "The frame.");
    expect(unruled(decision(ASKED, opening, "crafter"))).toEqual([1]);
    expect(unruled(step(ASKED, opening, null))).toEqual([1]);
    expect(unruled(decision(ASKED, `The frame. ${opening}`))).toEqual([1]);
    expect(unruled(decision(ASKED, stageRulingGrounds(12, "The frame.")))).toEqual([1]);
  });

  it("hold none whose decision the person reversed, a commit then applied, or whose step the person took (Q11)", () => {
    const grounds = stageRulingGrounds(1, "The frame.");
    const reversed = withReversal(decision(ASKED, grounds), 2, "Rename it.");
    expect(unruled(reversed)).toEqual([]);
    expect(unruled(withApplied(reversed, 2, "abc1234"))).toEqual([]);
    expect(unruled(withStepTaken(step(ASKED, grounds), 2))).toEqual([]);
  });

  it("hold none a person answered in a question whose grounds open with its id, and keep it while that question stands open, and where the opening stands later or names another id (#2023, S10, H4)", () => {
    const answered = (grounds: string): string => withAnsweredQuestion(ASKED, { asks: "Rename the file?", grounds }, "Rename it.");
    expect(unruled(answered(stageRulingGrounds(1, "The crafter asked it.")))).toEqual([]);
    const asked = withQuestion(ASKED, { asks: "Rename the file?", grounds: stageRulingGrounds(1, "The crafter asked it.") });
    expect(unruled(asked)).toEqual([1]);
    expect(unruled(withAnswer(asked, 2, "Rename it."))).toEqual([]);
    expect(unruled(answered(`The crafter asked it. ${stageRulingGrounds(1, "")}`))).toEqual([1]);
    expect(unruled(answered(stageRulingGrounds(12, "The crafter asked it.")))).toEqual([1]);
  });

  it("are none in a record an earlier build wrote, whose rulings hold no opening (Q14)", () => {
    expect(readDecisionRecord(RECORD).stageQuestions).toEqual([]);
    expect(unruled(RECORD)).toEqual([]);
    expect(unruled(decision("", "The frame."))).toEqual([]);
  });
});

describe("a stage's question beside the person's own (Q15)", () => {
  it("is no question of the record's, none of the person's words and nothing a client is sent, and leaves the questions that are as they read", () => {
    const record = readDecisionRecord(ASKED);
    expect([record.questions, record.refusals, holdsWords(record), owedWords(null, ASKED)]).toEqual([[], [], false, { reversed: [], answered: [], taken: [] }]);
    const sent = recordSent({ record: readDecisionRecord(withQuestion(ASKED, { asks: "May it push?", grounds: "The person allows it." })), issue: null, routeUnread: [], recorded: NOTHING_RECORDED, since: new Map() });
    expect(sent.questions.map(({ asks }) => asks)).toEqual(["May it push?"]);
    expect([sent.unread, JSON.stringify(sent).includes("Rename the file?")]).toEqual([[], false]);
  });
});
