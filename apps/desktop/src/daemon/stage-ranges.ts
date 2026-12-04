// The person's range of each stage, which the daemon keeps in its run folder
// beside the defaults of `stage-models.json`, and what a client's change of a
// stage's default and range comes to. The daemon and a pane's chain command
// read the same file, the chain command from the run folder its environment
// names (docs/architecture.md, State lives in three places). The rules of a
// range are the window's and the daemon's alike (../shared/stage-ranges).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROLE_STAGES } from "../shared/protocol-roles";
import { type ModelChoice, type StageName, isModelChoice, isStageName } from "../shared/stage-models";
import { type StageRange, rangeOf, rangeRefusal } from "../shared/stage-ranges";
import { noChoiceSays, noStageSays } from "./stage-models";
import { writeWholeFile } from "./whole-file";

/** The file of the run folder the person's ranges stand in. */
export const STAGE_RANGES_FILE = "stage-ranges.json";

/**
 * The person's range of each stage. It lives in `stage-ranges.json` in the
 * run folder, as `{"round":{"lowest":"sonnet","highest":"opus"}}`, one key
 * for each stage that holds a range, each end left out where that side is
 * open, readable by the user alone, and is read at the store's start, so the
 * ranges outlive the daemon. Only the keys of the stages of `ROLE_STAGES` are
 * read, and a value `shared/stage-ranges.ts#rangeOf` reads as none is no
 * range for its stage; a file that holds no object, or none, holds no range
 * at all. Given no run folder, the ranges are kept in memory alone.
 */
export class StageRangesStore {
  private readonly ranges = new Map<StageName, StageRange>();
  private readonly file: string | undefined;

  constructor(runDir: string | undefined) {
    this.file = runDir === undefined ? undefined : join(runDir, STAGE_RANGES_FILE);
    if (this.file === undefined) return;
    let value: unknown;
    try {
      value = JSON.parse(readFileSync(this.file, "utf8"));
    } catch {
      // No person has set a range here, or the file is not ours.
      return;
    }
    if (typeof value !== "object" || value === null) return;
    // Only the stages' own keys are read, so a key that names no stage is never taken.
    for (const { stage } of ROLE_STAGES) {
      const range = rangeOf((value as Record<string, unknown>)[stage]);
      if (range !== null) this.ranges.set(stage, range);
    }
  }

  /** The person's range of a stage, or null where it has none. */
  get(stage: StageName): StageRange | null {
    return this.ranges.get(stage) ?? null;
  }

  /** Sets a stage's range, or takes it out where it holds neither end. It is held before it is written, so a write that throws leaves the store with it in memory. */
  set(stage: StageName, range: StageRange): void {
    if (range.lowest === null && range.highest === null) this.ranges.delete(stage);
    else this.ranges.set(stage, { ...range });
    if (this.file === undefined) return;
    const whole = Object.fromEntries(ROLE_STAGES.flatMap(({ stage: name }) => {
      const kept = this.ranges.get(name);
      if (kept === undefined) return [];
      return [[name, { ...(kept.lowest === null ? {} : { lowest: kept.lowest }), ...(kept.highest === null ? {} : { highest: kept.highest }) }]];
    }));
    writeWholeFile(this.file, JSON.stringify(whole));
  }
}

/** A client's change of one stage: its default, and each end of its range where the client names it, as `setStageModel` carries them (src/shared/protocol.ts). */
export interface StageChange {
  stage: unknown;
  model: unknown;
  lowest?: unknown;
  highest?: unknown;
}

/**
 * What a client's change of a stage comes to: the stage, its default and its
 * range after it, or the sentence that refuses it. An end the change does
 * not name keeps the stored one, null opens it, and a choice sets it. It
 * refuses a stage that is none of `ROLE_STAGES`, a default or an end that is
 * no choice, and a range that cannot hold the stage's model after the change
 * (`shared/stage-ranges.ts#rangeRefusal`): its new default, or `workflow`,
 * the stage's model in its workflow, where the default is cleared.
 */
export function stageChangeOf(change: StageChange, stored: (stage: StageName) => StageRange | null, workflow: (stage: StageName) => string | null): { stage: StageName; model: ModelChoice | null; range: StageRange } | { refused: string } {
  const { stage, model } = change;
  if (!isStageName(stage)) return { refused: noStageSays(stage) };
  if (model !== null && !isModelChoice(model)) return { refused: noChoiceSays(model) };
  for (const value of [change.lowest, change.highest]) {
    if (value !== undefined && value !== null && !isModelChoice(value)) return { refused: noChoiceSays(value) };
  }
  const kept = stored(stage) ?? { lowest: null, highest: null };
  const end = (value: unknown, before: ModelChoice | null): ModelChoice | null => (value === undefined ? before : (value as ModelChoice | null));
  const range: StageRange = { lowest: end(change.lowest, kept.lowest), highest: end(change.highest, kept.highest) };
  const chosen = model;
  const refused = rangeRefusal(stage, chosen ?? workflow(stage), range);
  return refused === null ? { stage, model: chosen, range } : { refused };
}
