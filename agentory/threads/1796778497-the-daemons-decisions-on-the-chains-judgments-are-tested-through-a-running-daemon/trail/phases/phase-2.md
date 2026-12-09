# Phase 2: 1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon

## What this phase found

The phase started from `4d507bab`, phase 1's last record commit followed by the orchestrator's fix of `routing.md`. The build commit is `63dcc75b`. `be1e5443` added one assertion, with its comment, to the existing case "owes the pass where the gate owes nothing" of `chain-turn.test.ts` after a mutant survived the file, and is the commit the phase's runs below name. The release branch moved after phase 1 with #1158 (#1058) and #1154 (#1056). Of the files this work changes or reads by name, they change `daemon-chain-stage.ts` and `daemon-record.ts`, and they keep `OWLERY_DECIDES`, `chainCommit`, `decided`, `leftStep` and `withdrawn` with the names and signatures `judgment-records.ts` and `ChainRunSubject` read (executed: `git diff --stat HEAD...origin/release/v0.6.0` and `git show` of each). The phase did not merge the base: no frame row asks it of phase 2, and the merge is the orchestrator's.

### The frame judged before the build

`chain-turn.ts` stands as #1059 left it, and the step `fix-pass` hands the turn to the code after it in `runChain`, which read `gateBefore`'s answer and ran one of the six acts (read, at `4d507bab`). `chain/settlement.ts` and `chain/answers.ts` hold the names *Scope* items 3 and 4 join. No frame statement changes what phase 2 builds (read).

### The split

**`chain-turn.ts#fixPassAct` gives the act a turn owes at the step `fix-pass`.** It calls `chain/step.ts#gateBefore` with the run's state as the daemon's chain hands it, `settles: true`, and gives the judgment with the round the run's `judged` takes after a yes, `chained`, the settlement, the fold, the reframe with the round's fold, the stop with the sentence `runChain` threw where no fold of the round stands, or the pass with whether it is the second on its record (`passedBefore`). `runChain` keeps the read of the stored stages, each act's call, the throw of the stop, the set of `judged` after a yes and the loop's one act for each turn.

**`chain/settlement.ts#settlementSplit` and `#settledWhole` give the split and the whole.** The split gives the open `should` findings Owlery settles `follow-up`, its settlement of them, the findings the orchestrator is asked, in the order they are open, and whether Owlery settles alone. The whole puts the orchestrator's part and Owlery's in the order of the findings' numbers. `runSettlement` keeps the ledger's read, the prompt, the session and the call of `recordSettlement`.

**`chain/answers.ts#passFails` gives the sentence a fix pass fails with, or null.** `runFixPass` keeps the throw inside the record's callback, after the record's commit.

**Choices taken from `left to the build` rows** (`frame/plan.md` *Alternatives considered*, the rows on the act `chain-turn.ts` gives and on the names in `chain/settlement.ts` and `chain/answers.ts`):

- `fixPassAct` calls `gateBefore` rather than taking its answer, so the run's state and the standing go to one call, and `chain-turn.test.ts` reads the act from the same values the run hands.
- The act gives the round the run's `judged` takes after a yes, as `{ is: "judgment", judged }`, and `runChain` sets it where `runConvergence` gives yes.
- The names are `fixPassAct`, `PassRun`, `FixPassAct`, `settlementSplit`, `SettlementSplit`, `settledWhole` and `passFails`.

**The stop where no fold stands to reframe for is reached by no turn.** `gateBefore` owes the reframe only where the standing holds a fold of the round, so the act's stop cannot follow from one standing. *Scope* item 2 names it, and `chain-turn.test.ts` reaches it with a `Proxy` over the list of folds whose second `find` answers nothing, so the gate and the act read it apart. That case holds only while `gateBefore` calls `folds.find` exactly once before the act reads the list: a change of `gateBefore` that reads the folds twice, or not at all, turns the case red with no change of the act (read). The stop's sentence is pinned there (H3, mutant 13), and no daemon case reaches it (H3, V13).

**Citations.** The docstrings of `runChain`, `runSettlement` and `runFixPass` name `chain-turn.ts#fixPassAct`, `chain/settlement.ts#settlementSplit` and `#settledWhole`, and `chain/answers.ts#passFails`. The header comments of `chain-turn.ts`, `chain/settlement.ts`, `chain/answers.ts`, `chain-turn.test.ts`, `chain-settlement.test.ts` and `chain-answers.test.ts` name what each now holds. `node apps/desktop/scripts/citations.mjs` exited 0 at `be1e5443` (executed). `daemon-chain-run.ts` no longer imports `gateBefore`, `passedBefore`, `followUpsOf`, `followUpSettled`, `leftOpen` or `leftOpenAgain`.

**Frame statements phase 2 leaves untrue.** None that phase 1's record does not already name: *Scope* items 2 to 4 and the *Removes* rows of `runChain`, `runSettlement` and `runFixPass` hold as built (read).

### H1, the sort of phase 2's rows

Each row G5 gives phase 2 was read against the split at its title and body, and each stays `kept`, with what it asserts unchanged: the phase changed no line of `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-handover-cut.test.ts` and `chain-inspection.test.ts` (`git diff 4d507bab be1e5443 -- apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/chain-inspection.test.ts` prints nothing, executed). No row is sorted `moved` or `cut`, so no wiring mutant was run with a case left out.

#### `apps/desktop/test/chain-judgments.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "commits nothing where the answer closes" | kept | `chain-judgments.test.ts` (`daemon`) | - | The stored failure carried into the next pass's prompt at the person's next start, and the pass's fix kept on the branch. Read by this case. | The refusal is `build-stages.ts#recordFixPass`'s and the sentence carried on is `chain/step.ts#failedPass`'s (G4), which this part does not move. |
| "writes the round record back as" | kept | `chain-judgments.test.ts` (`daemon`) | - | A commit a hook refuses, the record written back in the worktree, and the next start's pass handed the sentence. Read by this case. | The write-back is `recordFixPass`'s (G4). |
| "stops the chain where a second" | kept | `chain-judgments.test.ts` (`daemon`) | `chain/answers.ts#passFails`, `chain-turn.ts#fixPassAct` | Whether the pass is the second handed to the pass and to its outcome (H3, V2 and V27), and the sentence carried to the stop (V23). Read by this case. | The calls hold each outcome and `second`. The case reads the ruling between the two passes and the roles of the sessions, which only the stored stages give. |
| "asks the orchestrator before the second" | kept | `chain-judgments.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct` | The act `judgment` run where it is owed, and the record after it given to the next prompts. Read by this case; O6 alone it does not pin (H3). | The calls hold the act and the round `judged` takes. The case reads the judgment's commit and the prompts after it to the chain's end. |
| "follows the orchestrator's no with" | kept | `chain-judgments.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct`, `chain/settlement.ts#settlementSplit`, `#settledWhole` | O7, the settlement's grounds handed to the pass of the next turn (H3); the findings asked handed to the prompt and the reading (V18, V20). Read by this case. | The calls hold the act and the split. The case reads two sessions and two turns. |
| "asks the orchestrator again before each" | kept | `chain-judgments.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct` | The stage failed with nothing recorded and the person's start asking again. Read by this case. | The refusal is `chain/judgments.ts#convergenceOf`'s (G4). |
| "settles the round at the ceiling" | kept | `chain-judgments.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct`, `chain/settlement.ts#settlementSplit` | The ceiling handed to the act from the daemon's options (V3), and the deferred finding's close with its heavy line. Read by this case. | The calls hold the settlement owed at the ceiling. The case reads the options and the round record. |
| "asks the judgment at a chain's" | kept | `chain-judgments.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct`, `chain/settlement.ts#settlementSplit`, `#settledWhole` | The act `chained` run where it is owed (V9), Owlery's follow-up findings handed to the prompt (V19) and Owlery's part in the whole (V21). Read by this case. | The calls hold the act and the split with a `should`. The case reads two commits and each session's prompt. |
| "starts no orchestrator session where the" | kept | `chain-judgments.test.ts` (`daemon`) | `chain/settlement.ts#settlementSplit` | Owlery's settlement alone, which starts no session (V16), and its settlement handed to the record (V17). Read by this case alone. | It is the one case end to end of that arm. |

#### `apps/desktop/test/chain-handover-cut.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "asks no second judgment of convergence" | kept | `chain-handover-cut.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct` | O6 (H3): the yes the record holds across a daemon's end, read by the next daemon's turn. Read by this case. | The call holds that a yes the record holds owes the fold. The case reads two daemons. |

#### `apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "asks no second fold for the" | kept | `chain-handover.test.ts` (`daemon`) | `chain-turn.ts#fixPassAct` | The act `reframe` run with the round's fold (V12), and the person's start running the framer again with no second fold. Read by this case. | The call holds the reframe owed. The case reads a stopped chain and a start. |

#### `apps/desktop/test/chain-inspection.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "writes no verdict where the daemon" | kept | `chain-inspection.test.ts` (`daemon`) | - | O5, the version's check after the session (phase 1's H3). Read by this case. | The check stays in `runInspection` (*Scope*, Out). |
| "fails the stage of an inspector" | kept | `chain-inspection.test.ts` (`daemon`) | - | The next start offering `cleared` and `withheld` alone again. Read by this case. | The refusal is `stage-records.ts#recordVerdict`'s and the offer is `inspectionBefore`'s (G4). |

Which case of the four files failed under each mutant is the frame's G5 reading and this phase's (read): `agentic mutate` prints no case name.

### H3, the mutation and order account

**The new decisions (executed).** At `63dcc75b`, in `apps/desktop`, one call for each file, each over its `logic` test file with `--bail=1`:

```
agentic mutate src/daemon/chain-turn.ts (18 pairs) --tests "node scripts/test-in-electron.mjs test/chain-turn.test.ts --bail=1"
agentic mutate: 18 mutants, 16 red, 2 SURVIVED, 0 with no verdict (18.6s)
agentic mutate src/daemon/chain/settlement.ts (10 pairs) --tests "node scripts/test-in-electron.mjs test/chain-settlement.test.ts --bail=1"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (11.9s)
agentic mutate src/daemon/chain/answers.ts (7 pairs) --tests "node scripts/test-in-electron.mjs test/chain-answers.test.ts --bail=1"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

The mutants took out or changed, in `fixPassAct`: the run's `judged` read for any round and not at all, the run's `first` set true, `settles` set false, the round `judged` takes, the judgment's arm, each of `chained`, the settlement and the fold taken out of the arm that gives them, the reframe's arm, the fold looked up for another round, the stop's test turned round, the stop's round, `second` set false and read for another round, the ceiling, the stored stages handed to the gate as none, and the standing not handed to the gate. In `settlementSplit`: Owlery's findings as none, the findings asked turned round and taken whole, Owlery's settlement as none, and `alone` turned round and set false. In `settledWhole`: the sort taken out and turned round, and each part dropped. In `passFails`: the second pass's arm taken out, its test of open findings taken out, and its sentence swapped; the first pass's arm taken out, its test of open findings taken out, its test of questions taken out, and its sentence swapped.

Two survived. `first: true` gives the same act, since `gateBefore` reads `run.first` only where `run.settles` is false (G10); it is equivalent, and survived again at `be1e5443` with `first: false` too. The stages handed to the gate as none survived, since no case owed the gate a different answer for a finished pass: `be1e5443` added to "owes the pass where the gate owes nothing" a framed round whose pass finished, which owes neither judgment nor fold, and the same mutant was red over `chain-turn.test.ts` at that commit (executed).

**Each new case seen red (executed).** The three test files at `be1e5443`'s parent `63dcc75b` were copied into a clone of the base `4d507bab`, with the worktree's `node_modules` linked in, and run there: `Tests  8 failed | 73 passed (81)`. The 8 are the phase's new cases, each failing with `TypeError: <function> is not a function`, and the 73 are the cases the files held at the base. The assertion `be1e5443` added is the one the stages mutant turns red at that commit, since the mutant survived the file before it (read).

**G3's orders, at `be1e5443` (executed).** Each mutant was written into the code as the phase leaves it and run through `agentic mutate`:

| Order | Mutant at `be1e5443` | Result here | G3's result at the base |
|---|---|---|---|
| O6 | After the act `judgment` answered yes, the fix pass run in the same turn on the standing read before the judgment | over "asks the orchestrator before the second" alone, `--bail=1 "--testNamePattern=asks the orchestrator before the second"`: survived (1 test ran, 23 skipped). Over `chain-judgments.test.ts`, `chain-handover-cut.test.ts` and `chain-handover.test.ts` whole: red, `Tests  1 failed \| 52 passed (53)`, "asks no second judgment of convergence" failing | the same: the first run passes, and the same case fails over the three files |
| O7 | After the settlement, the fix pass run in the same turn on the standing read before it | red over "follows the orchestrator's no with", `expected 'The fix pass of review round 2 of the…' to contain '\n- The orchestrator\'s settlement, d…'` | the same: the pass's prompt lacks the settlement's grounds |

The first O7 call wrote the case's name in single quotes, and its apostrophe left `agentic mutate` a `ValueError: No closing quotation` traceback, with nothing written to the file (`git status --porcelain` printed nothing after it); the call ran again with the name in double quotes.

**The handings the phase moved (executed).** Each wiring below was mutated by hand once at the commit `be1e5443` and once at the base `4d507bab`, each mutant changing one thing, and run through `agentic mutate` with `--bail=1` and a bound of 1,200 s over `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-inspection.test.ts` and `chain-handover-cut.test.ts`. The base's run was in a `git clone --no-local` of `4d507bab` under the crafter's scratch folder, with the worktree's two `node_modules` folders linked in; `git status --porcelain` of the clone named only those two links after it, and the worktree's printed nothing. The commit's call printed `26 mutants, 22 red, 4 SURVIVED, 0 with no verdict (1521.7s)`, and the base's `27 mutants, 21 red, 6 SURVIVED, 0 with no verdict (1551.3s)`. The 1-minute load read when the runs began was 3.29.

| # | Wiring | Base | Commit |
|---|---|---|---|
| V1 | The stored stages handed to the act before the pass | survived | red |
| V2 | Whether the pass is the second on its record, handed to the pass | red | red |
| V3 | The ceiling of rounds handed to the act | red | red |
| V4 | The run's `judged` handed to the act | survived | survived |
| V5 | The run's `judged` kept after a yes | survived | survived |
| V6 | The run's `first` handed to the act | survived | survived |
| V7 | The standing's folds handed to the act | red | red |
| V8 | The step's open findings handed to the act | red | red |
| V9 | Owlery's decision of no convergence run where it is owed | red | red |
| V10 | The settlement run where it is owed | red | red |
| V11 | The fold run where it is owed | red | red |
| V12 | The fold handed to the reframe | red | red |
| V13 | The stop's sentence where no fold stands to reframe for | survived | survived |
| V14 | The round's findings handed to the split | red | red |
| V15 | The open findings handed to the split | red | red |
| V16 | Owlery's settlement alone, which starts no session | red | red |
| V17 | Owlery's settlement handed to its record where it settles alone | red | red |
| V18 | The findings asked handed to the prompt | red | red |
| V19 | Owlery's follow-up findings handed to the prompt | red | red |
| V20 | The findings asked handed to the reading of the answer | red | red |
| V21 | Owlery's part in the whole settled | red | red |
| V22 | The whole settled in the order of the findings | survived | - |
| V23 | The sentence a pass fails with | red | red |
| V24 | A pass's failure carried at all | red | red |
| V25 | The findings left open handed to the outcome | red | red |
| V26 | The questions asked handed to the outcome | red | red |
| V27 | Whether the pass is the second, handed to the outcome | red | red |
| V28 | Owlery's follow-up findings handed to the reading of the orchestrator's answer (`settlementOf`'s fourth argument) | survived (round 1's fix pass, executed: in the phase's clone of `4d507bab`, 118.4 s, at a 1-minute load of 5.98) | survived (round 1's probe at `ce71d788`, whose `daemon-chain-run.ts` and four daemon files are `be1e5443`'s, executed by the proofer) |

No mutant is red at the base and surviving at the commit, so no daemon case comes back. V1 differs in form: at the base it empties the stages `gateBefore` reads alone, and at the commit the stages `fixPassAct` reads, which hands them to the gate and to `passedBefore` both, so the commit's form reaches the pass's `second` too. V22 has no form at the commit: the order is `settledWhole`'s, and its mutants in `chain-settlement.test.ts` are red (above). At the base no daemon case read it. V4, V5, V6 and V13 survived at both trees: V4 and V5 are the run's state `judged`, which G10 found read by no case at the daemon; V6 is equivalent, as above; V13 is the stop no turn reaches. V4, V5 and V13 are places of #1074's class, and the orchestrator holds their lines, with V22's, in the file the hand-back names. V28 survived at both trees too, and is a place of the same class: the phase did not mutate it, and round 1 found it (`trail/rounds/round-1.md` finding 1).

Handings phase 2 did not mutate, with why: the stored stages read from the store, `this.store.workItem(workItemId)?.item.chain?.stages ?? []`, whose text and place are unchanged from the base; `step` handed to `runSettlement`, `runFold`, `runFixPass` and `recordUnconverged`, unchanged from the base; and `settlementWhy`, `workItemCost` and `settlementOffers` in `runSettlement`, unchanged and handed no value the split gives. The list left out two handings phase 2 moved: the split's `followUp` handed to `settlementOf`, which round 1 mutated as V28 and which survived, and the orchestrator's part handed to `settledWhole`, which round 1's probe at `ce71d788` turned red.

### H2, the time of each changed file and each file of the phase's rows

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report for the file's layer, the load the 1-minute figure of `sysctl -n vm.loadavg` read just before the run, and the wait the seconds the launcher printed that the run waited for the machine's slots. The before runs were at `4d507bab` in the base clone, and the after runs at `be1e5443` in the worktree.

| File | Load before | Wait | Before, s | Load after | Wait | After, s |
|---|---|---|---|---|---|---|
| `chain-turn.test.ts` | 3.48 | 0.0 | 0.2 | 5.81 | 0.0 | 0.2 |
| `chain-settlement.test.ts` | 3.48 | 0.0 | 0.2 | 5.58 | 0.0 | 0.2 |
| `chain-answers.test.ts` | 3.48 | 0.0 | 0.2 | 5.58 | 0.0 | 0.2 |
| `chain.test.ts` | 3.48 | 0.0 | 0.3 | 5.58 | 0.0 | 0.2 |
| `chain-judgments.test.ts` | 3.48 | 0.0 | 55.4 | 5.58 | 0.0 | 55.5 |
| `chain-handover.test.ts` | 3.12 | 0.1 | 33.8 | 4.75 | 0.0 | 32.6 |
| `chain-handover-cut.test.ts` | 3.38 | 0.1 | 18.5 | 4.39 | 0.0 | 16.9 |
| `chain-inspection.test.ts` | 3.97 | 0.0 | 17.3 | 4.13 | 0.0 | 16.5 |

The three changed `logic` files went from 26, 21 and 26 cases to 30, 23 and 28. The five other files are unchanged and kept their counts, 57, 24, 19, 10 and 10, so their before and after are the same cases at two trees, and their times differ inside the spread of runs a few seconds apart.

| Source file | Lines at `4d507bab` | Lines at `be1e5443` |
|---|---|---|
| `apps/desktop/src/daemon/chain-turn.ts` | 242 | 284 |
| `apps/desktop/src/daemon/chain/settlement.ts` | 330 | 352 |
| `apps/desktop/src/daemon/chain/answers.ts` | 385 | 393 |
| `apps/desktop/src/daemon/daemon-chain-run.ts` | 860 | 858 |

No case left a daemon file, so the phase claims no saving.

### The runs of the phase

Each ran in the launcher's turn, in `apps/desktop`, at `be1e5443` unless the line says otherwise.

- Each file of H2 ran alone before, at `4d507bab` in the base clone, and after, and passed each time (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths the phase changed listed 194 test files: 24 of `logic`, 34 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 150 files outside `app` ran in one command, `node scripts/test-in-electron.mjs <150 files>`, which printed `Test Files  150 passed (150)` and `Tests  1722 passed (1722)` and exited 0, at a 1-minute load of 3.72 before and 10.83 after (executed). `chain-turn.test.ts`, `chain-settlement.test.ts`, `chain-answers.test.ts`, `chain.test.ts`, the four daemon files of the phase's rows, `citations.test.ts` and `file-sizes.test.ts` are among them. The phase added no test file, so `layers.test.ts` and `reach-guard.test.ts` were not added. The 44 built-app files did not run: they are the broad gate's.
- The phase changed no file of the layer `daemon` or `pty`, so no slowed run was owed.
- `pnpm run typecheck` in `apps/desktop`: exit 0 (executed). No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top: exit 0, "Each citation of a unit names a file that declares it." (executed).
- The broad gate was not run. It is the orchestrator's (`gaps.md` *Not verified*).
