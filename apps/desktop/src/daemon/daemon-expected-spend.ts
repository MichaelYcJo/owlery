// The expected spend in the daemon: what each repository's cleared work
// items spent, read from the ledger and the record of the cleared work items
// of the run folder only after one of the two files changed, and the budgets
// each work item of the lists is expected to pass, in the unit of the
// account its next stage would run under and for the stages it runs. What is
// expected, and what passes, is another subject's (`expected-spend.ts`), and
// which stages a work item runs is a third's (`route-stages.ts`).
import { statSync } from "node:fs";
import { join } from "node:path";
import { type Budgets, holdsBudget } from "../shared/budgets";
import { ROLE_STAGES } from "../shared/protocol-roles";
import type { Repository } from "../shared/protocol-repository";
import type { WorkItem } from "../shared/protocol-work-item";
import type { RoleAdapter } from "./adapters/adapter";
import type { AccountStore } from "./accounts";
import type { AccountsSubject } from "./daemon-accounts";
import { accountUnit } from "./budget-hold";
import { type Expectation, expectedPast, historyOf, saysExpected } from "./expected-spend";
import { LEDGER_FILE, type Ledger } from "./ledger";
import { OUTCOMES_FILE, type ModelOutcomes } from "./model-outcomes";
import { stagesOf } from "./route-stages";

/** The options of the daemon the expected spend reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ExpectedSpendOptions {
  runDir?: string;
  roleAdapter: Pick<RoleAdapter, "features">;
}

/** The parts the expected spend reads, by name. */
export interface ExpectedSpendUses {
  ledger: Pick<Ledger, "readRepository">;
  outcomes: Pick<ModelOutcomes, "ofRepository">;
  accounts: Pick<AccountStore, "listed">;
  /** The account a session of a work item takes. */
  accountsSubject: Pick<AccountsSubject, "accountFor">;
  /** The person's budgets now. */
  budgets: () => Budgets;
}

/** A work item of the lists, with its line's state, and the repository it belongs to. */
export interface Listed {
  workItem: WorkItem;
  repository: Pick<Repository, "accountId">;
}

/** What tells a file's change: its inode, its size and the time it was last written, or `absent` where it does not stand. Null where it could not be read, which reads as a change at each list. */
function signatureOf(file: string): string | null {
  try {
    const { ino, size, mtimeMs } = statSync(file);
    return `${ino}:${size}:${mtimeMs}`;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT" ? "absent" : null;
  }
}

export class ExpectedSpendSubject {
  // What each repository's cleared work items spent, by the top folder of its main checkout, as the two files stood at `read`.
  private readonly held = new Map<string, Expectation>();
  // The signatures of the two files when `held` was last emptied, each null where none could be read.
  private read: { ledger: string | null; outcomes: string | null } | null = null;

  constructor(
    private readonly options: ExpectedSpendOptions,
    private readonly uses: ExpectedSpendUses,
  ) {}

  /**
   * The work items given, in their order, each with the budgets its spend is
   * expected to pass (`expected-spend.ts#expectedPast`) where its line says
   * it (`expected-spend.ts#saysExpected`) and something is passed, and as it
   * was given otherwise. The budgets weighed are those of the stages the work
   * item runs, by its route, its skeleton and its roles as it is given them
   * (`route-stages.ts#stagesOf`), so a change of those is followed at the
   * next call. The unit is the one a budget would hold its next
   * stage in, under the account that stage would run under, as a headless
   * session's launch reads it (`daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless`).
   * Where no budget is set, nothing is read. A repository's spend is read
   * from the files once, and again only after the ledger or the record
   * changed, by the signatures of the two files read at each call; a line
   * appended while the files are read is read at the next call, since a
   * signature is read before its file. Given no run folder, the spend is
   * read at each call from the ledger and the record held in memory.
   */
  withExpected(listed: readonly Listed[]): WorkItem[] {
    const budgets = this.uses.budgets();
    if (!holdsBudget(budgets.workItem) && !ROLE_STAGES.some(({ stage }) => holdsBudget(budgets.stages[stage]))) return listed.map(({ workItem }) => workItem);
    this.forgetChanged();
    const accounts = this.uses.accounts.listed();
    const byAccounts = this.options.roleAdapter.features.includes("accounts");
    return listed.map(({ workItem, repository }) => {
      if (!saysExpected(workItem)) return workItem;
      // Through an adapter that declares no accounts a stage runs under none, as `beginHeadless` launches it.
      const accountId = byAccounts ? this.uses.accountsSubject.accountFor(null, workItem, repository) : null;
      const expected = expectedPast(this.expectationOf(workItem.repo), budgets, accountUnit(accounts, accountId), stagesOf(workItem));
      return expected === null ? workItem : { ...workItem, expected };
    });
  }

  /** Empties what is held where either file changed since it was last read, or no run folder holds them. */
  private forgetChanged(): void {
    const runDir = this.options.runDir;
    const now = runDir === undefined ? null : { ledger: signatureOf(join(runDir, LEDGER_FILE)), outcomes: signatureOf(join(runDir, OUTCOMES_FILE)) };
    const same = now !== null && this.read !== null && now.ledger !== null && now.outcomes !== null && now.ledger === this.read.ledger && now.outcomes === this.read.outcomes;
    if (same) return;
    this.held.clear();
    this.read = now;
  }

  /** What the repository's cleared work items spent, read from the two files where nothing is held for it. */
  private expectationOf(repo: string): Expectation {
    const held = this.held.get(repo);
    if (held !== undefined) return held;
    const expectation = historyOf(repo, this.uses.ledger.readRepository(repo).entries, this.uses.outcomes.ofRepository(repo));
    this.held.set(repo, expectation);
    return expectation;
  }
}
