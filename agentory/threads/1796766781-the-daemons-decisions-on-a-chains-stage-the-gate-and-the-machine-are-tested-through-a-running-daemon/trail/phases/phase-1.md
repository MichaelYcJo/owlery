# Phase 1: 1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon

## What this phase found

The phase started from `e9e80b17`, whose `apps`, `docs` and `scripts` are those of `ada186cf`, the commit the frame read. Its build commits are `2816c7c4` and `5b0f74fd`. The closing read of the range found two lines of `runStage`'s docstring that the split's edit left past the width of the rest, and `90adf846` wraps them. At `90adf846` `pnpm run typecheck` exited 0, `citations.test.ts` passed 15 tests and `node apps/desktop/scripts/citations.mjs` exited 0. Every other run below ran at `5b0f74fd`, whose code `90adf846` changes in a comment alone.

**The frame holds, with the departures below (read).** *Scope* items 1, 2 and 7, A1 to A4, H1 to H3 and the chosen rows of `frame/plan.md` *Alternatives considered* hold for what the phase built. `daemon.ts` and `daemon-chain-run.ts` change by no line. The departures are three sorts of G5 that the bodies overturn, in *Departures from the frame* below.

### The split

**`apps/desktop/src/daemon/stage-outcome.ts` holds what a chain's stage decides, and `ChainStageSubject.runStage` calls each decision where it decided inline before.** The decisions are:

- `stageRank`, the rank the session waits for the machine with;
- `envDecision`, the decision of the kind `local` an edit of an ignored `.env` file owes;
- `stageChange`, the change of the record of decisions the stage's commit carries, which calls the `taken` function it is given when it writes that decision;
- `sessionFailure` and `afterFailure`, why the stage failed;
- `stageEnded`, the stage as it ends;
- `failedStageCommit`, the commit of its own that records a failed stage's decision.

`ENV_GROUNDS` moved there, as `frame/design.md` *Removes* names, and so did the failed stage's commit subject and the sentence `the session failed` (`SESSION_FAILED`). `runStage` keeps every read of the store, the head and the hashes, the session, each listing, the commit, the log and the throw, in their order.

**`apps/desktop/src/daemon/chain/store.ts` gains `withNewestStage` and `withStageReplaced`** (*Scope* item 2). `runStage` lists its stage through the first and replaces it through the second at its start, its process id and its end. `daemon-gate.ts` and `daemon-pull-request.ts` still list as before. Phase 2 re-points the gate, and *Scope* Out leaves the pull request's stage.

**The choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- *The names, the arguments and the shape of the values.* `stageChange` takes the steps `chain/answers.ts#leftStepsOf` read, and `runStage` calls `leftStepsOf` inside its `try`, as before, so an answer whose `leaves:` block the reader refuses still fails the stage. The note that the stage's own commit took the decision in is a function `stageChange` calls inside the change. So `marked` is set at the commit's turn, as before, and not when the change is built. `failedStageCommit` returns the directory, the files, the subject and the change. The subject hands them to `chainCommit` unchanged.
- *The ended stage's fields.* `runStage` keeps `daemon-chain-start.ts#withoutPid` and hands `stageEnded` the stage without its process id. `withoutPid` is #1057's module, and importing it would put the chain start's whole import graph under a `logic` file.
- *The cut case's title.* The cut case of `chain-workflow.test.ts` keeps its title, which names the stages' models in force and still holds for the one line it reads.

### H1: the sorting record of the part

#### `apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "leaves each action a build's answer" | kept | `chain-handover.test.ts` (`daemon`) | `apps/desktop/src/daemon/stage-outcome.ts#stageChange` | The call holds each step by the role, in the change's order, before the `local` decision. Every assertion of the body reads an effect past that call: the steps the build's commit holds, read whole with `toEqual`; the steps the view lists; the pull request's body opening with the step; and the chain's stages and sentence. Nothing of the body is the call's value, so nothing moves, and the case runs with what it asserts unchanged. The handing of the change to `after` is pinned: the mutant M9 below hands `after` no change and is red. |
| "marks an edit of an ignored `.env` file a" | kept | `chain-handover.test.ts` (`daemon`) | - | It pins #1058's first order, the mark inside the stage's own commit (E1 below). |
| "marks an edit of an ignored `.env` file by" | kept | `chain-handover.test.ts` (`daemon`) | - | It pins the failed stage's commit of its own (E2 below). |
| "marks once the edit of an" | kept | `chain-handover.test.ts` (`daemon`) | - | It pins that a stage whose commit applied the change commits no second mark (E3 below). |

#### `apps/desktop/test/chain-start.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "stops before a stage where the" | kept | `chain-start.test.ts` (`daemon`) | - | The row's sentence is `routing-declaration.ts#chosenModels`', whose arms `routing-declaration.test.ts` holds. The body reads these effects: the chain stopped with the sentence, no session and no stage; a role session the view starts refused with the same sentence and later launched on `haiku`; and the stage launched on `sonnet` with its ledger entry. The role session's part is `RoleSessionsSubject.startRoleSession`'s reading of the row. No other case reads it: `grep -n "Models" test/daemon-role-sessions*.test.ts` names only `setStageModel` cases. So cutting it would leave that reading unpinned, and no part of the body is left to cut. |
| "starts the sessions that wait for" | kept | `chain-start.test.ts` (`daemon`) | `apps/desktop/src/daemon/stage-outcome.ts#stageRank` | The call holds the two ranks. The body reads the rank handed to the queue, the run's set of chains that staged, and the stage's start and ledger entry counted from the session's start. These are effects across sessions. The mutants M1, the rank handed as a first stage's always, and M2, the work item never added to the set, are red over this file with `chain-handover.test.ts` and `chain-pane.test.ts`. |
| "keeps the newest stages of a" | kept | `chain-start.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain/store.ts#withNewestStage` | The call holds the bound and which stage gives way. The body reads the stored list after four stages of three subjects. It pins the bound of the gate's and the pull request's listing, but not the bound of `runStage`'s: M3, `runStage` listing with no bound, survives, since the gate's and the pull request's listing take the list back under the bound before the case reads it (*Unpinned places* below). |

#### `apps/desktop/test/chain-pane.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "waits as a chain's first stage" | kept | `chain-pane.test.ts` (`pty`) | `apps/desktop/src/daemon/stage-outcome.ts#stageRank` | Its fact is that a chain started anew ranks as a first stage again. That holds because the end of `runChain`'s run clears the set, which is #1059's module, under the cap with a pane that runs. |

#### `apps/desktop/test/chain-workflow.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses the work item whose workflow's" | kept | `chain-workflow.test.ts` (`daemon`) | - | The sentence's arms are `agent-definition.test.ts`' and `workflow-repository.test.ts`' (`states the key \`tools\``). The body reads the sentence once, as the chain's stop before any session. It also reads the two other work items of the repository resting, each launched with its own commit's definition. Each of these is wiring of the launch, and none is a value a function returns. |
| "follows a commit between two stages that changes the workflow's file" | kept | `chain-workflow.test.ts` (`daemon`) | - | Its fact is the head the launch reads the workflow at, between two stages, which only a commit between two sessions shows. |
| "reads the choice and the workflow's" | kept | `chain-workflow.test.ts` (`daemon`) | - | The same read, at the head a stage the daemon's end cut starts again at, across two daemons. |
| "keeps what an inspection was launched" | kept | `chain-workflow.test.ts` (`daemon`) | - | The same read, for the inspector module's file. It is `launchReads`' read, which `runRoute` calls too for the judgment's workflow (`daemon-chain-run.ts`, `runRoute`). |
| "gives the judgment of a route left to the orchestrator the stages'" | cut | `chain-workflow.test.ts` (`daemon`); `stage-models.test.ts` (`logic`) | `apps/desktop/src/daemon/stage-models.ts#stagesInForce` | The new call "are each stage's model in the workflow the work item runs" holds the build's and the round's models with the workflow's rung. `chain-orchestrator.test.ts` "gives the judgment of the route, where it is given the models" holds the line each makes in the prompt. The build's line is cut. What stays is the round's line, `sonnet` from the workflow `mine`: it is the workflow read at the head, handed to `routeModelsOf` and on to the prompt. The route mutant R1 below hands `routeModelsOf` no workflow and is red at that line, `chain-workflow.test.ts:288`. |
| "gives the judgment of a route left to the orchestrator the inspection's" | moved | `stage-models.test.ts` (`logic`) | `apps/desktop/src/daemon/stage-models.ts#stagesInForce` | The same call holds the inspection's model, `sonnet`, from the workflow's inspection stage. `workflow-choice.test.ts` "reads the module the workflow names" (`process`) holds that stage read from the module the workflow names. The case read two pieces of wiring beyond those calls. The first is the workflow handed to the judgment, which the row above keeps (R1). The second is the module read at the head through `launchReads`, which "keeps what an inspection was launched" keeps. |

The call of `stage-models.test.ts` passed against the tree as it stood, since `stagesInForce` did not change. It went red with `stagesInForce` reading no workflow's model (`agentic mutate src/daemon/stage-models.ts --tests "node scripts/test-in-electron.mjs test/stage-models.test.ts --bail=1"` with one `--replace`, `red: the cases failed against the mutation (exit 1)`), on this case's line alone. The cases before it in the file stayed green, so before this case no call read a workflow model other than the Owl Chain's.

### Departures from the frame

- **G5 sorts "leaves each action a build's answer" `cut`, and the body makes it `kept`** (H1 above). The grounds G5 gives keep the build's commit with the step and the body opening with it. That is every assertion of the body, so a cut would narrow a kept assertion and move nothing.
- **G5 sorts "stops before a stage where the" `cut`, and the body makes it `kept`.** G5 keeps the stop and the launch on the chosen model. What remains of the body is the role session's reading of the row, which no other case reads.
- **G5 sorts "refuses the work item whose workflow's" `cut`, and the body makes it `kept`.** G5 keeps "the chain's sentence read once", and the body already reads it once.

### H3: the mutation and order account (executed)

**`stage-outcome.ts`.** At `5b0f74fd`, in `apps/desktop`: `agentic mutate src/daemon/stage-outcome.ts --tests "node scripts/test-in-electron.mjs test/stage-outcome.test.ts --bail=1"` with 31 `--replace` pairs printed `31 mutants, 31 red, 0 SURVIVED`. The mutants take out or change each of these:

- each arm of `stageRank`;
- each of the two null reads of `envDecision`, its no-edit return, the stage's round, the grounds, the `heavy:` line and who decides;
- each clause of `stageChange`'s check for no change, the role on each step, its return of the steps alone, the call of `taken`, `taken` called when the change is built, and the decision written over the text in place of the steps;
- `sessionFailure`'s state check, its session error and the sentence `the session failed`;
- `afterFailure`'s trim and its reading of an `Error`;
- `stageEnded`'s state, its failure and its refusals;
- each clause of `failedStageCommit`'s check, its file, its subject, its change and its directory.

At `2816c7c4` the case of `envDecision` passed `owlery` alone. `5b0f74fd` adds a call with another name, which the mutant of who decides fails. Two parts of the module took no mutant: the field `kind: "local"` of `envDecision`'s value, at `stage-outcome.ts:48`, and `stageEnded`'s copy of the listed stage's other fields, at `:82`. Both are read by the cases' `toEqual` of the whole value. No mutant ran on them, so the record claims no pin for either.

**`chain/store.ts`.** `agentic mutate src/daemon/chain/store.ts --tests "node scripts/test-in-electron.mjs test/chain-store.test.ts --bail=1"` with 5 pairs printed `5 mutants, 5 red`. The mutants are:

- the bound taken out;
- the stage put first;
- the oldest kept;
- the replace made by value;
- no replace.

**The sentences of `chain/says.ts` that `envDecision` reads, `envEdits` and `envDecided`, which had no case before (G4).** `agentic mutate src/daemon/chain/says.ts --tests "node scripts/test-in-electron.mjs test/stage-outcome.test.ts --bail=1"` with 5 pairs printed `5 mutants, 5 red`. The mutants are:

- an unchanged file listed;
- a removal read as a change;
- the paths unsorted;
- `it` against `them`;
- the list's `and`.

**G8's mutants E1 to E5, written against `runStage` at `5b0f74fd` and run over `chain-handover.test.ts` and `chain-start.test.ts` whole.** One batch printed `5 mutants, 5 red, 0 SURVIVED` (`agentic mutate src/daemon/daemon-chain-stage.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-handover.test.ts test/chain-start.test.ts"`). Each mutant then ran alone with the same command, to read its failing case:

| Mutant | Written as | Red at |
|---|---|---|
| E1 | `stageChange` given no `local` decision | "marks an edit of an ignored `.env` file a" at `chain-handover.test.ts:409`, and "marks once the edit of an" at `:455`, as G8 read at the base |
| E2 | `failedStageCommit` given no `local` decision | "marks an edit of an ignored `.env` file by" at `chain-handover.test.ts:429`, the subject of the newest commit |
| E3 | `failedStageCommit` given `false` for the commit that took the decision in | "marks once the edit of an" at `chain-handover.test.ts:454`, its one decision |
| E4 | the commit of its own started with `void` and not awaited | "marks an edit of an ignored `.env` file by" at `chain-handover.test.ts:429`, in both runs |
| E5 | the hashes after the session read before its process is stopped | "ends each stage's process before the next stage starts" at `chain-start.test.ts:275`, its events lacking `stop crafter 2` |

So the first order reads as G8 read it at the base. The mark goes into the stage's own commit or a commit of its own, once (E1 to E3), and the hashes are read after the process stopped (E5). E4 was red in both runs of this phase, at the line G8 names. G8 reads that line's check as a race, so two red runs pin nothing, and the order of the commit of its own before the throw stays unpinned.

**The subject's handing of each new function, by hand mutants of `runStage` (lesson 1 of #1074).** One batch, `agentic mutate src/daemon/daemon-chain-stage.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-handover.test.ts test/chain-start.test.ts test/chain-pane.test.ts --bail=1"`, printed `16 mutants, 11 red, 5 SURVIVED`. A batch names no case, so a red mutant below is red over those three files and no case is named for it.

| Mutant | What it changes | Over the three files | Wider |
|---|---|---|---|
| M1 | the rank handed as a first stage's always | red | - |
| M2 | the work item not added to the run's set of chains that staged | red | - |
| M3 | `runStage` lists its stage with no bound | survived | unpinned at the base too (read: the same edit at `e9e80b17` leaves the case the list the gate's and the pull request's listing bound) |
| M4 | the stage not replaced at its session's start | red | - |
| M5 | the ended stage not listed | red | - |
| M6 | the refusals handed as 0 | red | - |
| M7 | the end handed as 0 | red | - |
| M8 | the ended stage keeps its process id | survived | red over `chain-handover-cut.test.ts` |
| M9 | `after` handed no change | red | - |
| M10 | the steps' role handed as `crafter` | survived | unpinned at the base too (read: `grep -ln leavesBlock test/*.test.ts` names `chain-answers.test.ts` and `chain-handover.test.ts`, and only a crafter's answer in either leaves a step) |
| M11 | the decision named as the role's in place of `owlery` | red | - |
| M12 | the decision's stage handed round 0 | red | - |
| M13 | the session's end handed as finished | survived | red over `chain-start-stopped.test.ts`, at its lines 51, 68 and 80 among others |
| M14 | `after`'s failure handed as another sentence | red | - |
| M15 | the commit of its own handed no change | red | - |
| M16 | the stage not replaced once its process id is known | survived | red over `chain-handover-cut.test.ts` |

The wider runs were `agentic mutate src/daemon/daemon-chain-stage.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-handover-cut.test.ts"` with M8 and M16 (`2 mutants, 2 red`), and the same with `test/chain-start-stopped.test.ts` and M13 alone (`red: the cases failed against the mutation (exit 1)`).

**The route's handing (R1).** `agentic mutate src/daemon/daemon-chain-run.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-workflow.test.ts --testNamePattern=judgment"` hands `routeModelsOf` no workflow. It printed `red: the cases failed against the mutation (exit 1)`, at `chain-workflow.test.ts:288`, the line the cut case keeps.

### Unpinned places

- **M3, `runStage`'s listing under the bound**, survives `chain-handover.test.ts`, `chain-start.test.ts` and `chain-pane.test.ts`. No other file was run with it. "keeps the newest stages of a" reads the list after the gate and the pull request stage have taken it back under the bound. By reading, the case reads the same list at `e9e80b17` with the slice of `runStage` taken out, so the place was unpinned at the base too.
- **M10, the role `runStage` hands as the steps' author**, survives the same three files. No daemon case gives a role other than the crafter an answer that leaves a step, at the base or after.
- **E4**, as G8 names it.

Each is a place for #1074 under #1058 (`gaps.md` *Not done*).

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `e9e80b17` before the change and at `5b0f74fd` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run, a figure only. Other worktrees' suites ran on the machine throughout. The three files the phase did not change ran too, since their cases pin the order of effects.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `chain-workflow.test.ts` (22 tests, then 21) | 10.51 | 46.9 | 5.61 | 27.5 | 0.59 |
| `chain-store.test.ts` (18, then 20) | 10.20 | 0.006 | 5.92 | 0.005 | - |
| `stage-models.test.ts` (18, then 19) | 17.32 | 0.020 | 5.92 | 0.011 | - |
| `stage-outcome.test.ts` (new, 6) | - | - | 5.92 | 0.004 | - |
| `chain-handover.test.ts` (unchanged, 19) | 12.42 | 50.5 | 4.26 | 34.0 | 0.67 |
| `chain-start.test.ts` (unchanged, 19) | 13.46 | 57.0 | 4.47 | 38.5 | 0.68 |
| `chain-pane.test.ts` (unchanged, 4) | 15.47 | 5.4 | 7.88 | 4.2 | 0.78 |

| Source file | Lines at `e9e80b17` | Lines at `5b0f74fd` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-stage.ts` | 369 | 358 |
| `apps/desktop/src/daemon/chain/store.ts` | 169 | 180 |
| `apps/desktop/src/daemon/stage-outcome.ts` (new) | - | 96 |

The two daemon files the phase did not change took about a third less after than before, under loads that fell from 12 to 13 to about 4.5. So the load explains a fall of that size. `chain-workflow.test.ts`, which lost one case of 22, fell by 0.59, close to that spread. The phase claims no saving.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `5b0f74fd`.

- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths `git diff --name-only e9e80b17 HEAD` printed names 180 test files: 15 of `logic`, 29 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 136 files outside `app` ran together, under a load of 7.49 before and 10.41 after: `node scripts/test-in-electron.mjs <136 files>`, exit 0, `Test Files 136 passed (136)`, `Tests 1481 passed (1481)`. `citations.test.ts`, `file-sizes.test.ts`, `chain-handover.test.ts`, `chain-start.test.ts` and `chain-pane.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed or added test file alone, before and after (H2): each passed.
- The changed `daemon` file slowed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-workflow.test.ts`: 21 tests passed in 116.6 s, exit 0. The reporter's notice names the file past the `daemon` layer's budget of 60 s a file at 120.5 s. The notice is a figure and fails nothing. No slowed run of the file was taken at the base. No `pty` file changed.
- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, printed "Each citation of a unit names a file that declares it." and exited 0.
- `node scripts/file-sizes-notice.mjs --grew e9e80b17` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.
- The broad gate was not run. It is the orchestrator's.
