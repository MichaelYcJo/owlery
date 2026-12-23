// The budgets the person set for each stage and for each work item, which the
// daemon keeps in its run folder beside the person's other settings of the
// stages (docs/architecture.md, State lives in three places). What a budget is
// and the rules of a value are the window's and the daemon's alike
// (../shared/budgets).
import { type Budget, type Budgets, budgetsOf, holdsBudget, noBudgets, tokensOf, usdOf } from "../shared/budgets";
import { ROLE_STAGES } from "../shared/protocol-roles";
import { type SetAside, StateFile, type Taken, settingsSays } from "./state-file";

/** The file of the run folder the person's budgets stand in. */
export const BUDGETS_FILE = "budgets.json";

/** A budget as the file writes it: both units, each null where it holds none. */
const written = ({ tokens, usd }: Budget): Budget => ({ tokens, usd });

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether each value of a place's budget reads: an absent place, and an object whose `tokens` and `usd` are each absent, null or a budget of that unit. */
function placeReads(place: unknown): boolean {
  if (place === undefined) return true;
  return isObject(place) && (place.tokens === undefined || place.tokens === null || tokensOf(place.tokens) !== null) && (place.usd === undefined || place.usd === null || usdOf(place.usd) !== null);
}

/** The store's reading of its file: the budgets that read, and the file as unread where it is no object, or where a value under `stages`, under a stage of `ROLE_STAGES` or under `workItem` does not read. */
function budgetsRead(json: unknown): Taken<Budgets> {
  if (!isObject(json)) return { taken: null, unread: true };
  const { stages, workItem } = json;
  const reads = (stages === undefined || (isObject(stages) && ROLE_STAGES.every(({ stage }) => placeReads(stages[stage])))) && placeReads(workItem);
  return { taken: budgetsOf(json), unread: !reads };
}

/**
 * The person's budgets. They live in `budgets.json` in the run folder, as
 * `{"stages":{"round":{"tokens":400000,"usd":null}},"workItem":{"tokens":null,"usd":20}}`,
 * one key of `stages` for each stage that holds a budget, readable by the
 * user alone, and are read at the store's start, so the budgets outlive the
 * daemon. A file that is absent holds no budget, as on a run folder of an
 * earlier build. Only the keys of the stages of `ROLE_STAGES` are read, and a
 * value that does not read (`shared/budgets.ts#budgetsOf`) is no budget for
 * its place. A file that holds such a value, and one that does not read or
 * holds no object, is kept aside at the store's start or, where it cannot be
 * moved, never written over (`state-file.ts#StateFile`), and `setAside()`
 * answers what became of it. Given no run folder, the budgets are kept in
 * memory alone.
 */
export class BudgetsStore {
  private budgets: Budgets;
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, BUDGETS_FILE);
    this.budgets = this.file.start(budgetsRead, (refused) => settingsSays({ what: "the budgets you set", lost: "no change to the budgets" }, refused), now) ?? noBudgets();
    this.file.renew(() => this.text());
  }

  /** What became of a file the store could not read whole at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The person's budgets now, a copy: the budget of each stage and of the work item, each unit null where it holds none. */
  get(): Budgets {
    return { stages: Object.fromEntries(ROLE_STAGES.map(({ stage }) => [stage, { ...this.budgets.stages[stage] }])) as Budgets["stages"], workItem: { ...this.budgets.workItem } };
  }

  /** Replaces every budget at once. It is held before it is written, so a write that throws leaves the store with it in memory. */
  set(budgets: Budgets): void {
    this.budgets = budgetsOf(budgets);
    this.file.write(this.text());
  }

  /** The budgets as the file holds them. */
  private text(): string {
    return JSON.stringify({
      stages: Object.fromEntries(ROLE_STAGES.flatMap(({ stage }) => (holdsBudget(this.budgets.stages[stage]) ? [[stage, written(this.budgets.stages[stage])]] : []))),
      workItem: written(this.budgets.workItem),
    });
  }
}
