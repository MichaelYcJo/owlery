// layer: logic
import { describe, expect, it } from "vitest";
import type { HeldAccounts } from "../src/renderer/view/accounts";
import { frontAccount, fullestLimit, KEYED_SAYS, NO_VALUE_SAYS, NOT_HANDED_SAYS, REFRESH_SAYS, usageBlocks, usageMeter } from "../src/renderer/view/usage";
import { type Account, type AccountLimit, type AccountRefresh, timeWords, type WindowForecast } from "../src/shared/protocol-accounts";
import { headless, LOGIN, NOW, PROJECT, SEARCH, session } from "./view-fixtures";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** A limit value of `window`, `used` of it, resetting in two hours and arrived five minutes ago, with the fields given over those. */
function limit(window: string | null, used: number | null, fields: Partial<AccountLimit> = {}): AccountLimit {
  return { status: "ok", used, resetsAt: NOW + 2 * HOUR, window, at: NOW - 5 * MINUTE, ...fields };
}

describe("the usage meter and its panel", () => {
  const SYSTEM: Account = { id: 0, name: "System default", made: false, folder: null, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null };
  const WORK: Account = { id: 1, name: "Work", made: false, folder: "/Users/person/.claude-work", signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null };
  const HOME: Account = { id: 2, name: "Home", made: false, folder: "/Users/person/.claude-home", signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null };
  const HELD: HeldAccounts = { accounts: [SYSTEM, WORK, HOME], defaultId: 0, refreshesUsage: true, handsLimits: true };
  const withLimits = (id: number, limits: AccountLimit[], fields: Partial<Account> = {}): HeldAccounts => ({ ...HELD, accounts: HELD.accounts.map((account) => (account.id === id ? { ...account, limits, ...fields } : account)) });
  const block = (held: HeldAccounts, id: number, front = 0) => usageBlocks(held, front, NOW, [], [], []).find((shown) => shown.id === id);

  it("takes as the account in front the one the pane in front names in a work item's view, else that work item's account as its sessions take it, else the default on every other screen, and passes over an account the window no longer holds (S2)", () => {
    const repository = { ...PROJECT, accountId: 1 };
    const view = (pane: ReturnType<typeof session> | undefined, workItem = LOGIN) => ({ workItem, repository, pane });
    expect(frontAccount({ ...HELD, defaultId: 2 }, null)).toBe(2);
    expect(frontAccount(HELD, view(session(3, { accountId: 2 })))).toBe(2);
    // A place in front of the panes, a pane launched under none, and one under an account removed since, each leave it to the work item.
    expect(frontAccount(HELD, view(undefined))).toBe(1);
    expect(frontAccount(HELD, view(session(3, { accountId: null })))).toBe(1);
    expect(frontAccount(HELD, view(session(3, { accountId: 9 })))).toBe(1);
    expect(frontAccount(HELD, view(undefined, { ...LOGIN, accountId: 2 }))).toBe(2);
    expect(frontAccount(HELD, { workItem: LOGIN, repository: undefined, pane: undefined })).toBe(0);
    expect(frontAccount(HELD, view(undefined, { ...LOGIN, accountId: 9 }))).toBe(0);
  });

  it("shows on the meter the fullest window: the largest share among the values whose reset time has not passed, the first where two are equal, with the account, the window and the value's age in its tooltip, and no meter against a daemon that keeps no accounts (S1, S3, S12)", () => {
    const passed = limit("an_hourly", 0.9, { resetsAt: NOW - MINUTE });
    const weekly = limit("seven_day", 0.57, { status: "near" });
    expect(fullestLimit([limit("five_hour", 0.2), weekly, passed, limit("seven_day_opus", 0.57)], NOW)).toBe(weekly);
    expect(usageMeter(withLimits(1, [limit("five_hour", 0.2), weekly, passed]), 1, NOW)).toEqual({ share: 0.57, status: "near", says: "Usage of Work: Weekly limit, 57% used, as of 5 min ago" });
    // A value with no reset time has not reset.
    expect(fullestLimit([limit("five_hour", 0.3, { resetsAt: null })], NOW)?.used).toBe(0.3);
    expect(usageMeter(null, 0, NOW)).toBeNull();
    expect(usageMeter(HELD, 9, NOW)).toBeNull();
  });

  it("draws no share where an account handed over no value, or only values that hold no share or whose windows have reset, and says why in its tooltip and in the panel, where a value with a status and no share says the status in words, and names each window (S3, S4)", () => {
    expect(usageMeter(HELD, 1, NOW)).toEqual({ share: null, status: null, says: `Usage of Work: ${NO_VALUE_SAYS}` });
    expect(block(HELD, 1)).toMatchObject({ age: null, says: NO_VALUE_SAYS, windows: [] });
    const statusOnly = withLimits(1, [limit("seven_day", null, { status: "near" })]);
    expect(usageMeter(statusOnly, 1, NOW)).toEqual({ share: null, status: null, says: "Usage of Work: Its values show no share of a window that has not reset." });
    expect(block(statusOnly, 1)).toMatchObject({ says: null, windows: [{ name: "Weekly limit", share: null, status: "near", says: "resets in 2 h, near the limit" }] });
    // A value that holds neither a share nor a status is no value of the window.
    expect(block(withLimits(1, [limit("five_hour", null, { status: null })]), 1)).toMatchObject({ says: NO_VALUE_SAYS, windows: [] });
    const reset = withLimits(1, [limit("five_hour", 0.95, { status: "reached", resetsAt: NOW - MINUTE })]);
    expect(usageMeter(reset, 1, NOW)?.share).toBeNull();
    expect(block(reset, 1)?.windows).toEqual([{ name: "5-hour limit", share: null, status: null, says: "has reset since this value arrived" }]);
    // A window is named in words where Owlery knows its name and as the agent wrote it otherwise, and each status with no share is said in words.
    const named = withLimits(1, [limit("seven_day_opus", null, { status: "ok" }), limit("seven_day_sonnet", null, { status: "reached" }), limit("an_hourly", 0.3), limit(null, 0.1)]);
    expect(block(named, 1)?.windows.map(({ name, says }) => [name, says])).toEqual([
      ["Weekly Opus limit", "resets in 2 h, within the limit"],
      ["Weekly Sonnet limit", "resets in 2 h, the limit is reached"],
      ["an_hourly", "resets in 2 h"],
      ["Usage limit", "resets in 2 h"],
    ]);
  });

  /** A forecast of `window`, read from a first value that arrived two hours ago at 20% and a newest that arrived five minutes ago at 40%, so it would reach its limit at the rate of 0.2 per 115 minutes about 2.4 hours on, with the fields given over those. */
  function forecast(window: string | null, fields: Partial<WindowForecast> = {}): WindowForecast {
    return { window, from: NOW - 2 * HOUR, at: NOW - 5 * MINUTE, used: 0.4, perHour: 0.2 / (115 / 60), reachesAt: NOW - 5 * MINUTE + 3.1 * HOUR, resetsAt: NOW + 4 * HOUR, ...fields };
  }
  const said = (held: HeldAccounts): string[] | undefined => block(held, 1)?.windows.map(({ says }) => says);

  it("says in a window's row when it would reach its limit at the rate its values rose, with the time from which the rate was read, where that time falls before the window's reset and the window is below its limit; and when that time has passed by the window's clock, that it would have reached its limit then (S11, S13)", () => {
    const first = NOW - 2 * HOUR;
    const reaches = NOW - 5 * MINUTE + 3.1 * HOUR;
    const held = withLimits(1, [limit("five_hour", 0.4, { resetsAt: NOW + 4 * HOUR })], { forecasts: [forecast("five_hour")] });
    expect(said(held)).toEqual([`resets in 4 h, would reach its limit ${timeWords(reaches, NOW)} by the rate since the value ${timeWords(first, NOW)}`]);
    // The forecast stands as old as its values: the row's own age follows it where this window's value is older than the account's newest.
    const older = withLimits(1, [limit("five_hour", 0.4, { resetsAt: NOW + 4 * HOUR, at: NOW - 3 * HOUR }), limit("seven_day", 0.1, { resetsAt: NOW + 4 * 24 * HOUR })], { forecasts: [forecast("five_hour", { reachesAt: NOW - HOUR })] });
    expect(said(older)).toEqual([`resets in 4 h, would have reached its limit ${timeWords(NOW - HOUR, NOW)} by the rate since the value ${timeWords(first, NOW)}, as of 3 h ago`, "resets in 4 days"]);
  });

  it("says nothing of a forecast for a window with none, with no time, whose time falls at or after its reset, that has reset, that is at its limit by its share or its status, or whose forecast names another window, and draws no forecast against a daemon that sends none or a block that shows no window (S12, S14)", () => {
    const row = (forecasts: WindowForecast[] | undefined, fields: Partial<AccountLimit> = {}, used = 0.4): string | undefined => {
      const held = withLimits(1, [limit("five_hour", used, { resetsAt: NOW + 4 * HOUR, ...fields })], forecasts === undefined ? {} : { forecasts });
      return said(held)?.[0];
    };
    const none = "resets in 4 h";
    expect(row([forecast("five_hour")])).toContain("would reach its limit");
    expect(row(undefined)).toBe(none);
    expect(row([])).toBe(none);
    expect(row([forecast("five_hour", { reachesAt: null, perHour: 0 })])).toBe(none);
    expect(row([forecast("five_hour", { reachesAt: NOW + 4 * HOUR })])).toBe(none);
    expect(row([forecast("five_hour", { reachesAt: NOW + 5 * HOUR })])).toBe(none);
    expect(row([forecast("seven_day")])).toBe(none);
    expect(row([forecast(null)])).toBe(none);
    expect(row([forecast("five_hour", { used: 1, reachesAt: NOW - 5 * MINUTE })], {}, 1)).toBe(none);
    expect(row([forecast("five_hour")], { status: "reached" })).toBe(none);
    // A window that has reset by the window's clock says it has, and a forecast whose reset has passed says nothing.
    expect(row([forecast("five_hour", { resetsAt: NOW - MINUTE, reachesAt: NOW - HOUR })], { resetsAt: NOW - MINUTE })).toBe("has reset since this value arrived");
    expect(row([forecast("five_hour", { resetsAt: NOW - MINUTE, reachesAt: NOW - HOUR })])).toBe(none);
    // The newest value's forecast may name a reset still to come where the last value of the window says it has passed.
    expect(row([forecast("five_hour")], { resetsAt: NOW - MINUTE })).toBe("has reset since this value arrived");
    // A window of no name is matched by a forecast of no name, and a block that shows no window shows no forecast.
    expect(said(withLimits(1, [limit(null, 0.4, { resetsAt: NOW + 4 * HOUR })], { forecasts: [forecast(null)] }))?.[0]).toContain("would reach its limit");
    expect(block(withLimits(1, [limit("five_hour", 0.4)], { keyed: true, forecasts: [forecast("five_hour")] }), 1)?.windows).toEqual([]);
  });

  it("shows no number for an account whose latest turn reported a cost billed to its login, which runs under an API key, and shows its kept values again once a turn reports a converted cost; an account that carries no such word reads as one with none (S5, S12)", () => {
    const values = [limit("five_hour", 0.42)];
    const keyed = withLimits(1, values, { keyed: true });
    expect(usageMeter(keyed, 1, NOW)).toEqual({ share: null, status: null, says: `Usage of Work: ${KEYED_SAYS}` });
    expect(block(keyed, 1)).toMatchObject({ age: null, says: KEYED_SAYS, windows: [] });
    expect(usageMeter(withLimits(1, values, { keyed: false }), 1, NOW)?.share).toBe(0.42);
    const earlier: Account = { ...WORK, limits: values };
    delete earlier.keyed;
    expect(usageMeter({ ...HELD, accounts: [SYSTEM, earlier] }, 1, NOW)?.share).toBe(0.42);
  });

  it("shows no number for any account where the role adapter does not declare that its sessions hand over limit values (S6)", () => {
    const held = { ...withLimits(1, [limit("five_hour", 0.42)]), handsLimits: false };
    expect([0, 1, 2].map((id) => usageMeter(held, id, NOW)?.says)).toEqual([0, 1, 2].map((id) => `Usage of ${held.accounts[id]!.name}: ${NOT_HANDED_SAYS}`));
    expect(usageBlocks(held, 0, NOW, [], [], []).map((shown) => [shown.says, shown.windows])).toEqual([0, 1, 2].map(() => [NOT_HANDED_SAYS, []]));
  });

  it("lists the account in front first, marked as in front, then every other in the daemon's order, each saying how old its newest value is, a window whose value is older saying its own age, and the time until each window resets (S2, S7)", () => {
    const held = withLimits(2, [limit("five_hour", 0.42, { at: NOW - 3 * MINUTE, resetsAt: NOW + 90 * MINUTE }), limit("seven_day", 0.18, { at: NOW - 3 * HOUR, resetsAt: NOW + 4 * 24 * HOUR })]);
    const blocks = usageBlocks(held, 2, NOW, [], [], []);
    expect(blocks.map(({ id, name, inFront }) => [id, name, inFront])).toEqual([
      [2, "Home", true],
      [0, "System default", false],
      [1, "Work", false],
    ]);
    expect(blocks[0]).toMatchObject({
      age: "As of 3 min ago",
      windows: [
        { name: "5-hour limit", share: 0.42, status: "ok", says: "resets in 1 h 30 min" },
        { name: "Weekly limit", share: 0.18, status: "ok", says: "resets in 4 days, as of 3 h ago" },
      ],
    });
  });

  it("counts under each account its live panes and its headless sessions that work or wait for the machine, names each of their work items once, and counts a pane launched under no account under none (S9)", () => {
    const sessions = [session(3, { accountId: 1 }), session(4, { accountId: 1, workItemId: 2 }), session(5, { accountId: 1, alive: false }), session(6, { accountId: null }), session(7, { accountId: 2, workItemId: 2 })];
    const running = [headless(8, { accountId: 1 }), headless(9, { accountId: 2, state: "queued", workItemId: 2 }), headless(10, { accountId: 2, state: "finished" })];
    const blocks = usageBlocks(HELD, 0, NOW, sessions, running, [LOGIN, SEARCH]);
    expect(blocks.map(({ id, runs, workItems }) => [id, runs, workItems])).toEqual([
      [0, null, []],
      [1, "2 panes and 1 headless session run under it", [{ id: 1, title: LOGIN.title }, { id: 2, title: SEARCH.title }]],
      [2, "1 pane and 1 headless session run under it", [{ id: 2, title: SEARCH.title }]],
    ]);
    expect(usageBlocks(HELD, 0, NOW, [session(3, { accountId: 2 })], [], [LOGIN]).find((shown) => shown.id === 2)?.runs).toBe("1 pane runs under it");
  });

  it("offers \"Refresh usage\" in an account's block only where the daemon refreshes usage, no refresh of it runs and nothing runs under it, with what a refresh spends, and says a refresh that runs and how the last one ended (S8)", () => {
    const offered = (held: HeldAccounts, sessions = [session(3, { accountId: 1 })], running = [headless(4, { accountId: 2, state: "queued" })]) => usageBlocks(held, 0, NOW, sessions, running, [LOGIN]).map((shown) => shown.offersRefresh);
    expect(offered(HELD)).toEqual([true, false, false]);
    expect(offered(HELD, [], [])).toEqual([true, true, true]);
    // A pane whose process ended runs under nothing.
    expect(offered(HELD, [session(3, { accountId: 1, alive: false })], [])).toEqual([true, true, true]);
    expect(offered({ ...HELD, refreshesUsage: false }, [], [])).toEqual([false, false, false]);
    // A daemon that says nothing of refreshing usage refreshes none, and a headless session that finished runs under nothing.
    const silent: HeldAccounts = { ...HELD };
    delete silent.refreshesUsage;
    expect(offered(silent, [], [])).toEqual([false, false, false]);
    expect(offered(HELD, [], [headless(4, { accountId: 2, state: "finished" })])).toEqual([true, true, true]);
    const refreshing = withLimits(0, [], { refresh: { state: "running", startedAt: NOW } });
    expect(offered(refreshing, [], [])).toEqual([false, true, true]);
    expect(block(refreshing, 0)?.refreshed).toBe("Refreshing the usage…");
    expect(block(HELD, 0)?.refreshed).toBeNull();
    // How the last refresh ended: what it handed over, why it failed, and the cost its turn reported.
    const ended = (refresh: AccountRefresh): string | null | undefined => block(withLimits(0, [], { refresh }), 0)?.refreshed;
    const converted = { costUsd: 0.003, converted: true, models: [] };
    expect(ended({ state: "ended", at: NOW - 2 * MINUTE, handed: 1, usage: converted, error: null })).toBe("Refreshed 2 min ago. It cost under $0.01, converted at API prices and not charged.");
    expect(ended({ state: "ended", at: NOW, handed: 0, usage: { ...converted, costUsd: 0.02, converted: false }, error: null })).toBe("The refresh less than a minute ago ended, and Claude Code handed over no usage value. It cost $0.02.");
    // A cost the agent had no price for says that it is a guess, after how it is billed (S6 of #141).
    expect(ended({ state: "ended", at: NOW - 2 * MINUTE, handed: 1, usage: { ...converted, guessed: true }, error: null })).toBe("Refreshed 2 min ago. It cost under $0.01, converted at API prices and not charged (a guess).");
    expect(ended({ state: "ended", at: NOW - 2 * MINUTE, handed: 1, usage: { ...converted, converted: false, costUsd: 0.02, guessed: true }, error: null })).toBe("Refreshed 2 min ago. It cost $0.02 (a guess).");
    expect(ended({ state: "ended", at: NOW, handed: 0, usage: null, error: "The refresh gave no result within a minute and was stopped." })).toBe("The refresh less than a minute ago failed: The refresh gave no result within a minute and was stopped. It reported no cost.");
    expect(REFRESH_SAYS).toBe("A refresh starts one short Claude Code session under the account, and uses a little of its limit.");
  });
});
