// What ties a ruling to the question of a stage it rules on, in a work item's
// record of decisions. A stage's question is a block of
// its own there (`record-blocks.ts#STAGE_QUESTION_BLOCK`) and holds no state:
// the ruling is the mark, a decision or a step by the orchestrator, a
// question the person answered at a settle (issue #2023), or the step Owlery
// leaves over it once the work merged (`unruled-questions.ts`), taken, whose
// `grounds:` line opens with the question's id, so a ruling never stands
// without its mark. This module writes that opening and reads which questions
// lack a ruling. It starts no process, reads no file and imports no code but
// that of the shared words, so the settle's command, which runs with none of the daemon's native
// modules (`settle.ts`), can ask it. The question of an inspector stands in
// `inspection.md` and is tied to its ruling by `inspector-ruling.ts`.
import { asksUnruled } from "../../shared/finding-step";
import type { DecisionRecord, StageQuestion } from "../decision-record-text";

/** The `grounds:` line of a ruling on the stage's question of that id: the opening first, so the cut of a long text leaves it, and then the grounds. */
export function stageRulingGrounds(id: number, grounds: string): string {
  return `On question ${String(id)}: ${grounds}`;
}

/**
 * The questions of the work item's stages that have no ruling, in the
 * record's order. A question has its ruling where a decision or a step by
 * `orchestrator`, or an `answered` question, opens its grounds as
 * `stageRulingGrounds` writes them for its id. The state of the decision or of
 * the step is not read, so a decision the person reversed and a step the
 * person took rule as before. The step Owlery leaves over a question
 * (`shared/finding-step.ts#asksUnruled`) rules once the person took it, and
 * says that nothing did while it stands left.
 */
export function unruledQuestions(record: Pick<DecisionRecord, "stageQuestions" | "decisions" | "steps" | "questions">): StageQuestion[] {
  const said = rulings(record);
  return record.stageQuestions.filter(({ id }) => !said.some(({ grounds }) => opensOn(grounds, id)));
}

/** The id of the stage's question a `grounds:` line opens on, or null where it opens on none. */
export function rulesOn(grounds: string): number | null {
  const id = /^On question ([1-9][0-9]*): /u.exec(grounds)?.[1];
  return id === undefined ? null : Number(id);
}

/** Whether a `grounds:` line opens on the stage's question of the id. */
const opensOn = (grounds: string, id: number): boolean => grounds.startsWith(stageRulingGrounds(id, ""));

/** What rules on the stages' questions of a record: the `grounds:` line of each decision and step by `orchestrator`, of each taken step Owlery left over a question, and of each answered question, with the words it rules in, null for the step Owlery left, which says that the person decided and not what. */
function rulings({ decisions, steps, questions }: Pick<DecisionRecord, "decisions" | "steps" | "questions">): { grounds: string; says: string | null }[] {
  return [
    ...decisions.filter(({ by }) => by === "orchestrator").map(({ grounds, decided }) => ({ grounds, says: decided })),
    ...steps.filter(({ by }) => by === "orchestrator").map(({ grounds, does }) => ({ grounds, says: does })),
    ...steps.filter((step) => asksUnruled(step) && step.state === "taken").map(({ grounds }) => ({ grounds, says: null })),
    ...questions.flatMap(({ grounds, state }) => (state.is === "answered" ? [{ grounds, says: state.answer }] : [])),
  ];
}

/** The ruling on the stage's question of the id, with the words it rules in or null where the record holds none of them, or null where the question has no ruling (`unruledQuestions`). Of more than one, the person's answer stands over a step and a step over a decision, and the later of a kind over the earlier. */
export function rulingOn(record: Pick<DecisionRecord, "decisions" | "steps" | "questions">, id: number): { says: string | null } | null {
  const ruling = rulings(record).findLast(({ grounds }) => opensOn(grounds, id));
  return ruling === undefined ? null : { says: ruling.says };
}
