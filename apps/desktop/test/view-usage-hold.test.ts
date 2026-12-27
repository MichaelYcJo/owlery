// layer: logic
// The hold on a work item's chain near its account's usage limit, apart from
// the page that draws it (`src/renderer/view/usage-hold.ts`): whether the
// place at a view's foot stands and what it says, the share the daemon holds
// runs at, the accounts with room, and what the dialog of "Start now" says
// (#74, S1, S8, H2, H3, H5, and the list of accounts with room the
// correction row of `frame/plan.md` takes into phase 3).
import { describe, expect, it } from "vitest";
import type { HeldAccounts } from "../src/renderer/view/accounts";
import { chainSays } from "../src/renderer/view/facts";
import { PAST_HOLD_SAYS, roomAccounts, usageHoldDialog, usageHoldPlace, usageThreshold } from "../src/renderer/view/usage-hold";
import type { Account, AccountLimit } from "../src/shared/protocol-accounts";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN, MACHINE, MINUTE, NOW } from "./view-fixtures";

const SAYS = "The chain waits for the usage limit of Work: 5-hour limit at 95%. It goes on once it resets, at 14:30.";

/** A chain in the state given, resting on the hold given. */
const chain = (state: Chain["state"], waits?: Chain["waits"]): Chain => ({ state, says: SAYS, stages: [], since: NOW - MINUTE, ...(waits === undefined ? {} : { waits }), ...(waits === "usage" ? { resumesAt: NOW + 60 * MINUTE } : {}) });

/** The work item of the login form, its chain held on the usage limit. */
const HELD: WorkItem = { ...LOGIN, chain: chain("rested", "usage") };

/** A value of a window, read a minute ago, that resets in the minutes given, or has reset where they are negative. */
const value = (window: string, used: number | null, resetsIn: number, status: AccountLimit["status"] = "ok"): AccountLimit => ({ status, used, resetsAt: NOW + resetsIn * MINUTE, window, at: NOW - MINUTE });

/** An account of the id and name given, with the values given. */
const account = (id: number, name: string, limits: AccountLimit[]): Account => ({ id, name, made: false, folder: `/accounts/${name}`, signedIn: true, loginEndsAt: null, limits, refresh: null });

/** The accounts a daemon keeps, the default being "Work", which holds the chain. */
const ACCOUNTS: HeldAccounts = {
  accounts: [
    account(0, "System default", [value("five_hour", 0.3, 120)]),
    account(1, "Work", [value("five_hour", 0.95, 30)]),
    account(2, "Home", [value("five_hour", 0.2, 90), value("seven_day", 0.4, 3000)]),
    account(3, "Full", [value("seven_day", 0.9, 3000)]),
    account(4, "Reached", [value("five_hour", null, 60, "reached"), value("seven_day", 0.1, 3000)]),
    account(5, "Old", [value("five_hour", 0.1, -5)]),
    account(6, "Spare", []),
  ],
  defaultId: 1,
  refreshesUsage: true,
  handsLimits: true,
};

describe("usageHoldPlace", () => {
  it("stands, with the chain's sentence as the daemon wrote it, while the chain rests on its account's usage limit alone (H2, H5)", () => {
    expect(usageHoldPlace(HELD)).toEqual({ says: SAYS });
    for (const other of [chain("rested", "request"), chain("rested", "prerequisites"), chain("rested"), chain("running"), chain("stopped")]) expect(usageHoldPlace({ ...LOGIN, chain: other })).toBeNull();
    // A daemon of an earlier build sends no chain, and a work item that never ran one holds none.
    const { chain: _chain, ...earlier } = LOGIN;
    expect(usageHoldPlace(earlier as WorkItem)).toBeNull();
  });

  it("is not drawn once the work item's pull request merged, nor does its dialog open, and the foot says nothing of the wait, whatever state an earlier daemon sent for its line; an open and a closed pull request leave it (#2074, S6, S8)", () => {
    const at = (state: PullRequest["state"]): WorkItem => ({ ...HELD, pullRequest: { number: 12, url: "https://github.com/o/r/pull/12", state, head: "3f2a9c1", pushed: "3f2a9c1", checks: "passed", list: [], listCount: 0, readAt: 10, failure: null }, state: { is: "working", why: "usage", since: NOW } });
    expect([usageHoldPlace(at("merged")), usageHoldDialog(at("merged"), undefined, ACCOUNTS, MACHINE, NOW), chainSays(at("merged"))]).toEqual([null, null, ""]);
    for (const state of ["open", "closed"] as const) expect(usageHoldPlace(at(state)), state).toEqual({ says: SAYS });
  });
});

describe("usageThreshold", () => {
  it("is the share a person set, else the daemon's proposal, else 90 against a daemon that sends no `machine` or no `usageHold` (H3)", () => {
    expect(usageThreshold({ ...MACHINE, usageHold: { proposed: 90, set: 75 } })).toBe(75);
    expect(usageThreshold({ ...MACHINE, usageHold: { proposed: 80, set: null } })).toBe(80);
    expect(usageThreshold(MACHINE)).toBe(90);
    expect(usageThreshold(null)).toBe(90);
  });
});

describe("roomAccounts", () => {
  it("lists, in the daemon's order and leaving out the account the chain is held on, each account whose fullest window that has not reset stands under the share, with that window and its share", () => {
    expect(roomAccounts(ACCOUNTS, 1, 90, NOW)).toEqual([
      { id: 0, name: "System default", fullest: "5-hour limit at 30%" },
      { id: 2, name: "Home", fullest: "Weekly limit at 40%" },
    ]);
  });

  it("leaves out an account at the share or above, one with a window whose limit is reached, one whose values have all reset and one with no value, since no value says it has room", () => {
    const names = (threshold: number): string[] => roomAccounts(ACCOUNTS, 1, threshold, NOW).map(({ name }) => name);
    expect(names(91)).toEqual(["System default", "Home", "Full"]);
    expect(names(40)).toEqual(["System default"]);
    expect(names(100)).not.toContain("Reached");
    expect(names(100)).not.toContain("Old");
    expect(names(100)).not.toContain("Spare");
    // A window whose limit was reached and has since reset no longer keeps its account out.
    expect(roomAccounts({ ...ACCOUNTS, accounts: [account(4, "Reached", [value("five_hour", null, -1, "reached"), value("seven_day", 0.1, 3000)])] }, 1, 90, NOW)).toEqual([{ id: 4, name: "Reached", fullest: "Weekly limit at 10%" }]);
  });

  it("lists none where the window holds no accounts, and none where the agent hands over no values", () => {
    expect(roomAccounts(null, 1, 90, NOW)).toEqual([]);
    expect(roomAccounts({ ...ACCOUNTS, handsLimits: false }, 1, 90, NOW)).toEqual([]);
  });
});

describe("usageHoldDialog", () => {
  it("says the chain's sentence and what a start before the reset does, and lists the accounts with room under the share the daemon holds runs at, leaving out the account the work item's sessions take (S8)", () => {
    expect(usageHoldDialog(HELD, undefined, ACCOUNTS, { ...MACHINE, usageHold: { proposed: 90, set: 95 } }, NOW)).toEqual({
      head: "Start before the reset?",
      says: SAYS,
      past: "A stage that reaches the limit ends. The chain then waits for the reset, and goes on from its last finished stage.",
      room: [
        { id: 0, name: "System default", fullest: "5-hour limit at 30%" },
        { id: 2, name: "Home", fullest: "Weekly limit at 40%" },
        { id: 3, name: "Full", fullest: "Weekly limit at 90%" },
      ],
    });
    expect(PAST_HOLD_SAYS).toMatch(/^A stage that reaches the limit ends\./);
  });

  it("leaves out the account the work item takes, then its repository's, then the default, as its sessions take one", () => {
    const left = (workItem: WorkItem, repository?: { accountId: number | null }): number[] => usageHoldDialog(workItem, repository, ACCOUNTS, null, NOW)?.room.map(({ id }) => id) ?? [];
    expect(left({ ...HELD, accountId: 2 }, { accountId: 0 })).toEqual([0]);
    expect(left(HELD, { accountId: 0 })).toEqual([2]);
    expect(left(HELD, { accountId: null })).toEqual([0, 2]);
  });

  it("shows nothing for a work item whose chain does not rest on the usage limit, and lists no account where the window holds none", () => {
    expect(usageHoldDialog({ ...LOGIN, chain: chain("rested", "request") }, undefined, ACCOUNTS, MACHINE, NOW)).toBeNull();
    expect(usageHoldDialog(HELD, undefined, null, MACHINE, NOW)?.room).toEqual([]);
  });
});
