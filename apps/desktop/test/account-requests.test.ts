// layer: logic
// An account's requests (`src/daemon/account-requests.ts`): what runs under an
// account as a person reads it, the account a removal names or its refusal,
// the refusal of a removal while something runs, and what an add asks or its
// refusal. Each case hands the decision stand-ins for the panes, the headless
// sessions and the store's reads, notes the reads it asks for, and reads what
// it gives back or the sentence it refuses with; none starts a daemon, a pane
// or the agent's CLI. A removal refused while something runs, which signs
// nothing out, and the failed sign-out, stand in `daemon-made-accounts.test.ts`;
// a refused add with nothing made, and the refusals of the store, stand in
// `daemon-accounts.test.ts`.
import { describe, expect, it } from "vitest";
import { addAsked, checkNothingRunsUnder, removalAsked, runningUnder } from "../src/daemon/account-requests";
import type { AccountsHeadless, AccountsPane } from "../src/daemon/daemon-accounts";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";

/** What a call gives back, or the sentence it throws. */
function outcome(call: () => unknown): unknown {
  try {
    return call();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** A pane of work item `workItemId`, alive unless `ended`, under `accountId`, signing `signsIn` in. */
const pane = (id: number, kind: "shell" | "claude", accountId: number | null, workItemId: number | null, more: { ended?: boolean; signsIn?: number | null } = {}): AccountsPane => ({ info: { id, kind, alive: more.ended !== true, workItemId, accountId, signsIn: more.signsIn ?? null } });
/** A headless session of `role` in work item 4, or the work item given, in `state`, under `accountId`. */
const session = (state: AccountsHeadless["info"]["state"], accountId: number | null, role = "proofer", workItemId = 4): AccountsHeadless => ({ info: { state, accountId, workItemId }, role: { role } as AccountsHeadless["role"] });
const TITLES: Record<number, string> = { 4: "A work item" };

/** What runs under account 1, with the work items whose titles were read. */
function running(panes: AccountsPane[], headless: AccountsHeadless[] = [], refreshing = false): { running: string[]; titled: (number | null)[] } {
  const titled: (number | null)[] = [];
  const said = runningUnder(1, {
    panes,
    headless,
    refreshing,
    kinds: PANE_KINDS,
    titleOf: (workItemId) => {
      titled.push(workItemId);
      return workItemId === null ? "" : (TITLES[workItemId] ?? "");
    },
  });
  return { running: said, titled };
}

describe("what runs under an account", () => {
  it("names nothing where nothing runs under it, and reads no title", () => {
    expect(running([pane(1, "claude", 2, 4), pane(2, "claude", 1, 4, { ended: true })], [session("working", 2), session("finished", 1), session("failed", 1)])).toEqual({ running: [], titled: [] });
  });

  it("names each live pane under it by its kind's label and its work item's title, its sign-in pane as such, then each headless session that works or waits for the machine by its role, then a refresh, in that order", () => {
    expect(running([pane(1, "claude", 1, 4), pane(2, "shell", 1, 9), pane(3, "claude", 1, null, { signsIn: 1 })], [session("queued", 1, "framer"), session("working", 1)], true)).toEqual({
      running: [`the Claude Code pane in "A work item"`, `the Shell pane in ""`, "its sign-in pane", `the framer's session in "A work item"`, `the proofer's session in "A work item"`, "a refresh of its usage"],
      titled: [4, 9, 4, 4],
    });
  });

  it("names a headless session of no work item by its role and as outside any work item, and reads no title for it", () => {
    expect(running([], [session("working", 1, "orchestrator", NO_WORK_ITEM), session("queued", 1, "orchestrator", NO_WORK_ITEM)])).toEqual({ running: ["the orchestrator's session outside any work item", "the orchestrator's session outside any work item"], titled: [] });
  });

  it("names a pane whose kind the daemon does not offer by its kind, and a sign-in pane of another account as a pane", () => {
    expect(running([pane(1, "claude", 1, null, { signsIn: 2 })], [], false).running).toEqual([`the Claude Code pane in ""`]);
    expect(runningUnder(1, { panes: [pane(1, "claude", 1, 4)], headless: [], refreshing: false, kinds: [], titleOf: () => "T" })).toEqual([`the claude pane in "T"`]);
  });
});

describe("the account a removal names", () => {
  /** The removal taken, or the refusal, with the ids the store was asked of; the store keeps account 1 alone. */
  const removal = (id: unknown): { taken: unknown; asked: number[] } => {
    const asked: number[] = [];
    const taken = outcome(() =>
      removalAsked(id, (named) => {
        asked.push(named);
        return named === 1 ? { name: "Work" } : undefined;
      }),
    );
    return { taken, asked };
  };

  it("takes an account the store keeps, with the store's account", () => {
    expect(removal(1)).toEqual({ taken: { id: 1, account: { name: "Work" } }, asked: [1] });
  });

  it("refuses an id that is no number, and System default, before it asks the store", () => {
    for (const id of ["1", null, undefined]) expect(removal(id), String(id)).toEqual({ taken: "An account is named by its id.", asked: [] });
    expect(removal(0)).toEqual({ taken: "System default is never removed.", asked: [] });
  });

  it("refuses an id the store keeps no account under", () => {
    expect(removal(9)).toEqual({ taken: "Owlery keeps no such account.", asked: [9] });
  });

  it("refuses the removal while anything runs under the account, naming each in its order, and lets it go on where nothing does", () => {
    expect(outcome(() => checkNothingRunsUnder("Work", [`the Claude Code pane in "A"`, "a refresh of its usage"]))).toBe(`"Work" is not removed while something runs under it: the Claude Code pane in "A"; a refresh of its usage.`);
    expect(outcome(() => checkNothingRunsUnder("Work", ["its sign-in pane"]))).toBe(`"Work" is not removed while something runs under it: its sign-in pane.`);
    expect(outcome(() => checkNothingRunsUnder("Work", []))).toBeUndefined();
  });
});

describe("what an add asks", () => {
  const SHAPE = "An account is added with the absolute path of its folder where the person hands one over, and otherwise with the size of its sign-in pane.";
  const LOGINS = { signIn: true };

  it("takes a folder handed over as it is, whatever the size and the logins, for the store to judge", () => {
    expect(addAsked({ folder: "work", cols: "80" }, undefined)).toEqual({ folder: "work" });
  });

  it("takes a folder to make with the size of its sign-in pane, and gives back the logins it signs in through", () => {
    const taken = addAsked({ cols: 80, rows: 24 }, LOGINS);
    expect(taken).toEqual({ cols: 80, rows: 24, logins: LOGINS });
    expect("logins" in taken ? taken.logins : undefined).toBe(LOGINS);
  });

  it("refuses a folder that is no text, and a message that names no folder and no size, before the logins", () => {
    for (const message of [{ folder: 7 }, { folder: null }, {}, { cols: 80 }, { cols: "80", rows: 24 }]) expect(outcome(() => addAsked(message, undefined)), JSON.stringify(message)).toBe(SHAPE);
    expect(outcome(() => addAsked({ folder: 7, cols: 80, rows: 24 }, LOGINS))).toBe(SHAPE);
  });

  it("refuses to make a folder where the adapter signs no account in", () => {
    expect(outcome(() => addAsked({ cols: 80, rows: 24 }, undefined))).toBe("This agent signs no account in here, so Owlery makes no folder for one. Use an existing folder.");
  });
});
