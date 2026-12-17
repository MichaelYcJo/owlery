// The values a window of an account's usage limit kept since its last reset,
// decided from values alone: which value joins a window's history, which
// begins the window's period again, and which goes once the history holds
// its bound. It reads no file and starts nothing: the account store
// (`accounts.ts#AccountStore.setLimit`) hands each value it keeps to
// `withValue` and writes the history it answers into `accounts.json`, and
// the forecast (`usage-forecast.ts#forecastsOf`) reads it.
import type { AccountLimit } from "../shared/protocol-accounts";

/** A value a window's history holds: a limit value with a share and a reset time. */
export type HistoryValue = AccountLimit & { used: number; resetsAt: number };

/** The most values a window's history holds. Past it, the oldest value after the period's first goes, so the first and the newest stay whatever the count. */
export const HISTORY_BOUND = 48;

/** Whether a value has a share and a reset time, so a history holds it: one with neither, or with one alone, says nothing of how fast a window fills or when it resets. */
export function inHistory(value: AccountLimit): value is HistoryValue {
  return value.used !== null && value.resetsAt !== null;
}

/**
 * The history once `value` has arrived: the values of each window's current
 * period, each window's in the order they arrived, the values of several
 * windows in one list, each naming its window. A value with no share or no
 * reset time leaves the history as it stands. A value that arrives at or
 * after the reset time of the newest value kept of its window begins that
 * window's period again, so the window holds that value alone; nothing else
 * begins one, a share lower than the newest kept's among it. Where the
 * window would hold more than `bound` values, the oldest after its period's
 * first goes. The list given is not changed.
 */
export function withValue(history: readonly HistoryValue[], value: AccountLimit, bound = HISTORY_BOUND): HistoryValue[] {
  if (!inHistory(value)) return [...history];
  const own = history.filter((kept) => kept.window === value.window);
  const newest = own.at(-1);
  const gone = new Set<HistoryValue>();
  if (newest !== undefined && value.at >= newest.resetsAt) for (const kept of own) gone.add(kept);
  else for (const kept of own.slice(1, Math.max(1, own.length + 2 - bound))) gone.add(kept);
  return [...history.filter((kept) => !gone.has(kept)), { ...value }];
}
