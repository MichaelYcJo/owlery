// What several starts of one conversation used, and what the newest of them
// used alone. An agent that goes on with a conversation reports the cost and
// the tokens of the whole of it, so the adapter takes away what the earlier
// starts used (`adapters/adapter.ts#RoleStart.resume`), which the daemon adds
// up from their entries of the ledger (`session-resume.ts#resumeOf`). Every
// value is given, and nothing here names an agent.
import type { ModelUsage, Usage } from "../shared/protocol-ledger";

/** The counts and the cost of a model's usage, which are added up and taken away one by one. */
const FIGURES = ["inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens", "costUsd"] as const satisfies readonly (keyof ModelUsage)[];

/** A figure without the last bits a sum of costs leaves, which no price of a token reaches: a difference of two equal sums is then 0, and never a part of a cent below it. */
const settled = (figure: number): number => Math.round(figure * 1e10) / 1e10;

const plus = (a: number | null, b: number | null): number | null => (a === null && b === null ? null : settled((a ?? 0) + (b ?? 0)));

/** `whole` less `earlier`, and `whole` as it is where the difference would fall below zero, since the agent then did not count the earlier starts, and where either is none. */
function less(whole: number | null, earlier: number | null): number | null {
  if (whole === null || earlier === null) return whole;
  const own = settled(whole - earlier);
  return own < 0 ? whole : own;
}

/** What the usages used together: their costs, and each model's counts and cost, in the order the models first appear, a figure no usage names staying null. Null where none is given. `converted` is the first one's, and the sum is a guess where one of the costs in it is. */
export function usageSum(usages: readonly Usage[]): Usage | null {
  const [first] = usages;
  if (first === undefined) return null;
  const models = new Map<string, ModelUsage>();
  for (const used of usages.flatMap((usage) => usage.models)) {
    const held = models.get(used.model);
    models.set(used.model, held === undefined ? { ...used } : { ...held, ...Object.fromEntries(FIGURES.map((figure) => [figure, plus(held[figure], used[figure])])) });
  }
  return { costUsd: usages.reduce<number | null>((sum, usage) => plus(sum, usage.costUsd), null), converted: first.converted, ...(usages.some((usage) => usage.guessed === true) ? { guessed: true as const } : {}), models: [...models.values()] };
}

/**
 * What one start of a conversation used, from `whole`, what the agent
 * reported for the conversation until now, and `earlier`, what the
 * conversation's earlier starts used: each figure less the earlier one. A
 * figure that would fall below zero stays as the agent gave it. A model the
 * earlier starts ran on and this one did not is left out, since each of its
 * figures comes to nothing. The part is a guess where the whole is one.
 */
export function usageLess(whole: Usage, earlier: Usage | null): Usage {
  if (earlier === null) return whole;
  const models = whole.models.flatMap((used) => {
    const before = earlier.models.find(({ model }) => model === used.model);
    if (before === undefined) return [used];
    const own: ModelUsage = { ...used, ...Object.fromEntries(FIGURES.map((figure) => [figure, less(used[figure], before[figure])])) };
    return FIGURES.every((figure) => (own[figure] ?? 0) === 0) ? [] : [own];
  });
  return { costUsd: less(whole.costUsd, earlier.costUsd), converted: whole.converted, ...(whole.guessed === true ? { guessed: true as const } : {}), models };
}
