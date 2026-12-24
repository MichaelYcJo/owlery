// What ties a ruling of the orchestrator to the question of a stage it rules
// on, in a work item's record of decisions. A stage's question is a block of
// its own there (`record-blocks.ts#STAGE_QUESTION_BLOCK`) and holds no state:
// the ruling is the mark, a decision or a step by the orchestrator whose
// `grounds:` line opens with the question's id, so a ruling never stands
// without its mark. This
// module gives the questions of a stage's answer as the record takes them,
// adds them to it, writes that opening and reads which questions lack a
// ruling. It
// starts no process and reads no file. The question of an inspector stands in
// `inspection.md` and is tied to its ruling by `inspector-ruling.ts`.
import type { ChainStageKind } from "../../shared/protocol-chain";
import { type AskingStage, type DecisionRecord, type NewStageQuestion, type StageQuestion, oneLine, readDecisionRecord, withStageQuestion } from "../decision-record-text";
import { type Ask, asksOf } from "./answers";
import { ORCHESTRATOR } from "./judgments";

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
 * already holds: the same words asked at the same stage, whatever its grounds
 * and its options. So a stage that runs again adds no second block, and a
 * question that has its ruling is not ruled on again.
 */
export function withStageQuestions(text: string, questions: readonly NewStageQuestion[]): string {
  return questions.reduce((next, question) => {
    const { asks, at } = question;
    const held = readDecisionRecord(next).stageQuestions.some((each) => each.asks === oneLine(asks) && each.at.stage === at.stage && each.at.number === at.number);
    return held ? next : withStageQuestion(next, question);
  }, text);
}

/** The `grounds:` line of a ruling on the stage's question of that id: the opening first, so the cut of a long text leaves it, and then the orchestrator's grounds. */
export function stageRulingGrounds(id: number, grounds: string): string {
  return `On question ${String(id)}: ${grounds}`;
}

/**
 * The questions of the work item's stages that have no ruling, in the
 * record's order. A question has its ruling where a decision or a step by
 * `orchestrator` opens its grounds as `stageRulingGrounds` writes them for its
 * id. The state of that block is not read, so a decision the person reversed
 * and a step the person took rule as before.
 */
export function unruledQuestions({ stageQuestions, decisions, steps }: Pick<DecisionRecord, "stageQuestions" | "decisions" | "steps">): StageQuestion[] {
  const rulings = [...decisions, ...steps].filter(({ by }) => by === ORCHESTRATOR.role);
  return stageQuestions.filter(({ id }) => !rulings.some(({ grounds }) => grounds.startsWith(stageRulingGrounds(id, ""))));
}
