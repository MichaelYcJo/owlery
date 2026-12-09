# Phase 1: 1796777355-the-daemons-decisions-on-the-chains-turn-are-tested-through-a-running-daemon

## What this phase found

The phase's base is `1e8eca31`, the merge of the release branch at #1057's merge, and the build is `85d8f068`, `44c3a41b` and `31767fcf` (executed: `git log --format='%h %s' 1e8eca31..HEAD`, and `git merge-base --is-ancestor <commit> HEAD` of each exits 0 in this worktree). `daemon.ts` changes by no line (executed: `git diff --stat 1e8eca31 HEAD -- apps/desktop/src/daemon/daemon.ts` prints nothing). The diff of `daemon-chain-run.ts` holds the imports, the docstring of `runChain` and the loop's body, and no line of `ChainRunOptions`, `ChainRunUses`, the constructor, `runChain`'s signature or `chainBase` (executed: the hunk headers of `git diff 1e8eca31 HEAD -- apps/desktop/src/daemon/daemon-chain-run.ts`), so H4 holds.

### The frame judged before the build

The frame holds for the build, with one gap and one departure. Both were judged against `skills/implement/SKILL.md` *The frame is judged before it is built to* (AgenticSeal 0.52.0).

- **Gap filled: the stop on where the worktree stands gained a function, `chain-turn.ts#turnStands`.** *Scope* item 1 says `chain-turn.ts` decides two things, and H5 says it decides that and nothing else. G5's row of `chain-start.test.ts` "starts no stage where the worktree" says that a reason of `whyNoCommitFrom` stopping the chain gains its call, and phase 1's *Delivers* cell names the turn's guards between stages. Neither of *Scope* item 1's two decisions holds the reads after the person's change of the route is committed: the daemon's close, the store, where the worktree stands and why it cannot take a commit. The build took a third function for them, in the same form as the first: each read handed as a function, and a check that ends the turn takes no later read. Readers of the result: the proofer, and #1060's framer, who reads `chain-turn.ts` as H5 hands it on.
- **Departure: the top of a turn reads the store once where the base read it twice.** At `1e8eca31` the loop read `this.store.workItem` once for the setup's state and once more for the work item it goes on with, with no `await` between the two reads. `turnOpens` reads it once and uses the one value for both. JavaScript runs the code between two awaits without interruption, so the two reads at the base gave one value (read). *Scope* item 1 says `runChain` keeps every read, and A4 asks that a turn that reads on take each read once; the build follows A4.
- **A guard the functions do not take.** The check `if (this.closed) return;` after the standing is read stays in `runChain`, between `standingOf` and the skeleton's read. It is one condition before its act, which `docs/architecture.md` *Overall layout* keeps in its method. Moving it into `stepAct` would put the skeleton's read before it.
- **The module's unchanged guard before the gate is a flag of the act, not a read `stepAct` calls.** `runChain` at the base starts the request's others and then reads the guard. `stepAct` reads its handed functions before it returns, so a guard read inside it would come before that start. The act carries `unchanged`, and `runChain` reads the guard after the start, as at the base.

### Choices taken from `left to the build` rows

- *The names, the arguments and the shape of the values of `chain-turn.ts`'s functions, and how `runChain` hands each read*: five functions, `turnOpens`, `waitSays`, `turnStands`, `stepAct` and `judgedAct`. `turnOpens` takes the daemon's close, `whyNoRun`, the sessions and the store as functions. `waitSays` takes the store and the sessions as functions. `turnStands` takes the daemon's close, the store, `standsAt` and `whyNoCommitFrom` as functions. `stepAct` takes the step, `routeOnly`, `released` and the work item's request as values, and the accepted inspectors' guard, `batchOwedBeforeBuild` and `batchHeld` as functions. `judgedAct` takes only values: the judgment's outcome, whether the branch holds a build, the routing's `Planning` answer and `routeOnly`. Each act that `runChain` dispatches on carries its step, so the dispatch reads a narrowed type.
- *Whether a case H1 sorts `cut` keeps its title*: no row is cut, so no choice was taken.
- *Each further place outside the policy root that cites a unit a phase moves*: `node apps/desktop/scripts/citations.mjs` from the repository's top printed "Each citation of a unit names a file that declares it." and exited 0 at `44c3a41b` (executed). `chain/says.ts#paneWorksSays`'s docstring cites `runChain` for the wait, which `runChain` still runs; the build left it as it stands, and `chain/says.ts` is an input of the screenshot run in `agentory/config.json` *Check inputs*.

### H1, the sort of phase 1's rows

Every row is `kept`, as G5 sorted it. Each body was read against the split, and each holds a read, a commit, a session or a second daemon beyond the decision. The phase changed no case's body: of the six daemon files, `git diff --stat 1e8eca31 HEAD` names `chain-start.test.ts` alone, for its header comment (executed). Where a `Wiring` cell names a mutant of H3's table of handings, the mutant turned the phase's daemon files red; the batched `agentic mutate` calls print a verdict for each mutant and not the case that failed.

#### `apps/desktop/test/chain-start.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "starts no stage where the worktree" | kept | `chain-start.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain-turn.ts#turnStands` | The read of where the worktree stands at the turn after round 1's commit, handed to `turnStands` and carried on as the chain's stop; this case (O6 red in it at `44c3a41b`) | Its fact is a read of git at the turn after a stage's commit, which only a running daemon's turn takes. |
| "starts no stage in a work" | kept | `chain-start.test.ts` (`daemon`) | `chain-turn.ts#turnOpens` | `whyNoRun` read at the turn after round 1's commit, handed to `turnOpens` and carried on as the stop; this case (O5 red in it at `44c3a41b`) | Its fact is an archive between two stages, with the round's record committed by the daemon. |
| "parks a running chain where the" | kept | `chain-start.test.ts` (`daemon`) | `chain-turn.ts#stepAct` | A question written while round 1 runs, read at the next turn, and the rest's state and sentence written to the store; this case | Its fact is a record read at the turn after a stage, with no fix pass started. |

#### `apps/desktop/test/chain-workflow.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "follows a commit between two stages that changes the workflow's skeleton" | kept | `chain-workflow.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain/skeletons.ts#stepUnder` | The skeleton read again at the head of each turn after a commit a session made; this case | Its fact is a commit between two sessions; the refusal is `stepUnder`'s, which `runChain` calls as at the base. |
| "starts a chain the daemon's end" | kept | `chain-workflow.test.ts` (`daemon`) | `chain/skeletons.ts#stepUnder` | The skeleton read at the head a second daemon starts the chain at; this case | Its fact spans two daemons. |
| "stops the broad gate's step and" | kept | `chain-workflow.test.ts` (`daemon`) | `chain-turn.ts#stepAct`, and `inspector-repository.ts#moduleChangedSays` | The module's change read through `ChainStageSubject.inspectorUnchanged` at each turn where the act carries `unchanged`, and a merge of the base that stops nothing; the phase's daemon files (P35 red at both trees) | Its fact is a read of the module through git at each turn, and a merge. |
| "stops each step of a work" | kept | `chain-workflow.test.ts` (`daemon`) | `chain-turn.ts#stepAct` | The list on the base's tip read through `inspectorAccepted`, handed to `stepAct` as `accepted`, a commit of the branch that lifts nothing and a commit of the base during a round; the phase's daemon files (P16 red at both trees) | Its fact is the list as git holds it at each turn. |
| "stops the step `cleared` before the" | kept | `chain-workflow.test.ts` (`daemon`) | `chain-turn.ts#stepAct` | The guard read before the pull request stage, and no `gh pr create`; this case (O3 red in it at `44c3a41b`) | Its fact is the order of a guard and a stage that calls gh. |
| "stops the first step of a" | kept | `chain-workflow.test.ts` (`daemon`) | `chain-turn.ts#stepAct`, and `accepted-inspectors.ts#acceptedRefusal` | Each arm hands the guard another input: a list on the base that names another module, a `config.json` that does not parse, and a choice at the head that does not read, with a list and without one; the phase's daemon files (P16 red at both trees) | Each arm reads a wiring of its own (G5). |

#### `apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "runs the judgment of a route" | kept | `chain-handover.test.ts` (`daemon`) | `chain-turn.ts#judgedAct` | The judgment's outcome, the step's build and the routing's `Planning` answer handed to `judgedAct`, the batch's answer starting the chain, and the judgment run again on the build; the phase's daemon files (P28, P29 and P31 red at both trees) | Only the daemon runs the judgment stage and the batch's answer. |

#### `apps/desktop/test/chain-handover-models.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "applies with no question a choice" | kept | `chain-handover-models.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain/judgments.ts#routeJudgmentOf` | `runRoute` handing the judgment the ranges its prompt listed, and the frame, the build and the round launched on the applied models; the phase changes no line of `runRoute` | Its fact is a setting changed while the judgment's session runs, and three sessions' models. |
| "takes the applied models out of" | kept | `chain-handover-models.test.ts` (`daemon`) | `apps/desktop/src/daemon/chain/routing.ts#changedInView` | The person's answer to the batch taking the applied models out of the stored route, and each later stage's model; the phase changes no line of it | Its fact is the batch's answer and the sessions after it. |

#### `apps/desktop/test/chain-pull-request.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "pushes nothing more and calls gh no more" | kept | `chain-pull-request.test.ts` (`daemon`) | `chain-turn.ts#stepAct` | Each arm ends in another stage's stop, the gate's, the inspector's `withheld` and the stage an `undecided` verdict fails, and reads the stored pull request and the remote; the act `pull request` at `cleared` alone is `stepAct`'s, and `runPullRequest` is called as at the base | Its fact is the remote's branches and the calls of the stand-in for gh. |

### H2, the time of each changed file

Each run is `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, alone, with the 1-minute load read by `sysctl -n vm.loadavg` before it (executed).

| File | At `1e8eca31` | At `44c3a41b` |
|---|---|---|
| `test/chain-start.test.ts` | 34.73 s, load 6.51, 0.0 s waiting for the machine's slots (run with the base's `daemon-chain-run.ts` and `chain-start.test.ts` put in the worktree as contract rule 22 states). An earlier run took 67.82 s, load 11.83, after 44.4 s of waiting, under other sessions' runs. | 36.74 s, load 4.07, 0.0 s of waiting |
| `test/chain-turn.test.ts` | the file did not stand | 0.24 s, load 3.71, 0.0 s of waiting |

| Source file | Lines at `1e8eca31` | Lines at `31767fcf` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-run.ts` | 893 | 884 |
| `apps/desktop/src/daemon/chain-turn.ts` | 0 | 242 |
| `apps/desktop/test/chain-turn.test.ts` | 0 | 301 |
| `apps/desktop/test/chain-start.test.ts` | 573 | 577 |

No saving is stated. The phase moved no case out of a daemon file, and 34.73 s against 36.74 s stands inside the spread H2 names.

### H3, the mutation and order account

**The new decisions.** At `44c3a41b`, in `apps/desktop`:

```
agentic mutate src/daemon/chain-turn.ts --replace … (56 pairs) --tests "node scripts/test-in-electron.mjs test/chain-turn.test.ts --bail=1" --cwd apps/desktop
```

It printed `56 mutants, 56 red, 0 SURVIVED` (executed). A second call with one pair, the stored base's absent value handed as `null` in place of `undefined` (`baseBranch ?? undefined` to `baseBranch`), printed red. A third call with five pairs printed 4 red and 1 survived. The clauses the mutants took out or changed, by function:

- `turnOpens`: the daemon's close; the stop on `whyNoRun`'s reason; the wait on a session that works; the wait on a setup that runs; the end where the store holds no work item; `whyNoRun` read before the close; the store read before the sessions; `held?.item` read with no `?`; `setup?.state` read with no `?`.
- `waitSays`: the session's work no longer read; the setup's command not handed; the sessions read before the setup; the store's work item read with no `?`; `setup?.command` read with no `?`.
- `turnStands`: the daemon's close; the end where the store holds no work item; the stored base not handed to the read of where the worktree stands; `null` handed in place of no base; where the worktree stands not handed to `whyNoCommit`; the stop on the worktree's reason; the branch read after git.
- `stepAct`: the rest of `parked`; the rest of a run for the judgment alone; that rest read before `parked`; `reviewed`, `framed` and `unplanned` each no longer spared the guard; the guard not read; the judgment owed before the guard; the batch's write; the rest on the hold; the hold's mark; the hold read before the batch's test; the run's earlier start of the request not read; the request not started; each of the seven steps that build taken out of `BUILDS` alone, and `frame` added to it; the pull request stage taken out of `cleared`; the clear's sentence given round 0; the start of the request not handed at `cleared`; the rest of `reviewed`; its mark at the end of the route; the round not handed to its sentence; the rests of `framed` and `unplanned`; the start of the request not handed to a stage; the module's guard not owed before the gate.
- `judgedAct`: the park on the route asked; the park resting `rested`; the park's sentence saying nothing of the question; the rest of a run for the judgment alone; a build no longer read; the framer no longer read; the rest's sentence saying the question was asked; the built state not handed to the rest's sentence.

The guard no mutant took out is `?? null` in `waitSays`'s `(setup?.command ?? null)`: with it taken out, the run over `chain-turn.test.ts` passed (executed). `setup?.command` is `undefined` only where `setup` is, and `chain/says.ts#paneWorksSays` takes `null` as its default for an absent argument, so the mutant gives the same sentence (read). The build took out one clause no mutant could take out: `&& given.request !== null` in `stepAct`'s start of the request (`44c3a41b`), since a work item of no request gives `starts` as `null` with or without it (read).

**Each new case seen red.** Each of the 56 pairs ran again in a call of its own without `--bail=1`, and the cases each turned red were read from its output (executed). Each of the 26 cases of `chain-turn.test.ts` failed under at least one mutant of a clause its title names: 25 of them under those 56, and "reads where the worktree stands with no base where the work item stores none" under the `?? undefined` mutant, whose output names it.

**G3's orders, at `44c3a41b`.** Each mutant was written into the code as the phase leaves it and run through `agentic mutate` over G3's cases with `-t` and `--bail=1` (executed). The 1-minute loads before the runs stood between 3.20 and 4.40.

| Order | Mutant at `44c3a41b` | Result here | G3's result at the base |
|---|---|---|---|
| O1 | In `stepAct`, the hold read and rested on before the batch's test | red: "writes before its round the batch of a work item of" fails at its read of the commits after the head the start read, which hold no commit of the record | the same case, at the same read |
| O2 | In `runChain`, the `continue` after `recordNoBatch` taken out | red: "writes before its round the batch of a work item of" fails at its wait for the chain to rest, which times out at 30 s. Without the `continue` the act `writes batch`, which carries no `starts` and no step, asks `startRequest` with no request and reaches `const { step } = act` with no step, and the turn throws (read), so the chain stops where it rested before | "writes before its round the batch of a work item that" fails at its check that the batch's commit stands just before round 1's |
| O3 | In `runChain`, the guard handed to `stepAct` passes at `cleared`, and the guard is read after `runPullRequest` | red: "stops the step `cleared` before the" fails at the chain's stages, which list the pull request stage before the stop | the same |
| O4 | In `runChain`, the call of `startRequest` at the first pass taken out | red: "starts the work item that rested" fails at its wait for both chains to reach the end of their route | the same |
| O5 | `turnOpens` handed `whyNoRun` that gives `null` once the run started a stage | red: "starts no stage in a work" fails at the chain's stages, which list stages after the round | the same |
| O6 | `turnStands` handed `whyNoCommit` that gives `null` once the run started a stage | red: "starts no stage where the worktree" fails at the chain's sentence, which names the fix pass's failure in place of the stop | the same |

**The handings the phase moved.** No row is sorted `moved` or `cut`, so H3's third part names no row. The handings the table below lists, each a read handed to a function of `chain-turn.ts` or a place where `runChain` carries a function's result on, were mutated by hand at `44c3a41b`, with each counterpart at `1e8eca31`, each changing one thing. The paragraph after the table names the handings phase 1 did not mutate. Each ran through `agentic mutate` with `--bail=1` over the phase's daemon files: `chain-start.test.ts`, `chain-start-stopped.test.ts`, `chain-workflow.test.ts`, `chain-handover.test.ts`, `chain-handover-models.test.ts` and `chain-pull-request.test.ts` (executed). The base's runs put the base's `daemon-chain-run.ts` and `chain-start.test.ts` in the worktree as contract rule 22 states, and `git status --porcelain` printed nothing before and after. Each mutant that survived those files at the commit, P6 apart, then ran over six more files at both trees: `chain-handover-pane.test.ts`, `chain-pane.test.ts`, `daemon-creation-issues.test.ts`, `chain-route-change.test.ts`, `chain-handover-cut.test.ts` and `daemon-route-work-item.test.ts`, the files whose cases name the arms these mutants touch (executed). No other test file ran with these mutants.

| # | Handing | Base: daemon files | Commit: daemon files | Six more files, base and commit |
|---|---|---|---|---|
| P1 | `turnOpens` handed no reason of `whyNoRun` | red | red | - |
| P2 | The stop on `whyNoRun`'s reason not carried | red | red | - |
| P3 | `turnOpens` handed no session that works | red | red | - |
| P4 | `turnOpens` handed the store's work item with no setup | survived | survived | red at both |
| P5 | The wait not carried | red | red | - |
| P6 | The end at the top of the turn not carried | no verdict: timed out at 400 s (the base's mutant takes out the top's `if (this.closed) return;`, as P37's does) | survived | not run: the build read the commit's mutant as equivalent, as the paragraph after the table states |
| P37 | `turnOpens` handed a daemon that never closed | no verdict: timed out at 400 s | no verdict: timed out at 1200 s | - |
| P7 | `waitSays` handed no session that works | survived | survived | red at both |
| P8 | `waitSays` handed no setup | survived | survived | red at both |
| P10 | `turnStands` handed a daemon that never closed | survived | survived | survived at both |
| P11 | `turnStands` handed the work item read before the route's commit | survived | survived | survived at both |
| P12 | `turnStands` handed a read of where the worktree stands with no base | red | red | - |
| P13 | `turnStands` handed no reason of the worktree | red | red | - |
| P14 | The stop on the worktree's reason not carried | red | red | - |
| P15 | The end after the route's commit not carried | survived | survived | survived at both |
| P16 | `stepAct` handed a guard that refuses nothing | red | red | - |
| P17 | `stepAct` handed a batch never owed | red | red | - |
| P18 | `stepAct` handed a hold that never holds | red | red | - |
| P19 | `stepAct` handed a run that is never for the judgment alone | survived | survived | red at both |
| P20 | `stepAct` handed a run that never started its request | survived | survived | survived at both |
| P21 | `stepAct` handed no request | red | red | - |
| P22 | The start of the request not carried | red | red | - |
| P23 | The run's start of its request not kept | survived | survived | survived at both |
| P24 | A rest's state not carried | red | red | - |
| P25 | The hold's mark not carried | red | red | - |
| P26 | The mark at the end of the route not carried at `reviewed` | red | red | - |
| P27 | A rest's sentence not carried (at the base, the park's) | red | red | - |
| P28 | `judgedAct` handed no framer | red | red | - |
| P29 | `judgedAct` handed nothing built | red | red | - |
| P30 | `judgedAct` handed a run that is never for the judgment alone | survived | survived | survived at both |
| P31 | The state of the rest after the judgment not carried | red | red | - |
| P32 | The batch's write not carried | red | red | - |
| P34 | The clear's sentence not carried after a pull request stage that gives none | red | red | - |
| P35 | The module's guard before the gate not carried | red | red | - |

No mutant is red at the base and surviving at the commit, so no daemon case is brought back. P6 survived at the commit because an `ends` that `runChain` no longer returns on reaches `commitRouteChange` with no work item, which throws; the catch returns where the daemon closed, and the rest it writes otherwise finds no work item in the store (read). P10, P11, P15, P20, P23 and P30 survived at both trees over the twelve files, and are places of #1074's class: the orchestrator holds their lines in the file the hand-back names. P37's timeouts mean a case waits on a close the run no longer ends: a reader stands, and its failure is a hang and not a red line.

Handings phase 1 did not mutate: the judgment's outcome `judged`, handed to `judgedAct`, which the build left out of the table by oversight and no reason; `commitRouteChange(opened.held, true)`, which hands on the value `turnOpens` read from the store, as the base handed `owed`; `act.step` to `runPullRequest` and `const { step } = act`, which carry the object `stepUnder` gave; `branch` and `stands` from `turnStands`'s result beyond P12 to P14, since `chainBranch` gives the branch at both trees; and the sentence `waitSays` gives, carried to `chainSet` by lines the phase did not change. The `judged` handing was mutated after the phase, and is pinned at both trees. Round 1's probe handed `judgedAct` the judgment with `asked` forced false at `8010a0d0`, and four cases of `daemon-creation-issues.test.ts` failed (`trail/rounds/round-1.md` *Probes*). Round 1's fix pass ran the counterpart at the base `3cad5ca9`, whose `daemon-chain-run.ts` is the one phase 1's base `1e8eca31` holds (executed: `git diff --stat 1e8eca31 3cad5ca9 -- apps/desktop/src/daemon/daemon-chain-run.ts` prints nothing), with that commit's `daemon-chain-run.ts` and `stages-before-build.ts` put in the worktree as contract rule 22 states, through `agentic mutate` with `if (judged.asked) return rest(` written as `if (false) return rest(`, over `daemon-creation-issues.test.ts` alone. It was red, with four of its 21 cases failing, among them "judges the route alone after a creation from an issue on a picked branch that holds a build" (executed).

### The runs of the phase

- The files `node apps/desktop/scripts/tests-reading.mjs` listed for `apps/desktop/src/daemon/chain-turn.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/test/chain-turn.test.ts` and `apps/desktop/test/chain-start.test.ts`: 153 files, 44 of them of the layer `app`. The 109 others ran in one command, `node scripts/test-in-electron.mjs <109 files>` in `apps/desktop`, at `85d8f068` and again at `44c3a41b`: each run printed `Test Files 109 passed (109)` and `Tests 1041 passed (1041)` and exited 0 (executed). `citations.test.ts`, `file-sizes.test.ts`, `chain-turn.test.ts`, the five files of G5's phase 1 rows and `chain-start-stopped.test.ts` are among the 109. The 44 built-app files are the broad gate's, and did not run. `31767fcf` changed a comment of `chain-turn.test.ts` alone, after which that file ran and printed 26 passed (executed).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-start.test.ts`, the one changed file of the layer `daemon` or `pty`, at `44c3a41b`: 19 passed in 144.80 s, exit 0 (executed).
- `pnpm run typecheck` in `apps/desktop` at `44c3a41b`: exit 0 (executed).
- `node apps/desktop/scripts/citations.mjs` from the repository's top at `44c3a41b`: exit 0 (executed).
- The broad gate did not run (contract rule 2).

### Frame statements HEAD contradicts

- `frame/design.md` *Scope* item 1, "It decides two things": `chain-turn.ts` also decides, in `turnStands`, the turn's end and stop once the route's change is committed.
- `frame/design.md` H5, "deciding what *Scope* item 1 states and nothing else": the same function.
- `frame/design.md` *Scope* item 1, "`runChain` keeps every read, the store's": the top of the turn reads the store once where the base read it twice, as the departure above states.
