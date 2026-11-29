// The model each stage runs on: the person's default of each stage, which the
// daemon keeps in its run folder, and the order of precedence that gives a
// stage its model, which the daemon's launch and a pane's chain command both
// call (docs/iadd.md, A workflow as data). Nothing here knows the `Daemon`
// class, and the chain command reads the same file from the run folder its
// environment names.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROLE_STAGES } from "../shared/protocol";
import { MODEL_CHOICES, type ModelChoice, type StageModels, type StageName, isModelChoice } from "../shared/stage-models";
import { type Stage, type Workflow, stageFor } from "./workflow";
import { writeWholeFile } from "./whole-file";

/** The items of a list as a sentence names them: joined by commas, the last by `last`. */
function listed(items: readonly string[], last: "and" | "or"): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${last} ${items.at(-1) ?? ""}`;
}

/** The refusal of a stage that is none of `ROLE_STAGES`, which names the stages. */
export function noStageSays(stage: unknown): string {
  return `There is no stage ${JSON.stringify(stage)}: the stages are ${listed(ROLE_STAGES.map(({ stage: name }) => name), "and")}.`;
}

/** The refusal of a model that is none of `MODEL_CHOICES`, which names the choices. */
export function noChoiceSays(model: unknown): string {
  return `A stage runs on ${listed(MODEL_CHOICES, "or")}, and ${JSON.stringify(model)} is none of them.`;
}

/** The file of the run folder the person's defaults stand in. */
export const STAGE_MODELS_FILE = "stage-models.json";

/** Where a stage's model came from: the work item's `Models` row, the person's default, the stage's model in its workflow or module file, or the CLI's own default. */
export type Rung = "routing" | "person" | "workflow" | "cli";

/**
 * The model a stage runs on: the work item's choice `routed`, then the
 * person's default `personal`, then the stage's `model`, then null, the
 * CLI's own default, with the rung it came from.
 */
export function modelFor(stage: Pick<Stage, "model">, routed: ModelChoice | null, personal: ModelChoice | null): { model: string | null; from: Rung } {
  if (routed !== null) return { model: routed, from: "routing" };
  if (personal !== null) return { model: personal, from: "person" };
  if (stage.model !== null) return { model: stage.model, from: "workflow" };
  return { model: null, from: "cli" };
}

/**
 * The person's default model of each stage. It is the daemon's state: it
 * lives in `stage-models.json` in the run folder, as `{"round":"sonnet"}`, one
 * key for each stage that holds a choice, readable by the user alone, and is
 * read at the store's start, so the defaults outlive the daemon. Only the
 * keys of the stages of `ROLE_STAGES` are read, a value that is no choice is
 * read as no default for its stage, and a file that holds no object, or none,
 * as no default at all. Given no run folder, the defaults are kept in memory
 * alone.
 */
export class StageModelsStore {
  private readonly chosen = new Map<StageName, ModelChoice>();
  private readonly file: string | undefined;

  constructor(runDir: string | undefined) {
    this.file = runDir === undefined ? undefined : join(runDir, STAGE_MODELS_FILE);
    if (this.file === undefined) return;
    let value: unknown;
    try {
      value = JSON.parse(readFileSync(this.file, "utf8"));
    } catch {
      // No person has chosen here, or the file is not ours.
      return;
    }
    if (typeof value !== "object" || value === null) return;
    // Only the stages' own keys are read, so a key that names no stage is never taken.
    for (const { stage } of ROLE_STAGES) {
      const model = (value as Record<string, unknown>)[stage];
      if (isModelChoice(model)) this.chosen.set(stage, model);
    }
  }

  /** The person's default of a stage, or null where the stage follows its workflow's model. */
  get(stage: StageName): ModelChoice | null {
    return this.chosen.get(stage) ?? null;
  }

  /** Sets a stage's default, or takes it out at null. It is held before it is written, so a write that throws leaves the store with it in memory. */
  set(stage: StageName, model: ModelChoice | null): void {
    if (model === null) this.chosen.delete(stage);
    else this.chosen.set(stage, model);
    if (this.file === undefined) return;
    const whole = Object.fromEntries(ROLE_STAGES.flatMap(({ stage: name }) => {
      const kept = this.chosen.get(name);
      return kept === undefined ? [] : [[name, kept]];
    }));
    writeWholeFile(this.file, JSON.stringify(whole));
  }
}

/** The stages as a client reads them: each pair of `ROLE_STAGES`, the person's default from the store, and the stage's model in `workflow`, or null where no workflow was read. */
export function stageModelsOf(store: StageModelsStore, workflow: Workflow | null): StageModels {
  return { stages: ROLE_STAGES.map((pair) => ({ pair, personal: store.get(pair.stage), workflow: workflow === null ? null : stageFor(workflow, pair).model })) };
}
