# Phase 3: 1797363383-stage-and-work-item-budget

## What this phase found

**The frame held for this phase, read with its correction row.** Each path of `frame/plan.md` *Technical context* that this phase touches stands, and handovers H6 and H7 of `frame/design.md` *Data & interfaces* were built as stated. The correction row of `frame/plan.md` *Judgments of the run* has #74 merge first. When this phase was built, the remote-tracking branch of the release, as this worktree held it with no fetch, held no commit of #74, and #74's branch held its records alone. So this phase builds on the release branch as it stands, and the merge of #74 that the row orders is a later act. Judged against `frame/design.md` *Data & interfaces* and `docs/architecture.md` *Agent adapters*.

**Where the check before a chain's stage stands.** `frame/design.md` *Scope* item 5 puts the check "where the stage's launch reads its model, in `apps/desktop/src/daemon/daemon-chain-stage.ts`". The unit of the launch is read from the account the session runs under (H6), and only `RoleSessionsSubject.beginHeadless` in `apps/desktop/src/daemon/daemon-role-sessions.ts` reads that account. So the budgets are read there, by `holdOf`, before anything of the session is made, and a work item with nothing left throws `BudgetReached` from `apps/desktop/src/daemon/budget-hold.ts`. `ChainStageSubject.runStage` turns that error into the chain's `StageStopped` at its call of `beginHeadless`, after `launchReads` and before the stage is listed. A person's role session meets the same error with the same clause. This keeps one place for the rule, as `frame/plan.md` *Alternatives considered* row 6 asks. It is a departure from the letter of *Scope* item 5, and the round reads it.

**What was built where the frame left room, and who reads it.** Each choice stands in the code. The round reads each of them, and #1100's builder reads the clause words and `launchHold`.

- `frame/plan.md` *Alternatives considered* row 12, left to the build: `stopCounts` moved from the root `apps/desktop/src/daemon/daemon.ts` to `ClientsSubject` in `apps/desktop/src/daemon/daemon-clients.ts`, beside the idle exit, and the root keeps a call of it. The root's body of that method was six lines and its call is four. The root then gained the one line that gives the role sessions the budgets' store. The move is a move alone. The existing case of `test/daemon-panes-alive.test.ts` that reads `stopCounts` holds it at its new place, and the break of the root's call below shows the seam held.
- A session's cap is read once, as the session begins. A session that waits for the machine keeps the cap read when it was listed, and it is not read again at its start. H6 says the cap is read "at the launch", and *User scenarios* S11 already accepts that two sessions of one work item can together pass the work item's budget. No reader breaks on the earlier read.
- `launchHold` reads the work item's spend from the ledger only where the work item's budget is set in the launch's unit. Without that, every launch would read the whole ledger file.
- The clauses are these, each with no capital and no full stop, as a chain's stop and a refused start take them. "the session reached its stage's budget of 30,000 tokens, having spent 31,234 tokens". "the session reached its work item's budget of $20.00, the work item having spent $20.42". "the work item reached its budget of 70,000 tokens, having spent 70,000 tokens, so no session began". A dollar stop whose result reports no cost names the budget alone. The chain's sentence is `chain/says.ts#stoppedSays` over the clause, as for any stopped stage.
- The sum of a session's model calls (H7) takes the first call's `converted`, and holds no cost on the turn or on a model, whatever a call carried.
- A dollar cap is given to the adapter as the amount H6 gives, not rounded to cents. A work item's budget of $20.00 with $12.50 spent gives `budgetUsd` 7.5.
- The session's own `usage`, which every client is sent, stays null for a session stopped before its result. Only its entry of the ledger holds the calls' sum, as H7 states.

**A departure in the Korean edition.** The operation on `docs/architecture.ko.md` *상태는 세 곳에 둡니다* replaces one sentence. The two sentences after it stood on the old fact. The first, which lists the stops, gained "예산에 이르러 멈췄든", as the English `to` lists "at its budget". The second, which said the agent reported no usage before it ended, was removed, as the English `to` drops that clause. Judged against `skills/agent-contract/SKILL.md` rule 19.

**A statement of the policy root that this work makes incomplete, and that no operation of the frame names.** `docs/architecture.md` *Agent adapters*, the paragraph that opens "A headless run ends at its limit of 60 minutes or when a client stops it", says "Nothing else ends a CLI that never prints its result". A token budget now ends such a CLI too. The Korean edition says the same. `frame/design.md` `## Rule changes` holds no operation on that paragraph, so this phase left it as it stands. The orchestrator decides whether a correction row adds the operation.

**Three existing case titles were narrowed.** The cases of `test/daemon-role-sessions-ledger.test.ts` that hold an entry with no usage for a session its limit, a request or the daemon's close stopped now say "before any model call ended", since H7 gives such an entry the calls' sum where a call ended. Their assertions are unchanged. `test/ledger.test.ts` gained no case: `apps/desktop/src/daemon/ledger.ts` is unchanged and already reads a usage whose costs are null.

**No other departure from the frame, and no `chosen` row or handover the build could not keep.** No statement of `routing.md` that HEAD contradicts was found. One frame line has a defect of form. In `frame/plan.md` *Phases*, the row of phase 2 has no cell border between its *Verified by* cell and its Status cell, so its Status cell reads as part of *Verified by*. The orchestrator writes the frame's rows.

**Seen red.** `agentic red` wrote the changed sources back as the commit before the phase held them, and kept the cases of `test/daemon-budgets.test.ts` and `test/daemon-role-sessions-ledger.test.ts` at HEAD. The six new daemon cases that hold a stop, a cap or a sum failed there on their assertion lines, which name the session's state, the launch's `budgetUsd`, a start that resolved where it should reject, the chain's sentence and the entry's usage. The frame stage's case timed out there, since its chain never stops at the old code. The file the run took out was `apps/desktop/src/daemon/budget-hold.ts`, which neither test file loads.

```
agentic red --from dbb67f98b --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts test/daemon-role-sessions-ledger.test.ts" apps/desktop/src/daemon/daemon-role-sessions.ts apps/desktop/src/daemon/daemon-chain-stage.ts apps/desktop/src/daemon/budget-hold.ts apps/desktop/src/daemon/daemon.ts apps/desktop/src/daemon/daemon-clients.ts
agentic red: red (exit 1 with the paths as dbb67f98b holds them, exit 0 at HEAD ae114fdae; 1 of 5 paths did not stand at dbb67f98b, and 1 files of HEAD's were taken out; 16.9s): a file HEAD holds under the paths did not stand at dbb67f98b, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The case of `test/daemon-budgets.test.ts` that opens "launches a session with no cap and stops none where no budget is set" passes against the code before the phase, since it asserts that nothing is capped or stopped. It was shown red with one guard removed at a time, by the batch below. Mutant 1 makes every launch's unit dollars, and the case fails with `expected { id: 2, … } to match object { state: 'finished', … }`. Mutant 2 caps a stage that has no budget, and the case fails with `expected { id: 1, … } to match object { state: 'finished', … }`.

```
agentic mutate apps/desktop/src/daemon/budget-hold.ts <two --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts -t S3 --bail 1" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.4s)
```

**Mutation claims.** The first batch broke eighteen units of `apps/desktop/src/daemon/budget-hold.ts`: the cache read count of a usage, the billing that sorts an entry into tokens, the cost an entry adds, the unit of a keyed account, the word "token" of one, the two decimals of dollars, the cap at 0, the stage's budget where it equals what is left, the branch of a work item with no budget, the comparison of a count with its cap, the name of the budget that gave the cap, the work item's spend in the clause, the clause with no spend, the cost a call's model carries into the sum, the null of a count on both sides, the billing of the sum, the copy of the sum before, and the read of the spend. One survived: the billing of the sum, since the case's last call was billed as its first was. The case's calls were reordered, and a second run broke that unit again.

```
agentic mutate apps/desktop/src/daemon/budget-hold.ts <eighteen --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/budget-hold.test.ts --bail 1" --out <scratch>
agentic mutate: 18 mutants, 17 red, 1 SURVIVED, 0 with no verdict (331.4s)
```

```
agentic mutate apps/desktop/src/daemon/budget-hold.ts --replace 'converted: sum?.converted ?? call.converted' 'converted: call.converted' --tests "node apps/desktop/scripts/test-in-electron.mjs test/budget-hold.test.ts --bail 1" --out <scratch>
red: the cases failed against the mutation (exit 1) (1.0s)
```

The eleven mutants of `apps/desktop/src/daemon/daemon-role-sessions.ts` break the stop at a token cap, the sum of a call, the mark that a result arrived, the `limit` of a dollar stop, the check of a dollar stop, the `budgetUsd` given to the adapter, the refusal of a spent work item, the account whose billing gives the unit, the ledger read of the spend, the entry's usage of a session with no result, and the `limit` of a token stop.

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts <eleven --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts test/daemon-role-sessions-ledger.test.ts --bail 1" --out <scratch>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (24.9s)
```

**The seams the diff touches** are the chain stage's call of `beginHeadless`, the root's wiring of the budgets' store into the role sessions, and the root's call of the moved `stopCounts`. The sentence of each break is the line the mutant took out or replaced. In `apps/desktop/src/daemon/daemon-chain-stage.ts`, the line that turns `BudgetReached` into the chain's stop was removed, and the case of `test/daemon-budgets.test.ts` that opens "stops the chain where its frame stage reaches the stage's budget" failed.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace '      if (error instanceof BudgetReached) throw new StageStopped(stoppedSays(kind, round, error.message));' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts --bail 1" --out <scratch>
red: the cases failed against the mutation (exit 1) (7.8s)
```

In `apps/desktop/src/daemon/daemon.ts`, `budgets: this.budgets.store,` was replaced by a store that holds no budget, and the case of `test/daemon-budgets.test.ts` that opens "stops a session under a login billed as no charge" failed. The call `return this.clientsSubject.stopCounts();` was replaced by counts of zero, and the case of `test/daemon-panes-alive.test.ts` that reads `stopCounts` failed.

```
agentic mutate apps/desktop/src/daemon/daemon.ts <two --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts test/daemon-panes-alive.test.ts --bail 1" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.6s)
```

**Suites and census.** The *Phase boundary* set is the 174 files that `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed, with `test/ledger.test.ts`, which *Verified by* names and the listing does not, since the phase changed no path it reads. They ran under one launcher command with `OWLERY_BACKGROUND=1`, since phases 4 and 5 build on this tree and every file is a test file of the desktop app's own suite.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 175 files> (in apps/desktop)
Test Files  168 passed | 7 skipped (175)
```

The seven skipped files each skip themselves where a variable of their own is not set, `test/role-session.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/pane-session.test.ts`, `test/screenshots.test.ts`, `test/memory.test.ts` and `test/editor-measurement.test.ts`, so this run measured none of their cases. The run named `test/chain-judgments.test.ts`, `test/chain-pull-request.test.ts`, `test/chain-gate.test.ts` and `test/chain-start.test.ts` as past the daemon layer's file budget, and no file this phase changed. `test/file-sizes.test.ts` stands in the set and passed, with `apps/desktop/src/daemon/daemon.ts` at 998 lines. `pnpm run typecheck` in `apps/desktop`: exit 0. The `Fast checks` key of `agentory/config.json` is not declared, so the run it asks for was not taken.

**The real path.** *Verified by* of phase 3 gives the run of *Done when* item 2 under a real login to the orchestrator, since it spawns an agent, and the run under an API-key login to a person (`frame/questions.md` Q3). This phase spawned no agent session. The fake adapter's `calls` hold the mechanism in the daemon's cases, and `gaps.md` `## Not verified` names both runs.
