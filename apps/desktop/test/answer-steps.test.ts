// layer: logic
// The steps a stage's answer leaves (`src/daemon/chain/answer-steps.ts`): their
// order, those that stand beside a block Owlery refuses, and the sign on a step
// whose run left its stage owed, which changes no reading of the step. Each
// kind of block's own reading is `chain-answers.test.ts`'s and
// `met-findings.test.ts`'s, and what becomes of the steps in the record of
// decisions is `stage-outcome.test.ts`'s and `chain-failed-steps.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answerStepsOf, signedGrounds } from "../src/daemon/chain/answer-steps";
import { asksOf, closesOf, leftStepsOf } from "../src/daemon/chain/answers";
import { putOffSteps } from "../src/daemon/chain/settlement";
import { readDecisionRecord, withStep } from "../src/daemon/decision-record-text";
import { stageChange } from "../src/daemon/stage-outcome";
import { filesIssue, isFindingStep, isKeptFinding } from "../src/shared/finding-step";
import type { LeftStep } from "../src/shared/protocol-decisions";
import { askBlock, leavesBlock, metBlock } from "./chain-roles";

const STAGE = "The fix pass of round 2";
const SIGN = "The fix pass of round 2 did not finish in the run that left this step, and a later run may leave the same act again in other words.";
const PUBLISH = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
const FOUND = metBlock("The archive loses a line.", "loses");

describe("the steps a stage's answer leaves", () => {
  it("are its actions and then its findings, each in the answer's order, beside the answer without its findings (H2)", () => {
    const { rest, steps, refused } = answerStepsOf(`${metBlock("The list scrolls.", "convenience")}\n${PUBLISH}\n${FOUND}\n${leavesBlock("Tell the team.", "By mail.", "They wait.")}`, "crafter");
    expect([steps.map(({ does }) => does), refused]).toEqual([["Publish the page.", "Tell the team.", "Kept in the list, a finding outside this work: The list scrolls.", "File an issue for a finding outside this work: The archive loses a line."], null]);
    expect([rest.includes("met:"), rest.includes("leaves: Publish the page.")]).toEqual([false, true]);
    expect(answerStepsOf("The pass is done.", "crafter")).toEqual({ rest: "The pass is done.", steps: [], refused: null });
  });

  it("that read stand beside the refusal of a `leaves:` block that does not, which names its line and says that its step stands in no record, and the answer still gives its questions (S6)", () => {
    const { rest, steps, refused } = answerStepsOf(`${PUBLISH}${"```aicd\nleaves: Deploy.\ngrounds: It leaves.\n```\n"}${askBlock({ asks: "Which store?", grounds: "None." })}${FOUND}`, "crafter");
    expect(steps.map(({ does }) => does)).toEqual(["Publish the page.", "File an issue for a finding outside this work: The archive loses a line."]);
    expect(refused?.message).toBe("the reader refuses line 6 of its answer's step: the leaves block holds no `how:` line, and it holds one; that step stands in no record");
    expect(asksOf(rest).map(({ asks }) => asks)).toEqual(["Which store?"]);
  });

  it("name in a refusal the line of the answer as it was handed over, below a finding whose block is taken out of it, for an action, a question and a close alike (#2059 S8)", () => {
    // Its blocks stand on lines 1 to 7 and from line 8, whatever ends them.
    for (const [found, end] of [[FOUND, "\n"], [FOUND.replaceAll("\n", "\r\n"), "\r\n"]] as const) {
      expect(answerStepsOf(found, "crafter").rest).toBe(end.repeat(7));
      const below = (...lines: string[]): string => answerStepsOf(`${found}${["```aicd", ...lines, "```", ""].join(end)}`, "crafter").rest;
      expect(leftStepsOf(below("leaves: Deploy.", "grounds: It leaves.")).refused?.message).toMatch(/^the reader refuses line 8 of its answer's step: the leaves block holds no `how:` line/u);
      expect(() => asksOf(below("asks: Which store?", "grounds:"))).toThrow(/^the reader refuses line 10 of its answer's question: `grounds:` does not read whole/u);
      expect(() => closesOf(below("closes: 1", "verdict: done"), [{ number: 1, close: null }])).toThrow(/^the reader refuses line 10 of its answer's close: `verdict: done` does not read whole/u);
    }
  });
});

describe("Owlery's sign on a step", () => {
  it("is the last sentence of its grounds, after a full stop, and is written no second time (H1)", () => {
    expect([signedGrounds("It leaves the machine.", STAGE), signedGrounds(" It leaves the machine ", STAGE)]).toEqual([`It leaves the machine. ${SIGN}`, `It leaves the machine. ${SIGN}`]);
    expect(signedGrounds(`It leaves the machine. ${SIGN}`, STAGE)).toBe(`It leaves the machine. ${SIGN}`);
  });

  const written = (step: Pick<LeftStep, "does" | "how" | "grounds" | "by">): LeftStep => {
    const [held] = readDecisionRecord(withStep("", step)).steps;
    if (held === undefined) throw new Error("the record holds no step");
    return held;
  };
  const [action] = answerStepsOf(PUBLISH, "crafter").steps;
  const [files] = answerStepsOf(FOUND, "crafter").steps;
  const [keeps] = answerStepsOf(metBlock("The list scrolls.", "convenience"), "crafter").steps;
  const putOff = (costs: "loses" | "convenience") => putOffSteps(1, [{ finding: 2, settles: "follow-up", costs, costsWhy: "A run told so." }], [{ number: 2, heading: "The reader takes any version" }], "agentory/threads/1-a/trail/rounds/round-1.md", "feature");
  it.each([
    ["an action", { ...action!, by: "crafter" }, [false, false, false]],
    ["a finding that files an issue", { ...files!, by: "crafter" }, [true, true, false]],
    ["a kept finding", { ...keeps!, by: "crafter" }, [true, false, true]],
    ["the step that files a round's put-off findings", { ...putOff("loses").files!, by: "owlery" }, [true, true, false]],
    ["the step that keeps a round's put-off findings", { ...putOff("convenience").keeps!, by: "owlery" }, [true, false, true]],
  ] as [string, Pick<LeftStep, "does" | "how" | "grounds" | "by">, boolean[]][])("changes no reading of %s, and the same words are left no second time beside it (S10)", (_what, step, kinds) => {
    const told = (each: LeftStep): boolean[] => [isFindingStep(each), filesIssue(each), isKeptFinding(each)];
    const signed = { ...step, grounds: signedGrounds(step.grounds, STAGE) };
    expect([told(written(step)), told(written(signed))]).toEqual([kinds, kinds]);
    const held = withStep("", signed);
    expect(stageChange([step], [], { role: "proofer", stage: STAGE }, [], () => undefined)?.(held, false)).toBe(held);
  });
});
