# Phase 1: 1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon

## What this phase found

The phase started from `f7376a22`, which merged the release branch at `a2777acb` into the work item's branch. `a2777acb` is #1059's squash merge (`gh pr view 1150` printed `MERGED`), so `runChain` was read as #1059 left it, calling `chain-turn.ts` at the top of a turn, once the route's change is committed, and once the step is read. The build commit is `34bf874b`. `d3f569f2` changed one case of the new test file, and is the commit the phase's runs below name.

### The frame judged against the merged tree before the build

The frame was read at `adcce7b0`, before #1059's last fold. `git diff adcce7b0 f7376a22 -- apps/desktop/src/daemon/daemon-chain-run.ts` changes `runChain`, `runFrame` and the imports alone. It leaves `runConvergence`, `recordUnconverged`, `runSettlement`, `recordSettlement`, `runFold`, `runRuling`, `runFixPass` and `runInspection` as the frame read them. `git diff --stat adcce7b0 f7376a22` names none of `chain-judgments.test.ts`, `chain-inspection.test.ts`, `chain-handover.test.ts` and `chain-handover-cut.test.ts` (executed). So no statement of the frame changes what phase 1 builds (read).

The statements the merged tree leaves untrue are statements of a state outside the branch, each dated to the frame's read, for the fold after the last phase:

- `frame/plan.md` *Technical context*, the bullet on #1059's `chain-turn.ts` and `chain-turn.test.ts` "which stand once #1059 merges": both stand at `f7376a22`.
- `frame/plan.md` *Overlap with the release*: #1059's row reads "framed and not built at `e65b3b81`", and #1059 merged as #1150. #1057's row reads "built and in review", and #1057 merged as #1143. #1051's row reads "pull request #1077", which merged. `gh pr view` printed `MERGED` for #1150, #1143 and #1077. #1058 has a remote branch and no pull request, and #1056 has pull request #1154, open (executed: `gh pr list --state all`).
- `frame/design.md` G7, "#1059's split takes lines out of it before this build starts": it did, and `daemon-chain-run.ts` held 863 lines at `f7376a22`.

The facts #1059's framer posted on #1060 hold at `f7376a22` (read): `chain-turn.ts#turnStands` stops the run after the route's commit, `turnOpens` reads the store once, and the step `fix-pass` hands the turn to the code after it in `runChain`, which reads `gateBefore`'s answer. No frame statement names any of these, so none is made untrue by them. #1058's branch keeps `OWLERY_DECIDES` in `daemon-chain-stage.ts`, which `judgment-records.ts` imports, and #1056's branch keeps the signatures of `RecordSubject.decided`, `leftStep` and `withdrawn`, which it types its writes by (executed: `git grep` and `git show` on each branch).

### The split

**`apps/desktop/src/daemon/judgment-records.ts` decides each judgment's record.** It holds `convergenceRecord`, `unconvergedRecord`, `settlementRecord`, `foldRecord`, `rulingStage` and `rulingRecord`. Each but `rulingStage` gives a `JudgmentRecord`: the writes in their order, each a decision or a step with the sentence the stage stops with where it is not written and whether the writes before it are then taken back; the files and subject of the commit; and whether a failed commit takes every write back. `rulingStage` gives the role the ruling's prompt names and the round its stage is listed at.

**`ChainRunSubject.recordJudgment` makes the writes, the commit and the take-backs, in the order each method made them at `f7376a22`.** Each write runs in turn. A write that is not written takes back the writes before it where the record says so, then throws its sentence. The commit follows with the method's stage, and a failed commit takes back every write where the record says so, then throws on. `runConvergence`, `recordUnconverged`, `recordSettlement`, `runFold` and `runRuling` keep their sessions, prompts and reads, and call it where each wrote and committed. `recordSettlement` keeps the read of the round's record at the head and `withSettlementCloses` before `recordJudgment`, so a record that refuses its close blocks still leaves no decision (O8). The close blocks name the decision's id, so `recordSettlement` hands `recordJudgment` a function of the ids written that gives the commit's write.

**Choices taken from `left to the build` rows** (`frame/plan.md` *Alternatives considered*, the rows on the names and shapes of `judgment-records.ts`'s functions):

- One method, `recordJudgment`, takes every judgment's writes, commit and take-backs, where five methods each held their own. The row leaves that to the build, and the methods are its only callers.
- The role of a ruling's asking stage is given by `rulingStage` from the asker's kind, since every call at `f7376a22` paired `build`, `fix-pass` with `crafter`, `round` with `proofer` and `inspection` with `inspector`. So `runRuling` no longer takes the role or the subject, and its callers in `runChain` and `runInspection` hand the kind, the round, the questions and, for the inspection, `defers`. *Scope* item 1 lists the role as an input of the ruling's record. The build derives it, which no reader outside `ChainRunSubject` sees, since `runRuling` is private.
- The stage's kind stays the literal `ruling` at `runStage`, as every other stage's kind does there. *Scope* item 1 lists "the kind and round the ruling's stage is listed at" among what the function gives, and `rulingStage` gives the round alone.
- The settlement's record takes an object of named values, since it takes seven.

**A gap of the frame the build filled.** `OWLERY_DECIDES`, the maker `owlery` of Owlery's decision and of the follow-up step, stands in `daemon-chain-stage.ts`, which the frame keeps as #1058 leaves it. `judgment-records.ts` imports it from there, so its `logic` file loads that module's imports. No process starts at that load: `judgment-records.test.ts` ran under the guard of `logic` with an import time of 1.16 s against the layer's budget of 5 s a file (executed). Moving the constant would change a file the frame gives to #1058. The framer reads this at the fold.

**A ground of a `left to the build` row the build found false.** The row on the names of `judgment-records.ts`'s functions says the `run*` methods and `judgment-records.test.ts` are their only readers. The comments of `chain/judgments.ts`, `chain/record-names.ts` and `chain/carried.ts` now cite `#unconvergedRecord`, `#convergenceRecord` and `#rulingRecord`, and `node apps/desktop/scripts/citations.mjs` refuses a citation of a name no file declares, so a later rename of these functions breaks that check until the comments follow. The build kept the names and wrote the citations, which the tree's convention asks of a comment that names where a fact is decided. The framer reads this at the fold.

**Citations.** The docstrings of `runConvergence`, `recordUnconverged`, `recordSettlement`, `runFold` and `runRuling` name the function of `judgment-records.ts` that now decides each record, and the file's header names the module. Three comments outside the file named a method for what the record now decides, and now name the function: `chain/judgments.ts#convergenceDecided` names `judgment-records.ts#unconvergedRecord`, `chain/record-names.ts#isRecordSubject` names `#convergenceRecord` and `#rulingRecord` for the judgments' subjects, and `chain/carried.ts`'s header names `#rulingRecord` beside `runRuling`. The header of `chain-judgments.test.ts` names `judgment-records.test.ts`. `node apps/desktop/scripts/citations.mjs` exited 0 at `d3f569f2` (executed). The header comment of `chain/settlement.ts` still cites `ChainRunSubject.runSettlement` for the daemon's run of the settlement, which stays true, and phase 2 changes that file.

**Frame statements the build leaves untrue, for the fold.**

- `frame/design.md` *Scope* item 1 gives the ruling's record "from the asking stage's kind, round and role", and has it give "the kind and round the ruling's stage is listed at". The build derives the role from the kind and gives the round alone (above).
- `frame/design.md` *Removes*, the row of `runConvergence`, says "The method keeps its session, its write, its commit and their order." The method keeps its session and calls `recordJudgment`, which makes the write and the commit in that order.
- `frame/design.md` *Removes*, the ruling's row, moves "the asker's kind, round, role and subject written at each call". The role and the subject left the calls. The asker's kind and round are still written at each call, as the inputs of `rulingStage` and `rulingRecord`.

### H1, the sort of phase 1's rows

Each row G5 gives phase 1 was read against the split at its title and body, and each stays `kept`, with what it asserts unchanged: the phase changed no line of `chain-handover.test.ts` and `chain-inspection.test.ts`, and of `chain-judgments.test.ts` its header comment alone (`git diff f7376a22 d3f569f2 -- apps/desktop/test/chain-*.test.ts`, executed). Each row's decision gained its calls in `judgment-records.test.ts` (`logic`). No row is sorted `moved` or `cut`, so no case left a daemon file.

#### `apps/desktop/test/chain-judgments.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "has a crafter's two questions ruled" | kept | `chain-judgments.test.ts` (`daemon`) | `apps/desktop/src/daemon/judgment-records.ts#rulingRecord` | The ruling's step and decision written by `recordJudgment` and carried in the ruling's one commit, and the next pass on the same record handed the committed record of decisions. Read by this case. | The calls hold each ruling's write. The case reads both writes in one commit and the next turn reading them, which only the daemon's commit and its next turn show. |
| "has a build's question ruled on" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#rulingStage`, `#rulingRecord` | The round `rulingStage` gives carried to `runStage`, and the subject carried to the commit (H3, W26 and W27). Read by this case. | The calls hold round 0 and the subject during the build. The case reads the asking build committing nothing and a fresh session building the phase again, in the commits' order. |
| "goes on after a ruling during" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#rulingRecord` | The ruling's commit read as Owlery's by the next build's check of the records, through its subject, and the asking build's file handed to the next build's prompt as a draft. Read by this case. | The call holds the decision of the kind `chosen` and the subject. The case reads the next build's check and prompt, which no call reads. |
| "has a proofer's question ruled on" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#rulingStage`, `#rulingRecord` | The role `proofer` handed to the ruling's prompt (H3, W25), the ruling run before the judgment of convergence, and the ledger naming the two sessions apart. Read by this case. | The calls hold the role and the round. The case reads the order of two sessions and the ledger. |
| "is taken out of the record of" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#settlementRecord` | The settlement's take-back carried by `recordJudgment` after a hook refuses the commit (O1; H3, W16). Read by this case. | The call holds `takesBack: true`. The case reads a hook's refusal and the next start's settlement leaving one decision at the head. |
| "stays in the record where it" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#rulingRecord` | A proofer's ruling left written after a refused commit (O4; H3, W30). Read by this case. | The call holds `takesBack: false` for a round's question. The case reads the next commit carrying the ruling once. |
| "is taken out of the record likewise" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#rulingRecord` | An inspector's ruling taken back after a refused commit (O3; H3, W29). Read by this case. | The call holds `takesBack: true` for an inspector's question. The case reads the next start ruling again and the record holding one carried question. |
| "settles the round at the next" | kept | `chain-judgments.test.ts` (`daemon`) | `judgment-records.ts#unconvergedRecord` | Owlery's decision taken back after a refused commit (O2; H3, W8), and the next start settling with no judgment across two chains. Read by this case. | The call holds the decision and `takesBack: true`. The case reads two chains and a refused commit. |

#### `apps/desktop/test/chain-handover.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "commits the orchestrator's choice easiest to" | kept | `chain-handover.test.ts` (`daemon`) | `judgment-records.ts#rulingRecord` | The decision's `heavy:` line carried to the record (H3, W37) and on to the work item the client lists, in a hand-over that runs to its route's end. Read by this case. | The call holds the decision with its heavy line. The case reads the line in the list a client is sent. |
| "commits a fold of the kind" | kept | `chain-handover.test.ts` (`daemon`) | `judgment-records.ts#foldRecord` | The folded findings and grounds handed to the fold's record (H3, W21 and W22), the reframe stage, the order of the fold's, the reframe's and the pass's commits, and the pull request body's table of stages. Read by this case. | The call holds the fold's decision. The case reads three stages and their commits in order. |
| "commits a fold of no finding" | kept | `chain-handover.test.ts` (`daemon`) | `judgment-records.ts#foldRecord` | The fold of no finding written and the gate's answer after it, a fix pass with no frame stage. Read by this case alone. | It is the one case end to end of a fold answered no. |

#### `apps/desktop/test/chain-inspection.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "has the question of an undecided" | kept | `chain-inspection.test.ts` (`daemon`) | `judgment-records.ts#rulingStage`, `#rulingRecord` | The inspector's ruling committed under its own subject (H3, W28), and the inspection run again on the head that holds the decision with no gate. Read by this case. | The calls hold the role, the round and the subject. The case reads the next inspection and its prompt. |
| "leaves the step the orchestrator rules" | kept | `chain-inspection.test.ts` (`daemon`) | `judgment-records.ts#rulingRecord` | The step's maker carried to the record (H3, W38), and the inspection run again with no gate. Read by this case. | The call holds the step by `orchestrator`. The case reads the record and the next inspection. |
| "rules on the first two undecided" | kept | `chain-inspection.test.ts` (`daemon`) | `judgment-records.ts#rulingRecord` | The questions handed to the ruling's record, which the carried question names (H3, W31), three rulings across inspections, and the later prompt offering `cleared` and `withheld` alone. Read by this case. | The call holds the carried question's decision. The case reads three inspections in turn. |

The Wiring cells name the H3 mutant of each wiring the row reads. Which case of the four files failed under each mutant is the frame's G5 reading and this phase's (read): `agentic mutate` prints no case name.

### H3, the mutation and order account

**The new decisions (executed).** At `d3f569f2`, in `apps/desktop`:

```
agentic mutate apps/desktop/src/daemon/judgment-records.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/judgment-records.test.ts --bail=1" (68 --replace pairs)
agentic mutate: 68 mutants, 68 red, 0 SURVIVED, 0 with no verdict (73.7s)
```

The mutants took out or changed, in `convergenceRecord`, `unconvergedRecord` and `foldRecord` each: the answer's reading handed to the sentence (the yes or no, the chains, the folded findings), the grounds, the decision's kind, its maker, the sentence where it is not written, the take-back before it, the files, the subject's round and the take-back after a failed commit. In `settlementRecord`: the record's path from the worktree's top handed to the step, the branch, the round's findings, the step's maker, its sentence and its take-back of the decision, the step's guard, the decision's sentence, grounds, heavy line, maker, kind and unwritten sentence, the decision's own take-back, the step dropped from the writes, the files' order, the subject's round and the take-back after a failed commit. In `rulingStage`: each of the three roles and the round 0 of a build. In `rulingRecord`: a step's maker and its `does:`, the step's and the defer's arms, the defer's question, its absent question, heavy line, kind and maker, a decision's kind, heavy line and maker, the unwritten sentence, a step's take-back, the inspector's subject, the build's subject, the take-back after a failed commit taken out and set for every asker, and the files. In the two subjects: the round and the phase. No guard of the module went untaken.

**Each new case seen red (executed).** Against the base, in a clone of `f7376a22` with the worktree's `node_modules` linked in, `judgment-records.test.ts` failed with `Cannot find module '../src/daemon/judgment-records'`. Then the 68 pairs ran again with each run's failing case names kept, and each of the file's 10 cases failed under at least one mutant: "writes the no in the sentence that owes the settlement" under one, and the others under three to fourteen.

**G3's orders, at `d3f569f2` (executed).** Each mutant was written into the code as the phase leaves it and run through `agentic mutate` over G3's case, with `--bail=1`:

| Order | Mutant at `d3f569f2` | Result here | G3's result at the base |
|---|---|---|---|
| O1 | `settlementRecord` gives `takesBack: false` | red: "is taken out of the record of" fails at its read of the record after the refused commit, `expected [ { id: 1, kind: 'route', …(6) } ] to deeply equal []` | the same case, at the same read |
| O2 | `unconvergedRecord` gives `takesBack: false` | red: "settles the round at the next" fails, its record still holding Owlery's decision | the same |
| O3 | `rulingRecord` gives `takesBack: false` for every asker | red: "is taken out of the record likewise" fails, the record holding four entries where it reads three | the same |
| O4 | `rulingRecord` gives `takesBack: true` for every asker | red: "stays in the record where it" fails, the record lacking the ruling's decision | the same |
| O5 | In `runInspection`, the version's check moved before `runStage` | red: "writes no verdict where the daemon" fails, `The chain stopped: …` where it reads `The inspector's session failed: …` | the same |
| O8 | In `recordSettlement`, `withSettlementCloses` called only inside the commit's write, after the decision and the step are written | survived `chain-judgments.test.ts` whole (113.6 s) | survived the same file: unpinned at the base |

O6 and O7 stand in `runChain`'s turn at the step `fix-pass`, which phase 1 did not change. O8 stays a place of #1074's class at the commit.

**The handings the phase moved (executed).** Each wiring below was mutated by hand once at the commit `d3f569f2` and once at the base `f7376a22`, each mutant changing one thing, and run through `agentic mutate` with `--bail=1` and a bound of 1,200 s over `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-inspection.test.ts` and `chain-handover-cut.test.ts`. The base's run was in a `git clone --no-local` of `f7376a22` under the crafter's scratch folder, with the worktree's two `node_modules` folders linked in. `git status --porcelain` of the clone named only those two links after it, and the worktree's printed nothing. The commit's call printed `38 mutants, 27 red, 11 SURVIVED, 0 with no verdict (2749.2s)`, and the base's `36 mutants, 25 red, 11 SURVIVED, 0 with no verdict (2741.7s)`. The 1-minute load read when the runs began was 12.71.

| # | Wiring | Base | Commit |
|---|---|---|---|
| W1 | The convergence's yes or no handed to its record | red | red |
| W2 | The convergence's grounds handed to its record | red | red |
| W3 | The convergence's round handed to its record, its sentence and subject (one span at the base) | red | red |
| W4 | The convergence's stage, its refused calls and record change, carried to its commit | survived | survived |
| W5 | The convergence's answer given back to the run's `judged` | survived | survived |
| W6 | The chains at their third finding handed to Owlery's decision | red | red |
| W7 | The round handed to Owlery's decision (one span at the base) | red | red |
| W8 | Owlery's decision taken back where its commit fails | red | red |
| W9 | The findings settled handed to the settlement's record (one span at the base) | red | red |
| W10 | Who settled handed to the settlement's decision | red | red |
| W11 | The directory from the worktree's top handed to the follow-up step | red | red |
| W12 | The round's findings handed to the follow-up step | survived | survived |
| W13 | The branch handed to the follow-up step | survived | survived |
| W14 | The round handed to the settlement's record | - | red |
| W15 | The round's record read and written at the path the record gives | red | red |
| W16 | The settlement taken back where its commit fails | red | red |
| W17 | The close blocks written by the settlement's commit | red | red |
| W18 | The settlement's decision id handed to its close blocks | red | red |
| W19 | The settlement's stage carried to its commit | survived | survived |
| W20 | The settlement's decision taken back where its step is not written | survived | survived |
| W21 | The folded findings handed to the fold's record | red | red |
| W22 | The fold's grounds handed to its record | red | red |
| W23 | The round handed to the fold's record (one span at the base) | red | red |
| W24 | The fold's stage carried to its commit | survived | survived |
| W25 | The asking stage's role handed to the ruling's prompt | red | red |
| W26 | The round a ruling's stage is listed at | red | red |
| W27 | A build's ruling committed under the judgment during the build | red | red |
| W28 | An inspector's ruling committed under its own subject | red | red |
| W29 | An inspector's ruling taken back where its commit fails | red | red |
| W30 | No other asker's ruling taken back where its commit fails | red | red |
| W31 | The questions handed to the ruling's record, which a carried question names | red | red |
| W32 | The ruling's stage carried to its commit | survived | survived |
| W33 | A step's id taken back as a step, not a decision | survived | survived |
| W34 | The sentence of a write that is not written | survived | survived |
| W35 | The record of decisions carried in the settlement's commit beside the round's record | survived | survived |
| W36 | Every judgment's subject carried to its commit | - | red |
| W37 | A decision's heavy line carried to the record | red | red |
| W38 | A step's maker carried to the record | red | red |

No mutant is red at the base and surviving at the commit, so no daemon case comes back. W4, W5, W12, W13, W19, W20, W24, W32, W33, W34 and W35 survived at both trees and are places of #1074's class; the orchestrator holds their lines in the file the hand-back names. W5 is the run's state `judged`, which G10 found read by no case at the daemon.

Seven of the mutants differ in form between the trees, and the record says how. W14 and W36 have no one-place form at the base, where the round and the subject stand at several lines of each method, and ran at the commit alone. W20, W33 and W34 change `recordJudgment` at the commit, which every judgment calls, and at the base the one method the wiring stood in: the settlement's step for W20, the ruling's ids for W33 and the ruling's sentence for W34. W35 drops the record of decisions from the commit at both trees, which at the commit's form reaches only the settlement, the one judgment of two files. W37 drops the heavy line of every decision at the commit and of a ruling's decision at the base.

Handings phase 1 did not mutate, with why: `rulingsOf(answer, asks.length, defers)` and `convergenceOf(answer)` and `foldOf(answer, open)`, whose text and place are unchanged from the base, only now handed on as a value; the `directory` handed to each record, which W15, W17 and W35 reach through the files it makes; and `item` and `item.id` handed to `recordJudgment`, which every write and commit reads, so that any mutant of them reaches every row at once.

**Guards no mutant took out.** None of `judgment-records.ts`. In `recordJudgment`, the `throw error` after each take-back and the order of the writes before the commit were not mutated alone: the order is the method's loop, and W16, W29 and W30 read the take-back at the commit (read).

### H2, the time of each changed file and each file of the phase's rows

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report for the file's layer. The load is the 1-minute figure of `sysctl -n vm.loadavg`, read just before each run, and the wait is the seconds the launcher printed that the run waited for the machine's slots. The before runs were at `f7376a22`, before any edit. The after runs were at `d3f569f2`, after the mutation runs.

| File | Load before | Wait | Before, s | Load after | Wait | After, s |
|---|---|---|---|---|---|---|
| `judgment-records.test.ts` (new) | - | - | - | 3.84 | 0.0 | 0.2 |
| `chain-judgments.test.ts` | 8.61 | 0.0 | 63.8 | 3.84 | 0.0 | 56.6 |
| `chain-inspection.test.ts` | 8.50 | 0.1 | 35.9 | 3.53 | 0.0 | 16.2 |
| `chain-handover.test.ts` | 17.43 | 0.0 | 60.3 | 3.41 | 0.0 | 33.1 |
| `chain-handover-cut.test.ts` | 22.08 | 0.1 | 27.6 | 3.28 | 0.0 | 17.2 |

Each file kept its count of cases: 24, 10, 19 and 10. The phase changed a comment of `chain-judgments.test.ts` and no line of the other three, which hold the rows and the orders' cases, so their before and after are the same cases at two trees. Each after run took less time than its before run at a load less than half of it, so the times show the load and not the change.

| Source file | Lines at `f7376a22` | Lines at `d3f569f2` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-run.ts` | 863 | 860 |
| `apps/desktop/src/daemon/judgment-records.ts` (new) | - | 162 |
| `apps/desktop/src/daemon/chain/carried.ts` | 34 | 35 |
| `apps/desktop/src/daemon/chain/judgments.ts` | 617 | 617 |
| `apps/desktop/src/daemon/chain/record-names.ts` | 184 | 184 |

No case left a daemon file, so the phase claims no saving.

### The runs of the phase

Each ran in the launcher's turn, in `apps/desktop`, at `d3f569f2` unless the line says otherwise.

- Each file of H2 ran alone before and after, and passed each time (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the seven paths the phase changed listed 223 test files: 45 of `logic`, 42 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 179 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts` added, since both read every file of `apps/desktop/test/`, where the phase added one, ran in one command, `node scripts/test-in-electron.mjs <181 files>`, which printed `Test Files  181 passed (181)` and `Tests  2039 passed (2039)` and exited 0, at a 1-minute load of 2.51 before and 10.95 after (executed). `judgment-records.test.ts`, the three files of the phase's rows, `chain-handover-cut.test.ts`, `citations.test.ts` and `file-sizes.test.ts` are among them. The 44 built-app files did not run: they are the broad gate's.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-judgments.test.ts`, the one changed file of the layer `daemon` or `pty`: 24 passed in 330.7 s, exit 0, at a load of 3.68 (executed).
- `pnpm run typecheck` in `apps/desktop`: exit 0 (executed). No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top: exit 0, "Each citation of a unit names a file that declares it." (executed).
- The broad gate was not run. It is the orchestrator's (`gaps.md` *Not verified*).
