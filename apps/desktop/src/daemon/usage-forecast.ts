// When each window of an account's usage limit would reach its limit, at
// the rate its share rose between the first value of the window's period
// and the newest, decided from values alone. It reads no file and starts
// nothing: the account store (`accounts.ts#AccountStore.listed`) reads the
// forecasts from the history it keeps (`usage-history.ts`) each time it lists
// the accounts for a client.
import type { AccountLimit, WindowForecast } from "../shared/protocol-accounts";
import type { HistoryValue } from "./usage-history";

const HOUR_MS = 60 * 60_000;

/**
 * The forecast of each window of `limits` whose history holds two values or
 * more, the newest of them arrived later than the first, in the order
 * `limits` lists the windows (`WindowForecast`). The rate is the newest share
 * less the first, over the hours between their arrivals, and the time the
 * window reaches its limit is the newest arrival plus the hours the rest of
 * the share takes at that rate, none where the rate is 0 or below. A window
 * with one value or none, or whose newest value arrived at or before its
 * first, as after a change of the machine's clock, has no forecast.
 */
export function forecastsOf(limits: readonly AccountLimit[], history: readonly HistoryValue[]): WindowForecast[] {
  const forecasts: WindowForecast[] = [];
  for (const { window } of limits) {
    const own = history.filter((kept) => kept.window === window);
    const first = own[0];
    const newest = own.at(-1);
    if (first === undefined || newest === undefined || newest.at <= first.at) continue;
    const perHour = (newest.used - first.used) / ((newest.at - first.at) / HOUR_MS);
    const reachesAt = perHour > 0 ? newest.at + ((1 - newest.used) / perHour) * HOUR_MS : null;
    forecasts.push({ window, from: first.at, at: newest.at, used: newest.used, perHour, reachesAt, resetsAt: newest.resetsAt });
  }
  return forecasts;
}
