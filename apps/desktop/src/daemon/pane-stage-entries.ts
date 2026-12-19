// The entry a pane's stage leaves in the ledger (`ledger.ts`). The chain
// command tells the daemon the stage it handed a pane's session (`stage`, with
// the model `owed` printed) and that it ended (`stage-ended`); the daemon holds
// one such stage for each work item (`daemon-work-items.ts`), with the limit
// values the pane's status line handed over while it was held
// (`daemon-status-lines.ts`), and this module judges what a line and a value
// do to the held stage and what the entry of one that ended holds. The
// functions are pure: they read values and write nothing.
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { RoleStage } from "../shared/protocol-roles";
import { type LimitValue, stageWindows } from "./stage-windows";
import type { StageLine } from "./turn-socket";

/** One kind of stage a pane's session is handed. */
export type PaneStageKind = Extract<StageLine, { is: "stage" }>["kind"];

/** The stage the daemon holds for a work item: the pane that told it, its kind and round, the daemon's clock at the first line that held it, the model `owed` printed for it at the latest line, or null where it printed none, and the limit values the telling pane's status line handed over while it was held, as `withPaneValue` keeps them. */
export interface HeldStage {
  paneId: number;
  kind: PaneStageKind;
  round: number;
  since: number;
  model: string | null;
  limits: LimitValue[];
}

/** The role and the stage each kind of stage is run as, as the ledger names a headless session's. */
const ROLE_OF_KIND: Record<PaneStageKind, RoleStage> = {
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  inspection: { role: "inspector", stage: "inspection" },
};

/**
 * What a `stage` line does to the stage held for its work item: the stage held
 * after it, and the stage it ended, or null where it ended none. A line of the
 * kind and round already held keeps the first line's clock and the limit
 * values held, takes the pane and the model of this line, and ends nothing; a
 * line of another kind or round ends the stage held and holds its own, from
 * `now`, with no value.
 */
export function heldAfter(was: HeldStage | undefined, line: Extract<StageLine, { is: "stage" }>, now: number): { held: HeldStage; ended: HeldStage | null } {
  const same = was !== undefined && was.kind === line.kind && was.round === line.round;
  return { held: { paneId: line.pane, kind: line.kind, round: line.round, since: same ? was.since : now, model: line.model, limits: same ? was.limits : [] }, ended: same ? null : (was ?? null) };
}

/**
 * The limit values a held stage keeps once its pane's status line handed
 * over `value`: `values` with `value` after them, except where they hold two
 * of its window already, where `value` takes the place of the later of the
 * two. So a stage keeps the first and the last value of each window, in the
 * order each window's first value came, which is all `stageWindows` reads of
 * values that each hold a share and a reset time, and no more than two a
 * window however long it runs.
 */
export function withPaneValue(values: readonly LimitValue[], value: LimitValue): LimitValue[] {
  let later = -1;
  let held = 0;
  values.forEach((kept, index) => {
    if (kept.window !== value.window) return;
    held += 1;
    later = index;
  });
  return held < 2 ? [...values, value] : values.map((kept, index) => (index === later ? value : kept));
}

/** Where a work item's entry stands: its id, the top-level folder of its repository's main checkout, and its branch. */
export interface WorkItemPlace {
  workItemId: number;
  repo: string;
  branch: string | null;
}

/**
 * The ledger's entry of a held stage that ended at `endedAt`: finished and not
 * stopped, naming the model `owed` handed, the windows `stageWindows` judges
 * from the limit values its pane's status line handed over, and nothing the
 * daemon cannot read from a pane: no usage, account, commit, session or given.
 */
export function entryOfHeld(held: HeldStage, place: WorkItemPlace, endedAt: number): LedgerEntry {
  return { ...place, stage: ROLE_OF_KIND[held.kind], chain: { kind: held.kind, round: held.round }, startedAt: held.since, endedAt, state: "finished", stopped: null, usage: null, account: null, model: held.model, head: null, session: null, given: null, windows: stageWindows(held.limits) };
}
