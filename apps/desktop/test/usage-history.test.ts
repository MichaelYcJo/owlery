// layer: logic
// The values a window of an account's usage limit kept since its last reset,
// decided from values alone (`src/daemon/usage-history.ts`): which value
// joins a window's history, which begins its period again, and which goes
// once the history holds its bound. The store's keeping of the history in
// `accounts.json` stands in `accounts.test.ts`, and the history a running
// daemon keeps from its sessions and refreshes in `daemon-accounts.test.ts`.
import { describe, expect, it } from "vitest";
import { HISTORY_BOUND, type HistoryValue, withValue } from "../src/daemon/usage-history";
import type { AccountLimit } from "../src/shared/protocol-accounts";

const HOUR = 60 * 60_000;
/** The reset time of the 5-hour window's first period. */
const RESETS = 5 * HOUR;

/** A value of a window at the share given, arrived at `at`, that resets at `resetsAt`. */
const value = (used: number | null, at: number, window: string | null = "five_hour", resetsAt: number | null = RESETS): AccountLimit => ({ status: "ok", used, resetsAt, window, at });

/** The history after each value arrives in turn, from none. */
const after = (values: readonly AccountLimit[], bound?: number): HistoryValue[] => values.reduce<HistoryValue[]>((history, next) => withValue(history, next, bound), []);

describe("a window's values since its last reset", () => {
  it("adds a value that holds a share and a reset time at the end of its window's history, the values of several windows in one list in the order they arrived, and changes no list it is given (S1)", () => {
    const first = value(0.1, 0);
    const week = value(0.3, HOUR, "seven_day", 100 * HOUR);
    const second = value(0.2, 2 * HOUR);
    const given = after([first, week]);
    expect(withValue(given, second)).toEqual([first, week, second]);
    expect(given).toEqual([first, week]);
    // A share lower than the newest kept's, before that value's reset time, begins nothing.
    expect(after([first, second, value(0.15, 3 * HOUR)])).toEqual([first, second, value(0.15, 3 * HOUR)]);
  });

  it("begins a window's period again at a value that arrives at or after the reset time of the newest value kept of that window, and leaves the other windows' values (S2)", () => {
    const week = value(0.3, HOUR, "seven_day", 100 * HOUR);
    const kept = [value(0.1, 0), week, value(0.6, 4 * HOUR)];
    const atReset = value(0.05, RESETS, "five_hour", RESETS + 5 * HOUR);
    expect(after([...kept, atReset])).toEqual([week, atReset]);
    // A value a moment before the reset time is still of the period.
    const before = value(0.7, RESETS - 1);
    expect(after([...kept, before])).toEqual([...kept, before]);
    // The reset time read is the newest kept value's, not the first's.
    const moved = value(0.65, RESETS + HOUR, "five_hour", RESETS + 2 * HOUR);
    expect(after([...kept.slice(0, 2), value(0.6, 4 * HOUR, "five_hour", RESETS + 2 * HOUR), moved])).toEqual([...kept.slice(0, 2), value(0.6, 4 * HOUR, "five_hour", RESETS + 2 * HOUR), moved]);
  });

  it("leaves the history as it stands at a value with no share or no reset time (S3)", () => {
    const kept = after([value(0.1, 0), value(0.2, HOUR)]);
    expect(withValue(kept, value(null, 2 * HOUR))).toEqual(kept);
    expect(withValue(kept, value(0.3, 2 * HOUR, "five_hour", null))).toEqual(kept);
    // A value with no share after the reset time begins nothing either.
    expect(withValue(kept, value(null, RESETS + HOUR))).toEqual(kept);
  });

  it("holds at most the bound of values of a window, the oldest after the period's first going, so the first and the newest stay, and counts each window apart (S4)", () => {
    const [one, two, three, four, five] = [0.1, 0.2, 0.3, 0.4, 0.5].map((used, n) => value(used, n * HOUR)) as [AccountLimit, AccountLimit, AccountLimit, AccountLimit, AccountLimit];
    const week = value(0.3, 10, "seven_day", 100 * HOUR);
    expect(after([one, week, two, three, four, five], 3)).toEqual([one, week, four, five]);
    expect(after([one, two, three, four, five], 2)).toEqual([one, five]);
    expect(HISTORY_BOUND).toBeGreaterThanOrEqual(2);
    const many = Array.from({ length: HISTORY_BOUND + 5 }, (_, n) => value(n / 1000, n));
    const held = after(many);
    expect(held).toHaveLength(HISTORY_BOUND);
    expect([held[0], held.at(-1)]).toEqual([many[0], many.at(-1)]);
  });
});
