// layer: logic
// The usage limit values a Claude Code status line's JSON carries
// (`src/daemon/adapters/claude-status-limits.ts`), read into the form the
// account store keeps. Each case calls the reader with a JSON as the status
// line hands it over, in the form a run of Claude Code 2.1.341 against a
// stand-in for the model's API printed it (#1096, design G1).
import { describe, expect, it } from "vitest";
import { statusLimits } from "../src/daemon/adapters/claude-status-limits";

/** The reset times of the two windows, in seconds since the epoch, as the status line gives them. */
const R5 = 1_797_647_101;
const R7 = 1_798_075_501;

describe("the limit values of a status line's JSON", () => {
  it("reads five_hour and seven_day as values with no status, the share as a fraction of 1 and the reset time in milliseconds, five_hour first (#1096, S1)", () => {
    const json = { session_id: "s", rate_limits: { seven_day: { used_percentage: 41, resets_at: R7 }, five_hour: { used_percentage: 23.7, resets_at: R5 } } };
    expect(statusLimits(json)).toEqual([
      { status: null, window: "five_hour", used: 0.237, resetsAt: R5 * 1000 },
      { status: null, window: "seven_day", used: 0.41, resetsAt: R7 * 1000 },
    ]);
  });

  it("reads the bounds of a share, 0 and 100, as values (#1096, S8)", () => {
    expect(statusLimits({ rate_limits: { five_hour: { used_percentage: 0, resets_at: R5 }, seven_day: { used_percentage: 100, resets_at: R7 } } }).map(({ used }) => used)).toEqual([0, 1]);
  });

  it("reads none from a JSON with no rate_limits, as before the first response and under an API key, nor from rate_limits that is no object (#1096, S8, S13)", () => {
    expect(statusLimits({ session_id: "s", model: { id: "claude" } })).toEqual([]);
    for (const rateLimits of [null, "full", 3, [{ used_percentage: 1, resets_at: R5 }]]) expect(statusLimits({ rate_limits: rateLimits })).toEqual([]);
  });

  it("reads none from what is no JSON object (#1096, S8)", () => {
    for (const json of [null, undefined, "rate_limits", 7, [{ rate_limits: { five_hour: { used_percentage: 1, resets_at: R5 } } }]]) expect(statusLimits(json)).toEqual([]);
  });

  it("leaves out a window that is absent or no object, a share that is no finite number from 0 to 100 and a reset time that is no finite number above 0, and reads the other window of the same JSON (#1096, S8)", () => {
    const seven = { used_percentage: 41, resets_at: R7 };
    const kept = [{ status: null, window: "seven_day", used: 0.41, resetsAt: R7 * 1000 }];
    expect(statusLimits({ rate_limits: { seven_day: seven } })).toEqual(kept);
    for (const five of [null, "23", [23, R5], { resets_at: R5 }, { used_percentage: "23", resets_at: R5 }, { used_percentage: -0.1, resets_at: R5 }, { used_percentage: 100.1, resets_at: R5 }, { used_percentage: Number.NaN, resets_at: R5 }, { used_percentage: 23 }, { used_percentage: 23, resets_at: String(R5) }, { used_percentage: 23, resets_at: 0 }, { used_percentage: 23, resets_at: -R5 }, { used_percentage: 23, resets_at: Number.POSITIVE_INFINITY }])
      expect(statusLimits({ rate_limits: { five_hour: five, seven_day: seven } }), JSON.stringify(five)).toEqual(kept);
  });

  it("keeps no window but five_hour and seven_day, a gateway's spend_limit among them (#1096, S8)", () => {
    expect(statusLimits({ rate_limits: { spend_limit: { used_percentage: 120, resets_at: R7 }, seven_day_opus: { used_percentage: 5, resets_at: R7 }, five_hour: { used_percentage: 23, resets_at: R5 } } })).toEqual([{ status: null, window: "five_hour", used: 0.23, resetsAt: R5 * 1000 }]);
  });
});
