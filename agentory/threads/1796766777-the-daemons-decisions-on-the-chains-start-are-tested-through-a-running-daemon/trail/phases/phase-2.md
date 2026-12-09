# Phase 2: 1796766777-the-daemons-decisions-on-the-chains-start-are-tested-through-a-running-daemon

## What this phase found

The phase started from `98d397ca`, phase 1's records commit, with no merge of the base between. The build commit is `fb65596f`.

**The frame holds for phase 2, with one departure and one statement the build cannot keep (read).** *Scope* items 2, 4, 5 and 6 hold for the phase's rows, and H1, H2, H3 and H4 are written below. Item 7 is the design's `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). H5 holds: `batchHeld` gives the sentence `request-hold.ts#holdSays` words, and `batchOwedBeforeBuild` gives what `request-hold.ts#batchOwed` decides. The departure is G5's row "refuses a work item that holds", which H1 keeps (*Departures from the frame* below). The statement is A5's, whose second half no `logic` case can show (*Departures from the frame*).

### The split

**`apps/desktop/src/daemon/request-hold.ts` holds the request's decisions.** Its functions are a choice under the `left to the build` row on names and values:

- `holdSays(others, title)` words the hold's sentence from the batch of the other work items of the request, or gives null. A title is read only for a work item the sentence names.
- `turnHolds(batch)` says whether the batch still holds its work items at the request's turn. `restingOnHold(chain)` says whether a chain rests on the hold. `heldAgain(resting, says)` gives the chain the turn writes again while the batch holds, and reads the sentence only for a chain that rests on the hold.
- `startsAtTurn(chain, record, resting)` says whether the turn starts a work item's chain, and asks whether it rests on the hold only where it is not parked with no open question, as `startRequest` read it. `turnStopped(chain, why, now)` gives the chain the turn stores where its start is refused.
- `leavesAtStop(chain, reads)`, `leavesAtStart(held, reads)` and `batchOwed(item, holds)` decide who leaves a request at a stop and at the daemon's start, and whether a stage that builds is owed the batch. Each takes its later reads as functions, called where `chainSet`, the constructor and `batchOwedBeforeBuild` read them.

**`ChainStartSubject` keeps the reads, the writes and the starts in their order.** `startRequest` still reads the request's batch through `batchItemOf`, writes each chain again in turn while the batch holds, and starts each chain in turn after it, one `beginChain` at a time. The loop over the request's work items stays in the subject, as *Scope* item 2 keeps "each start in turn" there. The constructor still writes the leave before `Daemon.listen`, and `chainSet` still writes the chain and the request in one store write. `batchHeld`, `batchOwedBeforeBuild`, `chainSet`, `startRequest` and the constructor keep their names, places and signatures, and `daemon.ts` changes by no line: `git diff --stat 98d397ca fb65596f -- apps/desktop/src/daemon/daemon.ts` printed nothing, and no line of `daemon-chain-start.ts` that declares a method or an export changed (executed).

**No citation names a moved unit at its old place.** `node apps/desktop/scripts/citations.mjs` printed "Each citation of a unit names a file that declares it." at `fb65596f` (executed). The citations of `batchHeld`, `batchOwedBeforeBuild`, `startRequest` and `chainSet` in `daemon-chain-run.ts`, `daemon.ts`, `repositories.ts`, `shared/batch.ts`, `shared/line-state.ts`, `chain-start-refusal.ts`, `chain-handover.test.ts` and `chain-start-stopped.test.ts` still name methods that stand and give the decisions, so they stay, a choice under the `left to the build` row on further places. The header comment of `chain-start-stopped.test.ts` names `request-hold.ts` and its test file.

### Departures from the frame

- **G5 sorts "refuses a work item that holds" `cut`, and H1 keeps it whole.** G5's grounds say the hold's sentence while another work item holds no batch reads the other's record through `batchItemOf` the same way "refuses a work item whose record" does. The body holds one more fact: the other work item's record holds a decision and no batch ("A record that holds a decision and no batch is still no batch"), and only the refusal with the framed sentence reads that such a record counts as holding no batch. "writes before its round the batch of a work item of" refuses with the same sentence, but its other work item holds no record. A mutant that reads a record's decision as a batch in `batchItemOf` (`noBatch: record === null ? null : (record.noBatch ?? (record.decisions.length > 0 ? "decided" : null))`) was red at the base and red at `fb65596f` over the phase's three daemon files (executed), with the case kept. By the bodies of the phase's rows, cutting the refusal would leave no daemon case that reads such a record; no run of the cut was made (read). So the phase keeps it and cuts no daemon case.
- **A5's second half stays the subject's, and no `logic` case shows it.** A5 asks that `request-hold.test.ts` show a request's turn where the first start is refused and the second chain starts. *Scope* item 2 keeps each start in turn in `ChainStartSubject`, so the loop that goes on after a refused start stands in `startRequest`, and `request-hold.test.ts` shows only that each chain is one the turn starts (`startsAtTurn`) and the chain a refused start stores (`turnStopped`). G3's mutant of O8, that loop's order, survived at the base and at the commit (H3), as G3 found at `265d9390`.

### H1: the sorting record of the phase

#### `apps/desktop/test/chain-start-stopped.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "refuses a work item whose record" | kept | `chain-start-stopped.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#holdSays` | The work item's own record, read through `StartReads.record`, and the other work item's record and title, read through `batchItemOf` and the store (`othersOfRequest`, `batchHeld`'s title). Read by this case. | Each sentence reads a wiring of its own, and the batch answered through the daemon then starts both. The hold's sentence gained its calls in `request-hold.test.ts`, and `BATCH_WAITS` has its call in `chain-start-refusal.test.ts` since phase 1. |
| "refuses a work item that holds" | kept | `chain-start-stopped.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#holdSays` | The other work item's record read through `batchItemOf`, a record that holds a decision and no batch among it. Read by this case alone for such a record. | G5 sorts it `cut`; *Departures from the frame* gives why it stays whole. The framed sentence gained its call. |
| "gives a work item whose chain stops" | kept | `chain-start-stopped.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#leavesAtStop` | `chainSet`'s store write of a request, made at a stop or not made, read through the lists. Read by this case. | Both arms read the store write. The leave gained its call. |
| "gives a work item whose chain was" | kept | `chain-start-stopped.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#leavesAtStart` | The constructor's store write before any client reads the lists, and a later daemon writing none. Read by this case. | It pins O9 (H3). The leave at the start gained its call. |
| "writes before its round the batch of a work item of" | kept | `chain-start-stopped.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#batchOwed` | `runChain`'s write and commit of the batch, the rest on the hold and the start by the request (#1059's wiring), through `batchOwedBeforeBuild`. Read by this case. | Whether the batch is owed gained its call. |
| "writes before its round the batch of a work item that" | kept | `chain-start-stopped.test.ts` (`daemon`) | - | The order of the batch's commit before round 1's record, `runChain`'s (#1059). Read by this case. | Its fact is an order of commits. |
| "writes before a phase's build the" | kept | `chain-start-stopped.test.ts` (`daemon`) | - | The same order, before the build's commits. Read by this case. | Its fact is an order of commits. |

#### `apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "stops both chains of a hand-over" | kept | `chain-handover.test.ts` (`daemon`) | - | The stop written after the creation (`startAfterCreation`'s `chainSet`) and the request written with it, for two work items at once. Read by this case. | The refusal is phase 1's call, and the leave is `leavesAtStop`'s call. |
| "starts the work item that rested" | kept | `chain-handover.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#startsAtTurn` | The start the request's turn makes while the other work item's build runs (`startRequest`'s `beginChain`). Read by this case. | Which chains a turn starts gained its call. |
| "stops a chain the batch's answer" | kept | `chain-handover.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#turnStopped` | The stop the request's turn writes after the answers. Read by this case. | A refused start's stop gained its call. |
| "rests the first work item after" | kept | `chain-handover.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#heldAgain` | `runChain`'s rest on the hold after the frame (#1059), the turn's write of the hold's sentence again once the second asks, and the batch's answer starting both. Read by this case. | Its fact is the rest, the write again and the starts in turn. Writing again gained its call. |

#### `apps/desktop/test/chain-handover-cut.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "keeps the request of a hand-over" | kept | `chain-handover-cut.test.ts` (`daemon`) | `apps/desktop/src/daemon/request-hold.ts#leavesAtStart` | The set of chains the load read `running`, handed to the leave at the start (`cut`), and the frame run again. Read by this case. | The leave's exception for a cut chain gained its call. |

### H3: the mutation account

**The decisions (executed).** Each guard of the nine functions of `request-hold.ts` was taken out once:

```
agentic mutate <apps/desktop>/src/daemon/request-hold.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/request-hold.test.ts --bail=1" (30 --replace pairs)
agentic mutate: 30 mutants, 30 red, 0 SURVIVED, 0 with no verdict (30.1s)
```

The mutants took out, in `holdSays`: the guard of no request, the titles read, the count of open questions, the answers' arm, the framed arm's guard, and the framed list. In `turnHolds`: each half of its test. In `restingOnHold`: each half of its test. In `heldAgain`: the read only for a resting chain, the null sentence and the unchanged sentence. In `startsAtTurn`: each half of the parked test, the order of its two reads, and the resting arm. In `turnStopped`: the sentence and the stages. In `leavesAtStop`: the read only for a stopped chain, the request's test and the batch's test. In `leavesAtStart`: each of its four first checks, the cut set's, the shared request's and the batch's. In `batchOwed`: each half of its test. This covers `request-hold.test.ts` alone, the one file the mutants ran. The guards no mutant took out are the text of the two hold sentences and the shape of the chains `heldAgain` and `turnStopped` give, which each case compares whole with `toBe` or `toEqual` (read).

**The wiring, O8 and O9 (executed).** One mutant for each wiring the phase's rows name, with G3's mutants of O8 and O9, ran over `chain-start-stopped.test.ts`, `chain-handover.test.ts` and `chain-handover-cut.test.ts`, with `--bail=1`. The base run was in a `git clone --no-local` of `98d397ca` under the crafter's scratch folder, with the worktree's two `node_modules` folders linked in, and `git status` of the clone named only those two links after it. The commit run was in the worktree at `fb65596f`. Each mutant is written in the form that code holds.

| # | Wiring, and the row that names it | At `98d397ca` | At `fb65596f` |
|---|---|---|---|
| 1 | The other work items of the request handed to the hold's sentence ("refuses a work item whose record") | red | red |
| 2 | The titles read from the store ("refuses a work item whose record") | red | red |
| 3 | A record's `batch: none` read through `batchItemOf` ("refuses a work item that holds") | red | red |
| 4 | `chainSet`'s write of a request at a stop ("gives a work item whose chain stops") | red | red |
| 5 | The constructor's write of a request at the daemon's start ("gives a work item whose chain was") | red | red |
| 6 | The batch read for `batchOwedBeforeBuild` ("writes before its round the batch of a work item of") | red | red |
| 7 | The stop written after a creation's refused start ("stops both chains of a hand-over") | red | red |
| 8 | The start the request's turn makes ("starts the work item that rested") | red | red |
| 9 | The stop the request's turn writes ("stops a chain the batch's answer") | red | red |
| 10 | The turn's write of the hold's sentence again ("rests the first work item after") | red | red |
| 11 | The cut set handed to the leave at the start ("keeps the request of a hand-over") | red | red |
| 12 | O8: the loop left at the first refused start | SURVIVED | SURVIVED |
| 13 | O9: the leave at the start put off by 1.5 s | red | red |
| 14 | A record's decision read as a batch through `batchItemOf` ("refuses a work item that holds"), run at the base as a call of its own | red | red |

The base call printed `13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (1347.7s)`, and mutant 14 ran there alone, `red`. The commit call printed `14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (1390.2s)`. So no wiring was red at the base and surviving at the commit, and no case had to come back. O8 survives at both, as G3 found at `265d9390`: it stays a place of #1074, and its lines are in the crafter's scratch folder. O9 stays pinned. The command prints no case name, so this record does not say which case of the three files failed for each mutant.

### H2: the time of each test file of the phase's rows (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, in the form of phase 1's H2. The before runs were at `98d397ca`, in the base clone, with the worktree's `node_modules` linked in. The after runs were at `fb65596f` in the worktree, after the mutation runs. `chain-handover.test.ts` and `chain-handover-cut.test.ts` were not changed: they hold the rows the phase sorts `kept`, and ran as the before and after of those cases.

| File | Load before | Wait | Before, s | Load after | Wait | After, s |
|---|---|---|---|---|---|---|
| `chain-start-stopped.test.ts` | 18.33 | 132 | 63.1 | 36.65 | - | 28.1 |
| `chain-handover.test.ts` | 35.95 | - | 72.5 | 26.50 | - | 35.6 |
| `chain-handover-cut.test.ts` | 29.73 | - | 22.7 | 16.67 | - | 18.3 |
| `request-hold.test.ts` (new) | - | - | - | 13.52 | - | 0.1 |

| Source file | Lines at `98d397ca` | Lines at `fb65596f` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-start.ts` | 593 | 576 |
| `apps/desktop/src/daemon/request-hold.ts` (new) | - | 108 |

The phase cut no daemon case, and `chain-start-stopped.test.ts` changed only by its header comment, so every case of the three daemon files ran before and after. The after runs took half the time or less where the machine was calmer or no slot was waited for, and that spread is the machine's, not the phase's. The phase claims no saving.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `fb65596f` unless the line says otherwise.

- Each file of the phase's rows ran alone before and after (H2), with what each kept case asserts unchanged. Each passed: `chain-start-stopped.test.ts` 18 tests, `chain-handover.test.ts` 19, `chain-handover-cut.test.ts` 10, and `request-hold.test.ts` 11.
- `node apps/desktop/scripts/tests-reading.mjs` over the four paths the phase changed listed 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The run took the 107 files outside `app` with `layers.test.ts` and `reach-guard.test.ts`, 109 files, at a load of 13.52 before and 14.69 after. It exited 1: 108 files passed, and 1 test of 1,076 failed, in `daemon-word-questions.test.ts`, "refuses an `answerQuestions` that leaves", where a list of `inbox` came among the refusals the case reads. The same file then ran alone twice at `fb65596f` and passed 11 tests each time, and once at `98d397ca` in the base clone and passed 11 tests. So the case failed in one run of three at the commit, and this record names it and does not count it as passed in the set run.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-start-stopped.test.ts` passed 18 tests in 126.5 s. It is the one `daemon` file the phase changed, by its header comment. The phase changed no `pty` file.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `fb65596f`'s tree. No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top, exited 0 at `fb65596f`.
- The broad gate was not run. It is the orchestrator's.
