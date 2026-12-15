// layer: logic
import { describe, expect, it } from "vitest";
import { accountChoices, accountName, accountRemoval, accountRows, heldAccounts, type HeldAccounts, lineAccount, newPaneMenu, offersAccounts, paneAccountChange, paneButtonTitle, tabAccount, viewAccount } from "../src/renderer/view/accounts";
import { inboxLine } from "../src/renderer/view/line";
import { paneMenu } from "../src/renderer/view/pane";
import { runningSessions } from "../src/renderer/view/removal";
import { paneTabs } from "../src/renderer/view/work-item";
import type { Account } from "../src/shared/protocol-accounts";
import type { HeadlessInfo, PaneKindInfo, SessionInfo } from "../src/shared/protocol-sessions";
import { headless, KINDS, LOGIN, NOW, PROJECT, SEARCH, session } from "./view-fixtures";

describe("accounts in the window", () => {
  const SYSTEM = { id: 0, name: "System default", made: false, folder: null, signedIn: null, loginEndsAt: null, limits: [], refresh: null };
  const WORK = { id: 1, name: "Work", made: false, folder: "/Users/person/.claude-work", signedIn: null, loginEndsAt: null, limits: [], refresh: null };
  const HOME = { id: 2, name: "Home", made: false, folder: "/Users/person/.claude-home", signedIn: null, loginEndsAt: null, limits: [], refresh: null };
  const HELD = { accounts: [SYSTEM, WORK, HOME], defaultId: 0 };

  it("holds the accounts and the default a daemon sends, and none against a daemon of an earlier build, which sends neither, so the window shows no account control and no account name (scenario 14); reads whether the agent hands over limit values from `handsLimits`, and from `refreshesUsage` where a daemon of an earlier build sends none (#73 S12)", () => {
    expect(heldAccounts({ accounts: [SYSTEM, WORK], defaultAccountId: 1 })).toEqual({ accounts: [SYSTEM, WORK], defaultId: 1, refreshesUsage: false, handsLimits: false });
    expect(heldAccounts({ accounts: [SYSTEM], defaultAccountId: 0, refreshesUsage: true })).toMatchObject({ refreshesUsage: true, handsLimits: true });
    expect(heldAccounts({ accounts: [SYSTEM], defaultAccountId: 0, refreshesUsage: true, handsLimits: false })).toMatchObject({ refreshesUsage: true, handsLimits: false });
    expect(heldAccounts({ accounts: [SYSTEM], defaultAccountId: 0, refreshesUsage: false, handsLimits: true })).toMatchObject({ refreshesUsage: false, handsLimits: true });
    expect(heldAccounts({})).toBeNull();
    expect(offersAccounts(null)).toBe(false);
    expect(lineAccount({ ...LOGIN, accountId: 1 }, PROJECT, [], [], null)).toBe("");
    expect(viewAccount(LOGIN, PROJECT, null)).toBe("");
    expect(tabAccount(session(3, { accountId: 1 }), LOGIN, PROJECT, null)).toBe("");
    expect(accountRows(null, NOW)).toEqual([]);
  });

  it("offers a choice of account only where the daemon keeps one beside System default", () => {
    expect(offersAccounts({ accounts: [SYSTEM], defaultId: 0 })).toBe(false);
    expect(offersAccounts(HELD)).toBe(true);
  });

  it("names an account by its id, and an id the window holds no account of by nothing", () => {
    expect(accountName(HELD, 2)).toBe("Home");
    expect(accountName(HELD, 0)).toBe("System default");
    expect(accountName(HELD, 9)).toBe("");
  });

  it("names on a line the work item's account where it differs from the one its repository gives, else a running session's that differs, and nothing where every one is the repository's", () => {
    const repository = { ...PROJECT, accountId: 1 };
    expect(lineAccount({ ...LOGIN, accountId: 2 }, repository, [], [], HELD)).toBe("Home");
    expect(lineAccount({ ...LOGIN, accountId: 1 }, repository, [], [], HELD)).toBe("");
    expect(lineAccount(LOGIN, repository, [session(3, { accountId: 1 })], [], HELD)).toBe("");
    // A live pane of another account, and a working headless session of another.
    expect(lineAccount(LOGIN, repository, [session(3, { accountId: 0 })], [], HELD)).toBe("System default");
    expect(lineAccount(LOGIN, repository, [session(3, { accountId: 2, alive: false })], [], HELD)).toBe("");
    expect(lineAccount(LOGIN, repository, [session(3, { accountId: 2, workItemId: 2 })], [], HELD)).toBe("");
    expect(lineAccount(LOGIN, repository, [], [headless(4, { accountId: 2 })], HELD)).toBe("Home");
    expect(lineAccount(LOGIN, repository, [], [headless(4, { accountId: 2, state: "finished" })], HELD)).toBe("");
    // A session that waits for the machine runs under its account once it starts.
    expect(lineAccount(LOGIN, repository, [], [headless(4, { accountId: 2, state: "queued" })], HELD)).toBe("Home");
    // A repository set to none gives the default.
    expect(lineAccount({ ...LOGIN, accountId: 0 }, PROJECT, [], [], HELD)).toBe("");
    expect(lineAccount({ ...LOGIN, accountId: 0 }, PROJECT, [], [], { ...HELD, defaultId: 1 })).toBe("System default");
  });

  it("names in a work item's view the account its sessions take where they name none of their own: its own, else its repository's, else the default", () => {
    expect(viewAccount({ ...LOGIN, accountId: 2 }, { ...PROJECT, accountId: 1 }, HELD)).toBe("Home");
    expect(viewAccount(LOGIN, { ...PROJECT, accountId: 1 }, HELD)).toBe("Work");
    expect(viewAccount(LOGIN, PROJECT, { ...HELD, defaultId: 2 })).toBe("Home");
    expect(viewAccount(LOGIN, undefined, HELD)).toBe("System default");
  });

  it("names on a pane's tab the pane's account where it differs from the work item's, and nothing for a pane launched under none or under the work item's", () => {
    expect(tabAccount(session(3, { accountId: 2 }), LOGIN, { ...PROJECT, accountId: 1 }, HELD)).toBe("Home");
    expect(tabAccount(session(3, { accountId: 1 }), LOGIN, { ...PROJECT, accountId: 1 }, HELD)).toBe("");
    expect(tabAccount(session(3, { accountId: null }), LOGIN, { ...PROJECT, accountId: 1 }, HELD)).toBe("");
    expect(tabAccount(session(3), LOGIN, { ...PROJECT, accountId: 1 }, HELD)).toBe("");
  });

  it("lists the rows of the Accounts dialog in the daemon's order, each with its name, its folder, whether it is the default, whether it keeps its name, its sign-in in words and whether it offers one", () => {
    expect(accountRows({ ...HELD, defaultId: 1 }, NOW)).toEqual([
      { id: 0, name: "System default", folder: "The folder your login shell gives Claude Code", isDefault: false, fixed: true, signIn: null, offersSignIn: false, usage: [], refreshed: null, offersRefresh: false },
      { id: 1, name: "Work", folder: "/Users/person/.claude-work", isDefault: true, fixed: false, signIn: "Sign-in not read yet", offersSignIn: true, usage: [], refreshed: null, offersRefresh: false },
      { id: 2, name: "Home", folder: "/Users/person/.claude-home", isDefault: false, fixed: false, signIn: "Sign-in not read yet", offersSignIn: true, usage: [], refreshed: null, offersRefresh: false },
    ]);
  });

  it("offers \"Refresh usage\" on a row, with what a refresh spends said beside it, only where the daemon refreshes usage, no refresh of the account runs, and no live pane nor working session runs under it (scenario 15's control)", () => {
    const held = { ...HELD, refreshesUsage: true };
    const offers = (heldNow: HeldAccounts, sessions: SessionInfo[] = [], running: HeadlessInfo[] = []): boolean[] => accountRows(heldNow, NOW, sessions, running).map((row) => row.offersRefresh);
    expect(offers(held)).toEqual([true, true, true]);
    expect(offers(HELD)).toEqual([false, false, false]);
    expect(offers({ ...held, refreshesUsage: false })).toEqual([false, false, false]);
    expect(offers(held, [session(3, { accountId: 1 }), session(4, { accountId: 2, alive: false })])).toEqual([true, false, true]);
    expect(offers(held, [], [headless(5, { accountId: 2 }), headless(6, { accountId: 0, state: "finished" })])).toEqual([true, true, false]);
    // A session that waits for the machine will hand over its values once it starts, as the daemon reads it.
    expect(offers(held, [], [headless(5, { accountId: 1, state: "queued" })])).toEqual([true, false, true]);
    expect(offers({ ...held, accounts: [SYSTEM, { ...WORK, refresh: { state: "running", startedAt: NOW } }, HOME] })).toEqual([true, false, true]);
  });

  it("says each limit value the CLI handed over with its window and its time, and no number it did not hand over; and the last refresh, running or ended, with what it handed over and its cost (scenario 15's row)", () => {
    const rowOf = (account: Partial<Account>): { usage: string[]; refreshed: string | null } => {
      const { usage, refreshed } = accountRows({ accounts: [SYSTEM, { ...WORK, ...account }], defaultId: 0 }, NOW)[1]!;
      return { usage, refreshed };
    };
    expect(
      rowOf({
        limits: [
          { status: "near", used: 0.42, resetsAt: NOW + 90 * 60_000, window: "five_hour", at: NOW - 5 * 60_000 },
          { status: "ok", used: null, resetsAt: null, window: "seven_day", at: NOW - 5 * 60_000 },
          { status: null, used: null, resetsAt: null, window: null, at: NOW },
          { status: "reached", used: 1, resetsAt: NOW - 60_000, window: "an_hourly", at: NOW - 3 * 3_600_000 },
        ],
      }).usage,
    ).toEqual([
      "5-hour limit: near the limit, 42% used, resets in 1 h 30 min, as of 5 min ago",
      "Weekly limit: within the limit, as of 5 min ago",
      "Usage limit: Claude Code gave no value, as of less than a minute ago",
      "an_hourly: the limit is reached, 100% used, its reset time has passed, as of 3 h ago",
    ]);
    expect(rowOf({}).usage).toEqual([]);
    expect(rowOf({}).refreshed).toBeNull();
    expect(rowOf({ refresh: { state: "running", startedAt: NOW } }).refreshed).toBe("Refreshing the usage\u2026");
    const converted = { costUsd: 0.003, converted: true, models: [] };
    expect(rowOf({ refresh: { state: "ended", at: NOW - 2 * 60_000, handed: 1, usage: converted, error: null } }).refreshed).toBe("Refreshed 2 min ago. It cost under $0.01, converted at API prices and not charged.");
    expect(rowOf({ refresh: { state: "ended", at: NOW, handed: 0, usage: { ...converted, costUsd: 0.02, converted: false }, error: null } }).refreshed).toBe("The refresh less than a minute ago ended, and Claude Code handed over no usage value. It cost $0.02.");
    expect(rowOf({ refresh: { state: "ended", at: NOW, handed: 0, usage: null, error: "The refresh gave no result within a minute and was stopped." } }).refreshed).toBe("The refresh less than a minute ago failed: The refresh gave no result within a minute and was stopped. It reported no cost.");
  });

  it("says each account's sign-in as the agent last gave it: not signed in, signed in with no end named, the time until its login ends, and that it may have ended once that time is past (the sign-in of scenario 11)", () => {
    const signIn = (signedIn: boolean | null, loginEndsAt: number | null): string | null => accountRows({ accounts: [SYSTEM, { ...WORK, made: true, signedIn, loginEndsAt }], defaultId: 0 }, NOW)[1]!.signIn;
    expect(signIn(false, null)).toBe("Not signed in");
    expect(signIn(true, null)).toBe("Signed in");
    expect(signIn(true, NOW + 26 * 24 * 3_600_000)).toBe("Signed in, the login ends in 26 days");
    expect(signIn(true, NOW + 90 * 60_000)).toBe("Signed in, the login ends in 1 h 30 min");
    expect(signIn(true, NOW)).toBe("Signed in, the login may have ended");
    expect(signIn(true, NOW - 60_000)).toBe("Signed in, the login may have ended");
    expect(signIn(null, null)).toBe("Sign-in not read yet");
  });

  it("names before a removal each repository and work item, archived among them, whose setting is cleared, and a default that goes back to System default, and says what becomes of the account's folder (scenario 13's dialog)", () => {
    const made = { ...WORK, made: true, folder: "/Users/person/Owlery/run/accounts/1" };
    const held = { accounts: [SYSTEM, made, HOME], defaultId: 1 };
    const other = { ...PROJECT, id: 2, name: "other", accountId: 2 };
    const workItems = [{ ...LOGIN, accountId: 1 }, { ...SEARCH, accountId: 2 }];
    const archived = [{ ...LOGIN, id: 3, title: "An old one", archivedAt: NOW, accountId: 1 }];
    expect(accountRemoval(held, 1, [{ ...PROJECT, accountId: 1 }, other], workItems, archived)).toEqual({
      says: 'Remove "Work"? Owlery signs its folder out with Claude Code and removes the folder.',
      cleared: ["The default goes back to System default.", "The repository project goes back to the default.", 'The work item "Fix the login bug" goes back to its repository\'s account.', 'The work item "An old one" goes back to its repository\'s account.'],
    });
    expect(accountRemoval(held, 2, [PROJECT, other], workItems, [])).toEqual({
      says: 'Remove "Home"? Its folder stays as it is: /Users/person/.claude-home',
      cleared: ["The repository other goes back to the default.", 'The work item "Speed up search" goes back to its repository\'s account.'],
    });
    expect(accountRemoval(held, 9, [PROJECT], workItems, [])).toBeNull();
    expect(accountRemoval(held, 0, [PROJECT], workItems, [])).toBeNull();
  });

  it("lists a sign-in pane, which runs in no work item, on no work item's line, tabs or view, and names it by its kind alone among what the app's end would end (scenario 6's window)", () => {
    const signIn = session(9, { kind: "shell", workItemId: null, accountId: 1, signsIn: 1 });
    expect(paneTabs(LOGIN, [signIn])).toEqual([]);
    expect(inboxLine(LOGIN, [signIn], KINDS)).toEqual(inboxLine(LOGIN, [], KINDS));
    expect(lineAccount(LOGIN, { ...PROJECT, accountId: 2 }, [signIn], [], HELD)).toBe("");
    expect(runningSessions([LOGIN], [], [signIn], [], KINDS)).toEqual({ running: ["Shell"], queued: [] });
  });

  it("gives an account's menu a first choice that leaves the account to the setting above, named with the account it gives, then each account in the daemon's order", () => {
    expect(accountChoices(HELD, "The default", 1)).toEqual([
      { value: "", label: "The default (Work)" },
      { value: "0", label: "System default" },
      { value: "1", label: "Work" },
      { value: "2", label: "Home" },
    ]);
  });

  it("gives a button that opens a pane of a kind that takes an account a menu whose first item opens it under the account the work item gives, named \"The work item's\" with that account's name, and the other accounts after it, and says so in the button's tooltip; gives none to a kind that takes no account, and none where no account stands beside System default (scope item 10)", () => {
    const kinds: PaneKindInfo[] = KINDS.map((kind) => ({ ...kind, accounts: kind.kind === "claude" }));
    const claude = kinds.find((kind) => kind.kind === "claude");
    expect(newPaneMenu(claude, HELD, 1)).toEqual([
      { label: "The work item's (Work)", description: "Open the pane under the account the work item gives", action: { do: "pane", accountId: null }, divides: false },
      { label: "System default", description: "Open the pane under System default", action: { do: "pane", accountId: 0 }, divides: true },
      { label: "Home", description: "Open the pane under Home", action: { do: "pane", accountId: 2 }, divides: false },
    ]);
    expect(newPaneMenu(kinds.find((kind) => kind.kind === "shell"), HELD, 1)).toEqual([]);
    expect(newPaneMenu(claude, { accounts: [SYSTEM], defaultId: 0 }, 0)).toEqual([]);
    expect(newPaneMenu(claude, null, 0)).toEqual([]);
    expect(paneButtonTitle(null, true)).toBe("Right-click to open it under another account");
    expect(paneButtonTitle("Start on the latest conversation of this worktree", true)).toBe("Start on the latest conversation of this worktree. Right-click to open it under another account");
    expect([paneButtonTitle(null, false), paneButtonTitle("Start on the latest conversation of this worktree", false)]).toEqual(["", "Start on the latest conversation of this worktree"]);
  });

  it("offers to change the account of a running Claude Code pane to each account that keeps the pane's account's conversations, and says before the change that a turn under way is cut; offers nothing where no account keeps them, for a shell, a sign-in pane, an ended pane, a pane of a daemon of an earlier build, and where no account stands beside System default (scenarios 8 and 9's window)", () => {
    const kinds: PaneKindInfo[] = KINDS.map((kind) => ({ ...kind, accounts: true }));
    // A keeps the conversations B keeps, C keeps its own, D keeps none, and System default's folder is not found yet.
    const kept = "/Users/person/.claude/projects";
    const [a, b, c, d] = [
      { ...WORK, id: 1, name: "A", conversations: kept },
      { ...HOME, id: 2, name: "B", conversations: kept },
      { ...HOME, id: 3, name: "C", folder: "/Users/person/.claude-c", conversations: "/Users/person/.claude-c/projects" },
      { ...HOME, id: 4, name: "D", folder: "/Users/person/.claude-d", conversations: null },
    ];
    const shared = { accounts: [{ ...SYSTEM, conversations: null }, a, b, c, d], defaultId: 0 };
    const running = session(3, { accountId: 1 });
    expect(paneAccountChange(running, "Claude Code", kinds, shared)).toEqual({
      heading: "Change the account of Claude Code",
      says: "Owlery ends the pane's process and resumes its conversation under the account you choose. A turn under way is cut.",
      choices: [{ value: "2", label: "B" }],
    });
    expect(paneAccountChange(running, "Claude Code", kinds, { accounts: [{ ...SYSTEM, conversations: null }, a, c, d], defaultId: 0 })).toBeNull();
    // Two accounts that keep no conversations keep none in common, and a daemon that sends no place offers none.
    expect(paneAccountChange(session(3, { accountId: 4 }), "Claude Code", kinds, shared)).toBeNull();
    expect(paneAccountChange(running, "Claude Code", kinds, HELD)).toBeNull();
    expect(paneAccountChange(session(4, { kind: "shell", accountId: 1 }), "Shell", kinds, shared)).toBeNull();
    expect(paneAccountChange(session(9, { kind: "shell", workItemId: null, accountId: 1, signsIn: 1 }), "Shell", kinds, shared)).toBeNull();
    expect(paneAccountChange({ ...running, alive: false }, "Claude Code", kinds, shared)).toBeNull();
    expect(paneAccountChange(running, "Claude Code", KINDS, shared)).toBeNull();
    expect(paneAccountChange(session(5), "Claude Code", kinds, shared)).toBeNull();
    expect(paneAccountChange(running, "Claude Code", kinds, { accounts: [SYSTEM], defaultId: 0 })).toBeNull();
    // A daemon that sends `resumes` is read by it alone, and one of an earlier build that sends none by `continues` (#61, Scope item 8).
    const claudeKind = kinds[1] as PaneKindInfo;
    expect(paneAccountChange(running, "Claude Code", [kinds[0] as PaneKindInfo, { ...claudeKind, resumes: false }], shared)).toBeNull();
    expect(paneAccountChange(running, "Claude Code", [kinds[0] as PaneKindInfo, { ...claudeKind, continues: false, resumes: true }], shared)?.choices).toEqual([{ value: "2", label: "B" }]);
    expect(paneAccountChange(running, "Claude Code", kinds, null)).toBeNull();
    // The pane's menu offers it before "Close Pane", only for such a pane.
    expect(paneMenu(true, false, true).flatMap((item) => (item === null ? ["-"] : [`${item.text}${item.keys === "" ? "" : ` ${item.keys}`}`])).slice(-3)).toEqual(["-", "Change Account\u2026", "Close Pane \u2318W"]);
    expect(paneMenu(true, false).some((item) => item?.act === "account")).toBe(false);
  });
});
