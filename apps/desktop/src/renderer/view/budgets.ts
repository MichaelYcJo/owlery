// The budgets of the Settings dialog, apart from the page that draws them:
// the rows and their words, how a budget shows in a field, and how what a
// person typed is read. The value rules and the refusal's words are the
// daemon's own (../../shared/budgets), so the dialog refuses a value in the
// words the daemon refuses it in. Like every module of this folder, it draws
// nothing.
import { type Budget, type Budgets, UNIT_WORDS, WORK_ITEM_WORDS, budgetRefusal, tokensOf, usdOf } from "../../shared/budgets";
import { ROLE_STAGES } from "../../shared/protocol-roles";
import { STAGE_WORDS, type StageName } from "../../shared/stage-models";

/** The head of the dialog's part of the budgets. */
export const BUDGETS_HEAD = "Budgets";

/** What an empty field says: no budget holds that unit. */
export const NO_BUDGET = "No budget";

/** The sentence under the rows: which budget holds a stage, what a stop at one does, and what no budget holds. */
export const BUDGETS_SAYS = "The budget in force follows how the account a stage runs under is billed: its dollars where the account is billed for each token, and its tokens otherwise. A stage that reaches its budget, or the budget left to its work item, stops, and the work item's line says so. A pane's stages are held by no budget.";

/** A row of the budgets: a stage, or the work item. */
export type BudgetKey = StageName | "workItem";

/** The rows in the order of the stages' rows, and the work item's last, each with the window's name of it. */
export const BUDGET_ROWS: readonly { key: BudgetKey; label: string }[] = [...ROLE_STAGES.map(({ stage }) => ({ key: stage as BudgetKey, label: STAGE_WORDS[stage] })), { key: "workItem", label: WORK_ITEM_WORDS }];

/** The budget of a row. */
export function budgetOfRow(budgets: Budgets, key: BudgetKey): Budget {
  return key === "workItem" ? budgets.workItem : budgets.stages[key];
}

/** A token budget as its field shows it: a comma at each thousand, and nothing where there is none. */
export function tokensText(tokens: number | null): string {
  return tokens === null ? "" : tokens.toLocaleString("en-US");
}

/** A dollar budget as its field shows it: two decimals, and nothing where there is none. */
export function usdText(usd: number | null): string {
  return usd === null ? "" : usd.toFixed(2);
}

/** What a field of a row shows of the budget held. */
export function fieldsOf(budget: Budget): { tokens: string; usd: string } {
  return { tokens: tokensText(budget.tokens), usd: usdText(budget.usd) };
}

/** A token budget as a person types it: whole digits, or digits with a comma at each thousand. Null where the text is none. */
function tokensTyped(text: string): number | null {
  return /^(\d+|\d{1,3}(,\d{3})+)$/u.test(text) ? tokensOf(Number(text.replaceAll(",", ""))) : null;
}

/** A dollar budget as a person types it: digits, and a point with digits after them, of which the daemon's rule (`shared/budgets.ts#usdOf`) takes up to two decimals. Null where the text is none. */
function usdTyped(text: string): number | null {
  return /^\d+(\.\d+)?$/u.test(text) ? usdOf(Number(text)) : null;
}

/**
 * The budgets the fields hold, or the sentence that refuses the first value
 * that does not read, in the order of the rows and, within a row, tokens
 * before dollars. An empty field, or one of white space, is no budget. The
 * sentence is the daemon's (`shared/budgets.ts#budgetRefusal`), naming the row
 * and the field and the text as typed.
 */
export function readBudgets(fields: Readonly<Record<BudgetKey, { tokens: string; usd: string }>>): { budgets: Budgets } | { refused: string } {
  const budgets: Budgets = { stages: {} as Budgets["stages"], workItem: { tokens: null, usd: null } };
  for (const { key, label } of BUDGET_ROWS) {
    const read: Budget = { tokens: null, usd: null };
    for (const unit of ["tokens", "usd"] as const) {
      const text = fields[key][unit].trim();
      if (text === "") continue;
      const value = unit === "tokens" ? tokensTyped(text) : usdTyped(text);
      if (value === null) return { refused: budgetRefusal(label, unit, text) };
      read[unit] = value;
    }
    if (key === "workItem") budgets.workItem = read;
    else budgets.stages[key] = read;
  }
  return { budgets };
}

/** Whether two sets of budgets hold the same, which is what a Save compares to send nothing where no field changed. */
export function sameBudgets(left: Budgets, right: Budgets): boolean {
  return BUDGET_ROWS.every(({ key }) => {
    const [a, b] = [budgetOfRow(left, key), budgetOfRow(right, key)];
    return a.tokens === b.tokens && a.usd === b.usd;
  });
}

/** The words of a field's name: its row's name and its unit's, as the refusal names them. */
export function fieldLabel(label: string, unit: keyof Budget): string {
  return `${label}, ${UNIT_WORDS[unit]}`;
}
