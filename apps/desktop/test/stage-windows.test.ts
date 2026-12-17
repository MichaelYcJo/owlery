// layer: logic
// A stage's usage windows (`src/daemon/stage-windows.ts`): which windows the
// limit values a stage's session handed over give its entry of the ledger,
// with the share of the first and the last value of each. The role session's
// keeping of those values, and its entry, stand in
// `daemon-role-sessions-ledger.test.ts`.
import { describe, expect, it } from "vitest";
import { type LimitValue, stageWindows } from "../src/daemon/stage-windows";

/** The reset time of the seven-day window in the cases, on the daemon's clock in milliseconds. */
const WEEK_RESET = 1_797_775_200_000;
/** The reset time of the five-hour window in the cases. */
const HOURS_RESET = 1_797_500_000_000;

const week = (used: number | null, resetsAt: number | null = WEEK_RESET): LimitValue => ({ window: "seven_day", used, resetsAt });
const hours = (used: number | null, resetsAt: number | null = HOURS_RESET): LimitValue => ({ window: "five_hour", used, resetsAt });

describe("stageWindows", () => {
  it("gives a window whose share rose the share of its first value and of its last, with its reset time (S1)", () => {
    expect(stageWindows([week(0.5), week(0.51), week(0.52)])).toEqual([{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: WEEK_RESET }]);
  });

  it("gives a window whose value never moved one item whose two shares are the same, from one value or from several (S2)", () => {
    expect(stageWindows([week(0.5)])).toEqual([{ window: "seven_day", from: 0.5, to: 0.5, resetsAt: WEEK_RESET }]);
    expect(stageWindows([week(0.5), week(0.5)])).toEqual([{ window: "seven_day", from: 0.5, to: 0.5, resetsAt: WEEK_RESET }]);
  });

  it("gives each window in the order its first value with a share and a reset time arrived, whatever order its later values came in, and a window the adapter named none of under no name (S3)", () => {
    const unnamed: LimitValue = { window: null, used: 0.1, resetsAt: HOURS_RESET };
    // The five-hour window's first value has no share, so the week's first usable value comes before the five-hour window's.
    expect(stageWindows([hours(null), week(0.5), hours(0.2), unnamed, week(0.6), hours(0.3)])).toEqual([
      { window: "seven_day", from: 0.5, to: 0.6, resetsAt: WEEK_RESET },
      { window: "five_hour", from: 0.2, to: 0.3, resetsAt: HOURS_RESET },
      { window: null, from: 0.1, to: 0.1, resetsAt: HOURS_RESET },
    ]);
  });

  it("leaves out a window whose first and last values name different reset times, as one that reset during the stage, and keeps the others (S4)", () => {
    // The five-hour window's last share stands above its first, so only its reset time leaves it out.
    expect(stageWindows([hours(0.2), week(0.5), hours(0.3, HOURS_RESET + 5 * 60 * 60_000), week(0.52)])).toEqual([{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: WEEK_RESET }]);
  });

  it("compares only the first and the last value's reset time, so a window that named another between them and came back keeps its item", () => {
    expect(stageWindows([week(0.5), week(0.51, WEEK_RESET + 1000), week(0.52)])).toEqual([{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: WEEK_RESET }]);
  });

  it("leaves out a window whose last share is below its first under one reset time (S5)", () => {
    expect(stageWindows([week(0.52), week(0.5)])).toBeNull();
  });

  it("gives none where the session handed over no value (S6)", () => {
    expect(stageWindows([])).toBeNull();
  });

  it("uses no value whose share or reset time is null, and leaves out a window whose values all miss one (S7)", () => {
    expect(stageWindows([week(null), week(0.5), week(0.9, null), week(0.52), week(null)])).toEqual([{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: WEEK_RESET }]);
    expect(stageWindows([week(null), week(0.5, null), hours(0.2)])).toEqual([{ window: "five_hour", from: 0.2, to: 0.2, resetsAt: HOURS_RESET }]);
    expect(stageWindows([week(null), hours(0.2, null)])).toBeNull();
  });
});
