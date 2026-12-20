// What the orchestrator's judgment of a route chooses inside the person's
// ranges: the stages its prompt lists as open to a choice of a model, and
// what its choices come to at the judgment's commit, an `applies:` line and
// the `Models` row for a stage with a range, and a question of the batch for
// a stage with no range (docs/aicd.md, Where a workflow is stored, and how
// one is shared). The prompt that lists them is `chain/judgments.ts`'s, and
// the commit that writes them is `stages-before-build.ts#recordRouteJudgment`.
import { CHAIN_STAGES } from "../shared/protocol-roles";
import { AFTER_BATCH, type AppliedModel, type JudgedModel, type ModelChoice, type ModelRecommendation, type StageName, isChainStageName } from "../shared/stage-models";
import { type StageRange, modelsIn, nearestEnd, rangeOf } from "../shared/stage-ranges";
import { type Workflow, holdsStage } from "./workflow";

/** A stage the judgment of a route may choose a model for, as its prompt lists it, with the person's range of it, or null where it has none and the batch asks the choice. */
export interface OpenStage {
  stage: StageName;
  range: StageRange | null;
}

/**
 * The stages the judgment of a route lists as open to a choice of a model,
 * in the order of `CHAIN_STAGES`, from the person's range of each: each stage
 * after the batch (`AFTER_BATCH`) with no range or a range of more than one
 * model, and the frame where its range holds more than one model. A stage
 * whose range holds one model runs on it, so no choice is open, and the
 * frame with no range runs before the batch that would ask it. Only the
 * stages the skeleton of `workflow` runs are listed (`workflow.ts#holdsStage`),
 * every stage where no workflow was read, as `stage-models.ts#stagesInForce`
 * lists them.
 */
export function stagesOpen(ranges: (stage: StageName) => StageRange | null, workflow: Pick<Workflow, "stages"> | null): OpenStage[] {
  return CHAIN_STAGES.flatMap((pair) => {
    const { stage } = pair;
    if (workflow !== null && !holdsStage(workflow, pair)) return [];
    const range = ranges(stage);
    const open = range === null ? AFTER_BATCH.some((pair) => pair.stage === stage) : modelsIn(range).length > 1;
    return open ? [{ stage, range }] : [];
  });
}

/**
 * The stages a prompt listed as open (`stagesOpen`), read back from what was
 * written of them as JSON, or null where the value is no such list: a list
 * whose each entry names a stage of `CHAIN_STAGES` and a range that reads
 * (`shared/stage-ranges.ts#rangeOf`), an open end written as null, or null.
 */
export function openStagesOf(value: unknown): OpenStage[] | null {
  if (!Array.isArray(value)) return null;
  const open: OpenStage[] = [];
  for (const entry of value as unknown[]) {
    const { stage, range } = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
    // The range's file leaves an open end out, and the listing writes it as null.
    const read = range === null ? null : rangeOf(typeof range === "object" ? Object.fromEntries(Object.entries(range).filter(([, end]) => end !== null)) : range);
    if (!isChainStageName(stage) || range === undefined || (range !== null && read === null)) return null;
    open.push({ stage, range: read });
  }
  return open;
}

/**
 * What the judgment's choices of a model come to at its commit, given the
 * work item's `Models` row `routed` as that commit reads it, each in the
 * answer's order: a stage the row names keeps the row's model, and its
 * choice is dropped, applied or asked; a choice for a stage the prompt
 * listed with a range is applied, brought to the range's nearest end where
 * it stands outside it (`shared/stage-ranges.ts#nearestEnd`), with the model
 * it was brought from; and a choice for a stage the prompt listed with no
 * range is asked in the batch.
 */
export function judgedModelsOf(models: readonly JudgedModel[], routed: ReadonlyMap<StageName, ModelChoice>): { applies: AppliedModel[]; asks: ModelRecommendation[] } {
  const applies: AppliedModel[] = [];
  const asks: ModelRecommendation[] = [];
  for (const { stage, model, grounds, range } of models) {
    if (routed.has(stage)) continue;
    if (range === null) {
      asks.push({ stage, model, grounds });
      continue;
    }
    const end = nearestEnd(model, range);
    applies.push({ stage, model: end ?? model, from: end === null ? null : model, grounds });
  }
  return { applies, asks };
}
