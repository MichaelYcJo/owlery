# Inspection: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

`<runner>` is `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, run in `apps/desktop` of the inspection's own clone at the audited commit. Each break was made there and restored after its run. Every row was taken at 2384d7ea4 and again, in a new clone, at 4aa39837a, with the same result. A claim of a phase record is named by the `--out` label of its `agentic mutate` block.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The log's reader is held: calls before a total are dropped, a total's guess is read, and a line in an unknown form gives nothing | `trail/phases/phase-3.md`, `n-log` | three breaks of `src/daemon/adapters/claude-logged-usage.ts`: no `calls.clear()`, `hasUnknownModelCost` never read, no `if (unknown) return null`; `<runner> test/claude-logged-usage.test.ts` | holds: 3, 1 and 1 cases failed |
| The choice of a stopped stage's usage is held | `trail/phases/phase-3.md`, `m-stopped` | two breaks of `src/daemon/stopped-usage.ts`: any log taken as a total, and the total taken whole; `<runner> test/stopped-usage.test.ts` | holds: 1 and 2 cases failed |
| A cut stage's earlier entries are taken away from the total | `trail/phases/phase-4.md`, `m-cut` | `earlier.length === 0 ? null : { used }` made `null`; `<runner> test/stopped-usage.test.ts` | holds: 1 case failed |
| Only the price table `unknown` marks a guess | `trail/phases/phase-1.md`, `m-adapter` | `costBasis === "unknown"` made `!== "list"`; `<runner> test/claude-streams.test.ts` | holds: 3 cases failed |
| A sum that holds one guess is marked | `trail/phases/phase-1.md`, `m-sums` | `some` made `every` in `src/daemon/usage-sums.ts`; `<runner> test/session-resume.test.ts` | holds: 1 case failed |
| The ledger's reader keeps the mark | `trail/phases/phase-1.md`, `m-ledger` | the mark taken out of the read; `<runner> test/ledger.test.ts` | holds: 1 case failed |
| The expected spend counts no guess | `trail/phases/phase-2.md`, `m-expected` | the check of the mark taken out; `<runner> test/expected-spend.test.ts` | holds: 1 case failed |
| The refusal of a launch says how much is a guess | `trail/phases/phase-2.md`, `m-budget` | `spentSays` made `amountSays` in `launchHold`; `<runner> test/budget-hold.test.ts` | holds: 1 case failed |
| The sentence on a stopped stage stands only where one has a cost | `trail/phases/phase-3.md`, `m-sheet` | the check of the cost taken out; `<runner> test/inspection-sheet.test.ts` | holds: 1 case failed |
| The window draws that sentence | `trail/phases/phase-3.md`, `m-view` | the class `stopped-says` renamed in `src/renderer/sheet.ts`; `<runner> test/inspection-sheet-view.test.ts` | holds: the case of the sheet's box failed on it. A later case of the file failed after it, and all 7 pass with the break taken out |
| A process that never ends holds the entry for a bounded time | `trail/phases/phase-3.md`, `m-bound` | the wait made 600,000 ms; `<runner> test/daemon-work-items-archive.test.ts` | holds: 1 case failed |
| The chain, the export and a person's press wait for an entry on its way | `trail/phases/phase-3.md`, `n-chain`, `m-export`, `m-press` | each wait taken out alone; `<runner> test/daemon-role-sessions-stopped.test.ts` | holds: 1 case failed in each |
| The daemon ends no process whose start `ps` does not give in a form it reads | `trail/phases/phase-4.md`, `m-store` | `return false` made `return true` in `cutStageRuns`; `<runner> test/chain-store.test.ts` | holds: 1 case failed |
| An account the daemon keeps no more gives no read | `trail/phases/phase-4.md`, `m2-accounts` | the check taken out; `<runner> test/chain-handover-cut.test.ts -t #141` | holds: 1 case failed |
| The chain's stage keeps its session | `trail/phases/phase-4.md`, `m-stage` | the line that stores the session taken out; `<runner> test/chain-handover-cut.test.ts -t #141` | holds: 5 cases failed |
| Two daemons that overlap enter a stage once, in both orders | `trail/rounds/round-1.md`, the close of finding 1 | `Ledger.addLater` made to add always; `<runner> test/ledger.test.ts test/chain-handover-cut.test.ts` | holds: both orders failed with 2 entries, and the case of `ledger.test.ts` failed |
| The commit's case fails against the code before the fix | `trail/rounds/round-2.md`, the close of finding 1 | `src/daemon/daemon-gate.ts` of 320b4d440; `<runner> test/chain-gate-closed.test.ts` | holds: that case alone failed, with a second entry |
| With a plain append where the daemon closed, all three cases fail | `trail/rounds/round-2.md`, the close of finding 1 | `enter` made to call `add` always; `<runner> test/chain-gate-closed.test.ts` | holds: 3 of 3 failed |
| With the second read at all times, 3 cases lose a second run's entry | `trail/rounds/round-2.md`, the close of finding 1 | `enter` made to call `addLater` always; `<runner> test/chain-gate.test.ts` | holds: 3 cases failed |
| Each other append of `apps/desktop/src` reads the ledger again or has no wait before it | `trail/rounds/round-2.md`, the close of finding 1 | `git grep -n -E 'ledger\.(add\|addLater)\(' -- apps/desktop/src` | holds: `daemon-chain-start.ts` and the stopped session read again; a session with a result or with no run, and a pane's stage, are appended with no wait |
| First judged clause of a small change: a test holds what the fix changed | `d49cce477` | the two rows above on the code before the fix and on a plain append | holds: each case waits for the state it stands on before it closes the daemon |
| Second judged clause: the fix alters no format another program reads | `d49cce477` | `git show d49cce477 -- apps/desktop/src` | holds: the entry's fields are the same, and only the way it is appended changed |
| The surfaces that write a dollar amount are the listed ones | `trail/phases/phase-2.md`, the two tables | the two `git grep` lists the record names | holds: no other place under the searched paths writes a cost |
| The rows of `## Removes` are gone | `frame/design.md` *Removes* | `git grep` for the words on a stage with no usage or no cost and for `withoutPid`, a sample; read of `Daemon.close` | holds: the crash's words stand only for a stage with no session, both editions of the policy hold the new rule, and the close's entry is written after the stop |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A cut stage's cost is known, read from the CLI's session log by the session id, apart from the stage that replaced it | `apps/desktop/src/daemon/adapters/claude-logged-usage.ts`, `apps/desktop/src/daemon/stopped-usage.ts`, `apps/desktop/src/daemon/chain-restart.ts#cutEntry`, `apps/desktop/src/daemon/daemon-role-sessions.ts#enter` | holds |
| The same for a stage stopped by its limit or a request (comment of 2026-11-23, and the row release 0.0.2's settle carried) | `apps/desktop/src/daemon/daemon-role-sessions.ts#enter` | holds |
| A guessed cost is marked in the entry and every display, where `costBasis` is `unknown` | `apps/desktop/src/daemon/adapters/claude.ts#usageOf`, `apps/desktop/src/daemon/ledger.ts#usageOf`, `apps/desktop/src/shared/guessed-cost.ts` and its readers | holds |
| The budget per stage and the share of the usage window, moved to #1098 and #1101 | the diff | holds: neither is built here |
| The sentences the diff writes outside the work item's directory | the documents in both editions, the docstrings, the comments and the messages of the diff | holds at 4aa39837a. At 2384d7ea4 the docstrings of `backParts` in `apps/desktop/src/renderer/sheet.ts` and of `backSection` in `apps/desktop/src/daemon/github.ts` left out the sentence on a stopped stage's cost. 086db3048 names it in both, between a guess and the limit used, as the code draws and writes it. A search of the sources and the documents for a converted cost and the limit used, a sample, finds no third list without it |
| What the merge of the base brings | `git diff ae42bd716 f6df558a8`, and the merge 4aa39837a against its automatic merge | holds: the resolution changed nothing, and the base's part changes no file under `apps/desktop/src`, `apps/desktop/role-bundle` or `scripts`. The wait of the view `finished` in `apps/desktop/test/screenshots-views.ts` still holds the guess |
| The release note | `changelog.md` | holds |

## Notes

No note.

```aicd
target: 2384d7ea4 against ae42bd716
confirms: round-2#1
Verdict: withheld reason: two docstrings the diff rewrote are contradicted by the code, both from the crafter's phase 1 and left as they were when phase 3 added the sentence on a stopped stage's cost: `apps/desktop/src/renderer/sheet.ts:330` lists the foot of the sheet in order without that sentence, which line 380 draws between the ones on a guess and on the limit used, and `apps/desktop/src/daemon/github.ts:638` lists the sentences after the sums without it, which line 663 writes
```

```aicd
target: 4aa39837a against f6df558a8
Verdict: cleared
```
