// The budgets the person set for each stage and for each work item, which the
// daemon keeps in its run folder beside the person's other settings of the
// stages (docs/architecture.md, State lives in three places). What a budget is
// and the rules of a value are the window's and the daemon's alike
// (../shared/budgets).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type Budget, type Budgets, budgetsOf, holdsBudget, noBudgets } from "../shared/budgets";
import { ROLE_STAGES } from "../shared/protocol-roles";
import { writeWholeFile } from "./whole-file";

/** The file of the run folder the person's budgets stand in. */
export const BUDGETS_FILE = "budgets.json";

/** A budget as the file writes it: both units, each null where it holds none. */
const written = ({ tokens, usd }: Budget): Budget => ({ tokens, usd });

/**
 * The person's budgets. They live in `budgets.json` in the run folder, as
 * `{"stages":{"round":{"tokens":400000,"usd":null}},"workItem":{"tokens":null,"usd":20}}`,
 * one key of `stages` for each stage that holds a budget, readable by the
 * user alone, and are read at the store's start, so the budgets outlive the
 * daemon. A file that is absent holds no budget, as on a run folder of an
 * earlier build. A file that does not read, or holds no object, is named in
 * the daemon's log and holds none. Only the keys of the stages of
 * `ROLE_STAGES` are read, and a value that does not read
 * (`shared/budgets.ts#budgetsOf`) is no budget for its place. Given no run
 * folder, the budgets are kept in memory alone.
 */
export class BudgetsStore {
  private budgets: Budgets = noBudgets();
  private readonly file: string | undefined;

  constructor(runDir: string | undefined) {
    this.file = runDir === undefined ? undefined : join(runDir, BUDGETS_FILE);
    if (this.file === undefined) return;
    let text: string;
    try {
      text = readFileSync(this.file, "utf8");
    } catch (error) {
      // No person has set a budget here, unless the file stands and could not be read.
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`The budgets in ${this.file} could not be read, so none holds: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch (error) {
      console.error(`The budgets in ${this.file} do not read, so none holds: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (typeof value !== "object" || value === null) {
      console.error(`The budgets in ${this.file} hold no object, so none holds.`);
      return;
    }
    this.budgets = budgetsOf(value);
  }

  /** The person's budgets now, a copy: the budget of each stage and of the work item, each unit null where it holds none. */
  get(): Budgets {
    return { stages: Object.fromEntries(ROLE_STAGES.map(({ stage }) => [stage, { ...this.budgets.stages[stage] }])) as Budgets["stages"], workItem: { ...this.budgets.workItem } };
  }

  /** Replaces every budget at once. It is held before it is written, so a write that throws leaves the store with it in memory. */
  set(budgets: Budgets): void {
    this.budgets = budgetsOf(budgets);
    if (this.file === undefined) return;
    const whole = {
      stages: Object.fromEntries(ROLE_STAGES.flatMap(({ stage }) => (holdsBudget(this.budgets.stages[stage]) ? [[stage, written(this.budgets.stages[stage])]] : []))),
      workItem: written(this.budgets.workItem),
    };
    writeWholeFile(this.file, JSON.stringify(whole));
  }
}
