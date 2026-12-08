# Design: the chain's pty cases move to the lightest layer that shows them

## Grounding

The tree as read at `6db14255`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers*, with the first pair of operations of `## Rule changes` in work item (1)'s design (G1) | A behaviour is tested at the lightest layer that can show it, once. A decision made from values is a case of `logic`, and a decision made over a repository is a case of `process` on a world's copy. *Scope* items 2 and 3 stand on it, and the `chosen` row on `process` in `plan.md` *Alternatives considered*. |
| `docs/testing.md` *A case that only reads an input is a call* | Each stage keeps one case end to end for each arm, the input taken and the input refused. A case that holds an arm stays in `pty`, and only its calls move (*Scope* item 2). Each file of the section's `check:` line keeps such cases. |
| `docs/testing.md` *One world per file* and its rule *A chain's case starts from the world of its own stage* | A light file builds its world once and each case takes a copy (*Scope* item 4). A kept case starts from the world of its own stage (*Scope* item 5). |
| `docs/testing.md` *The budget* | A `logic` file's budget is 5 s and a `process` file's 60 s, and no file is split to pass its budget. Each new file stands within its layer's budget (acceptance row 6). |
| `docs/testing.md` *How a run is measured* and *The runs of a work item* | A file alone is measured with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and a run that can hold a `pty` file takes the machine's turn. A phase runs the files it changed and those `node apps/desktop/scripts/tests-reading.mjs <paths>` lists, and `pnpm run typecheck`. H2 and each phase's *Verified by* cell stand on it. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A test file stands along the source file its cases read. A file under `apps/desktop/test` aims at about 500 lines, stands around 800 and passes no 1,000. *Scope* item 3 places each new file. |
| `CLAUDE.md` *Work items across sessions and machines* | A frame may read work that has not merged with `git show origin/<branch>:<path>`, and a build takes that work only by merging the base after its squash merge. Phase 2 stands on it (`plan.md` *Overlap with the release*). |

The policy root has no index: `docs/README.md` does not stand (executed: `ls docs/`). Each policy document was read directly.

**G1. Work item (1)'s frame is this work's ground (read).** Its design, plan and questions were read at `29a5a220`, the head of `origin/test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app` on 2026-12-07 (executed: `git log -1 origin/<branch>`). H3 of its *Data & interfaces* fixes the form of a file's sorting record. G8 of its *Grounding* sorts the slowest files by their titles and calls, and says that a work item that reads a file's bodies writes the record, which stands over G8 where a body overturns a sort. Its `plan.md` *Alternatives considered* cuts #1011 into six work items, and this one is item (2): the chain's `pty` files, sorted and moved, with no source change. Its commit `a20e1b03` records the owner's answer that items (1) and (2) build in release 0.5.0.

**G2. The chain's `pty` files and their times (executed and read).** The files `apps/desktop/test/chain-*.test.ts` whose first line is `// layer: pty` are the fifteen of G9 (executed: `head -1` of each `chain-*.test.ts`). Their cases are each `it(` of those files (executed: `grep -nE` for `it(` and `test(`). Each file's time is the one G1 of work item (1)'s design gives from its whole run at `be1a7b69`. Each case's time is that run's figure as work item (1)'s framer listed it, which lists a case at 300 ms or more, so a case under 300 ms counts as 0 ms here (read).

**G3. A `process` file starts no daemon, and `stageWorld` builds a chain world past `built` with one (read).** `apps/desktop/test/chain-run.ts#stageWorld` returns the world `built` as it stands, and builds `settled`, `gated` and `cleared` by starting a `Daemon` and running its chain once. `docs/testing.md` *The layers* gives a case that starts a `Daemon` to the layer `pty`, and `apps/desktop/test/pty-guard.ts` throws where a `process` file starts a pty. So a moved `process` case reaches its stage's records without `stageWorld` past `built` (*Scope* item 4).

**G4. The stage functions run with no daemon (read).** The functions of `apps/desktop/src/daemon/build-stages.ts`, `stage-records.ts` and `stages-before-build.ts` take a place in a worktree and a standing, the value `apps/desktop/src/daemon/chain/standing.ts#standingOf` returns. `apps/desktop/test/chain-command-run.ts` runs the chain command, which calls those functions, in a case's own process, and `apps/desktop/test/chain-command-stages.test.ts` is a `process` file built on it. `frameMarkOf` and `batchAtFrame` of `stages-before-build.ts` read text and touch no file.

**G5. Where the light cases can stand (executed).** No test file holds the name of `build-stages.ts`, `stage-records.ts`, `stages-before-build.ts` or `chain/standing.ts` (executed: `ls apps/desktop/test`). `apps/desktop/test/pull-request-send.test.ts` is a `pty` file whose case starts a daemon, so it holds no `process` case. At `6db14255` the light files G9 names hold these lines (executed: `wc -l` in `apps/desktop/test`): `chain.test.ts` 806, `pull-request.test.ts` 790, `repositories.test.ts` 632, `chain-orchestrator.test.ts` 508, `inspection-records.test.ts` 361, `worktree-stands.test.ts` 332, `stage-models.test.ts` 305, `machine-turns.test.ts` 267, `chain-answers.test.ts` 264, `gate-checks.test.ts` 262, `inspector-repository.test.ts` 240, `workflow-choice.test.ts` 219, `chain-skeletons.test.ts` 219, `chain-store.test.ts` 183, `accepted-inspectors.test.ts` 99, `gate-outcome.test.ts` 69, `agent-definition.test.ts` 60. Each first line names the layer G9's `Stands in` gives for the cases it takes (executed: `head -1`). `scripts/file-sizes.mjs` holds `GUIDE = 800` and `LIMIT = 1000` (read).

**G6. A stage's whole re-read of the standing is source, and it stays (read).** `apps/desktop/measurements/daemon-git.md` counts 148 and 145 git processes for one whole chain on the fake adapter after issue #377, the worktree read at the chain's start and before each stage. G6 of work item (1)'s design says `chain/standing.ts#standingOf` reads the records, the commits and the paths from git and derives the standing in one function, and its G8 row of `chain-command-stages.test.ts` says each subcommand reads the whole standing again. That time is spent inside `apps/desktop/src`, which this work does not change, so it goes to work item (4)'s split of the standing's reads from its derivation (`plan.md` *Alternatives considered*).

**G7. The time each file is expected to take (executed).** Each figure is the file's G1 time less the G1 times of the cases G9 moves out of `pty` or removes (executed: `awk` over the case times of G2). The cases under 300 ms count as 0 ms, so each expected figure is an upper estimate. A file's world, built once before its cases, stays in the figure. The ratio is the expected figure over the G1 figure, and H2 compares it with the file's time alone after the last phase that changes the file over its time alone before the first phase that does.

| File | G1, s | Out of `pty`, s | Expected, s | Ratio |
|---|---|---|---|---|
| `apps/desktop/test/chain-build.test.ts` | 16.8 | 9.8 | 7.0 | 0.42 |
| `apps/desktop/test/chain-frame.test.ts` | 9.5 | 4.9 | 4.6 | 0.48 |
| `apps/desktop/test/chain-handover-models.test.ts` | 6.8 | 0 | 6.8 | 1.00 |
| `apps/desktop/test/chain-inspection.test.ts` | 116.1 | 80.7 | 35.4 | 0.30 |
| `apps/desktop/test/chain-judgments-route.test.ts` | 27.2 | 12.7 | 14.5 | 0.53 |
| `apps/desktop/test/chain-route-change.test.ts` | 26.3 | 0 | 26.3 | 1.00 |
| `apps/desktop/test/chain-start-stopped.test.ts` | 59.5 | 6.2 | 53.3 | 0.90 |
| `apps/desktop/test/chain-gate.test.ts` | 84.3 | 24.4 | 59.9 | 0.71 |
| `apps/desktop/test/chain-handover.test.ts` | 73.8 | 9.7 | 64.1 | 0.87 |
| `apps/desktop/test/chain-handover-cut.test.ts` | 34.7 | 0 | 34.7 | 1.00 |
| `apps/desktop/test/chain-handover-pane.test.ts` | 21.3 | 0 | 21.3 | 1.00 |
| `apps/desktop/test/chain-judgments.test.ts` | 134.9 | 22.0 | 112.9 | 0.84 |
| `apps/desktop/test/chain-pull-request.test.ts` | 108.9 | 31.4 | 77.5 | 0.71 |
| `apps/desktop/test/chain-start.test.ts` | 95.2 | 40.5 | 54.7 | 0.57 |
| `apps/desktop/test/chain-workflow.test.ts` | 77.6 | 28.0 | 49.6 | 0.64 |
| The fifteen files | 892.9 | 270.4 | 622.5 | 0.70 |

The cases that move take some of their time with them into the light files, each within its layer's budget (acceptance row 6). The seconds a moved case saves are the daemon's start, its fake sessions and its waits, and the cases of `chain-judgments-route.test.ts` that already start no daemon save none: they move for their layer alone.

**G8. #869 and #67 change files of this work (executed).** `plan.md` *Overlap with the release* names the files and the commits read. Phases 1 and 1b hold the files neither changes, phase 1b only the cases of `chain-inspection.test.ts` that phase 1 left in `pty`, and phase 2 the files either changes.

**G9. The sort, case by case (read).** Each file's cases are sorted in the form of H3 of work item (1)'s design. The sort read each case's body through the units it calls and whether it starts a daemon, and opened the body where that left the sort open, as for the case of `chain-gate.test.ts` that runs `lint` and then the broad gate, which G8 of work item (1)'s design gives as a call and whose body asserts the order of two gate stages and their commits. A row `function now` whose `Stands in` reads `removed` is a case that a case of the light file named in its *Grounds* holds already. A row `running system` that names a unit is a case that stays as an arm end to end while its calls of that unit move. Each unit is cited as `path#unit` under `apps/desktop/src/daemon/`. Each phase reads the bodies again at its own head, and its record (H1) stands over this sort where a body overturns a row.

`apps/desktop/test/chain-build.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a fresh crafter session for each phase in | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| counts each call a build stage's rule refused on | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits nothing where Owlery refuses what a build left | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call with no daemon already; it moves whole to `build-stages.test.ts`. |
| fails a phase whose build left a change outside | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| closes a phase whose code an earlier stage of | function now | process | `apps/desktop/src/daemon/build-stages.ts#buildStage` | A call pins its fact; it moves to `build-stages.test.ts`. |
| reads the commit of the person's change of the | function now | process | `apps/desktop/src/daemon/build-stages.ts#buildStage` | A call pins its fact; it moves to `build-stages.test.ts`. |
| rests `unplanned` and runs no stage where the routing | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| reads the newest building stage's end from the subjects | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call with no daemon already; it moves whole to `build-stages.test.ts`. |
| names in a fix pass's prompt each heavy command's | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call with no daemon already; it moves whole to `build-stages.test.ts`. |
| runs the command of `Tests reading paths` once in | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call with no daemon already; it moves whole to `build-stages.test.ts`. |
| starts no crafter's session where the daemon closes while | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |

`apps/desktop/test/chain-frame.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| goes on from the orchestrator's judgment of a route | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| writes under a workflow of the skeleton inspection-alone the | function now | logic | `apps/desktop/src/daemon/stages-before-build.ts#batchAtFrame` | A call pins its fact; it moves to `frame-batch.test.ts`. |
| runs a framer session in the worktree, commits the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits nothing where the design ends with no framer's | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits with the frame of a work item made | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | A call pins its fact; it moves to `stages-before-build.test.ts`. |
| refuses the frame of a work item whose judged | function now | logic | `apps/desktop/src/daemon/stages-before-build.ts#batchAtFrame` | A call pins its fact; it moves to `frame-batch.test.ts`. |
| starts no framer where the worktree holds a change | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| names in the frame stage's prompt the other work | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#frameStage` | A call pins its fact; it moves to `stages-before-build.test.ts`. |
| refuses, with nothing committed, a frame whose mark names | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| reads the framer's mark as the pull request check | function now | logic | `apps/desktop/src/daemon/stages-before-build.ts#frameMarkOf` | A call with no daemon already; it moves whole to `frame-batch.test.ts`. |
| reads the foot of a design as the pull | function now | logic | `apps/desktop/src/daemon/stages-before-build.ts#frameMarkOf` | A call with no daemon already; it moves whole to `frame-batch.test.ts`. |
| commits a reframe after a round only where the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| gives the reframe its prompt for the fold, and | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#reframeStage` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| owes round 1 and runs no framer where the | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |

`apps/desktop/test/chain-handover-models.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| applies with no question a choice inside a stage's | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| takes the applied models out of the `Models` row | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-inspection.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops the chain where the inspector withholds: the inspection | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| writes no verdict where the inspecting session built the | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| writes no verdict of an answer it cannot take | running system | pty | `apps/desktop/src/daemon/inspection-records.ts#inspectionText` | It stays as an arm end to end; its calls move to `inspection-records.test.ts`. |
| writes no verdict where the daemon cannot name who | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| writes no verdict where the tree moved under the | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| refuses an inspector's write by the inspector's grant and | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| has the question of an undecided verdict ruled on | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| leaves the step the orchestrator rules on an inspector's | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| counts the undecided verdicts alone toward the ceiling of | function now | logic | `apps/desktop/src/daemon/chain/step.ts#inspectionBefore` | A call pins its fact; it moves to `chain.test.ts`. |
| counts no verdict but one a commit holds, and | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| rules on the first two undecided verdicts of an | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| fails the stage of an inspector that answers `undecided` | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| runs the ruling on the newest verdict's question at | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| runs the ruling on the verdict's question before another | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| runs the round and the gate before the ruling | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| names no session a verdict block cannot name, and | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| names as the builders of a work item whose | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| names a fix pass's session that a commit written | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| names no session of another work item whose fix | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | A call pins its fact; it moves to `stage-records.test.ts`. |
| stops where the reader refuses a line of the | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| reads a chain an earlier build stored as reviewed | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| reads a chain an earlier build of this release | function now | logic | `apps/desktop/src/daemon/repositories.ts#RepositoryStore` | The store's load decides the read, and the case moves to `repositories.test.ts`. *Removes* states each value the `pty` case asserted and the case that holds it. |
| sends the inspection its stages committed once the chain | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| hands the inspector that follows a lapsed inspection the | function now | process | `apps/desktop/src/daemon/stage-records.ts#inspectionStage` | A call pins its fact; it moves to `stage-records.test.ts`. |
| hands the inspector the whole branch since its base | function now | process | `apps/desktop/src/daemon/stage-records.ts#inspectionStage` | A call pins its fact; it moves to `stage-records.test.ts`. |
| runs the gate and the inspection after a last | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| stops at a withheld verdict that leaves the owed | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| writes no cleared verdict that leaves a finding owed | function now | logic | `apps/desktop/src/daemon/inspection-records.ts#inspectionText` | A call pins its fact; it moves to `inspection-records.test.ts`. |

`apps/desktop/test/chain-judgments-route.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| leaves the person's look as a step `left` in | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| builds the step of a judgment of direct on | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| is written into the routing and committed with the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| writes the route question of the batch into the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| writes under the skeleton inspection-alone the route question of | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| asks the judgment for the models, and keeps each | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| keeps the model a `Models` row already names for | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| lists in the judgment's prompt the earlier work items | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| tells the judgment's prompt whether the commits from the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| gives the judgment's prompt the order's reading of the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| reads a branch whose commits outside the directory set | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| is refused, with nothing written, where the worktree's head | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| is refused, with the routing as the person left | function now | process | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call with no daemon already; it moves whole to `stages-before-build.test.ts`. |
| runs the judgment of the route first on a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| runs round 1 after the judgment of the whole | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| runs the review rounds after the judgment of the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| leaves the person's look as a step after the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| rests once the orchestrator judged a branch that holds | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |

`apps/desktop/test/chain-route-change.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits nothing during the round the change was sent | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits nothing in a turn past its read of | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits a change of the route that takes out | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| commits the change at once where the chain rests at | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts the chain again after the change at no | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| says why the chain did not start again after | function now | logic | `apps/desktop/src/daemon/chain/says.ts#notRestartedSays` | A call with no daemon already; it moves whole to `chain-store.test.ts`. |
| commits the change at once where the chain stopped | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| commits the change at once where the chain rests before | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-start-stopped.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops its one chain where a round's session fails | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops its one chain where a client stops a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain where a round's session reaches its | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain where a round's answer holds no | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| refuses a work item it does not list, an | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a second start while the chain runs, and | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts the chain of a work item whose one | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| refuses a work item with no branch yet, with | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a worktree that is not on the work | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | A call pins its fact; it moves to `worktree-stands.test.ts`. |
| refuses a worktree that holds a tracked file with | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | A call pins its fact; it moves to `worktree-stands.test.ts`. |
| refuses a worktree with no records root, and one | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a worktree whose records stand in the earlier | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a work item with no base commit, and | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| refuses a work item whose branch left its base | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| refuses a work item whose branch merged another work | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| refuses where the adapter does not declare both features | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a work item whose record holds an open | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a work item that holds its batch while | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives a work item whose chain stops before its | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives a work item whose chain was stored stopped | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes before its round the batch of a work item of | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes before its round the batch of a work item that | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes before a phase's build the batch of a | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the repository's command once the rounds settle and | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain where the command exits with another | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| ends the command at a client's stopGate: the shell | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| says in the gate's sentence, while its command runs | function now | logic | `apps/desktop/src/daemon/gate-outcome.ts#gateOutcome` | A call pins its fact; it moves to `gate-outcome.test.ts`. |
| runs one broad gate at a time across repositories | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| runs a broad gate that failed while the machine | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain as before where the gate failed | after a split | pty | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Decided inside this unit between awaits, so it waits on work item (4). |
| ends the ask of a gate that waits and | after a split | pty | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Decided inside this unit between awaits, so it waits on work item (4). |
| ends the command at its time limit, and records | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| keeps what first stopped a command as what ended | after a split | pty | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes no record where the tree moved under a | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordGate` | A call pins its fact; it moves to `stage-records.test.ts`. |
| refuses a start where the worktree's config.json names no | function now | process | `apps/desktop/src/daemon/gate-checks.ts#checkCommandOf` | A call pins its fact; it moves to `gate-checks.test.ts`. |
| starts no command where the key lost its command | after a split | pty | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts no command where the head moved, or a | after a split | pty | `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate` | Decided inside this unit between awaits, so it waits on work item (4). |
| counts no run but its own, and keeps what | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| gives the command `OWLERY_GATE_NOTES`, a file that does not | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordGate` | A call pins its fact; it moves to `stage-records.test.ts`. |
| says which signal ended a command that no stop | function now | removed | `apps/desktop/src/daemon/gate-outcome.ts#gateOutcome` | A case of `gate-outcome.test.ts` pins it, and a kept case holds the arm. |
| keeps the last characters of a longer output, as | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops where the reader refuses a line of the | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| ends a running command where the daemon closes: the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| ends a running command where the work item is | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| runs `lint` and then the broad gate as two | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain with a sentence that names `lint` | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |

`apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the frame, the build of its one phase, the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| runs the frame, the build of its one phase and | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |
| runs the judgment of a route left to the | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| queues the first stage with its place on the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| names the framer and the crafter in its routing | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| rests the first work item after its frame while | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops both chains of a hand-over of two issues | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts a parked chain once where the request is | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts the work item that rested on the hold | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops a chain the batch's answer cannot start, with | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| commits the orchestrator's choice easiest to undo with its | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| fails the ruling where the orchestrator answers a park | function now | logic | `apps/desktop/src/daemon/chain/judgments.ts#rulingsOf` | A call pins its fact; it moves to `chain-orchestrator.test.ts`. |
| leaves each action a build's answer prepares as a | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call pins its fact; it moves to `build-stages.test.ts`. |
| marks an edit of an ignored `.env` file a | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call pins its fact; it moves to `build-stages.test.ts`. |
| marks an edit of an ignored `.env` file by | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| marks once the edit of an ignored `.env` file | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops the chain of the hand-over whose build fails | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits a fold of the kind `fold`, runs the | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| commits a fold of no finding and runs the | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| asks no second fold for the round where a | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-handover-cut.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| ends the cut build stage's process that ignores the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| sends KILL to the cut stage's process group where | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| signals nothing where ps names a start of the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| signals no process and writes no entry for a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| leaves the cut chain of an archived work item | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts no chain stored stopped by a stage that | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| keeps the request of a hand-over cut while it | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops a cut chain whose start the next daemon | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts a chain cut during a fix pass again | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| asks no second judgment of convergence of a chain | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-handover-pane.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps the chain running with its sentence while a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts no stage of a hand-over while its worktree's | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| says the session's sentence, not the setup's, where a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| says the session's sentence once a session starts working | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| ends the wait when the daemon closes, which leaves | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| ends at the daemon's close a wait that a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts the next stage at once when a headless | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| says the session's sentence once a headless session of | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |

`apps/desktop/test/chain-judgments.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is not written where its target is another than | running system | pty | `apps/desktop/src/daemon/chain/answers.ts#roundRecordOf` | It stays as an arm end to end; its calls move to `chain-answers.test.ts`. |
| is not written in a verifying round that names | function now | logic | `apps/desktop/src/daemon/chain/answers.ts#roundRecordOf` | A call with no daemon already; it moves whole to `chain-answers.test.ts`. |
| is not written where the first round's record names | function now | logic | `apps/desktop/src/daemon/chain/answers.ts#roundRecordOf` | A call with no daemon already; it moves whole to `chain-answers.test.ts`. |
| is not written where the worktree's head moved during | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordRound` | A call pins its fact; it moves to `build-stages.test.ts`. |
| commits nothing where the crafter edited the proofer's block | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | A call pins its fact; it moves to `build-stages.test.ts`. |
| commits nothing where a fixed names a commit that | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | A call pins its fact; it moves to `build-stages.test.ts`. |
| holds the pass to the record as the commit | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | A call pins its fact; it moves to `build-stages.test.ts`. |
| commits nothing where the crafter removed the round record | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | A call pins its fact; it moves to `build-stages.test.ts`. |
| commits nothing where the crafter amended the commit that | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | A call pins its fact; it moves to `build-stages.test.ts`. |
| commits nothing where the crafter left a change no | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | A call pins its fact; it moves to `build-stages.test.ts`. |
| stops the chain where the crafter left a finding | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain where a second fix pass on | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| asks the orchestrator before the second fix pass and | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| follows the orchestrator's no with its settlement of the | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| fails the settlement whose answer the reader refuses, with | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| asks the orchestrator again before each later fix pass | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| settles the round at the ceiling with every value | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| has a crafter's two questions ruled on once the | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| has a build's question ruled on where its stage | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| goes on after a ruling during the build that | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| has a proofer's question ruled on before the fix | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| fails the stage whose asks block the reader refuses | running system | pty | `apps/desktop/src/daemon/chain/answers.ts#asksOf` | It stays as an arm end to end; its calls move to `chain-answers.test.ts`. |
| stops a parked chain that cannot go on once | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| takes in a decision the person reversed: a start | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| keeps each call a role's rule refused with its | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stands only once the head's round record closes what | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call with no daemon already; it moves whole to `chain-standing.test.ts`. |
| counts the chains of the last round's open findings | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call with no daemon already; it moves whole to `chain-standing.test.ts`. |
| owes the newest `undecided` verdict its ruling where the | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call with no daemon already; it moves whole to `chain-standing.test.ts`. |
| is taken out of the record of decisions with | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stays in the record where it is the ruling | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| is taken out of the record likewise where it | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| asks the judgment at a chain's second finding and | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts no orchestrator session where the settled round leaves | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives the fix pass after a settlement no line | function now | process | `apps/desktop/src/daemon/build-stages.ts#fixPassStage` | A call pins its fact; it moves to `build-stages.test.ts`. |
| settles the round at the next start without asking | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pushes the head the stage checked, by its id | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| follows the base round 1's record names, whatever base | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| pushes the cleared branch to its remote and opens | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| writes the back of the inspection below the inspection | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| updates the open pull request of a branch cleared | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| stores the checks its read of the pull request | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| runs no stage and calls no gh where the | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| opens no pull request and pushes nothing where the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| pushes nothing more and calls gh no more where | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops the chain where the stage fails, with a | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the chain where gh fails at the list | function now | process | `apps/desktop/src/daemon/pull-request-send.ts#followCleared` | A call pins its fact; it moves to `pull-request-send-head.test.ts`. |
| stops the chain where the push fails, with a | function now | process | `apps/desktop/src/daemon/pull-request-send.ts#sendHead` | A call pins its fact; it moves to `pull-request-send-head.test.ts`. |
| stops the chain where gh lists what the stage | function now | process | `apps/desktop/src/daemon/pull-request-send.ts#followCleared` | A call pins its fact; it moves to `pull-request-send-head.test.ts`. |
| stops the chain where an answer of gh does | function now | process | `apps/desktop/src/daemon/pull-request-send.ts#followCleared` | A call with no daemon already; it moves whole to `pull-request-send-head.test.ts`. |
| stops the chain where gh never ends, with a | function now | removed | `apps/desktop/src/daemon/github.ts#openPullRequests` | A case of `pull-request.test.ts` pins it, and a kept case holds the arm. |
| stops the stage, pushes nothing and calls no gh | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| pushes nothing and calls no gh where a commit | function now | process | `apps/desktop/src/daemon/pull-request-send.ts#sendHead` | A call pins its fact; it moves to `pull-request-send-head.test.ts`. |
| merges, with no client connected, the cleared pull request | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| holds the merge the person delegated while the work | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| opens the pull request of a chain whose settlement | function now | process | `apps/desktop/src/daemon/github.ts#pullRequestBody` | A call pins its fact; it moves to `pull-request.test.ts`. |
| opens the pull request of a chain whose inspector's | function now | process | `apps/desktop/src/daemon/github.ts#pullRequestBody` | A call pins its fact; it moves to `pull-request.test.ts`. |
| makes no merge where git cannot name the base | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| says on the pull request why Owlery holds the | function now | process | `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed` | A call pins its fact; it moves to `pull-request.test.ts`. |
| merges nothing from the person's change away from the | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| commits nothing of a change stored before its pull | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts no chain again where the watch stores the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| makes no merge where a commit on the branch | after a split | pty | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject` | Decided inside this unit between awaits, so it waits on work item (4). |
| sends no merge while the person's change of the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| sends no merge from a read of the watch | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| holds the merge the person chose in the form | function now | process | `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed` | A call pins its fact; it moves to `pull-request.test.ts`. |
| finds gh on the PATH of the broad gate's | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |

`apps/desktop/test/chain-start.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs two rounds, one fix pass, the broad gate | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| rests at the step `reviewed` under a routing whose | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |
| stops before a stage where the committed `Models` row | function now | logic | `apps/desktop/src/daemon/stage-models.ts#stageModelsOf` | A call pins its fact; it moves to `stage-models.test.ts`. |
| reads the branch again once the chain rests, and | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts the sessions that wait for the machine in | function now | logic | `apps/desktop/src/daemon/machine-turns.ts#MachineTurns` | A call pins its fact; it moves to `machine-turns.test.ts`. |
| waits as a chain's first stage again where the | function now | logic | `apps/desktop/src/daemon/machine-turns.ts#MachineTurns` | A call pins its fact; it moves to `machine-turns.test.ts`. |
| goes on with no client connected: the chain is | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| ends each stage's process before the next stage starts | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| lists a stage's session with its prompt and no | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits no person's word by itself while the chain | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts no stage where the worktree left the work | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | A call pins its fact; it moves to `worktree-stands.test.ts`. |
| reads round 1 against the commit the branch was cut at where the work | function now | process | `apps/desktop/src/daemon/chain/standing.ts#baseOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| reads round 1 against the commit the branch was cut at where the round | function now | process | `apps/desktop/src/daemon/chain/standing.ts#baseOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| starts only once a commit of a person's word | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| sends every client the lists that carry the chain | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| reads where the worktree stands with one git process | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | A call pins its fact; it moves to `worktree-stands.test.ts`. |
| starts only once a rename of the branch that | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| starts no stage in a work item that was | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops where the directory a first start would make | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#declaredDirectory` | A call pins its fact; it moves to `stages-before-build.test.ts`. |
| starts with a fix pass where the records hold | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |
| starts with a verifying round where the records hold | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |
| reads a round record as the branch's head holds | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | A call pins its fact; it moves to `chain-standing.test.ts`. |
| runs the gate and the inspection, and no round | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |
| starts a chain stored running again at the daemon's | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| parks a running chain where the record holds an | function now | logic | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | A call pins its fact; it moves to `chain.test.ts`. |
| keeps the newest stages of a chain, as many | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-workflow.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| launches each stage of the workflow the routing's row | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops before a stage, with no session started and | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#workflowChoiceAt` | A call pins its fact; it moves to `workflow-choice.test.ts`. |
| starts while a registered repository's commits hold a workflow | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| follows a commit between two stages that changes the workflow's file | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| launches a stage whose agent is a definition of | function now | process | `apps/desktop/src/daemon/workflow-choice.ts#workItemWorkflow` | A call pins its fact; it moves to `workflow-choice.test.ts`. |
| refuses the work item whose workflow's definition holds a | function now | logic | `apps/desktop/src/daemon/agent-definition.ts#definitionOf` | A call pins its fact; it moves to `agent-definition.test.ts`. |
| reads the choice and the workflow's file again at | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives the judgment of a route left to the orchestrator the stages' | function now | logic | `apps/desktop/src/daemon/chain/judgments.ts#routePrompt` | A call pins its fact; it moves to `chain-orchestrator.test.ts`. |
| runs the frame, the build of each phase, the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops before any session starts, with the skeleton's sentence | function now | logic | `apps/desktop/src/daemon/chain/skeletons.ts#skeletonOf` | A call pins its fact; it moves to `chain-skeletons.test.ts`. |
| offers the judgment of a route left to the | function now | logic | `apps/desktop/src/daemon/chain/judgments.ts#routePrompt` | A call pins its fact; it moves to `chain-orchestrator.test.ts`. |
| writes a judgment of the inspection alone into the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | A call pins its fact; it moves to `stages-before-build.test.ts`. |
| writes where nobody chose a route, at the chain's | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#routeStage` | A call pins its fact; it moves to `stages-before-build.test.ts`. |
| follows a commit between two stages that changes the workflow's skeleton | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| starts a chain the daemon's end cut again from | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| runs at once two work items of one repository | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| launches the inspection of a work item whose workflow | function now | process | `apps/desktop/src/daemon/inspector-repository.ts#inspectorNamed` | A call pins its fact; it moves to `inspector-repository.test.ts`. |
| starts while a registered repository's commits hold an inspector | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| stops the broad gate's step and the inspection's, naming | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops each step of a work item whose module | function now | process | `apps/desktop/src/daemon/accepted-inspectors.ts#acceptedInspectors` | A call pins its fact; it moves to `accepted-inspectors.test.ts`. |
| stops the step `cleared` before the pull request opens | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| stops the first step of a work item that | function now | process | `apps/desktop/src/daemon/accepted-inspectors.ts#acceptedRefusal` | A call pins its fact; it moves to `accepted-inspectors.test.ts`. |
| keeps what an inspection was launched with while a | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives the judgment of a route left to the orchestrator the inspection's | function now | logic | `apps/desktop/src/daemon/chain/judgments.ts#routePrompt` | A call pins its fact; it moves to `chain-orchestrator.test.ts`. |

## Scope

In:

1. **Each case of the fifteen files of G9 is sorted by its body, and each file's sorting record is written (H1).** The sort is one of `function now`, `after a split` and `running system`, as G8 of work item (1)'s design defines them. G9 is the frame's sort, and the phase that reads a file writes the record that stands over it.
2. **Each `function now` case moves once, to the lightest layer that shows it, as a case that calls the unit directly.** A decision made from values goes to `logic`, and a decision made over a repository goes to `process` on a world's copy (G1's rule). The `pty` case goes only where the light case asserts the same fact and the `pty` case asserts nothing more. Where it asserts more, such as an arm of the stage end to end, it stays, and its row says what of the running system it holds. A `function now` case that a light case already holds goes with no new case, and its row names that case's file. The cases sorted `after a split` and `running system` stay in their files, and the rows `after a split` are what work item (4) takes.
3. **Each moved case stands in the test file of the source module whose unit it calls.** Where that module has no test file of the case's layer, the case stands in one of these new files, each along its module (`docs/architecture.md` *Overall layout*):
   - `apps/desktop/test/build-stages.test.ts`, of the layer `process`, for `apps/desktop/src/daemon/build-stages.ts`.
   - `apps/desktop/test/stage-records.test.ts`, of the layer `process`, for `apps/desktop/src/daemon/stage-records.ts`.
   - `apps/desktop/test/stages-before-build.test.ts`, of the layer `process`, for the units of `apps/desktop/src/daemon/stages-before-build.ts` that read a repository.
   - `apps/desktop/test/frame-batch.test.ts`, of the layer `logic`, for `frameMarkOf` and `batchAtFrame` of the same module, which read text alone (G4).
   - `apps/desktop/test/chain-standing.test.ts`, of the layer `process`, for `apps/desktop/src/daemon/chain/standing.ts`.
   - `apps/desktop/test/pull-request-send-head.test.ts`, of the layer `process`, for `apps/desktop/src/daemon/pull-request-send.ts`, whose file `pull-request-send.test.ts` is of the layer `pty` (G5).
4. **A light file starts no daemon, builds its world once and gives each case a copy (G3).** A `process` case reaches the records of its stage by the chain command in its own process (`apps/desktop/test/chain-command-run.ts`), or by committing the records it reads with the builders of `apps/desktop/test/chain-roles.ts`, and never by `stageWorld` past `built`.
5. **Each case that stays in `pty` starts from the world of its own stage.** Where a kept case runs stages its fact does not need, it takes a world built at its stage: the world `stageWorld` builds there, or, where that world lacks what the case's fact needs, a world its file builds with the builders of `apps/desktop/test/chain-roles.ts` (`plan.md` *Judgments of the run*, the row of 2026-12-08 on the kept cases of `chain-workflow.test.ts`). Its row's *Grounds* says which world it takes. This is the part of the files' time that is not the daemon's own and that test placement holds.
6. **Each phase measures the files it changed, alone, before and after (H2).** G7 gives the figure each file is expected to reach.

Out:

- **Any change to `apps/desktop/src`.** Work item (1)'s cut keeps this item to tests, and the splits that would let more cases move are work item (4)'s, in the next release.
- **A stage's whole re-read of the standing from git** (G6). It is source, and it goes to work item (4).
- **The `pty` files of the daemon, `pull-request-send.test.ts` among them, and the files of the layers `process` and `app`.** They are work items (3) and (5) of the cut.
- **A whole run of the suite after the work.** It is work item (6)'s measured run, and H2 gives that item the files' times alone.
- **A rule of `docs/testing.md`.** The rule this work applies is work item (1)'s (`## Rule changes`).

## What the daemon could do beyond the issue

- The daemon reads each file's time from every broad gate's run on the machine. It could keep those times by file and show a file whose time grew past its last run, with the commit that grew it, so a file's time is read against what it checks at each run and not once a release.
- The daemon commits each phase record. It could gather the rows sorted `after a split` from every sorting record into one list for the framer of work item (4), each with its tangle, so that work starts from the cases that wait on it.
- The daemon sees each test file a phase adds or grows. It could say, at the phase's commit, which new case of a `pty` file calls a stage function and starts a daemon for it, which is the case this work moves.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. Every case sorted | Given a chain `pty` file at a phase's head, when the phase closes, then the records of the phases that read it hold one row for each case of the file (H1), each with one of the three sorts and a `Stands in`. | The proofer reads each record against the file's cases at the phase's commit. |
| 2. A moved case holds its fact | Given a case moved to a light file, then the light case asserts each value the `pty` case asserted for that fact, and fails where the unit's answer changes. | The light file runs green alone; the round reads each removed `pty` case against the light case its row names. |
| 3. A light case starts no daemon | Given a moved case, when its file runs, then no `Daemon`, pane or pty starts, and a `logic` case starts no process. | The layer's guards throw otherwise (`docs/testing.md` *The layers*), in each light file's run. |
| 4. Each stage keeps its arms | Given a stage whose cases moved, then its `pty` file keeps one case end to end for the input taken and one for the input refused. | The rows `running system` of the stage's file, and that file's run. |
| 5. No source change | Given the branch at each phase's commit, then `git diff --stat <base> -- apps/desktop/src` prints nothing, `<base>` being the commit the branch was cut at merged with the base taken since. | The command, in each phase's record. |
| 6. Each light file within its budget | Given a light file the work adds or grows, when it runs alone, then it takes no more than its layer's budget: 5 s for `logic` and 60 s for `process`. | `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` (H2). |
| 7. Each file within its size | Given a test file the work adds or grows, then it holds no more than 1,000 lines, and each file past 800 that grew is judged to hold one subject. | `node scripts/file-sizes.mjs` through the broad gate, and `node scripts/file-sizes-notice.mjs --grew <base>` that each proofer judges. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **Each chain `pty` file's sorting record**, in the form H3 of work item (1)'s design fixes, in the record of the phase that read the file, `trail/phases/phase-N.md` under `## What this phase found`: one table headed by the file's path in backticks, with the columns `Case`, `Sort`, `Stands in`, `Function or tangle` and `Grounds` in that order. A moved case's *Grounds* names the light file it stands in. A row that departs from G9 says so in its *Grounds*. Where a later phase moves cases of a file an earlier phase sorted, its record holds a row for each case it moves, and that row stands over the earlier phase's row for the same case. | The framer of work item (4), which takes the rows `after a split`; work item (6), which measures; each round's proofer and the inspector. |
| H2 | **Each file's time alone, before and after**, in the same record under the same heading: one table with the columns `File`, `Before, s`, `After, s`, `Ratio` and `Expected ratio` in that order. It holds each chain `pty` file the phase changed and each light file it added or grew, with `-` for a time a file did not have. `Before` is read at the phase's base and `After` at its last commit, each with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and each time is the reporter's line of that run. Below the table, the commits, and the 1-minute load (`sysctl -n vm.loadavg`) before and after each run. `Expected ratio` is G7's. | Work item (6), whose measured run reads the files against these times; each round's proofer and the inspector; the owner. |

## Rule changes

- nothing
  why: The work applies the rule the first pair of operations of `## Rule changes` in work item (1)'s design adds to `docs/testing.md` *The layers*, and the rule *A case that only reads an input is a call*. Each file the `check:` line of that section names keeps its cases end to end for each arm.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| A `pty` case whose read of the store's file light cases hold, and whose start a kept `pty` case holds | `apps/desktop/test/chain-inspection.test.ts#"reads a chain an earlier build of this release stored as sealed"` | The read: `apps/desktop/test/repositories.test.ts` loads a file whose work item holds a chain stored `sealed` with `repositories.ts#RepositoryStore`, and reads every repository and work item of the file, and that chain as none. Phase 2 gives that case the work item's pull request beside the chain, read as stored (`plan.md` *Phases*). `apps/desktop/test/chain-store.test.ts` reads that chain as none with `chain/store.ts#chainRead`. The start: `apps/desktop/test/pull-request.test.ts` holds that an open pull request pushed at the head owes nothing (`chain/pull-request.ts#pullRequestOwed`). The case of `apps/desktop/test/chain-pull-request.test.ts` that runs no stage and calls no gh where the stored pull request was pushed at the branch's head stays in `pty` (G9), and holds that start end to end. At that step the start reads the stored pull request, the routing's destination and the head, and no stored chain (`daemon-pull-request.ts#PullRequestSubject.runPullRequest`, read). A chain read as none and a chain that rests therefore reach the same decision there. |
| A `pty` case whose fact `pull-request.test.ts` holds | `apps/desktop/test/chain-pull-request.test.ts#"stops the chain where gh never ends"` | `apps/desktop/test/pull-request.test.ts` holds a call of `gh` ended at its time limit, with its sentence. |
| A `pty` case whose fact `gate-outcome.test.ts` holds | `apps/desktop/test/chain-gate.test.ts#"says which signal ended a command"` | `apps/desktop/test/gate-outcome.test.ts` and `apps/desktop/test/gate.test.ts` hold the signal's sentence, and the gate's failed arm stays in its case of `chain-gate.test.ts`. |
| The `pty` form of each case G9 moves | `apps/desktop/test/chain-build.test.ts`, `chain-frame.test.ts`, `chain-inspection.test.ts`, `chain-judgments-route.test.ts`, `chain-route-change.test.ts`, `chain-start-stopped.test.ts`, `chain-gate.test.ts`, `chain-handover.test.ts`, `chain-judgments.test.ts`, `chain-pull-request.test.ts`, `chain-start.test.ts` and `chain-workflow.test.ts`, each under `apps/desktop/test/` | The light file the row of H1 names. Each removal is confirmed against that row. |

Framed 2026-12-07 by framer, before the build.
