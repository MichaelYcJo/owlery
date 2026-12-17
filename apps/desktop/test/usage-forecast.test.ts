// layer: logic
// When each window of an account's usage limit would reach its limit, at the
// rate its share rose since the window's last reset, decided from values
// alone (`src/daemon/usage-forecast.ts`). The values a window keeps stand in
// `usage-history.test.ts`, and the forecasts a running daemon sends with
// each account in `daemon-accounts.test.ts`. One case reads the rule's
// paragraph of `docs/architecture.md`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { forecastsOf } from "../src/daemon/usage-forecast";
import type { HistoryValue } from "../src/daemon/usage-history";
import type { AccountLimit } from "../src/shared/protocol-accounts";
import { ownPath } from "./own-repository";

const HOUR = 60 * 60_000;
const RESETS = 5 * HOUR;

/** A value of a window at the share given, arrived at `at`, that resets at `resetsAt`. */
const value = (used: number, at: number, window: string | null = "five_hour", resetsAt = RESETS): HistoryValue => ({ status: "ok", used, resetsAt, window, at });

/** The last value of each window, as an account's `limits` holds them, in the order given. */
const lastOf = (...windows: (string | null)[]): AccountLimit[] => windows.map((window) => ({ status: "ok", used: 0.5, resetsAt: RESETS, window, at: 0 }));

describe("the forecast of a window", () => {
  it("reads the rate from the first value of the window's period and the newest, and the time it reaches its limit from the newest arrival plus the hours the rest of the share takes at that rate (S6)", () => {
    // 10% at 01:00, 20% at 01:30 and 40% at 03:00: 30% over two hours, 15% an hour, and the rest, 60%, takes four hours from 03:00.
    const history = [value(0.1, HOUR), value(0.2, 1.5 * HOUR), value(0.4, 3 * HOUR)];
    const [forecast] = forecastsOf(lastOf("five_hour"), history);
    expect(forecast).toEqual({ window: "five_hour", from: HOUR, at: 3 * HOUR, used: 0.4, perHour: expect.closeTo(0.15, 10) as number, reachesAt: expect.closeTo(7 * HOUR, 3) as number, resetsAt: RESETS });
    // A window at its limit reaches it at the newest arrival.
    expect(forecastsOf(lastOf("five_hour"), [value(0.5, 0), value(1, HOUR)])[0]?.reachesAt).toBe(HOUR);
  });

  it("gives a forecast with no time where the share did not rise or fell, so a reader tells it from a window with too few values (S6)", () => {
    expect(forecastsOf(lastOf("five_hour"), [value(0.3, 0), value(0.3, HOUR)])).toEqual([{ window: "five_hour", from: 0, at: HOUR, used: 0.3, perHour: 0, reachesAt: null, resetsAt: RESETS }]);
    expect(forecastsOf(lastOf("five_hour"), [value(0.4, 0), value(0.2, 2 * HOUR)])).toEqual([{ window: "five_hour", from: 0, at: 2 * HOUR, used: 0.2, perHour: -0.1, reachesAt: null, resetsAt: RESETS }]);
  });

  it("gives no forecast for a window with one value or none, or whose newest value arrived at or before its first (S7)", () => {
    expect(forecastsOf(lastOf("five_hour"), [])).toEqual([]);
    expect(forecastsOf(lastOf("five_hour"), [value(0.3, HOUR)])).toEqual([]);
    expect(forecastsOf(lastOf("five_hour"), [value(0.1, HOUR), value(0.3, HOUR)])).toEqual([]);
    // After the machine's clock went back an hour.
    expect(forecastsOf(lastOf("five_hour"), [value(0.1, 2 * HOUR), value(0.3, HOUR)])).toEqual([]);
  });

  it("reads each window apart, from its own values, and lists the forecasts in the order the account's last values list the windows, the newest value's reset time with each (S6, H2)", () => {
    const history = [value(0.1, 0, "seven_day", 100 * HOUR), value(0.2, 0), value(0.4, HOUR), value(0.15, 2 * HOUR, "seven_day", 101 * HOUR), value(0.3, HOUR, null)];
    const forecasts = forecastsOf(lastOf("five_hour", null, "seven_day"), history);
    expect(forecasts.map(({ window, from, at, used, resetsAt }) => ({ window, from, at, used, resetsAt }))).toEqual([
      { window: "five_hour", from: 0, at: HOUR, used: 0.4, resetsAt: RESETS },
      { window: "seven_day", from: 0, at: 2 * HOUR, used: 0.15, resetsAt: 101 * HOUR },
    ]);
    expect(forecasts.map((forecast) => forecast.perHour)).toEqual([expect.closeTo(0.2, 10), expect.closeTo(0.025, 10)]);
  });
});

describe("the rule in the document", () => {
  it("states the forecast in the section Reading usage limits of docs/architecture.md, with this file on the check line that follows it (the issue's third Done when item)", () => {
    const text = readFileSync(ownPath("docs/architecture.md", __filename), "utf8");
    const section = text.split("\n### ").find((part) => part.startsWith("Reading usage limits"));
    const lines = (section ?? "").split("\n");
    const at = lines.findIndex((line) => line.startsWith("**The usage panel says when a window of an account would reach its limit"));
    expect(at).toBeGreaterThanOrEqual(0);
    expect(lines[at]).toContain("The rate is the rise of the share between the first value and the newest");
    expect(lines[at + 1]).toMatch(/^check: .*apps\/desktop\/test\/usage-forecast\.test\.ts/);
  });
});
