// The steps a stage's answer leaves for the person, as the work item's record
// of decisions takes them, and Owlery's sign on a step whose run left its
// stage owed. The daemon's chain (`daemon-chain-stage.ts`) and the chain
// command of a pane (`chain-command-left.ts`) take an answer's steps from
// here. This module writes no record: `stage-outcome.ts` gives the change
// that does.
import { type LeavesStep, leftStepsOf } from "./answers";
import { metFindingsOf, sentence } from "./met-findings";
import type { ChainStop } from "./says";
import { unreadSteps } from "./unread-blocks";

/** What a stage's answer leaves for the person. */
export interface AnswerSteps {
  /** The answer with an empty line in place of each line of the blocks of what the stage met outside its work item (`met-findings.ts#MetFindings.rest`), which every other reader of the answer is given: a line one of them names is the answer's own. */
  rest: string;
  /** A step for each action the answer leaves, in its order, then one for each finding it hands over, in its order, then one for each block in it that Owlery did not read and that may ask or leave something (`unread-blocks.ts#unreadSteps`), in its order. */
  steps: LeavesStep[];
  /** The refusal of each `leaves:` block that does not read, whose action is in none of the steps, or null where each reads. */
  refused: ChainStop | null;
}

/** The steps of the answer of a stage run as `role`. It throws nothing: a refused `leaves:` block stands beside the steps that read, for the caller to fail the stage with: the daemon keeps those, and the chain command names them (`chain-command-left.ts#recordingSteps`). */
export function answerStepsOf(answer: string, role: string): AnswerSteps {
  // What the stage met outside its work item is taken out first, so no such block, one Owlery cannot read among them, fails the stage or stands in its record.
  const met = metFindingsOf(answer, role);
  const { steps, refused } = leftStepsOf(met.rest);
  return { rest: met.rest, steps: [...steps, ...met.steps, ...unreadSteps(met.rest, role)], refused };
}

/** Owlery's sign, for a step of a run of `stage`, the name the chain's failure sentence gives it (`says.ts#stageName`). */
const signOf = (stage: string): string => `${stage} did not finish in the run that left this step, and a later run may leave the same act again in other words.`;

/**
 * The grounds of a step with the sign as their last sentence, and as they
 * stand where they end with it already. Each reader that tells one step from
 * another takes its `does:`, its `how:` or the opening of its `grounds:`, so a
 * signed step reads as it would with no sign.
 */
export function signedGrounds(grounds: string, stage: string): string {
  const said = grounds.trim();
  return said.endsWith(signOf(stage)) ? said : `${sentence(said)} ${signOf(stage)}`;
}
