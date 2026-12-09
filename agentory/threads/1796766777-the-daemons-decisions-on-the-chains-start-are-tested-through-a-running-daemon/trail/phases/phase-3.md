# Phase 3: 1796766777-the-daemons-decisions-on-the-chains-start-are-tested-through-a-running-daemon

## What this phase found

The phase started from `28b1be2e`, phase 2's last records commit, with no merge of the base between. The build commit is `0f83be92`. It is the work item's last phase, so it writes `changelog.md`. `frame/plan.md` *Operational impact* names no version's move, so the phase moves none.

**The frame holds for phase 3 (read).** *Scope* items 3, 4, 5 and 6 hold for the phase's rows, A2, A3 and A6 hold, and H1, H2, H3, H4 and H5 are written below. Item 7 is the design's `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). G5's sort holds for every row of the phase. H5 holds: the three modules stand at the paths *Scope* items 1 to 3 give, each deciding what its item states, and `runChain` still reaches the start through the methods H4 names.

### The split

**`apps/desktop/src/daemon/chain-restart.ts` holds the start again's decisions.** Its functions are a choice under the `left to the build` row on names and values:

- `restartsFrom(item, from)` says whether a chain that rests in the state `from` is started again, from its state, whether it rests at the end of its route, and whether its pull request merged.
- `restartStopped(chain, from, why, now)` gives the chain stored where a start again is refused, with the sentence of how it was started (a park, a rest at the end of the route, or the daemon's end) and the daemon's time. It serves `resumeChain` and `resumeCut`, which built the same chain with two sentences.
- `cutStage(chain)` reads the newest stage as cut. `cutEnded(cut, end)` asks the end of its process only where the stage stored a process id. `cutEntry(cut, item, reads)` gives the ledger entry owed, reading the ledger's entries whatever the kind, as `resumeCut` read them, and the daemon's time only where an entry of an ended process is written. `withoutCutPid(chain, cut, bare)` gives the chain whose cut stage keeps no process id. `LEDGER_STAGES` moved with `cutEntry`, the one function that reads it.
- `withoutCutPid` takes `daemon-chain-start.ts#withoutPid` as its argument `bare`, so `withoutPid` keeps its place (H4) and `chain-restart.ts` imports nothing from `daemon-chain-start.ts`, which imports it.

**`ChainStartSubject` keeps the reads, the signals and the writes in their order.** `resumeCut` still reads the store, asks `endCut` (which reads `ps` and signals the group), reads the ledger, writes the entry, reads the store again and writes the chain without the process id, reads the daemon's close and `whyNoRun`, and starts the chain, in that order. `resumeChain` reads the store, then `whyNoRun`, then starts. `resumeChain`, `resumeCuts` and `withoutPid` keep their names, places and signatures, and `daemon.ts` changes by no line: `git diff --stat 28b1be2e 0f83be92 -- apps/desktop/src/daemon/daemon.ts` printed nothing, and no line of `daemon-chain-start.ts` that declares a method or an export changed (executed).

**The cut cases took comments that name where the cut arms' decision is read, and kept their titles.** "commits the change at once where the chain stopped" is an `it.each` whose title names each arm, so it keeps the arm of a failed stage alone and its title as it stood. "commits the change at once where the chain rests before" keeps its loop over the one arm left, so its assertions stand as they were written. Both are choices under the `left to the build` row on titles.

**No citation names a moved unit at its old place.** `node apps/desktop/scripts/citations.mjs` printed "Each citation of a unit names a file that declares it." at `0f83be92` (executed). `LEDGER_STAGES` was not exported before and no other file named it. The header comment of `chain-route-change.test.ts` names `chain-restart.ts` and its test file.

### H1: the sorting record of the phase

#### `apps/desktop/test/chain-route-change.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "commits the change at once where the chain stopped" | cut | `chain-route-change.test.ts` (`daemon`); `chain-restart.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-restart.ts#restartsFrom` | The route's commit calling `resumeChain(id, "rested")`, which reads the stored chain. Read by the arm that stays. | The calls hold a chain stopped, parked or running, which a start again from a rest does not start. What stays is the arm of a failed stage end to end: the commit made at once, the chain left as it was, and no stage started. The arms of a withheld verdict and of a park differed from it by the stored state alone. |
| "commits the change at once where the chain rests before" | cut | `chain-route-change.test.ts` (`daemon`); `chain-restart.test.ts` (`logic`) | `apps/desktop/src/daemon/chain-restart.ts#restartsFrom` | The same call, reading the stored `atEnd`. Read by the arm that stays. | The calls hold a rested chain that rests before the end of its route, and one whose pull request merged. What stays is the arm whose build stands in no commit; the other arm differed by the person's build and not by the decision. |
| "commits a change of the route" | kept | `chain-route-change.test.ts` (`daemon`) | - | The routing text the commit writes. Read by this case. | Its decision is `chain/routing.ts#changedInView`'s, which has its call already (G4), and it reads no decision of the start again. |

#### `apps/desktop/test/chain-judgments.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "stops a parked chain that cannot" | kept | `chain-judgments.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain-restart.ts#restartStopped` | The stop written after the answers, its time from the daemon's clock, and the later start. Read by this case. | Its fact is the stop the daemon writes and the start after it. The stop's sentence and time gained their call. |

#### `apps/desktop/test/chain-handover-cut.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "stops a cut chain whose start" | kept | `chain-handover-cut.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain-restart.ts#restartStopped` | The stop the restart writes after a refusal. Read by this case. | Its fact is the next daemon's stop of a chain its end cut. The sentence gained its call. |
| "leaves the cut chain of an" | kept | `chain-handover-cut.test.ts` (`daemon`) | - | `whyNoRun`'s read before the start, which starts nothing. Read by this case. | Its fact is that the restart starts nothing where `whyNoRun`, which the subject reads, gives a reason. What the cut stage is owed before that read gained its calls (`cutStage`, `cutEnded`, `cutEntry`, `withoutCutPid`). |
| "starts no chain stored stopped by" | kept | `chain-handover-cut.test.ts` (`daemon`) | - | The set of chains the store's load read `running` (`RepositoryStore#cutAtLoad`), which `resumeCuts` iterates. Read by this case. | Which chains a load reads as cut is `repositories.ts#RepositoryStore.cutAtLoad`'s, outside this part. |

### H3: the mutation account

**The decisions (executed).** Each guard of the seven functions of `chain-restart.ts` and three entries of `LEDGER_STAGES` were taken out once:

```
agentic mutate <apps/desktop>/src/daemon/chain-restart.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/chain-restart.test.ts --bail=1" (29 --replace pairs)
agentic mutate: 29 mutants, 29 red, 0 SURVIVED, 0 with no verdict (32.8s)
```

The mutants took out, in `restartsFrom`: the state's test, and each of the three clauses of a rest at the end of the route. In `restartStopped`: the guard of no chain, the sentence of a park and of a rest, the daemon's time, and the rest of the chain. In `cutStage`: each of its three tests, and the newest stage. In `cutEnded`: the guard of no process id, and the answer of the end. In `LEDGER_STAGES`: the entries of the fix pass, the gate and the pull request stage. In `cutEntry`: each of the three tests of an entry the ledger holds, each half of the guard, and each arm of the end time, and the `stopped` field. In `withoutCutPid`: each half of the guard, and the stage found by itself. This covers `chain-restart.test.ts` alone, the one file the mutants ran. The guards no mutant took out are the text of the three sentences, the entries of `LEDGER_STAGES` for the route, the frame, the build, the round, the judgment, the ruling and the inspection, which no case reads one by one, and the fields of the entry `cutEntry` gives, which the case compares whole with `toEqual` (read).

**The wiring, O10 and O11 (executed).** One mutant for each wiring the phase's rows name, with G3's mutant of O10 and a mutant of O11, ran over `chain-route-change.test.ts`, `chain-judgments.test.ts`, `chain-handover-cut.test.ts` and `chain-start.test.ts`, with `--bail=1`. The base run was in a `git clone --no-local` of `28b1be2e` under the crafter's scratch folder, with the worktree's two `node_modules` folders linked in, and `git status` of the clone named only those two links after it. The commit run was in the worktree at `0f83be92`. Each mutant is written in the form that code holds.

| # | Wiring, and the row that names it | At `28b1be2e` | At `0f83be92` |
|---|---|---|---|
| 1 | The stored chain `resumeChain` reads, handed as resting at the end of its route ("commits the change at once where the chain stopped", "where the chain rests before") | red | red |
| 2 | The stop `resumeChain` writes ("stops a parked chain that cannot") | red | red |
| 3 | The daemon's time of that stop ("stops a parked chain that cannot") | red | red |
| 4 | The stop the restart writes after a refusal ("stops a cut chain whose start") | red | red |
| 5 | `whyNoRun`'s read before the restart ("leaves the cut chain of an") | red | red |
| 6 | The set of chains the load read cut, which `resumeCuts` iterates ("starts no chain stored stopped by") | red | red |
| 7 | The ledger's entries handed to the cut stage's entry (A6) | red | red |
| 8 | The ledger's write of the cut stage's entry (A6) | red | red |
| 9 | The store's write of the cut stage with no process id (A6) | red | red |
| 10 | Whether the process was ended, handed to the entry's end time (A6) | red | red |
| 11 | O10: `endCut` returning after `SIGTERM`, with no wait and no `SIGKILL` | red | red |
| 12 | O11: `endCut` returning `true` after `SIGTERM` and leaving the wait and the `SIGKILL` to run on their own | SURVIVED | SURVIVED |

The base call printed `12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (577.2s)`, and the commit call `12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (547.6s)`. So no wiring was red at the base and surviving at the commit, and no case had to come back. O10 stays pinned. The command prints no case name. Mutants 8 and 9 were red within seconds at the base, so one of them, mutant 9, was written again by hand into the base clone and run over `chain-handover-cut.test.ts` and `chain-start.test.ts`: `chain-handover-cut.test.ts` "ends the cut build stage's process that ignores the hangup" failed on its assertion of the stored stages, so the red is the case's and not a failed import (executed). The clone's file was then restored from its HEAD, and `git status` named only the two links.

**O11 is unsettled no longer: no case of the four files pins it.** G3 left it unshown because its mutant changed the value `endCut` gives, which a case read through the ledger entry's end time. Mutant 12 keeps the value: `endCut` still signals the group with `SIGTERM` and still gives `true`, so the entry ends at the daemon's time as before, and only the wait for the group's end, and the `SIGKILL` where it outlives the wait, run after the chain has started again. It survived at the base and at the commit. So the order "the chain starts again only once `endCut` has ended" is a place of #1074's class, and the lines for #1074 are in the crafter's scratch folder.

### H2: the time of each test file of the phase's rows (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, in the form of phase 1's H2. The before runs were at `28b1be2e`, in the base clone, with the worktree's `node_modules` linked in. The after runs were at `0f83be92` in the worktree, after the mutation runs. No run waited for the machine's slots. `chain-judgments.test.ts`, `chain-handover-cut.test.ts` and `chain-start.test.ts` were not changed: they hold the rows the phase sorts `kept` and the cases G3 names for O10 and A6, and ran as the before and after of those cases.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `chain-route-change.test.ts` | 9.35 | 17.9 | 6.69 | 9.3 |
| `chain-judgments.test.ts` | 9.21 | 78.0 | 6.21 | 62.0 |
| `chain-handover-cut.test.ts` | 9.11 | 21.1 | 6.06 | 22.6 |
| `chain-start.test.ts` | 8.15 | 48.0 | 6.56 | 45.0 |
| `chain-restart.test.ts` (new) | - | - | 6.58 | 0.2 |

| Source file | Lines at `28b1be2e` | Lines at `0f83be92` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-start.ts` | 576 | 560 |
| `apps/desktop/src/daemon/chain-restart.ts` (new) | - | 99 |

`chain-route-change.test.ts` went from 9 cases to 7, and took 9.3 s against 17.9 s, at loads of 6 to 9 in both runs. The cut took out two arms that each ran a chain to its rest, and the file's time fell by about half, more than the third the spread of #1020's phase 4 allows between two runs of one tree. It is one run before and one after, so the record states it as that file's measured difference and no more. The unchanged files moved by up to a fifth, inside the spread, and show nothing of the phase.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `0f83be92` unless the line says otherwise.

- Each file of the phase's rows ran alone before and after (H2), with what each kept case asserts unchanged. Each passed: `chain-route-change.test.ts` 9 tests before and 7 after, `chain-judgments.test.ts` 24, `chain-handover-cut.test.ts` 10, `chain-start.test.ts` 19, and `chain-restart.test.ts` 9.
- `node apps/desktop/scripts/tests-reading.mjs` over the four paths the phase changed listed 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The run took the 107 files outside `app` with `layers.test.ts` and `reach-guard.test.ts`, 109 files, at a load of 6.58 before and 10.32 after, and exited 0 with 109 files and 1,072 tests passed. `chain-restart.test.ts`, the four files of the phase's rows, `daemon-word-questions.test.ts`, whose case failed once in phase 2's set run, `citations.test.ts` and `file-sizes.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-route-change.test.ts` passed 7 tests in 29.8 s. It is the one `daemon` file the phase changed. The phase changed no `pty` file.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `0f83be92`'s tree. No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top, exited 0 at `0f83be92`.
- The broad gate was not run. It is the orchestrator's.
