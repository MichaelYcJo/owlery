// What a work item is expected to spend, read from what the cleared work
// items of its repository spent, and the budgets the person set that the
// expectation passes (docs/architecture.md, State lives in three places).
// The functions here judge values and read no file: the daemon's subject
// (`daemon-expected-spend.ts`) reads the ledger and the record of the cleared
// work items, and gives each work item of the lists what `expectedPast` says.
import { type Budgets } from "../shared/budgets";
import type { LedgerEntry, Usage } from "../shared/protocol-ledger";
import { ROLE_STAGES } from "../shared/protocol-roles";
import type { ExpectedPast, WorkItem } from "../shared/protocol-work-item";
import type { StageName } from "../shared/stage-models";
import { type BudgetUnit, usageTokens } from "./budget-hold";
import type { ModelOutcome } from "./model-outcomes";

/** How many of the newest counted work items an expectation reads. */
export const NEWEST = 20;
/** The fewest counted work items, and sessions of a stage, an expectation stands on. */
export const FEWEST = 3;

/** What the counted work items of a repository spent in one unit: the sum of each, the newest first, and what each of their sessions of each stage spent. */
export interface History {
  workItems: number[];
  stages: Partial<Record<StageName, number[]>>;
}

/** What the counted work items of a repository spent, in each unit, since a work item counts in dollars only where each of its usages holds a cost. */
export type Expectation = Record<BudgetUnit, History>;

/** What an entry's usage counts in the unit, or null where it counts nothing there: the tokens a token budget adds up (`budget-hold.ts#usageTokens`), and the turn's cost in dollars. */
function spendOf(usage: Usage | null, unit: BudgetUnit): number | null {
  if (usage === null) return null;
  return unit === "tokens" ? usageTokens(usage) : usage.costUsd;
}

/** The middle of the values, the mean of the two middle ones where they are even in number; the values are given at least one. */
export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? (sorted[half] ?? 0) : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}

/**
 * What the cleared work items of the repository whose main checkout's top
 * folder is `repo` spent, from the ledger's entries and the record's lines,
 * of any repository. A work item counts where the record holds a line of it,
 * it holds at least one entry of an agent's session, which is every entry
 * but the broad gate's, and each such entry holds a usage; in dollars, each
 * usage also holds the turn's cost. The broad gate's entries add nothing.
 * Of the work items that count, the newest `NEWEST` are read, each once and
 * placed by its newest line: the latest time, and of two lines at one time,
 * the later in the file. An entry of no stage, which a daemon before release
 * 0.0.5 wrote, adds to its work item's sum and to no stage's.
 */
export function historyOf(repo: string, entries: readonly LedgerEntry[], lines: readonly ModelOutcome[]): Expectation {
  const newest = new Map<number, { at: number; order: number }>();
  lines.forEach((line, order) => {
    if (line.repo !== repo) return;
    const held = newest.get(line.workItemId);
    if (held === undefined || line.at >= held.at) newest.set(line.workItemId, { at: line.at, order });
  });
  const placed = [...newest].sort(([, a], [, b]) => b.at - a.at || b.order - a.order).map(([workItemId]) => workItemId);
  const sessions = new Map<number, LedgerEntry[]>();
  for (const entry of entries) {
    if (entry.repo !== repo || (entry.stage !== null && entry.stage.role === null)) continue;
    sessions.set(entry.workItemId, [...(sessions.get(entry.workItemId) ?? []), entry]);
  }
  const inUnit = (unit: BudgetUnit): History => {
    const history: History = { workItems: [], stages: {} };
    for (const workItemId of placed) {
      if (history.workItems.length === NEWEST) break;
      const own = sessions.get(workItemId) ?? [];
      const spent = own.map(({ usage }) => spendOf(usage, unit));
      if (own.length === 0 || spent.some((spend) => spend === null)) continue;
      history.workItems.push(spent.reduce<number>((sum, spend) => sum + (spend ?? 0), 0));
      own.forEach(({ stage }, index) => {
        if (stage === null || stage.role === null) return;
        history.stages[stage.stage] = [...(history.stages[stage.stage] ?? []), spent[index] ?? 0];
      });
    }
    return history;
  };
  return { tokens: inUnit("tokens"), usd: inUnit("usd") };
}

/**
 * The budgets the expectation passes in the unit, or null where it passes
 * none: the work item's, where `FEWEST` work items or more were counted and
 * the median of their sums stands above the budget of each work item, then
 * each stage's, in the order of `ROLE_STAGES`, where `FEWEST` sessions of the
 * stage or more were counted besides and the median of what each spent
 * stands above the stage's budget. A budget in the other unit is passed by
 * nothing, as it holds nothing.
 */
export function expectedPast(expectation: Expectation, budgets: Budgets, unit: BudgetUnit): ExpectedPast | null {
  const history = expectation[unit];
  if (history.workItems.length < FEWEST) return null;
  const past: ExpectedPast["past"] = [];
  const whole = budgets.workItem[unit];
  const expected = median(history.workItems);
  if (whole !== null && expected > whole) past.push({ limit: "work-item", expected, budget: whole });
  for (const { stage } of ROLE_STAGES) {
    const spent = history.stages[stage] ?? [];
    const budget = budgets.stages[stage][unit];
    if (budget === null || spent.length < FEWEST) continue;
    const each = median(spent);
    if (each > budget) past.push({ limit: stage, expected: each, budget });
  }
  return past.length === 0 ? null : { unit, from: history.workItems.length, past };
}

/** Whether a work item's line says what its spend is expected to pass: not where it is archived, nor where its line finished or cleared. */
export function saysExpected(workItem: Pick<WorkItem, "archivedAt" | "state">): boolean {
  return workItem.archivedAt === null && workItem.state?.is !== "finished" && workItem.state?.is !== "cleared";
}
