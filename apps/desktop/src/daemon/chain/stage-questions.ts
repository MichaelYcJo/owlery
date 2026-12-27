// The questions a stage's answer asks, as a work item's record of decisions
// holds them, each a block of its own there
// (`record-blocks.ts#STAGE_QUESTION_BLOCK`). This module gives the questions
// of an answer as the record takes them and adds them to it. It starts no
// process and reads no file. What ties a ruling to one is
// `stage-rulings.ts`'s.
import type { ChainStageKind } from "../../shared/protocol-chain";
import { type AskingStage, type NewStageQuestion, readDecisionRecord, withStageQuestion } from "../decision-record-text";
import { type Ask, asksOf } from "./answers";

/** Whether a stage of the kind is one whose questions the record of decisions takes. */
const asking = (kind: ChainStageKind): kind is AskingStage["stage"] => kind === "build" || kind === "round" || kind === "fix-pass";

/** A question of the stage's answer as the record of decisions takes it, with the role that asked. */
export function stageQuestion(at: AskingStage, ask: Ask): NewStageQuestion {
  return { ...ask, by: at.stage === "round" ? "proofer" : "crafter", at };
}

/** The questions the answer of a stage of the daemon's chain asks, in the answer's order, each at the kind and the round the stage is listed under. None for a stage of another kind: a framer's questions stand in `frame/questions.md`, and an inspector's in its verdict. It throws a `ChainStop` where the reader refuses one (`answers.ts#asksOf`). */
export function questionsOfStage(kind: ChainStageKind, round: number, answer: string): NewStageQuestion[] {
  return asking(kind) ? asksOf(answer).map((ask) => stageQuestion({ stage: kind, number: round }, ask)) : [];
}

/**
 * The text with each question given at its end, but for one the record
 * already holds: the same words at the same stage, on the same grounds and
 * with the same options and default. So a stage that runs again and hands
 * back the same question adds no second block, and that question is not
 * ruled on again. Every pass under one round bears one stage, `fix-pass` and
 * the round, so its grounds are what tell a question of one from the same
 * words asked by another.
 */
export function withStageQuestions(text: string, questions: readonly NewStageQuestion[]): string {
  return questions.reduce((next, question) => {
    // Each side as the record writes and reads it, but for the id and the line its block takes.
    const whole = (text: string): string[] => readDecisionRecord(text).stageQuestions.map((each) => JSON.stringify({ ...each, id: 0, line: 0 }));
    const [given = ""] = whole(withStageQuestion("", question));
    const held = whole(next).includes(given);
    return held ? next : withStageQuestion(next, question);
  }, text);
}
