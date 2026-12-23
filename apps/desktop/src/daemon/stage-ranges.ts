// The person's range of each stage, which the daemon keeps in its run folder
// beside the defaults of `stage-models.json`, and what a client's change of a
// stage's default and range comes to. The daemon and a pane's chain command
// read the same file, the chain command from the run folder its environment
// names (docs/architecture.md, State lives in three places). The rules of a
// range are the window's and the daemon's alike (../shared/stage-ranges).
import { join } from "node:path";
import { ROLE_STAGES } from "../shared/protocol-roles";
import { type ModelChoice, type StageName, isModelChoice, isStageName } from "../shared/stage-models";
import { type StageRange, rangeOf, rangeRefusal } from "../shared/stage-ranges";
import { noChoiceSays, noStageSays } from "./stage-models";
import { type SetAside, StateFile, type Taken, readStateFile, settingsSays } from "./state-file";

/** The file of the run folder the person's ranges stand in. */
export const STAGE_RANGES_FILE = "stage-ranges.json";

/** The reading of `stage-ranges.json`: the range of each stage of `ROLE_STAGES` that holds one, and the file as unread where it is no object, or where the value under such a stage's key is one `shared/stage-ranges.ts#rangeOf` reads as none. A key that names no stage is never taken, and makes no file unread. */
function rangesRead(json: unknown): Taken<Map<StageName, StageRange>> {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { taken: null, unread: true };
  const taken = new Map<StageName, StageRange>();
  let unread = false;
  for (const { stage } of ROLE_STAGES) {
    const value = (json as Record<string, unknown>)[stage];
    const range = rangeOf(value);
    if (range !== null) taken.set(stage, range);
    else if (value !== undefined) unread = true;
  }
  return { taken, unread };
}

/** The person's range of a stage as the file of the run folder holds it now, for a pane's chain command: it reads the file as the store does, and moves, writes and says nothing of one that does not read (`state-file.ts#readStateFile`). */
export function personalRanges(runDir: string): (stage: StageName) => StageRange | null {
  const { taken } = readStateFile(join(runDir, STAGE_RANGES_FILE), rangesRead);
  return (stage) => taken?.get(stage) ?? null;
}

/**
 * The person's range of each stage. It lives in `stage-ranges.json` in the
 * run folder, as `{"round":{"lowest":"sonnet","highest":"opus"}}`, one key
 * for each stage that holds a range, each end left out where that side is
 * open, readable by the user alone, and is read at the store's start, so the
 * ranges outlive the daemon. Only the keys of the stages of `ROLE_STAGES` are
 * read, and a value `shared/stage-ranges.ts#rangeOf` reads as none is no
 * range for its stage; a file that holds no object, or none, holds no range
 * at all. A file that stands and holds such a value or no object is kept
 * aside at the store's start or, where it cannot be moved, never written over
 * (`state-file.ts#StateFile`), and `setAside()` answers what became of it.
 * Given no run folder, the ranges are kept in memory alone.
 */
export class StageRangesStore {
  private readonly ranges: Map<StageName, StageRange>;
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, STAGE_RANGES_FILE);
    this.ranges = this.file.start(rangesRead, (refused) => settingsSays({ what: "the model ranges you set for the stages", lost: "no change to the model ranges" }, refused), now) ?? new Map<StageName, StageRange>();
    this.file.renew(() => this.text());
  }

  /** What became of a file the store could not read whole at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The person's range of a stage, or null where it has none. */
  get(stage: StageName): StageRange | null {
    return this.ranges.get(stage) ?? null;
  }

  /** Sets a stage's range, or takes it out where it holds neither end. It is held before it is written, so a write that throws leaves the store with it in memory. */
  set(stage: StageName, range: StageRange): void {
    if (range.lowest === null && range.highest === null) this.ranges.delete(stage);
    else this.ranges.set(stage, { ...range });
    this.file.write(this.text());
  }

  /** The ranges as the file holds them, in the order of the stages, an open side left out. */
  private text(): string {
    return JSON.stringify(Object.fromEntries(ROLE_STAGES.flatMap(({ stage: name }) => {
      const kept = this.ranges.get(name);
      if (kept === undefined) return [];
      return [[name, { ...(kept.lowest === null ? {} : { lowest: kept.lowest }), ...(kept.highest === null ? {} : { highest: kept.highest }) }]];
    })));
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
