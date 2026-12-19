// layer: pty
// The usage limit values a Claude Code pane's status line hands over
// (`src/daemon/daemon-status-lines.ts`): which the daemon keeps under the
// pane's account, which it leaves, and the windows a pane's stage takes from
// them. The subject's own decisions are calls with an account store in
// memory; the cases that start a daemon, on the fake adapter and a temporary
// repository, hold the subject's wiring: a pane's account, its stage and its
// process's end. No case starts an agent.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { type AccountLimit, SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { AccountStore } from "../src/daemon/accounts";
import { StatusLinesSubject } from "../src/daemon/daemon-status-lines";
import type { PaneStart } from "../src/daemon/daemon-panes";
import type { LimitValue } from "../src/daemon/stage-windows";
import { stageWorld, standing } from "./chain-run";
import { NOW } from "./chain-work-item";
import { cleanups } from "./daemon-run";
import { world } from "./worlds";

/** The reset times of the two windows, in seconds since the epoch, as a status line gives them. */
const R5 = 1_797_647_101;
const R7 = 1_798_075_501;

/** A status line's JSON whose five-hour window stands at `five` percent and whose weekly window, where given, at `seven`, each with its reset time. */
function json(five: number, seven?: number, reset = R5): Record<string, unknown> {
  return { session_id: "s", rate_limits: { five_hour: { used_percentage: five, resets_at: reset }, ...(seven === undefined ? {} : { seven_day: { used_percentage: seven, resets_at: R7 } }) } };
}

/** The subject on an account store in memory, with the panes the case names, each under its account, a clock the case moves, and what it sent and kept with the stages. */
function subjectOver(panes: Record<number, number | null>) {
  const accounts = new AccountStore(undefined);
  const sessions = new Map(Object.entries(panes).map(([id, accountId]) => [Number(id), { info: { accountId } }]));
  const clock = { now: 1000 };
  let sent = 0;
  const staged: { paneId: number; value: LimitValue }[] = [];
  const subject = new StatusLinesSubject({ sessions, accounts, broadcastAccounts: () => (sent += 1), paneLimit: (paneId, value) => staged.push({ paneId, value }), now: () => clock.now });
  /** The values System default keeps, as a client is sent them. */
  const kept = (): AccountLimit[] => accounts.listed()[0]?.limits ?? [];
  return { subject, accounts, clock, sent: () => sent, staged, kept };
}

describe("what the daemon keeps of a pane's status line", () => {
  it("keeps each window's value under the pane's account with the daemon's clock and no status, and sends the accounts once (#1096, S1)", () => {
    const on = subjectOver({ 7: SYSTEM_DEFAULT_ID });
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(23.7, 41));
    expect(on.kept()).toEqual([
      { status: null, used: 0.237, resetsAt: R5 * 1000, window: "five_hour", at: 1000 },
      { status: null, used: 0.41, resetsAt: R7 * 1000, window: "seven_day", at: 1000 },
    ]);
    expect(on.sent()).toBe(1);
  });

  it("keeps nothing and sends nothing for a repeat of the pane's last value of a window, and keeps a value that differs in its share or its reset time (#1096, S7)", () => {
    const on = subjectOver({ 7: SYSTEM_DEFAULT_ID });
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(10, 41));
    on.clock.now = 2000;
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(10, 41));
    expect(on.sent()).toBe(1);
    expect(on.kept().map(({ at }) => at)).toEqual([1000, 1000]);
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(10, 41, R5 + 3600));
    expect(on.kept()[0]).toEqual({ status: null, used: 0.1, resetsAt: (R5 + 3600) * 1000, window: "five_hour", at: 2000 });
    on.clock.now = 3000;
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(11, 41, R5 + 3600));
    expect(on.kept().map(({ used, at }) => [used, at])).toEqual([
      [0.11, 3000],
      [0.41, 1000],
    ]);
    expect(on.sent()).toBe(3);
  });

  it("compares each pane with its own last value, so one pane's repeat of an older value does not replace a newer one another pane handed over (#1096, S7)", () => {
    const on = subjectOver({ 7: SYSTEM_DEFAULT_ID, 8: SYSTEM_DEFAULT_ID });
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(30));
    on.clock.now = 2000;
    on.subject.take(8, SYSTEM_DEFAULT_ID, json(35));
    on.clock.now = 3000;
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(30));
    expect(on.kept()).toEqual([{ status: null, used: 0.35, resetsAt: R5 * 1000, window: "five_hour", at: 2000 }]);
    // The other pane's first value is kept, though the account holds it already.
    on.subject.take(8, SYSTEM_DEFAULT_ID, json(35));
    expect(on.sent()).toBe(2);
  });

  it("keeps a repeat again once the pane's process ended (#1096, S7)", () => {
    const on = subjectOver({ 7: SYSTEM_DEFAULT_ID });
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(30));
    on.subject.ended(7);
    on.clock.now = 2000;
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(30));
    expect(on.kept().map(({ at }) => at)).toEqual([2000]);
  });

  it("keeps nothing, with the stages too, and sends nothing for a send of a process launched under another account than the pane runs under now, as the send of a process a change of the pane's account ended lands after the change, and keeps the next send of the pane's account (#1096, round 1 finding 1)", () => {
    // Pane 7 runs under System default now; its process before the change ran under account 3, and that process's last send lands now.
    const on = subjectOver({ 7: SYSTEM_DEFAULT_ID });
    on.subject.take(7, 3, json(90, 95));
    expect(on.kept()).toEqual([]);
    expect(on.staged).toEqual([]);
    expect(on.sent()).toBe(0);
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(10));
    expect(on.kept()).toEqual([{ status: null, used: 0.1, resetsAt: R5 * 1000, window: "five_hour", at: 1000 }]);
    expect(on.sent()).toBe(1);
  });

  it("keeps nothing, with the stages too, for a pane the daemon does not list or one that runs under no account, and sends nothing (#1096, S9)", () => {
    const on = subjectOver({ 7: null });
    on.subject.take(7, null, json(30));
    on.subject.take(9, SYSTEM_DEFAULT_ID, json(30));
    expect(on.kept()).toEqual([]);
    expect(on.staged).toEqual([]);
    expect(on.sent()).toBe(0);
  });

  it("keeps nothing and sends nothing where the JSON carries no value, and hands the pane's stage every value it carries, repeats among them (#1096, S10, S13)", () => {
    const on = subjectOver({ 7: SYSTEM_DEFAULT_ID });
    on.subject.take(7, SYSTEM_DEFAULT_ID, { session_id: "s" });
    expect(on.sent()).toBe(0);
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(10));
    on.subject.take(7, SYSTEM_DEFAULT_ID, json(10));
    expect(on.staged).toEqual([
      { paneId: 7, value: { window: "five_hour", used: 0.1, resetsAt: R5 * 1000 } },
      { paneId: 7, value: { window: "five_hour", used: 0.1, resetsAt: R5 * 1000 } },
    ]);
  });
});

/** The work item `Built work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built", ["Built work"]));

describe("a pane's status line in a running daemon", () => {
  /** A daemon whose clock the case moves, on a copy of `Built work`, with a Claude Code pane's command the case names before each start, and the entries of its ledger. */
  async function daemonOn() {
    const clock = { now: NOW };
    const pane = { command: "sleep 30" };
    /** The start of each pane the daemon launched, by the pane's id. */
    const starts = new Map<number, PaneStart>();
    const stood = await standing(cleanups, ["Built work"], {
      world: builtWork,
      commitPollMs: 60_000,
      now: () => clock.now,
      commandFor: (_kind, id, start) => {
        starts.set(id, start);
        return { command: "/bin/sh", args: ["-c", pane.command], env: {} };
      },
    });
    const [item] = stood.workItems as [(typeof stood.workItems)[number]];
    /** Opens a Claude Code pane in the work item, and gives its id. */
    const opened = async (): Promise<number> => {
      stood.c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 900, workItemId: item.id });
      return (await stood.c.message("started", (m) => m.requestId === 900)).session.id;
    };
    /** System default's value of the five-hour window in the newest accounts once one holds `at`. */
    const fiveAt = (at: number) =>
      stood.c.until(() => {
        const sent = stood.c.messages.filter((m) => m.type === "accounts").at(-1);
        const five = sent?.type === "accounts" ? sent.accounts.find(({ id }) => id === SYSTEM_DEFAULT_ID)?.limits.find(({ window }) => window === "five_hour") : undefined;
        return five?.at === at ? five : undefined;
      });
    const ledger = (): LedgerEntry[] => (existsSync(join(stood.runDir, "ledger.jsonl")) ? readFileSync(join(stood.runDir, "ledger.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as LedgerEntry) : []);
    return { ...stood, item, clock, pane, starts, opened, fiveAt, ledger };
  }

  it("launches a Claude Code pane naming the account it runs under, keeps the pane's values under that account and sends them to every client, gives the stage the pane told the windows they rose by, and keeps a repeat again after the pane's process ended (#1096, S1, S10, S7, round 1 finding 1)", async () => {
    const on = await daemonOn();
    on.pane.command = "read line";
    const pane = await on.opened();
    // The pane is launched naming the account it runs under, which its status line's sends name.
    expect(on.starts.get(pane)?.accountId).toBe(SYSTEM_DEFAULT_ID);
    on.d.stageTold({ is: "stage", folder: on.item.worktree, pane, kind: "round", round: 1, model: null });
    await on.c.until(() => (on.c.workItem(on.item.id)?.paneStage ? true : undefined));
    on.d.statusLine(pane, SYSTEM_DEFAULT_ID, json(10));
    expect(await on.fiveAt(NOW)).toEqual({ status: null, used: 0.1, resetsAt: R5 * 1000, window: "five_hour", at: NOW });
    on.clock.now = NOW + 60_000;
    on.d.statusLine(pane, SYSTEM_DEFAULT_ID, json(13, 41));
    expect(await on.fiveAt(NOW + 60_000)).toMatchObject({ used: 0.13 });
    on.d.stageTold({ is: "stage-ended", folder: on.item.worktree });
    await on.c.until(() => (on.c.workItem(on.item.id)?.paneStage === null ? true : undefined));
    expect(on.ledger().map(({ windows }) => windows)).toEqual([
      [
        { window: "five_hour", from: 0.1, to: 0.13, resetsAt: R5 * 1000 },
        { window: "seven_day", from: 0.41, to: 0.41, resetsAt: R7 * 1000 },
      ],
    ]);
    // The pane's process ends, and a repeat of its last value is kept again.
    on.c.send({ type: "input", id: pane, data: "\n" });
    await on.c.message("exit", (m) => m.id === pane);
    on.clock.now = NOW + 120_000;
    on.d.statusLine(pane, SYSTEM_DEFAULT_ID, json(13));
    expect(await on.fiveAt(NOW + 120_000)).toMatchObject({ used: 0.13 });
  });
});
