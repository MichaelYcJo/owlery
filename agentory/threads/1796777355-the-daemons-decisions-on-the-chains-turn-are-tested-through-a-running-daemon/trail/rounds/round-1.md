# Review round 1: 1796777355-the-daemons-decisions-on-the-chains-turn-are-tested-through-a-running-daemon

```iadd
target: 8010a0d0 against origin/release/v0.6.0
```

The round reviewed the branch against `origin/release/v0.6.0`, the base `routing.md` names: `git diff origin/release/v0.6.0...8010a0d0`. The two merges of the base, `1e8eca31` and `8010a0d0`, are clean: `git show` prints no combined diff for either. So the code this round reviews is the branch's own commits, `85d8f068`, `44c3a41b`, `31767fcf` and `4f7850c3`, held against the tree as merged. No earlier round exists, so no coordinate was carried from one. The facts this round carried from the phase records without running them again are G3's results at `55d7e9ec`, the counts of the two `agentic mutate` runs (56 and 15 mutants), the hand-mutant tables P1 to P37 and Q1 to Q7 at both trees, and the H2 times. Every verdict below was reached at the target.

## Findings

### 1. `changelog.md` says G5 moved a row, and G5 at the target moves none

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796777355-the-daemons-decisions-on-the-chains-turn-are-tested-through-a-running-daemon/changelog.md:12`
evidence: executed `git grep -n -F "G5 moved" -- agentory/threads/1796777355-the-daemons-decisions-on-the-chains-turn-are-tested-through-a-running-daemon` at 8010a0d0, which prints changelog.md:12 alone; read `frame/design.md:61-65`, `frame/plan.md:77`, `trail/phases/phase-2.md:11-15`
```

Why it matters: the settle copies `changelog.md` into the release notes, and the inspector reads it as the work's account of what it did. Its line 12 says "Each of the 18 cases `frame/design.md` G5 names was read against the split and kept" and then "The one G5 moved stays too". At the target G5 sorts every one of its 18 rows `kept` (`frame/design.md:48-65`). The row that the frame sorted `moved` before the fold, `chain-start.test.ts` "reads round 1 against the commit the branch was cut at where the round", reads `kept` at `frame/design.md:64`. `frame/plan.md:77` records the fold "G5 keeps all 18 rows". A reader who publishes line 12 publishes a move that no section of the frame at the target holds, beside a sentence that says all 18 rows were kept. The search above runs on the fact's words, so it is a sample: it finds no other statement of the move in the work item's records, and it would miss one worded otherwise. `frame/plan.md:76`, the judgment row that said "moves one", is dated to the frame at `4197e61f` and answered by the row after it, so the fix leaves it.

```markdown
- **The daemon's cases of these decisions all stay.** Each of the 18 cases `frame/design.md` G5 names was read against the split and kept, each with its grounds in the phase records. Among them, `chain-start.test.ts` "reads round 1 against the commit the branch was cut at where the round" is the one case of the files phase 2's probe ran that reads `chainBase` handing its name to `roundBase`: a mutant of that wiring failed it, and survived where it was left out. Each phase ran hand mutants of the handings it moved, at its base and at its commit, over its daemon test files, and phase 1's record names the four handings it left unmutated, with why. None that a case read at the base went unread at the commit. Six wirings of the turn survived at both trees, over the twelve daemon and pane test files phase 1's record names, and are places of #1074's class.
```

## Confirmations

What matched: *Scope* item 1 and H5 place the turn's decisions in a module of their own. `apps/desktop/src/daemon/chain-turn.ts:76-242` holds `turnOpens`, `waitSays`, `turnStands`, `stepAct` and `judgedAct`. `daemon-chain-run.ts:297-350` calls each of them and keeps every effect: the route's commit, the directory, the base, the batch's write, the request's start, each stage, the rest's write and the stop. No decision of the turn stayed in `runChain` other than those `frame/design.md` *Scope*, Out, keeps, and the `if (this.closed) return;` after the standing at `daemon-chain-run.ts:324`, which the phase 1 record names. The *Scope* items do not place that check in `chain-turn.ts` (read).

What matched: the order of reads and effects. The round set the base's loop (`git show origin/release/v0.6.0:apps/desktop/src/daemon/daemon-chain-run.ts`, lines 284-370) beside `chain-turn.ts` and the new loop, one read at a time (read).
- At the top of a turn the order is the daemon's close, `whyNoRun`, `works`, then the store, at both trees. The store is read only where no session works, at both.
- The base read the store twice with no `await` between the two reads. `turnOpens:81-84` reads it once. `RepositoryStore.workItem` (`repositories.ts:467-468`) is a synchronous `find` over the store's arrays, and nothing between the base's two reads could run. So the two reads gave the same object, and the change is no change in what the daemon does.
- After the route's commit the order is the close, the store, `chainBranch`, `standsAt` and `whyNoCommitFrom`, at both trees (`turnStands:127-137`). The stop `chainBranch` throws reaches the same `catch` as a rejected promise.
- At the step the order is `parked`, the rest of a run for the judgment alone, the guard, the route, `batchOwed`, `batchHeld`, the request's start, the pull request stage, then `inspectorUnchanged` before `runGate`, at both trees. Each sentence function `stepAct` now calls before its effect, such as `clearedSays` before `runPullRequest`, is pure (`chain/says.ts:114-232`).
- One read moved that no record names: `stepAct` takes `held.item.request` as a value before `await reads.accepted()`, where the base read it after the guard's `await`. `setWorkItem` mutates the stored object in place (`repositories.ts:580`), so the read could see a different value. But `repositories.ts:51` states that the request changes only at the leave in `chainSet` of a chain written `stopped`, and at the daemon's start. During its own run's `await`, no writer of a `stopped` chain (`daemon-chain-start.ts:262`, `chain-restart.ts:51`, `request-hold.ts:61`) runs on the work item whose chain runs. The rows `left to the build` let `runChain` hand a read as a value, and this value cannot differ, so the change is no defect (read).

What matched: *Scope* item 2, and the `chosen` row that places the choice beside `frameStage`. `stages-before-build.ts:450-462` (`workItemsBeside`) takes the same checks in the same order as the base's `framesBeside`. The store is read only after the check for a base branch, and the reads of each file at a branch are taken in the store's order. `runFrame` calls it at `daemon-chain-run.ts:454`, and `framesBeside` is gone (read).

What matched: H4. The hunks of `git diff origin/release/v0.6.0...8010a0d0 -- apps/desktop/src/daemon/daemon-chain-run.ts` touch the imports, `runChain`'s docstring and loop, `runFrame` and `framesBeside`. None of them touches `ChainRunOptions`, `ChainRunUses`, the constructor, `runChain`'s signature or `chainBase`. `daemon.ts` is not in `git diff --stat` (executed).

What matched: *Scope* item 4 and A1. Of the daemon test files of G5's rows, the diff changes only the header comments of `chain-start.test.ts` and `chain-frame.test.ts`, so each kept case asserts what it asserted at the base (executed: `git diff --stat`). `chain-pull-request.test.ts` holds two of G5's rows, and the base merge `8010a0d0` changed that file. It ran at the target and its 23 cases passed, the two rows among them (executed, `## Probes`).

What matched: *Scope* item 3 and A2 to A4. `chain-turn.test.ts` and `frame-batch.test.ts` open `// layer: logic` and passed in the launcher under that layer (executed). Read against each clause of the five functions, each case asserts the exact list of reads a function took and the exact value it gave, so a clause taken out changes one of them. That agrees with the build's claims of 76 red mutants of 77 (`phase-1.md:86-100`, `phase-2.md:76-93`). The one survivor, `?? null` in `waitSays:97`, gives the same sentence through `paneWorksSays`'s default (`chain/says.ts:224`). So it is an equivalent mutant, as the record says (read).

What matched: the handings the orchestrator asked the round to weigh. The phase 1 record says each handing to `chain-turn.ts`, and each place `runChain` carries a result on, was mutated by hand, other than the four it names (`phase-1.md:113`, `phase-1.md:154`). The round listed the handings from the call sites at `daemon-chain-run.ts:297-350` and found one that is in neither list: the judgment's outcome `judged`, handed to `judgedAct` at `daemon-chain-run.ts:333`. The P table has no mutant of it (P28 to P31 mutate `planning`, `built`, `routeOnly` and the rest's state). The round's probe handed `judgedAct` a judgment with `asked` forced false. Four cases of `daemon-creation-issues.test.ts` went red at the target (executed, `## Probes`), so the handing is pinned and is no place of #1074's class. The phase record words this as a claim about more than ran, and it is not a record a later step acts on, so it grounds no finding. Of the four handings the record leaves unmutated, the `stands` that `turnStands` hands on reaches `baseReads` (`daemon-chain-start.ts:39-42`) and the head's read. There, a `null` makes git read the same commit again rather than give a different one. The other three carry an object unchanged, as the record says (read).

What matched: the base merge `8010a0d0` brought in #1077's rewrite of the pull request's modules. `runChain` still calls `runPullRequest` with the signature `daemon-pull-request.ts:209` declares, and `node apps/desktop/scripts/citations.mjs` exits 0 at the target (executed).

What matched: `## Rule changes`. The `from` of each operation is the `to` of #1057's operation on the same line (`agentory/threads/1796766777-the-daemons-decisions-on-the-chains-start-are-tested-through-a-running-daemon/frame/design.md:165` and `:170`). No other design at the target names that line (executed: `git grep -n "daemon-new-inspection.test.ts" -- 'agentory/threads/*/frame/design.md'`). The settle applies #1057's operation first, and this one after it.

What matched: `gaps.md` `## Not verified` names the broad gate's run for the orchestrator and the rule change for the settle, as the phases' *Verified by* cells give those runs. The phase records label the suite as not run by the build (`phase-1.md:162`, `phase-2.md:117`), so the label `unverified` is honest.

Two claims of the phase records do not match what ran. Neither record is one a later step acts on, so neither claim grounds a finding.
- `phase-1.md:113` says each mutant that survived the phase's daemon files at the commit then ran over six more files at both trees. P6 survived at the commit (`phase-1.md:122`), and its cell for the six more files reads `-`. The record explains P6's survival by reading the code: an `ends` that is not carried reaches `commitRouteChange` with no work item, which throws, and the `catch` returns where the daemon closed. The round's reading agrees (`daemon-chain-run.ts:395-398`, `daemon-route.ts:298`).
- `phase-1.md:113` says every handing was mutated other than the four at `phase-1.md:154`. The handing of `judged` to `judgedAct` was not mutated, as the paragraph above states.

No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, by `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` (executed). So the record owes no line of one subject. `daemon-chain-run.ts` stands at 863 lines, past the guide, and shrank from 893.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The tree as merged at `8010a0d0` under the broad gate: the whole suite, the built-app files `tests-reading.mjs` lists, the lint and the typecheck. The phases' runs and typecheck predate the merge of `3cad5ca9`, and this round ran only the two `logic` files and `chain-pull-request.test.ts` (contract rule 2) | `apps/desktop` | the orchestrator, at the broad gate |
| The base's counterpart of the round's probe of `judged`, `if (judged.asked)` taken out at `origin/release/v0.6.0`. The probe ran at the target only, which shows a reader at the commit and not that the base had one | `apps/desktop/src/daemon/daemon-chain-run.ts:333` | the orchestrator, where #1074's account asks for it |
| The six places P10, P11, P15, P20, P23 and P30, carried from `phase-1.md:152` and not run again | `apps/desktop/src/daemon/daemon-chain-run.ts:297-345` | #1074 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-turn.test.ts test/frame-batch.test.ts` in `apps/desktop` of the worktree at `8010a0d0` | 2 files, 43 passed, both under `logic`, exit 0 |
| `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts` in `apps/desktop` of the worktree at `8010a0d0` | 23 passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0.", exit 0 |
| `node apps/desktop/scripts/citations.mjs` | "Each citation of a unit names a file that declares it.", exit 0 |
| `test_tmp_judged.sh`: in a `git clone --no-local` of `8010a0d0` with `node_modules` linked from the worktree (same `pnpm-lock.yaml` blob, `7363051b`), `daemon-chain-run.ts:333` edited to `judgedAct({ ...judged, asked: false }, …)`, then `node scripts/test-in-electron.mjs` over `chain-handover`, `chain-judgments-route`, `chain-handover-models`, `chain-start`, `chain-start-stopped`, `chain-workflow`, `chain-route-change`, `daemon-creation-issues` and `chain-frame`, run once; the edit was then undone and `git status --porcelain` of the clone named no tracked file | 9 files, 4 failed and 114 passed: four cases of `daemon-creation-issues.test.ts` failed, among them "judges the route alone after a creation from an issue on a picked branch that holds a build, and rests parked with the judgment's sentence" |
