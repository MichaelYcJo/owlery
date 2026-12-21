// The models a person can choose for a stage, and the words the window says
// of them. A person's default model of a stage is the daemon's state and not
// a client's own, so the daemon, the window and the chain command read the
// choices here (docs/aicd.md, A workflow as data). The four are the aliases
// Claude Code 2.1.332 reads for `--model`, as its `--help` and the list its
// binary holds gave them on 2026-11-29, and the ones a pane's subagent tool
// takes: a full model's name reaches no pane's subagent, so a person chooses
// none, though a workflow file may still name one.
import { CHAIN_STAGES, ROLE_STAGES, type RoleStage } from "./protocol-roles";
import type { StageRange } from "./stage-ranges";

/** The models a person can choose, in the order a menu offers them. */
export const MODEL_CHOICES = ["fable", "opus", "sonnet", "haiku"] as const;
export type ModelChoice = (typeof MODEL_CHOICES)[number];

/** The window's word for each choice. */
export const MODEL_WORDS: Readonly<Record<ModelChoice, string>> = { fable: "Fable", opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };

/** A stage's name, as a pair of `ROLE_STAGES` names it. */
export type StageName = RoleStage["stage"];

/** The window's name of each stage, which the Settings dialog's rows and the batch's question of a model read. */
export const STAGE_WORDS: Readonly<Record<StageName, string>> = { frame: "Frames", build: "Builds", round: "Review rounds", "fix-pass": "Fix passes", inspection: "Inspection", judgment: "Judgments between rounds", settle: "Release settles" };

/** The pairs of `CHAIN_STAGES` that run after a work item's batch, in that order: every pair but the frame's, which runs before the batch is written. The batch asks the orchestrator's model for one of these that has no range, and the frame's model is the orchestrator's to choose only where the person's range of it holds more than one model (daemon/judged-models.ts#stagesOpen). */
export const AFTER_BATCH: readonly RoleStage[] = CHAIN_STAGES.filter(({ stage }) => stage !== "frame");

/** The orchestrator's choice of a model for a stage, in its judgment of a route left to it: applied inside the stage's range, or asked in the batch for a stage with no range. */
export interface ModelRecommendation {
  stage: StageName;
  model: ModelChoice;
  /** The grounds as the orchestrator wrote them, what the record says it costs among them. */
  grounds: string;
}

/** A choice of the judgment's answer with the person's range of its stage as the judgment's prompt listed it, or null where the prompt listed the stage with no range and the batch asks the choice. */
export interface JudgedModel extends ModelRecommendation {
  range: StageRange | null;
}

/** A model the judgment applied inside its stage's range with no question, as an `applies:` line of the routing's judged `route` block records it: the model, and the model the orchestrator chose where the range brought it to its nearest end, or null where it stood inside. */
export interface AppliedModel {
  stage: StageName;
  model: ModelChoice;
  from: ModelChoice | null;
  grounds: string;
}

/**
 * The stages as the window and a client read them: each pair of
 * `ROLE_STAGES` in that order, the person's default or null, the stage's
 * model in its workflow or module file, or null where the file names none or
 * the daemon read no workflow, and the lowest and the highest of the person's
 * range of the stage (./stage-ranges), each null where that side is open. A
 * daemon of an earlier build sends neither end, and a client reads their
 * absence as a daemon that keeps no range.
 */
export interface StageModels {
  stages: { pair: RoleStage; personal: ModelChoice | null; workflow: string | null; lowest?: ModelChoice | null; highest?: ModelChoice | null }[];
}

/** Whether a value that came from a file or from another process is one of the choices. */
export function isModelChoice(value: unknown): value is ModelChoice {
  return MODEL_CHOICES.some((choice) => choice === value);
}

/** Whether a value that came from a file or from another process names a stage of `ROLE_STAGES`. */
export function isStageName(value: unknown): value is StageName {
  return ROLE_STAGES.some((pair) => pair.stage === value);
}

/** Whether a value that came from a file or from another process names a stage a work item's chain runs, one of `CHAIN_STAGES`: a work item's routing and its batch choose no model of a release's settle. */
export function isChainStageName(value: unknown): value is StageName {
  return CHAIN_STAGES.some((pair) => pair.stage === value);
}

/** The value of a menu's option that follows the workflow's model where that model is none of the choices. */
export const FOLLOWS_WORKFLOW = "";

/** One row of the Settings dialog: its stage and name, the menu's options and the value it stands on, the value "Use the default" moves it to, whether the stage follows the workflow's model now, the workflow's model as the daemon said it, and the person's range, or undefined where the daemon keeps no range and the row draws no range menu. */
export interface StageRow {
  stage: StageName;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  defaultValue: string;
  followsDefault: boolean;
  workflow: string | null;
  range: StageRange | undefined;
}

/**
 * The Settings dialog's rows of the stages, and the sentence under them, from
 * what the daemon last said. A menu offers the four choices, and where the
 * workflow's model of the stage is none of them, one more option first: the
 * model's name as the file states it, or "Claude Code's default" where the
 * file names none. It stands on the stage's model in force: the person's
 * default, or the workflow's. A row holds the person's range where the
 * daemon sends one, and the sentence then says what a range does.
 */
export function settingsRows(models: StageModels): { rows: StageRow[]; says: string } {
  const rows = models.stages.map(({ pair, personal, workflow, lowest, highest }): StageRow => {
    const extra = isModelChoice(workflow) ? [] : [{ value: FOLLOWS_WORKFLOW, label: workflow ?? "Claude Code's default" }];
    const defaultValue = isModelChoice(workflow) ? workflow : FOLLOWS_WORKFLOW;
    return {
      stage: pair.stage,
      label: STAGE_WORDS[pair.stage],
      options: [...extra, ...MODEL_CHOICES.map((choice) => ({ value: choice, label: MODEL_WORDS[choice] }))],
      value: personal ?? defaultValue,
      defaultValue,
      followsDefault: personal === null,
      workflow,
      range: lowest === undefined && highest === undefined ? undefined : { lowest: lowest ?? null, highest: highest ?? null },
    };
  });
  const workflows = new Set(models.stages.map(({ workflow }) => workflow));
  const [one] = [...workflows];
  const own = workflows.size === 1 && isModelChoice(one) ? `the Owl Chain's own, ${MODEL_WORDS[one]},` : "the Owl Chain's own";
  const ranged = rows.some(({ range }) => range !== undefined);
  const bound = ranged ? " A lowest and a highest keep a stage between them, and the orchestrator chooses inside them with no question. A work item's routing can still choose any model for any of its stages." : " A work item's routing can choose another model for any of its stages.";
  return { rows, says: `Each stage runs on the model set here, and on ${own} where none is set.${bound}` };
}

/** What a menu's value asks the daemon for: null for the option that follows the workflow's model, and any other value as it stands, a choice, which the daemon refuses where it is none. */
export function chosenOf(value: string): ModelChoice | null {
  return value === FOLLOWS_WORKFLOW ? null : (value as ModelChoice);
}
