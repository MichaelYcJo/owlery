// What a budget holds a launch to: a work item's spend, read from its
// entries of the ledger, the unit and the cap of a role session's launch,
// whether the count of a running session reached its cap, and the clause
// that says which budget stopped what (docs/architecture.md, Agent
// adapters). The person's budgets are kept by `budgets.ts`, and the role
// sessions (`daemon-role-sessions.ts`) read this before each launch and at
// each model call a session reports.
import type { Budget, Budgets } from "../shared/budgets";
import { guessWords } from "../shared/guessed-cost";
import { type Account, SYSTEM_DEFAULT_ID } from "../shared/protocol-accounts";
import type { LedgerEntry, Usage } from "../shared/protocol-ledger";
import type { StageName } from "../shared/stage-models";

/** A unit a budget is set in: tokens, or US dollars. */
export type BudgetUnit = keyof Budget;

/** What a work item spent: the four token counts of its entries billed as no charge, the dollars of its entries billed for each token, and the usages those dollars add up, which say how much of them is a guess. */
export interface Spend {
  tokens: number;
  usd: number;
  costed: readonly Usage[];
}

/** The cap a session is launched under. */
export interface LaunchCap {
  unit: BudgetUnit;
  /** The most the session may spend, in the unit: above 0. */
  amount: number;
  /** Which budget gave the cap: the stage's, or what the work item had left of its own, where that is the smaller. */
  by: "stage" | "workItem";
  /** The budget that gave the cap, in the unit. */
  budget: number;
  /** What the work item had spent when the session was launched, in the unit. */
  spent: number;
  /** The usages `spent` adds up where the unit is dollars, as `Spend.costed` gives them, and none in tokens. */
  costed: readonly Usage[];
}

/** A launch the work item's budget refuses, since the work item has nothing left of it: its message is the clause that says so (`launchHold`), with no capital and no full stop, as a chain's stop and a refused start both take one. */
export class BudgetReached extends Error {}

/** The tokens a usage counts: the four counts of each of its models, input, output, cache read and cache written, a count that is null adding nothing; none for no usage. */
export function usageTokens(usage: Usage | null): number {
  let tokens = 0;
  for (const model of usage?.models ?? []) tokens += (model.inputTokens ?? 0) + (model.outputTokens ?? 0) + (model.cacheReadTokens ?? 0) + (model.cacheWriteTokens ?? 0);
  return tokens;
}

/** What a work item spent, from its entries of the ledger: the cost of each entry billed for each token, in dollars, and the tokens of each other entry. A cost that is a guess counts in full, since the agent holds its own cap by the same amount. An entry with no usage, and a cost that is null, add nothing. */
export function workItemSpend(entries: readonly Pick<LedgerEntry, "usage">[]): Spend {
  const costed: Usage[] = [];
  const spend = { tokens: 0, usd: 0, costed };
  for (const { usage } of entries) {
    if (usage === null) continue;
    if (usage.converted) spend.tokens += usageTokens(usage);
    else if (usage.costUsd !== null) {
      spend.usd += usage.costUsd;
      costed.push(usage);
    }
  }
  return spend;
}

/** The unit a session's launch is held in: dollars where the latest turn under the account it runs under reported a cost billed for each token (`keyed`), and tokens otherwise. */
export function launchUnit(keyed: boolean | null): BudgetUnit {
  return keyed === true ? "usd" : "tokens";
}

/** The unit a session under the account is held in (`launchUnit`), read from the accounts as the store lists them: System default's where the session runs under none, and tokens for an account the list does not hold. */
export function accountUnit(accounts: readonly Pick<Account, "id" | "keyed">[], accountId: number | null): BudgetUnit {
  return launchUnit(accounts.find(({ id }) => id === (accountId ?? SYSTEM_DEFAULT_ID))?.keyed ?? null);
}

/** An amount as a sentence names it: a count of tokens with a comma at each thousand, or dollars with two decimals. */
export function amountSays(unit: BudgetUnit, amount: number): string {
  if (unit === "usd") return `$${amount.toFixed(2)}`;
  return `${amount.toLocaleString("en-US")} ${amount === 1 ? "token" : "tokens"}`;
}

/** An amount spent as a sentence names it (`amountSays`), and after dollars that add up the costs of `costed`, how much of them is a guess, where one is. */
function spentSays(unit: BudgetUnit, amount: number, costed: readonly Usage[]): string {
  const guess = unit === "usd" ? guessWords(costed, (usd) => amountSays("usd", usd)) : null;
  return `${amountSays(unit, amount)}${guess === null ? "" : ` ${guess}`}`;
}

/**
 * What the budgets hold a session of the stage to, in the launch's unit:
 * the smaller of the stage's budget and what the work item has left of its
 * own, which `spend` gives, and no cap where neither budget is set. The work
 * item's spend is read only where its budget is set in the unit. A work item
 * with nothing left of its budget, or under one cent of a dollar budget,
 * refuses the launch, with the clause that names its budget and what it spent,
 * and how much of a spend in dollars is a guess.
 */
export function launchHold(budgets: Budgets, stage: StageName, unit: BudgetUnit, spend: () => Spend): { cap: LaunchCap | null } | { refused: string } {
  const own = budgets.stages[stage][unit];
  const whole = budgets.workItem[unit];
  if (whole === null) return { cap: own === null ? null : { unit, amount: own, by: "stage", budget: own, spent: 0, costed: [] } };
  const read = spend();
  const spent = read[unit];
  const costed = unit === "usd" ? read.costed : [];
  const left = whole - spent;
  // What is under one cent is spent: the CLI is given a cap in cents and decimals, and a float residue such as 3.5e-15 is no cap.
  if (unit === "usd" ? left < 0.01 : left <= 0) return { refused: `the work item reached its budget of ${amountSays(unit, whole)}, having spent ${spentSays(unit, spent, costed)}, so no session began` };
  if (own !== null && own <= left) return { cap: { unit, amount: own, by: "stage", budget: own, spent, costed } };
  return { cap: { unit, amount: left, by: "workItem", budget: whole, spent, costed } };
}

/** Whether a session that has used `used`, in its cap's unit, has reached its cap. */
export function capReached(cap: LaunchCap, used: number): boolean {
  return used >= cap.amount;
}

/** Why a session that reached its cap ended: the budget that gave the cap, and what the session spent, or for the work item's, what the work item spent with it, read from the session's `usage` in the cap's unit; of dollars, how much is a guess, and what was spent is left out where the agent reported none. A clause with no capital and no full stop. */
export function reachedSays(cap: LaunchCap, usage: Usage | null): string {
  const budget = `its ${cap.by === "stage" ? "stage's" : "work item's"} budget of ${amountSays(cap.unit, cap.budget)}`;
  const used = cap.unit === "tokens" ? usageTokens(usage) : (usage?.costUsd ?? null);
  if (usage === null || used === null) return `the session reached ${budget}`;
  return cap.by === "stage" ? `the session reached ${budget}, having spent ${spentSays(cap.unit, used, [usage])}` : `the session reached ${budget}, the work item having spent ${spentSays(cap.unit, cap.spent + used, [...cap.costed, usage])}`;
}

/**
 * What a session's model calls used, with one more call's: the counts of
 * each model added up by model, in the order the models first appear, a
 * count null on both sides staying null, and no cost, on the turn and on
 * each model, since a call reports none. `converted` is the first call's.
 */
export function withCall(sum: Usage | null, call: Usage): Usage {
  const models = (sum?.models ?? []).map((model) => ({ ...model }));
  const add = (a: number | null, b: number | null): number | null => (a === null && b === null ? null : (a ?? 0) + (b ?? 0));
  for (const used of call.models) {
    const held = models.find((model) => model.model === used.model);
    if (held === undefined) models.push({ ...used, costUsd: null });
    else Object.assign(held, { inputTokens: add(held.inputTokens, used.inputTokens), outputTokens: add(held.outputTokens, used.outputTokens), cacheReadTokens: add(held.cacheReadTokens, used.cacheReadTokens), cacheWriteTokens: add(held.cacheWriteTokens, used.cacheWriteTokens) });
  }
  return { costUsd: null, converted: sum?.converted ?? call.converted, models };
}
