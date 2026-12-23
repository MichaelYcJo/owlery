// The model each stage runs on: the person's default of each stage, which the
// daemon keeps in its run folder, the work item's choice in the `Models` row
// of its routing, the order of precedence that gives a stage its model, which
// the daemon's launch and a pane's chain command both call (docs/aicd.md, A
// workflow as data), and the record of the models the stages ran on, which a
// recommendation at routing cites. The person's range of a stage bounds the
// model the order gives it short of the work item's choice
// (../shared/stage-ranges). Nothing here knows the `Daemon` class, and the
// chain command reads the same files from the run folder its environment
// names.
import { join, relative } from "node:path";
import { GUESS_COUNTED_WORDS } from "../shared/guessed-cost";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { CHAIN_STAGES, ROLE_STAGES, type RoleStage, SETTLER } from "../shared/protocol-roles";
import { MODEL_CHOICES, type ModelChoice, type StageModels, type StageName, isModelChoice, isStageName } from "../shared/stage-models";
import { type StageRange, nearestEnd } from "../shared/stage-ranges";
import { ROUTING_FILE } from "./decision-record";
import { chosenModels, routeRows } from "./routing-declaration";
import { type Stage, type Workflow, holdsStage, stageFor } from "./workflow";
import { type SetAside, StateFile, type Taken, readStateFile, settingsSays } from "./state-file";
import { fileAt } from "./commit-reads";
import type { OpenStage } from "./judged-models";
import { type ClearedPart, type ModelOutcome, clearedOf } from "./model-outcomes";

/** The items of a list as a sentence names them: joined by commas, the last by `last`. */
export function listed(items: readonly string[], last: "and" | "or"): string {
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

/** Where a stage's model came from: the work item's `Models` row, the person's default, the stage's model in its workflow or module file, the CLI's own default, or the nearest end of the person's range of the stage, which one of the three before it gave outside the range. */
export type Rung = "routing" | "person" | "workflow" | "cli" | "range";

/**
 * The model a stage runs on: the work item's choice `routed`, then the
 * person's default `personal`, then the stage's `model`, then null, the
 * CLI's own default, with the rung it came from. Where one of the last three
 * stands outside the person's `range` of the stage, the stage runs on the
 * range's nearest end instead (`shared/stage-ranges.ts#nearestEnd`), and the
 * rung is `range`. No range moves the work item's choice.
 */
export function modelFor(stage: Pick<Stage, "model">, routed: ModelChoice | null, personal: ModelChoice | null, range: StageRange | null): { model: string | null; from: Rung } {
  if (routed !== null) return { model: routed, from: "routing" };
  const given: { model: string | null; from: Rung } = personal !== null ? { model: personal, from: "person" } : stage.model !== null ? { model: stage.model, from: "workflow" } : { model: null, from: "cli" };
  const end = nearestEnd(given.model, range);
  return end === null ? given : { model: end, from: "range" };
}

/** The reading of `stage-models.json`: the choice of each stage of `ROLE_STAGES` that holds one, and the file as unread where it is no object, or where the value under such a stage's key is no choice. A key that names no stage is never taken, and makes no file unread. */
function defaultsRead(json: unknown): Taken<Map<StageName, ModelChoice>> {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { taken: null, unread: true };
  const taken = new Map<StageName, ModelChoice>();
  let unread = false;
  for (const { stage } of ROLE_STAGES) {
    const model = (json as Record<string, unknown>)[stage];
    if (isModelChoice(model)) taken.set(stage, model);
    else if (model !== undefined) unread = true;
  }
  return { taken, unread };
}

/** The person's default of a stage as the file of the run folder holds it now, for a pane's chain command: it reads the file as the store does, and moves, writes and says nothing of one that does not read (`state-file.ts#readStateFile`). */
export function personalDefaults(runDir: string): (stage: StageName) => ModelChoice | null {
  const { taken } = readStateFile(join(runDir, STAGE_MODELS_FILE), defaultsRead);
  return (stage) => taken?.get(stage) ?? null;
}

/**
 * The person's default model of each stage. It is the daemon's state: it
 * lives in `stage-models.json` in the run folder, as `{"round":"sonnet"}`, one
 * key for each stage that holds a choice, readable by the user alone, and is
 * read at the store's start, so the defaults outlive the daemon. Only the
 * keys of the stages of `ROLE_STAGES` are read, a value that is no choice is
 * read as no default for its stage, and a file that holds no object, or none,
 * as no default at all. A file that stands and holds such a value or no
 * object is kept aside at the store's start or, where it cannot be moved,
 * never written over (`state-file.ts#StateFile`), and `setAside()` answers
 * what became of it. Given no run folder, the defaults are kept in memory
 * alone.
 */
export class StageModelsStore {
  private readonly chosen: Map<StageName, ModelChoice>;
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, STAGE_MODELS_FILE);
    this.chosen = this.file.start(defaultsRead, (refused) => settingsSays({ what: "the default models you set for the stages", lost: "no change to the default models" }, refused), now) ?? new Map<StageName, ModelChoice>();
    this.file.renew(() => this.text());
  }

  /** What became of a file the store could not read whole at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The person's default of a stage, or null where the stage follows its workflow's model. */
  get(stage: StageName): ModelChoice | null {
    return this.chosen.get(stage) ?? null;
  }

  /** Sets a stage's default, or takes it out at null. It is held before it is written, so a write that throws leaves the store with it in memory. */
  set(stage: StageName, model: ModelChoice | null): void {
    if (model === null) this.chosen.delete(stage);
    else this.chosen.set(stage, model);
    this.file.write(this.text());
  }

  /** The defaults as the file holds them, in the order of the stages. */
  private text(): string {
    return JSON.stringify(Object.fromEntries(ROLE_STAGES.flatMap(({ stage: name }) => {
      const kept = this.chosen.get(name);
      return kept === undefined ? [] : [[name, kept]];
    })));
  }
}

/** The stages as a client reads them: each pair of `ROLE_STAGES`, the person's default from the store, the stage's model in `workflow`, the settle's in the reading of the role bundle's workflow (`workflow.ts#Workflow.settle`), or null where no workflow was read and where the workflow holds no such stage, so a workflow of a skeleton that holds fewer stages than the Owl Chain's lists every stage and throws for none, and each end of the person's range from `ranges`, null where that side is open. */
export function stageModelsOf(store: StageModelsStore, workflow: Workflow | null, ranges: (stage: StageName) => StageRange | null): StageModels {
  return {
    stages: ROLE_STAGES.map((pair) => {
      const range = ranges(pair.stage);
      const held = workflow !== null && (pair.stage === SETTLER.stage ? workflow.settle !== undefined : holdsStage(workflow, pair));
      return { pair, personal: store.get(pair.stage), workflow: held ? stageFor(workflow, pair).model : null, lowest: range?.lowest ?? null, highest: range?.highest ?? null };
    }),
  };
}

/** One pair of `CHAIN_STAGES` with the model it runs on now and the rung that came from, as `modelFor` gives them, which a pane's `models` prints and the judgment of a route is given. */
export interface StageInForce {
  role: RoleStage["role"];
  stage: StageName;
  model: string | null;
  from: Rung;
}

/** Each pair of `CHAIN_STAGES` that the skeleton of `workflow` runs, every such pair where no workflow was read, in that order with the model in force (`modelFor`): the work item's choice `routed`, the default `personal` gives, the stage's model in `workflow`, which is none where no workflow was read, and the range `ranges` gives. A choice of `routed` for a stage the skeleton does not run is listed nowhere, since no such stage runs. */
export function stagesInForce(workflow: Workflow | null, routed: ReadonlyMap<StageName, ModelChoice>, personal: (stage: StageName) => ModelChoice | null, ranges: (stage: StageName) => StageRange | null): StageInForce[] {
  const run = workflow === null ? CHAIN_STAGES : CHAIN_STAGES.filter((pair) => holdsStage(workflow, pair));
  return run.map((pair) => ({ role: pair.role, stage: pair.stage, ...modelFor(workflow === null ? { model: null } : stageFor(workflow, pair), routed.get(pair.stage) ?? null, personal(pair.stage), ranges(pair.stage)) }));
}

/**
 * The work item's choice of models, from the `Models` row of its
 * `routing.md` as the commit `head` holds it, so a row edited and not
 * committed chooses nothing: none where no row stands, where `directory` is
 * null and where the head holds no routing that declares a route. It throws
 * a `ModelsRowRefusal` with the row's sentence where the row does not read
 * (`routing-declaration.ts#chosenModels`).
 */
export async function routedModels(worktree: string, directory: string | null, head: string): Promise<ReadonlyMap<StageName, ModelChoice>> {
  if (directory === null) return new Map();
  const route = routeRows((await fileAt(worktree, head, join(relative(worktree, directory), ROUTING_FILE))) ?? "");
  return route === null ? new Map() : chosenModels(route.models);
}

/** One line of the record of the models the stages ran on: a stage and a model, with what its entries say. `workItems` and `meanRounds` stand on a line of the round alone. */
export interface ModelLine {
  stage: StageName;
  model: string;
  /** The entries of the stage on the model. */
  runs: number;
  /** Those that failed or were stopped. */
  stopped: number;
  /** The mean cost in US dollars of those whose usage carried a cost, to four places, or null where none did. */
  meanCostUsd: number | null;
  /** Whether a cost the mean counts was converted at API prices. */
  converted: boolean;
  /** Whether a cost the mean counts is a guess, an amount the agent held no price for. */
  guessed: boolean;
  /** The work items every round entry of which names the model. */
  workItems?: number;
  /** The mean of their highest round, to two places, or null where no work item is counted. */
  meanRounds?: number | null;
  /** What the work items that cleared with every round on the model took (`model-outcomes.ts#clearedOf`), on a line of the round whose model some cleared work item's newest line names. */
  cleared?: ClearedPart;
}

/** A number to the places given. */
const placed = (value: number, places: number): number => Math.round(value * 10 ** places) / 10 ** places;

/**
 * The record a recommendation of a model cites, from the ledger's entries:
 * one line for each stage of `ROLE_STAGES` and model an entry names, the
 * stages in that order and each stage's models in the order the entries
 * first name them, and how many entries of a stage named no model, which no
 * line counts. An entry of the broad gate, and one that names no stage, is
 * no stage's. For the round, a work item counts for a model where every one
 * of its round entries names it, and its highest round is the highest round
 * of a chain's stage its entries name. `outcomes` are the lines of the
 * work items that cleared (`model-outcomes.ts`): a line of the round whose
 * model a work item's newest line names carries what those took, as
 * `cleared`.
 */
export function modelRecord(entries: readonly LedgerEntry[], outcomes: readonly ModelOutcome[] = []): { record: ModelLine[]; unnamed: number } {
  const cleared = clearedOf(outcomes);
  const staged = entries.flatMap((entry) => (entry.stage !== null && entry.stage.role !== null && isStageName(entry.stage.stage) ? [{ entry, stage: entry.stage.stage }] : []));
  const unnamed = staged.filter(({ entry }) => (entry.model ?? null) === null).length;
  const record = ROLE_STAGES.flatMap(({ stage }) => {
    const ofStage = staged.filter((each) => each.stage === stage).map(({ entry }) => entry);
    const models = [...new Set(ofStage.flatMap(({ model }) => (model === undefined || model === null ? [] : [model])))];
    return models.map((model): ModelLine => {
      const ran = ofStage.filter((entry) => entry.model === model);
      const costed = ran.flatMap(({ usage }) => (usage === null || usage.costUsd === null ? [] : [usage]));
      const line: ModelLine = {
        stage,
        model,
        runs: ran.length,
        stopped: ran.filter((entry) => entry.state === "failed" || entry.stopped !== null).length,
        meanCostUsd: costed.length === 0 ? null : placed(costed.reduce((sum, { costUsd }) => sum + (costUsd ?? 0), 0) / costed.length, 4),
        converted: costed.some(({ converted }) => converted),
        guessed: costed.some(({ guessed }) => guessed === true),
      };
      if (stage !== "round") return line;
      const highest = [...new Set(ran.map(({ workItemId }) => workItemId))]
        .filter((workItemId) => ofStage.every((entry) => entry.workItemId !== workItemId || entry.model === model))
        .map((workItemId) => Math.max(0, ...ofStage.flatMap((entry) => (entry.workItemId === workItemId && entry.chain !== null ? [entry.chain.round] : []))));
      const took = cleared.get(model);
      return { ...line, workItems: highest.length, meanRounds: highest.length === 0 ? null : placed(highest.reduce((sum, round) => sum + round, 0) / highest.length, 2), ...(took === undefined ? {} : { cleared: took }) };
    });
  });
  return { record, unnamed };
}

/** What the orchestrator's judgment of a route is given to choose a model from: each pair of `CHAIN_STAGES` its work item's skeleton runs, with its model in force (`stagesInForce`), the stages open to its choice with the person's range of each (`judged-models.ts#stagesOpen`), and the record of the models the stages ran on (`modelRecord`). */
export interface RouteModels {
  stages: readonly StageInForce[];
  open: readonly OpenStage[];
  record: readonly ModelLine[];
  unnamed: number;
}

/** A cost in US dollars, as a line of the record says it. */
const dollars = (value: number): string => `$${value.toFixed(2)}`;

/** One line of the record, as the judgment's prompt says it: the stage and the model, its runs, those that failed or were stopped, the mean cost and that it counts a guess where it does, and for the round, the work items that ran every round on the model and their mean rounds, and where some cleared, how many cleared, their mean rounds and how many took more than that mean. */
export function recordSays(line: ModelLine): string {
  const runs = `${String(line.runs)} ${line.runs === 1 ? "run" : "runs"}, ${String(line.stopped)} failed or stopped`;
  const cost = line.meanCostUsd === null ? "no cost reported" : `a mean cost of ${dollars(line.meanCostUsd)}${line.converted ? ", converted at API prices" : ""}${line.guessed ? ` ${GUESS_COUNTED_WORDS}` : ""}`;
  const counted = line.workItems ?? 0;
  const rounds = line.stage !== "round" ? "" : counted === 0 || line.meanRounds === undefined || line.meanRounds === null ? "; no work item ran every round on it" : `; ${String(counted)} ${counted === 1 ? "work item" : "work items"} ran every round on it, ${String(line.meanRounds)} rounds on average`;
  const { cleared } = line;
  const clears = cleared === undefined ? "" : `; ${String(cleared.workItems)} ${cleared.workItems === 1 ? "work item" : "work items"} cleared with every round on it, ${String(cleared.meanRounds)} rounds on average, ${String(cleared.above)} of them above that mean`;
  return `\`${line.stage}\` on \`${line.model}\`: ${runs}, ${cost}${rounds}${clears}`;
}
