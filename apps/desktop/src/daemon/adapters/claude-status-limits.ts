// The usage limit values a Claude Code status line's JSON carries
// (docs/architecture.md, "Reading usage limits"). Claude Code hands a status
// line command its `rate_limits` under a claude.ai login and after the
// session's first API response, with the windows `five_hour` and
// `seven_day`, each a used share from 0 to 100 and a reset time in seconds
// since the epoch. This module reads them into the form the account store
// keeps (`accounts.ts#AccountStore.setLimit`). It is pure: it reads values
// and writes nothing.
import type { AccountLimit } from "../../shared/protocol-accounts";

/** The windows a status line's value is kept for, the names the stream gives them too (`claude.ts`). A gateway's `spend_limit` is a spend and no usage window, and a window Claude Code adds later waits for the work that reads it. */
export const STATUS_LINE_WINDOWS = ["five_hour", "seven_day"] as const;

/** One value a status line handed over, in the form the account store keeps less its time: no status, its window, the used share as a fraction of 1, and the reset time in milliseconds since the epoch. */
export interface StatusLimit extends Omit<AccountLimit, "at"> {
  status: null;
  window: (typeof STATUS_LINE_WINDOWS)[number];
  used: number;
  resetsAt: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The values of `five_hour` and `seven_day` a status line's JSON carries, in
 * that order, each with no status, its `used_percentage` divided by 100, and
 * its `resets_at` times 1000. A window is left out where the JSON holds no
 * `rate_limits` object, where the window is absent or no object, where its
 * `used_percentage` is no finite number from 0 to 100, and where its
 * `resets_at` is no finite number above 0; the other window of the same JSON
 * is read as it stands. Anything that is no JSON object gives none.
 */
export function statusLimits(json: unknown): StatusLimit[] {
  const limits = isRecord(json) ? json.rate_limits : undefined;
  if (!isRecord(limits)) return [];
  const read: StatusLimit[] = [];
  for (const window of STATUS_LINE_WINDOWS) {
    const value = limits[window];
    if (!isRecord(value)) continue;
    const { used_percentage: used, resets_at: resetsAt } = value;
    if (typeof used !== "number" || !Number.isFinite(used) || used < 0 || used > 100) continue;
    if (typeof resetsAt !== "number" || !Number.isFinite(resetsAt) || resetsAt <= 0) continue;
    read.push({ status: null, window, used: used / 100, resetsAt: resetsAt * 1000 });
  }
  return read;
}
