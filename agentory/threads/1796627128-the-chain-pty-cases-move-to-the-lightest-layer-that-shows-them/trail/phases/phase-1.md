# Phase 1: 1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them

## What this phase found

The phase moved the cases of seven `pty` files whose fact a function decides into five light files and one existing one, and starts no daemon, pane, pty or Electron for any of them. The new files are `frame-batch.test.ts` (`logic`), and `stages-before-build.test.ts`, `build-stages.test.ts`, `chain-standing.test.ts` and `stage-records.test.ts` (`process`), each under `apps/desktop/test/` and each named for the source module whose units its cases call, as `frame/design.md` *Scope* item 3 asks. One case moved into `chain-store.test.ts`. No file under `apps/desktop/src` changed (executed: `git diff --stat 96df546f -- apps/desktop/src` printed nothing).

The `process` cases that need a gated work item build it on the chain command's world (`chain-command-run.ts#commandWorld`, built once per file through `worlds.ts#world`) and commit the records with `chain-roles.ts#commitInspection` or by hand. A world past `built` from `chain-run.ts#stageWorld` starts a daemon, so no light file uses one (read: `frame/design.md` G4).

### H1. The sort, case by case

Each table gives the sort the build took. A row that differs from `frame/design.md` G9 says so in its Grounds cell, with the document or line it was judged against; this is the record `frame/plan.md` *Alternatives considered* leaves to the build for a case whose body overturns its row.

`apps/desktop/test/chain-build.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a fresh crafter session for each phase in | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| counts each call a build stage's rule refused on | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits nothing where Owlery refuses what a build left | function now | process | `apps/desktop/src/daemon/build-stages.ts#recordBuild` | A call with no daemon already; moved whole to `build-stages.test.ts`. |
| fails a phase whose build left a change outside | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| closes a phase whose code an earlier stage of | function now | process | `apps/desktop/src/daemon/build-stages.ts#buildStage`, `#recordBuild` | Rewritten as calls of the two on a copy of a world built once with no daemon, in `build-stages.test.ts`. |
| reads the commit of the person's change of the | function now | process | `apps/desktop/src/daemon/build-stages.ts#buildStage`, `#recordBuild` | Rewritten as calls of the two, with the commit `daemon-route.ts#RouteSubject.commitRouteChange` makes written by the case, in `build-stages.test.ts`. |
| rests `unplanned` and runs no stage where the routing | function now | process, one arm pty | `apps/desktop/src/daemon/chain/standing.ts#standingOf`, `chain/step.ts#stepOwed` | Split. The plan that does not read, the build with no plan and the round record that ends the plan's read move to `chain-standing.test.ts` as calls; the rest `rested` with `unplannedSays` and no stage started is the daemon's effect and stays in `chain-build.test.ts`. |
| reads the newest building stage's end from the subjects | function now | process | `apps/desktop/src/daemon/build-stages.ts#runsSince` | Moved whole to `build-stages.test.ts`; the unit its body calls is `runsSince`, where G9 names `recordBuild`. |
| names in a fix pass's prompt each heavy command's | function now | process | `apps/desktop/src/daemon/build-stages.ts#fixPassStage` | Moved whole to `build-stages.test.ts`; the unit its body calls is `fixPassStage`, where G9 names `recordBuild`. |
| runs the command of `Tests reading paths` once in | function now | process | `apps/desktop/src/daemon/build-stages.ts#buildStage` | Moved whole to `build-stages.test.ts`; the unit its body calls is `buildStage` with `gate.ts#runListing`, where G9 names `recordBuild`. |
| starts no crafter's session where the daemon closes while | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |

`apps/desktop/test/chain-frame.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| goes on from the orchestrator's judgment of a route | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| writes under a workflow of the skeleton inspection-alone the | function now | logic | `apps/desktop/src/daemon/stages-before-build.ts#batchAtFrame` | Rewritten as a call in `frame-batch.test.ts`, with a second arm that the Owl Chain's skeleton offers more than the one route. |
| runs a framer session in the worktree, commits the | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits nothing where the design ends with no framer's | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| commits with the frame of a work item made | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | Rewritten as a call on a repository of its own in `stages-before-build.test.ts`. |
| refuses the frame of a work item whose judged | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | Departure from G9: `recordFrame` calls `chain/routing.ts#modelQuestions` before the batch and composes the sentence that names the routing (`stages-before-build.ts:569` to `:574`, read), and the case pins that it commits nothing, so the call is `recordFrame`'s, in `stages-before-build.test.ts`. |
| starts no framer where the worktree holds a change | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| names in the frame stage's prompt the other work | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.framesBeside` | Departure from G9: which work items the prompt lists is decided by `framesBeside` (`daemon-chain-run.ts:461`, read), a daemon unit, and `frameStage` only writes the list it is given. It stays in `chain-frame.test.ts`. |
| refuses, with nothing committed, a frame whose mark names | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | A call with no daemon already; moved whole to `stages-before-build.test.ts`. |
| reads the framer's mark as the pull request check | function now | logic | `apps/desktop/src/daemon/stages-before-build.ts#frameMarkOf` | A call with no daemon already; moved whole to `frame-batch.test.ts`. |
| reads the foot of a design as the pull | function now | logic | `apps/desktop/src/daemon/chain/record-names.ts#frameFoot` | Moved whole to `frame-batch.test.ts`; its body calls `frameFoot`, where G9 names `frameMarkOf`. |
| commits a reframe after a round only where the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordFrame` | A call with no daemon already; moved whole to `stages-before-build.test.ts`. |
| gives the reframe its prompt for the fold, and | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#reframeStage` | A call with no daemon already; moved whole to `stages-before-build.test.ts`. |
| owes round 1 and runs no framer where the | function now | removed | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | `chain.test.ts`'s case "is the frame where the routing names a framer and the branch holds no round record..." holds it: `stepOwed` of a framer's standing with `built: true` is round 1, framed or not. |

`apps/desktop/test/chain-handover-models.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| applies with no question a choice inside a stage's | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| takes the applied models out of the `Models` row | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

`apps/desktop/test/chain-inspection.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops the chain where the inspector withholds: the inspection | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| writes no verdict where the inspecting session built the | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | Rewritten as calls of `recordVerdict` on the chain command's world, gated by the case, in `stage-records.test.ts`. |
| writes no verdict of an answer it cannot take | running system | pty | `apps/desktop/src/daemon/inspection-records.ts#inspectionText` | It stays as an arm end to end; its calls move to `inspection-records.test.ts`. |
| writes no verdict where the daemon cannot name who | function now | process, one arm pty | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | Split. The session with no id, with no model, and the crafter's routing with no fix pass's commit move to `stage-records.test.ts` as calls. The daemon with no version is refused in `daemon-chain-run.ts:884` before `recordVerdict` is called (read), so that arm stays in `chain-inspection.test.ts`. |
| writes no verdict where the tree moved under the | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | Rewritten as calls of `recordVerdict` in `stage-records.test.ts`. |
| refuses an inspector's write by the inspector's grant and | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| has the question of an undecided verdict ruled on | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| leaves the step the orchestrator rules on an inspector's | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| counts the undecided verdicts alone toward the ceiling of | function now | pty, not moved | `apps/desktop/src/daemon/chain/step.ts#inspectionBefore` | Not moved in this phase; `gaps.md` *Not done* names it. |
| counts no verdict but one a commit holds, and | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict`, `chain/standing.ts#standingOf` | Rewritten as calls in `stage-records.test.ts`, which G9 names `chain-standing.test.ts`: what it pins is the verdict built on the file as the head holds it, which is `recordVerdict`'s. |
| rules on the first two undecided verdicts of an | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| fails the stage of an inspector that answers `undecided` | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| runs the ruling on the newest verdict's question at | function now | pty, not moved | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Not moved in this phase; `gaps.md` *Not done* names it. |
| runs the ruling on the verdict's question before another | function now | pty, not moved | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Not moved in this phase; `gaps.md` *Not done* names it. |
| runs the round and the gate before the ruling | function now | pty, not moved | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Not moved in this phase; `gaps.md` *Not done* names it. |
| names no session a verdict block cannot name, and | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict`, `#inspectionStage`, `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | Rewritten as calls in `stage-records.test.ts`, and the arm of a fix pass whose session named an id of two words, committed with the routing's trailer alone, as a call of `recordFixPass` in `build-stages.test.ts`; the hand-written trailers and the prompt's list are `stage-records.test.ts`'s. |
| names as the builders of a work item whose | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | Rewritten as calls in `stage-records.test.ts`, with the build and fix pass commits and their trailers written by the case. |
| names a fix pass's session that a commit written | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | Rewritten as a call in `stage-records.test.ts`. |
| names no session of another work item whose fix | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | Rewritten as a call in `stage-records.test.ts`, with the stored base commit before the rebase and `main` as what git reads the branch against. |
| stops where the reader refuses a line of the | function now | process | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Rewritten as a call of `standingOf` in `chain-standing.test.ts`; the wrap `The chain stopped: ` is the daemon's. |
| reads a chain an earlier build stored as reviewed | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| reads a chain an earlier build of this release | function now | removed | `apps/desktop/src/daemon/chain/store.ts#chainRead` | Removed. `chain-store.test.ts`'s case "reads a chain that an earlier build stored as reviewed, ... or as sealed as no chain" holds it. |
| sends the inspection its stages committed once the chain | running system | pty | - | The daemon's effects in their order, or one arm of a stage end to end. |
| hands the inspector that follows a lapsed inspection the | function now | pty, not moved | `apps/desktop/src/daemon/stage-records.ts#inspectionStage` | Not moved in this phase; `gaps.md` *Not done* names it. |
| hands the inspector the whole branch since its base | function now | pty, not moved | `apps/desktop/src/daemon/stage-records.ts#inspectionStage` | Not moved in this phase; `gaps.md` *Not done* names it. |
| runs the gate and the inspection after a last | function now | pty, not moved | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Not moved in this phase; `gaps.md` *Not done* names it. |
| stops at a withheld verdict that leaves the owed | function now | pty, not moved | `apps/desktop/src/daemon/chain/standing.ts#standingOf` | Not moved in this phase; `gaps.md` *Not done* names it. |
| writes no cleared verdict that leaves a finding owed | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict` | `inspection-records.test.ts`'s S6 case already holds `sectionOf`'s refusals, so the case is rewritten as calls of `recordVerdict` in `stage-records.test.ts`, which hold what that case does not: the owed and confirmable findings read from the last round record. |

`apps/desktop/test/chain-judgments-route.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| leaves the person's look as a step `left` in | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| builds the step of a judgment of direct on | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| is written into the routing and committed with the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| writes the route question of the batch into the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| writes under the skeleton inspection-alone the route question of | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| asks the judgment for the models, and keeps each | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| keeps the model a `Models` row already names for | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| lists in the judgment's prompt the earlier work items | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| tells the judgment's prompt whether the commits from the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| gives the judgment's prompt the order's reading of the | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| reads a branch whose commits outside the directory set | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| is refused, with nothing written, where the worktree's head | function now | process | `apps/desktop/src/daemon/stages-before-build.ts#recordRouteJudgment` | Moved whole to `stages-before-build.test.ts`, with its describe. |
| is refused, with the routing as the person left | function now | process | `apps/desktop/src/daemon/chain/step.ts#stepOwed` | Moved whole to `stages-before-build.test.ts`, with its describe. |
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
| says why the chain did not start again after | function now | logic | `apps/desktop/src/daemon/chain/says.ts#notRestartedSays` | Moved whole to `chain-store.test.ts`. |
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
| refuses a worktree that is not on the work | after a split | pty | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.whyNoChain` | Departure from G9: the sentence the case pins is `whyNoChain`'s wrap of `whyNoCommitFrom` (`daemon-chain-start.ts:524`, read), and `worktree-stands.test.ts` already pins `whyNoCommit` for the branch and each under-way mark. It stays. |
| refuses a worktree that holds a tracked file with | after a split | pty | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.whyNoChain` | Departure from G9: the change outside the directory, and the one inside it that is taken, are decided in `whyNoChain` (`daemon-chain-start.ts:534` to `:538`, read). It stays. |
| refuses a worktree with no records root, and one | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a worktree whose records stand in the earlier | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a work item with no base commit, and | after a split | pty | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.whyNoChain` | Departure from G9: both sentences are composed in `whyNoChain` (`daemon-chain-start.ts:547`, read), and the first needs a stored work item with no base commit, which the daemon's store reads. It stays. |
| refuses a work item whose branch left its base | function now | process | `apps/desktop/src/daemon/chain/standing.ts#whyNoBase` | Rewritten as a call of `whyNoBase` in `chain-standing.test.ts`. |
| refuses a work item whose branch merged another work | function now | process | `apps/desktop/src/daemon/chain/standing.ts#whyTookUnmerged` | Rewritten as a call of `whyTookUnmerged` in `chain-standing.test.ts`. |
| refuses where the adapter does not declare both features | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a work item whose record holds an open | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| refuses a work item that holds its batch while | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives a work item whose chain stops before its | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| gives a work item whose chain was stored stopped | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes before its round the batch of a work item of | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes before its round the batch of a work item that | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |
| writes before a phase's build the batch of a | after a split | pty | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` | Decided inside this unit between awaits, so it waits on work item (4). |

### H2. Each changed file alone, before and after

Each run is `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one at a time, with nothing else of the phase running (executed). The time is vitest's `Duration`. Before ran at `96df546f` with a clean tree, after at `428b158a` with a clean tree. The load is the 1-minute figure of `sysctl -n vm.loadavg` before and after each run.

| File | Before, s | After, s | Ratio | Expected ratio |
|---|---|---|---|---|
| `apps/desktop/test/chain-build.test.ts` | 8.48 | 3.58 | 0.42 | 0.42 |
| `apps/desktop/test/chain-frame.test.ts` | 4.67 | 2.70 | 0.58 | 0.48 |
| `apps/desktop/test/chain-handover-models.test.ts` | 3.82 | 3.70 | 0.97 | 1.00 |
| `apps/desktop/test/chain-inspection.test.ts` | 47.28 | 30.84 | 0.65 | 0.30 |
| `apps/desktop/test/chain-judgments-route.test.ts` | 13.68 | 8.45 | 0.62 | 0.53 |
| `apps/desktop/test/chain-route-change.test.ts` | 12.61 | 12.60 | 1.00 | 1.00 |
| `apps/desktop/test/chain-start-stopped.test.ts` | 26.27 | 24.78 | 0.94 | 0.90 |
| `apps/desktop/test/stages-before-build.test.ts` | - | 5.72 | - | - |
| `apps/desktop/test/build-stages.test.ts` | - | 3.17 | - | - |
| `apps/desktop/test/stage-records.test.ts` | - | 3.55 | - | - |
| `apps/desktop/test/chain-standing.test.ts` | - | 1.25 | - | - |
| `apps/desktop/test/frame-batch.test.ts` | - | 0.25 | - | - |
| `apps/desktop/test/chain-store.test.ts` | - | 0.23 | - | - |

The 1-minute load before and after each run: `chain-build.test.ts` 2.69 and 2.86 before, 3.14 and 2.96 after; `chain-frame.test.ts` 2.86 and 2.71 before, 2.96 and 2.96 after; `chain-handover-models.test.ts` 2.71 and 2.57 before, 2.96 and 2.89 after; `chain-inspection.test.ts` 2.57 and 3.33 before, 2.89 and 2.18 after; `chain-judgments-route.test.ts` 3.33 and 3.51 before, 2.18 and 2.24 after; `chain-route-change.test.ts` 3.51 and 3.19 before, 2.24 and 2.10 after; `chain-start-stopped.test.ts` 3.19 and 2.79 before, 2.10 and 6.52 after. `chain-store.test.ts` has no time before, because the phase did not run it before its one added case.

The four `process` files the phase added stand under their layer's budget of 60 s, and `frame-batch.test.ts` and `chain-store.test.ts` under the `logic` budget of 5 s (acceptance row 6).

Three ratios stand above G7's figure, and the rows of H1 account for two of them:

- `chain-inspection.test.ts` keeps eight cases G9 sorts `function now`, which this phase did not move (H1 rows marked `pty, not moved`, and `gaps.md` *Not done*).
- `chain-frame.test.ts` keeps the case of the other work items in the frame's prompt, which H1 sorts `after a split`.
- `chain-judgments-route.test.ts` moved every case G9 moves. Why its ratio is 0.62 and not 0.53 was not measured: one run on each side, at loads of 3.3 and 2.2, does not separate a world's fixed cost from noise.

### Departures from the frame, with their grounds

- **The moved-whole cases of the route's judgment keep a repository of their own.** `frame/design.md` *Scope* item 4 asks a moved case to start from a world built once. The thirteen cases of `chain-judgments-route.test.ts` were already calls on a `temporaryRepository` each, and the phase moved them whole rather than rewrite them, as their G9 rows say (`moves whole`).
- **Four rows of G9 name another unit than the one the body calls**, and H1 names the one the body calls: `runsSince`, `fixPassStage` and `buildStage` for three cases of `chain-build.test.ts`, and `frameFoot` for the foot of a design.
- **Five cases sorted `function now` in G9 are `after a split` or split in two**, each with the line read in its Grounds cell: the other work items of the frame's prompt, and three refusals of `chain-start-stopped.test.ts` composed in `whyNoChain`. The `unplanned` case and the case of who judged are split: the arms a call shows moved, and the arm the daemon decides stayed.
- **Two cases were removed, not moved**, each naming the case that holds its fact: the sealed chain's read (`chain-store.test.ts`) and round 1 owed on a built branch whose routing names a framer (`chain.test.ts`).
- **Some new cases build a repository of their own in place of a copy of a world.** `frame/design.md` *Scope* item 4 asks a light file to build its world once. The cases of `chain-standing.test.ts`, and the two frame cases rewritten in `stages-before-build.test.ts` (the frame of a work item made from an issue, and the `recommends:` line), each make a `temporaryRepository` or a `commandWorld` for the case, because each needs a history of its own before its first read: a routing of a crafter, a base the branch left, a merge of another work item, a handover's two commits. The two files take 1.25 s and 5.72 s alone (H2). `build-stages.test.ts` and `stage-records.test.ts` copy a world built once.
- **Eight cases of `chain-inspection.test.ts` were not moved, which keeps in `pty` cases that need a world past `built`.** `frame/plan.md` *Alternatives considered* rejects that row, and its failure scenario is what H2 shows: `chain-inspection.test.ts` at 0.65 of its time, where G7 expects 0.30. `gaps.md` *Not done* names the cases and why the phase stopped before them.

### Each light file seen red against a broken unit

Each run is `agentic mutate` over the unit at `428b158a`, with the light file alone as its cases, and each mutant was red (executed). `agentic mutate` restored each file from its own copy, and `git status --short apps` printed nothing after the last run (executed).

| Light file | Unit | Mutant | Result |
|---|---|---|---|
| `frame-batch.test.ts` | `stages-before-build.ts#batchAtFrame` | the route question read under the Owl Chain's skeleton whatever skeleton is given | red |
| `frame-batch.test.ts` | `stages-before-build.ts#frameMarkOf` | the first `Reframed` line given as the mark | red |
| `stages-before-build.test.ts` | `stages-before-build.ts#recordFrame` | no read of the routing's `recommends:` lines | red |
| `stages-before-build.test.ts` | `stages-before-build.ts#recordFrame` | no refusal of a change outside the `frame/` folder | red |
| `build-stages.test.ts` | `build-stages.ts#recordBuild` | no refusal of a build that left no phase record | red |
| `chain-standing.test.ts` | `chain/standing.ts#whyNoBase` | the test of whether the head holds the base's commit turned over | red |
| `chain-standing.test.ts` | `chain/standing.ts#whyTookUnmerged` | no sentence for a commit taken from another work item | red |
| `chain-standing.test.ts` | `chain/standing.ts#standingOf` | the plan read after a round record stands | red |
| `chain-standing.test.ts` | `chain/standing.ts#standingOf` | no refusal of a plan that does not read | red |
| `stage-records.test.ts` | `stage-records.ts#recordVerdict` | no refusal of a head that moved during the inspection | red |
| `stage-records.test.ts` | `stage-records.ts#recordVerdict` | every trailer value named as a builder, ids or not | red |
| `stage-records.test.ts` | `stage-records.ts#recordVerdict` | no refusal of a session that named no model | red |
| `chain-store.test.ts` | `chain/says.ts#notRestartedSays` | the reason's own full stop kept | red |

### The runs of the phase

- `pnpm run typecheck` in `apps/desktop` exited 0 at `428b158a` (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed listed the twelve test files the phase changed or added and `citations.test.ts` and `file-sizes.test.ts`; each ran alone and passed (executed).
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines (executed, acceptance row 7).
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` ran once for each `process` and `pty` file the phase added or changed, and each passed (executed). Slowed, `chain-inspection.test.ts` took 155.9 s and `chain-start-stopped.test.ts` 127.3 s, over the 60 s of a file's budget, and `chain-route-change.test.ts` 59.4 s; the slowed run reports the time and exits 0.
