// The status lines, one subject of the daemon: the usage limit values a
// Claude Code pane's status line hands over (`adapters/claude-status-line.ts`),
// kept under the account the pane runs under, as any session's values are,
// for the usage panel, the forecast and the hold on a chain, and with the
// stage the pane told, for that stage's entry of the ledger
// (docs/architecture.md, "Reading usage limits"). The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`StatusLinesUses`). What it alone reads and writes stands here: the last
// value each pane handed over for each window.
import type { AccountStore } from "./accounts";
import { statusLimits } from "./adapters/claude-status-limits";
import type { LimitValue } from "./stage-windows";

/** The state of the daemon the status lines read that other subjects share, and the acts of other subjects they call, each by name. */
export interface StatusLinesUses {
  /** The panes, by their ids, each with the account it runs under, or null where its kind runs under none. */
  sessions: ReadonlyMap<number, { info: { accountId?: number | null } }>;
  /** The logins of the person's agent, which keep each account's values. */
  accounts: Pick<AccountStore, "setLimit">;
  /** Sends every client the accounts. */
  broadcastAccounts: () => void;
  /** Keeps a value with the stage the pane told, where it told one (`daemon-work-items.ts#WorkItemsSubject.paneLimit`). */
  paneLimit: (paneId: number, value: LimitValue) => void;
  /** The daemon's clock, which a kept value's time is read from. */
  now?: () => number;
}

export class StatusLinesSubject {
  // The last value each pane's status line handed over for each window, by the pane's id and the window's name, which a value of the same pane is compared with. A pane's process takes it with it (`ended`).
  private readonly last = new Map<number, Map<string, { used: number; resetsAt: number }>>();

  constructor(private readonly uses: StatusLinesUses) {}

  /**
   * Takes the JSON pane `paneId`'s status line handed over, from a process
   * launched under the account `launchedUnder`, or none. For a pane the
   * daemon lists under that account, each value `claude-status-limits.ts`
   * reads from it is kept with the stage the pane told, and is kept under
   * the account, with the daemon's clock as its time, where it differs, in
   * its share or its reset time, from the last value the same pane handed
   * over for its window; every client is sent the accounts where one was
   * kept. Nothing is kept for a pane the daemon does not list, one that
   * runs under no account, or one that runs under another account than its
   * process was launched under: a send of a process a change of the pane's
   * account ended can land after the pane runs under the new account, and
   * its values are the old account's.
   */
  take(paneId: number, launchedUnder: number | null, json: Record<string, unknown>): void {
    const accountId = this.uses.sessions.get(paneId)?.info.accountId ?? null;
    if (accountId === null || accountId !== launchedUnder) return;
    const last = this.last.get(paneId) ?? new Map<string, { used: number; resetsAt: number }>();
    this.last.set(paneId, last);
    let kept = false;
    for (const value of statusLimits(json)) {
      this.uses.paneLimit(paneId, { window: value.window, used: value.used, resetsAt: value.resetsAt });
      const was = last.get(value.window);
      if (was !== undefined && was.used === value.used && was.resetsAt === value.resetsAt) continue;
      last.set(value.window, { used: value.used, resetsAt: value.resetsAt });
      kept = this.uses.accounts.setLimit(accountId, value, (this.uses.now ?? Date.now)()) || kept;
    }
    if (kept) this.uses.broadcastAccounts();
  }

  /** Forgets the last values of a pane whose process ended, so the next process, under the same account or another, has each of its values kept. */
  ended(paneId: number): void {
    this.last.delete(paneId);
  }
}
