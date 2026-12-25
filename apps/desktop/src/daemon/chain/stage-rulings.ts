// What ties a ruling of the orchestrator to the question of a stage it rules
// on, in a work item's record of decisions. A stage's question is a block of
// its own there (`record-blocks.ts#STAGE_QUESTION_BLOCK`) and holds no state:
// the ruling is the mark, a decision or a step by the orchestrator whose
// `grounds:` line opens with the question's id, so a ruling never stands
// without its mark. This module writes that opening and reads which questions
// lack a ruling. It starts no process, reads no file and imports no code but
// types, so the settle's command, which runs with none of the daemon's native
// modules (`settle.ts`), can ask it. The question of an inspector stands in
// `inspection.md` and is tied to its ruling by `inspector-ruling.ts`.
import type { DecisionRecord, StageQuestion } from "../decision-record-text";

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
  const rulings = [...decisions, ...steps].filter(({ by }) => by === "orchestrator");
  return stageQuestions.filter(({ id }) => !rulings.some(({ grounds }) => grounds.startsWith(stageRulingGrounds(id, ""))));
}
