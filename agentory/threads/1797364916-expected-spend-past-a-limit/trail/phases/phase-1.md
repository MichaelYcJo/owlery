# Phase 1: 1797364916-expected-spend-past-a-limit

## What this phase found

**The frame holds, as its correction rows correct it.** The crafter read the correction rows of `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md` and `frame/questions.md`, against HEAD `5f6aa8641`. Each path, unit and file the frame names for phase 1 stands as the rows state it: `launchUnit`, `usageTokens`, `workItemSpend` and `launchHold` in `apps/desktop/src/daemon/budget-hold.ts`, `DaemonParts` in `apps/desktop/src/daemon/daemon-parts.ts`, the builders `apps/desktop/src/daemon/daemon-wiring-*.ts`, and `withLineStates` called from `apps/desktop/src/daemon/daemon-clients.ts`. `agentory/follow-up.md` does not stand, so no item waits on this work. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Row 15 of *Alternatives considered*, which builder constructs the subject: `wireLoad` of `apps/desktop/src/daemon/daemon-wiring-load.ts`, after the budgets.** Every part the subject reads is built in that builder: the ledger, the outcomes, the accounts and the budgets. The clients' builder hands it to the clients' connection. Judged against the rule `apps/desktop/src/daemon/daemon-parts.ts` states in its header. Reader: the proofer.

**Row 16, how the daemon learns that a file changed: by each file's signature, its inode, size and modification time, read with a stat at each list where a budget is set.** The daemon reads a repository's entries and lines again only where a signature differs from the one it held at the last read, or where a signature could not be read. A stat reads no file's content, so the rule's sentence "making a list reads no file" holds of the contents, and a list where no budget is set reads not even the stat. A case writes `ledger.jsonl` and `model-outcomes.jsonl` while its daemon runs, as `apps/desktop/test/daemon-model-outcomes.test.ts` does, and a notice from `Ledger.add` would not see such a write, so the build took the signature over a listener on the appends. One consequence the proofer reads: an entry whose append failed, which `Ledger` holds in memory, reaches the expectation at the file's next change. The signature is taken before the file is read, so a line appended during the read is read at the next list (S11). Judged against `frame/design.md` S8 and S11.

**Row 19, which work item takes the 20th place where two newest lines carry one time: the one whose line stands later in `model-outcomes.jsonl`.** The same holds of a work item's own lines at one time, so a work item is placed by the later of them. `apps/desktop/test/expected-spend.test.ts` holds both.

**A gap of the frame, filled: an entry of no stage.** The frame's rule counts "an entry of an agent's stage" and says the broad gate's entries add nothing. It says nothing of an entry whose `stage` is null, which a daemon before release 0.0.5 wrote for a session a person asked (`apps/desktop/src/shared/protocol-ledger.ts`, `LedgerStage`). The build counts such an entry as an agent's session: its work item counts only where it holds a usage, and its spend adds to its work item's sum and to no stage's. It is a session an agent ran, and its cost is real. Judged against `frame/design.md` S5 and `docs/architecture.md` *State lives in three places*, the paragraph on the ledger. Reader: the proofer.

**A gap of the frame, filled: the account a work item's next stage would run under.** G8 names `accountFor`. The build resolves it as `beginHeadless` of `apps/desktop/src/daemon/daemon-role-sessions.ts` resolves a launch: `accountFor` with no session's own, and no account where the adapter declares no `accounts` feature. That expression now stands in two places, `beginHeadless` and `ExpectedSpendSubject.withExpected`, and the subject's comment cites the first. The account's unit is read by `accountUnit`, a function this phase moved out of `holdOf` into `apps/desktop/src/daemon/budget-hold.ts`, so a launch and the expectation read one rule, as S6 states ("as `launchUnit` ... holds a launch"). Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*: a fact has one source. Reader: the proofer.

**Decisions settled while writing the code, which phase 2 reads.**

- `WorkItem.expected` is absent where nothing passes, and never null from this daemon, so the field sets that `apps/desktop/test/daemon-creation-panes.test.ts` asserts against `WORK_ITEM_FIELDS` of `apps/desktop/test/daemon-run.ts` hold for a work item with no budget set. H1 allows absent or null, and a window reads both as nothing passed.
- `expected` and `budget` are sent unrounded, in the unit of `unit`. A stage's `expected` is the median of one session.
- A change of the budgets sends `done`, then `budgets`, then the lists (`inbox`) at once, in that order (`apps/desktop/src/daemon/daemon-budgets.ts`). Phase 2's app-layer case can wait for the `inbox` after the `budgets`.
- The look (`apps/desktop/src/daemon/last-look.ts#lookOf`) keeps no `expected`, since it copies named fields alone. No change was owed there.
- `ledger.jsonl`'s name is exported from `apps/desktop/src/daemon/ledger.ts` as `LEDGER_FILE`, where it stood as the module's constant `FILE`, so the subject reads the ledger's file by the ledger's own name.

**Each new case was seen red against a break of the unit it holds, with `agentic mutate`.** In each command below, `<scratch>` is the crafter's scratch folder of this phase, and `<run> <file>` stands for `env -u CLAUDECODE bash -c 'for v in $(env | grep -oE "^(CLAUDE|ANTHROPIC|ORCA_)[A-Z0-9_]*"); do unset $v; done; node scripts/test-in-electron.mjs <file> --bail=1'`, typed in `<root>/apps/desktop`.

The mutation claim of `apps/desktop/src/daemon/expected-spend.ts#historyOf`, `#median`, `#expectedPast`, `#saysExpected` and `NEWEST`, under `apps/desktop/test/expected-spend.test.ts`, twenty mutants: the other repository's lines kept, the tie inside one work item's lines, the tie between work items reversed, the gate's entries kept, no cut at 20, a work item with no entry counted, an entry with no usage counted, the role-null stage test narrowed, the units swapped, the median's odd and even swapped, 2 in place of 3, each `>` made `>=` for the work item's and the stage's budget, no floor of 3 sessions, the archive, the finished line and the cleared line each dropped from `saysExpected`, a statement with nothing passed, `NEWEST` 21, and a usage of null counted as 0:

```
agentic mutate src/daemon/expected-spend.ts --cwd . --tests "<run> test/expected-spend.test.ts" --out "<scratch>/mutants-expected-spend" --replace 'if (line.repo !== repo) return;' 'if (false) return;' --replace 'line.at >= held.at' 'line.at > held.at' --replace 'b.at - a.at || b.order - a.order' 'b.at - a.at || a.order - b.order' --replace '(entry.stage !== null && entry.stage.role === null)' '(false)' --replace 'if (history.workItems.length === NEWEST) break;' '' --replace 'own.length === 0 || spent' 'spent' --replace 'spent.some((spend) => spend === null)' 'false' --replace 'if (stage === null || stage.role === null) return;' 'if (stage === null) return;' --replace 'unit === "tokens" ? usageTokens(usage) : usage.costUsd' 'unit === "usd" ? usageTokens(usage) : usage.costUsd' --replace 'sorted.length % 2 === 1' 'sorted.length % 2 === 0' --replace 'if (history.workItems.length < FEWEST) return null;' 'if (history.workItems.length < 2) return null;' --replace 'expected > whole' 'expected >= whole' --replace 'budget === null || spent.length < FEWEST' 'budget === null' --replace 'each > budget' 'each >= budget' --replace 'return workItem.archivedAt === null && ' 'return ' --replace 'workItem.state?.is !== "finished" && ' '' --replace ' && workItem.state?.is !== "cleared"' '' --replace 'return past.length === 0 ? null :' 'return false ? null :' --replace 'export const NEWEST = 20;' 'export const NEWEST = 21;' --replace 'if (usage === null) return null;' 'if (usage === null) return 0;'
agentic mutate: 20 mutants, 18 red, 2 SURVIVED, 0 with no verdict (23.8s)
```

Mutant 2, the tie inside one work item's lines, survived that batch. The crafter added to the case of the newest 20, "reads the newest 20 work items that count", an assertion that a work item's two lines at one time place it by the later of them, after another work item's line between them, at `cae6b1626`, and the case was seen red against the same break:

```
agentic mutate src/daemon/expected-spend.ts --cwd . --tests "<run> test/expected-spend.test.ts" --out "<scratch>/mutants-expected-spend-2" --replace 'line.at >= held.at' 'line.at > held.at'
red: the cases failed against the mutation (exit 1) (2.4s)
```

Mutant 8 survives as an equivalent mutant: the first loop of `historyOf` drops every entry whose role is null, the broad gate's, before the second reads `stage.role`, so `stage.role === null` there holds for no entry. It stays because it narrows the type that keys `History.stages`.

The mutation claim of `apps/desktop/src/daemon/daemon-expected-spend.ts#ExpectedSpendSubject`, under `apps/desktop/test/daemon-expected-spend.test.ts`, thirteen mutants: no stop where no budget is set, the work item's budget left out of that stop, `saysExpected` skipped, the account not resolved, a list that always reads, the ledger's signature not compared, the record's signature not compared, nothing held, a signature of the inode alone, no run folder taken as an unchanged one, an unreadable signature taken as a file that does not stand, no statement returned, and the held expectations never emptied:

```
agentic mutate src/daemon/daemon-expected-spend.ts --cwd . --tests "<run> test/daemon-expected-spend.test.ts" --out "<scratch>/mutants-daemon-expected-spend" --replace 'if (!holdsBudget(budgets.workItem) && !ROLE_STAGES' 'if (false && !ROLE_STAGES' --replace 'if (!holdsBudget(budgets.workItem) && ' 'if (' --replace 'if (!saysExpected(workItem)) return workItem;' '' --replace 'byAccounts ? accountFor(null, workItem, repository, this.uses.accounts.defaultId()) : null' 'null' --replace 'if (same) return;' '' --replace 'now.ledger === this.read.ledger && ' '' --replace ' && now.outcomes === this.read.outcomes' '' --replace 'this.held.set(repo, expectation);' '' --replace '`${ino}:${size}:${mtimeMs}`' '`${ino}`' --replace 'const now = runDir === undefined ? null :' 'const now = runDir === undefined ? { ledger: "absent", outcomes: "absent" } :' --replace '"ENOENT" ? "absent" : null' '"ENOENT" ? "absent" : "unread"' --replace 'return expected === null ? workItem : { ...workItem, expected };' 'return workItem;' --replace 'this.held.clear();' ''
agentic mutate: 13 mutants, 12 red, 0 SURVIVED, 1 with no verdict (373.7s)
```

Mutant 7 reached no verdict: its run waited for the machine's slots past the 300 s bound while other worktrees' runs held them. It was run again alone and seen red, at the case "reads nothing where no budget is set", on `expected 4 to be 8`:

```
agentic mutate src/daemon/daemon-expected-spend.ts --cwd . --tests "<run> test/daemon-expected-spend.test.ts" --out "<scratch>/mutants-des-7" --replace ' && now.outcomes === this.read.outcomes' ''
red: the cases failed against the mutation (exit 1) (9.5s)
```

The mutation claim of `apps/desktop/src/daemon/budget-hold.ts#accountUnit`, under `apps/desktop/test/budget-hold.test.ts`, the case "reads the unit of a launch under an account": System default not taken for none, and an account the list does not hold read as keyed:

```
agentic mutate src/daemon/budget-hold.ts --cwd . --tests "<run> test/budget-hold.test.ts" --out "<scratch>/mutants-hold" --replace 'accountId ?? SYSTEM_DEFAULT_ID' 'accountId ?? 4' --replace '?.keyed ?? null);' '?.keyed ?? true);'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

**Each seam the change touches was broken, and a case fails on each break.** The call `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.linedWorkItems` makes of `withExpected`, taken out, fails `apps/desktop/test/daemon-expected-spend.test.ts`'s case "sends it in `ready` from the files of the run folder":

```
agentic mutate src/daemon/daemon-clients.ts --cwd . --tests "<run> test/daemon-expected-spend.test.ts" --out "<scratch>/mutants-clients" --replace 'return this.expectedSpend.withExpected(lined.map(' 'return lined; (lined.map('
red: the cases failed against the mutation (exit 1) (6.2s)
```

The call `apps/desktop/src/daemon/daemon-budgets.ts#BudgetsSubject.setBudgets` makes of `broadcastInbox`, taken out, fails the same case at its wait for the message after `budgets`, which runs out at the 30 s bound:

```
agentic mutate src/daemon/daemon-budgets.ts --cwd . --tests "<run> test/daemon-expected-spend.test.ts" --out "<scratch>/mutants-budgets" --replace '    this.broadcastInbox();
  }' '  }'
red: the cases failed against the mutation (exit 1) (162.7s)
```

The two arrows `apps/desktop/src/daemon/daemon-wiring-load.ts#wireLoad` hands the budgets' and the expectation's subjects, the lists' send made a no-op and the budgets read with no budget of each work item, each fail the same case:

```
agentic mutate src/daemon/daemon-wiring-load.ts --cwd . --tests "<run> test/daemon-expected-spend.test.ts" --out "<scratch>/mutants-wiring" --replace 'broadcastInbox: () => parts.clientsSubject.broadcastInbox() });' 'broadcastInbox: () => {} });' --replace 'budgets: () => parts.budgets.store.get() });' 'budgets: () => ({ ...parts.budgets.store.get(), workItem: { tokens: null, usd: null } }) });'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (35.9s)
```

The call `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.holdOf` makes of `accountUnit`, replaced with tokens, fails `apps/desktop/test/daemon-budgets.test.ts`'s case "gives a session under a login billed for each token its stage's dollar budget", on `expected [ undefined, undefined ] to deeply equal [ undefined, 0.05 ]`:

```
agentic mutate src/daemon/daemon-role-sessions.ts --cwd . --tests "<run> test/daemon-budgets.test.ts" --out "<scratch>/mutants-role-sessions" --replace 'accountUnit(this.accounts.listed(), accountId)' '"tokens"'
red: the cases failed against the mutation (exit 1) (7.1s)
```

**The suite's runs of the phase**, each in `<root>/apps/desktop` under the session's variables stripped as above, at `24296711e`. `<listed>` is the 159 files of the layers before the built app that `node apps/desktop/scripts/tests-reading.mjs` printed, at the repository's top, for the 16 paths `git diff --name-only 5f6aa8641 HEAD` printed, with `test/model-outcomes.test.ts`, which the *Verified by* cell names by name and the listing did not print, since the phase changed no path it reads.

```
node scripts/test-in-electron.mjs <listed>
 Test Files  160 passed (160)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-expected-spend.test.ts
 Test Files  1 passed (1)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  50 passed | 7 skipped (57)
```

The 7 skipped files are the built-app files that start the app only where a variable of their own is set (`docs/testing.md` *The layers*). `pnpm run typecheck` in `<root>/apps/desktop` and `node scripts/documents-check.mjs` at `<root>` each exited 0 at the same commit. `agentory/config.json` declares no `Fast checks` key, so no run of it was owed.

The real path of S3 to S11 is the daemon-layer file's two cases that start a `Daemon`, run in both runs above. The first starts it on a run folder holding `ledger.jsonl`, `model-outcomes.jsonl` and `budgets.json`, reads `expected` in `ready`, sends `setBudgets` and reads the lists again; the second writes the two files after a work item's creation, then runs a role session of that work item. They prove the daemon's reading of the files and its lists, and nothing of the window.
