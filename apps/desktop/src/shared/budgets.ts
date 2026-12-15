// What a budget is: the most a stage, or a work item, may spend, set by the
// person in tokens and in dollars. Which of the two holds a session follows
// how the account it runs under is billed (docs/architecture.md, Agent
// adapters). The daemon keeps the budgets in its run folder
// (daemon/budgets.ts) and the Settings dialog sets them, so the type and the
// rules of a value stand here for both to read, and both refuse a value in
// the same words.
import { ROLE_STAGES } from "./protocol-roles";
import { STAGE_WORDS, type StageName } from "./stage-models";

/** One budget: a whole number of tokens and an amount of dollars, each null where that unit holds no budget. */
export interface Budget {
  tokens: number | null;
  usd: number | null;
}

/** The budgets of each stage of `ROLE_STAGES` and of each work item. */
export interface Budgets {
  stages: Record<StageName, Budget>;
  workItem: Budget;
}

/** The window's name of the work item's row. */
export const WORK_ITEM_WORDS = "Each work item";

/** The window's name of each unit of a budget. */
export const UNIT_WORDS: Readonly<Record<keyof Budget, string>> = { tokens: "Tokens", usd: "Dollars" };

/** A budget that holds neither unit. */
export function noBudget(): Budget {
  return { tokens: null, usd: null };
}

/** The budgets of a person who set none. */
export function noBudgets(): Budgets {
  return { stages: Object.fromEntries(ROLE_STAGES.map(({ stage }) => [stage, noBudget()])) as Record<StageName, Budget>, workItem: noBudget() };
}

/** Whether a budget holds a unit. */
export function holdsBudget(budget: Budget): boolean {
  return budget.tokens !== null || budget.usd !== null;
}

/** A token budget as a value gives it: a whole number from 1, or null where the value is none. */
export function tokensOf(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1 ? value : null;
}

/** A dollar budget as a value gives it: a number above 0 with at most two decimals, or null where the value is none. */
export function usdOf(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  const cents = Math.round(value * 100);
  // The cents of the value, read as a decimal, are the value itself.
  return Number.isSafeInteger(cents) && cents >= 1 && cents / 100 === value ? value : null;
}

/** A budget read from a file: each unit that reads is kept and each that does not is none, so one value that does not read takes no other with it. */
export function budgetOf(value: unknown): Budget {
  if (typeof value !== "object" || value === null) return noBudget();
  const { tokens, usd } = value as Record<string, unknown>;
  return { tokens: tokensOf(tokens), usd: usdOf(usd) };
}

/**
 * The budgets a file holds: the budget of each stage of `ROLE_STAGES` that its
 * `stages` object names, and its `workItem`. Only the stages' own keys are
 * read, a value that does not read is no budget for its place, and a value
 * that holds no object is no budget at all.
 */
export function budgetsOf(value: unknown): Budgets {
  const budgets = noBudgets();
  if (typeof value !== "object" || value === null) return budgets;
  const { stages, workItem } = value as Record<string, unknown>;
  if (typeof stages === "object" && stages !== null) {
    for (const { stage } of ROLE_STAGES) budgets.stages[stage] = budgetOf((stages as Record<string, unknown>)[stage]);
  }
  budgets.workItem = budgetOf(workItem);
  return budgets;
}

/** The items of a list as a sentence names them, the last after "and". */
function named(items: readonly string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1) ?? ""}`;
}

/** The sentence that refuses a unit of a row, which names the row and the unit and says what the unit takes. */
export function budgetRefusal(row: string, unit: keyof Budget, value: unknown): string {
  const takes = unit === "tokens" ? "a whole number of tokens from 1" : "an amount of dollars above 0 with at most two decimals";
  return `The "${UNIT_WORDS[unit]}" budget of "${row}" takes ${takes}, and ${JSON.stringify(value)} is not one.`;
}

/** One budget a client sends: a unit it leaves out or sets null is none, and a unit that does not read is a refusal. */
function askedBudget(row: string, value: unknown): Budget | { refused: string } {
  if (typeof value !== "object" || value === null) return { refused: `The budget of "${row}" is an object of tokens and usd, and ${JSON.stringify(value)} is not one.` };
  const asked = value as Record<string, unknown>;
  const budget = noBudget();
  for (const [unit, read] of [["tokens", tokensOf], ["usd", usdOf]] as const) {
    const given = asked[unit];
    if (given === undefined || given === null) continue;
    const kept = read(given);
    if (kept === null) return { refused: budgetRefusal(row, unit, given) };
    budget[unit] = kept;
  }
  return budget;
}

/**
 * The budgets a client's `setBudgets` carries, or the sentence that refuses
 * them: a request that is no object of `stages` and `workItem`, a key of
 * `stages` that names no stage of `ROLE_STAGES`, and a unit that does not
 * read, with its row and its unit named. A stage the request does not name
 * has no budget, since the request replaces every budget at once.
 */
export function askedBudgets(value: unknown): { budgets: Budgets } | { refused: string } {
  if (typeof value !== "object" || value === null) return { refused: "The budgets are an object of stages and workItem." };
  const { stages, workItem } = value as Record<string, unknown>;
  if (typeof stages !== "object" || stages === null || typeof workItem !== "object" || workItem === null) return { refused: "The budgets are an object of stages and workItem, each an object." };
  const names = ROLE_STAGES.map(({ stage }) => stage);
  for (const key of Object.keys(stages)) {
    if (!names.some((name) => name === key)) return { refused: `There is no stage ${JSON.stringify(key)} to hold a budget: the stages are ${named(names)}.` };
  }
  const budgets = noBudgets();
  for (const { stage } of ROLE_STAGES) {
    const asked = askedBudget(STAGE_WORDS[stage], (stages as Record<string, unknown>)[stage] ?? {});
    if ("refused" in asked) return asked;
    budgets.stages[stage] = asked;
  }
  const asked = askedBudget(WORK_ITEM_WORDS, workItem);
  if ("refused" in asked) return asked;
  budgets.workItem = asked;
  return { budgets };
}
