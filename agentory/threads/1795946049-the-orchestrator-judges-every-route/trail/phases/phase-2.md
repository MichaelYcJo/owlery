# Phase 2: 1795946049-the-orchestrator-judges-every-route

## What this phase found

### The frame, judged against the tree before the build

The phase was built on `b6241d81`. #55's frame was read at `529ead61` with `git show`, and its branch was not checked out.

- **`frame/design.md` *Scope* item 5 does not hold where it says that `recordRouteJudgment` refuses where the worktree's `decisions.md` differs from the head's.** Its grounds are "so a person's uncommitted answer is never written over". At `b6241d81` that premise is false for a step written as every other block of the record is written. `decision-record.ts#writeRecord` builds each change on the record as the worktree holds it. `stage-records.ts#commitRecords` commits the record with every stage's commit, wherever it stands. `Daemon#commitOwed` says of a word that waits for a running chain that "its next stage's commit carries the record". So a step built on the worktree's record writes over no word of the person's, and the judgment's commit carries the word as every stage's commit does. The refusal would stop a judgment of direct on exactly the record a running chain holds a word in, since the word waits for the chain. The phase builds the step on the worktree's record and refuses nothing for it (*Decisions settled while building* 1). *User scenarios* row 5's last sentence, which pins the refusal, falls with it.
- **`frame/design.md` *Scope* item 6 says the daemon answers `markStepTaken` `done` "after it commits the change".** `Daemon#personWrote`, which the same item names, writes the record and answers before the commit, and commits the word in the worktree's turn, as `reverseDecision` and `answerQuestions` do. The phase answers in that order (*Decisions settled while building* 2).
- **The frame names no change to the reader of the person's owed words, and the mark needs one.** `decision-record.ts#owedWords` and `#holdsWords` read reversals and answers alone at `b6241d81`. A step marked taken would be written and never committed, since `Daemon#commitOwed` commits only where a word is owed. The phase adds `OwedWords.taken` (*Decisions settled while building* 3).
- **`docs/architecture.md` *Records are committed to the repository*, the paragraph opening "The daemon commits a person's word, a reversal or an answer", and its twin in `docs/architecture.ko.md` (line 301) name two kinds of the person's word.** A step marked taken is a third from this phase. `frame/design.md` `## Rule changes` holds no operation for that paragraph. The frame's fold is the orchestrator's.
- **The rest of the frame of phase 2 holds against the tree.** `record-blocks.ts`, `decision-record.ts#nextId`, `stage-records.ts#recordRouteJudgment`, `Daemon#personWrote`, `chain.ts#mergeOwed` and `daemon.ts#mergeRead` stand as *Grounding* reads them. #55's step form (`LeftStep`, `STEP_BLOCK`'s keys, the message `markStepTaken` and the two refusals of *The words*) is built as its *Data & interfaces* gives it.

### Decisions settled while building

1. **The step is built on the record as the worktree holds it, and the commit carries a word of the person's that no commit holds yet.** `recordRouteJudgment` computes the record's new text before it writes anything (`decision-record.ts#changedRecord`), so a record the step cannot be written into stops the judgment with the routing as it stood. It then writes the routing and the record in the worktree's turn, after the routing's second check. Grounds: the first item above. Judged against `frame/design.md` *Scope* item 5, whose aim is that no word of the person's is written over, and `skills/core/SKILL.md` *The rule a mechanism is kept against*, since a refusal would add a stop that guards against no loss. The case is in `test/chain-judgments.test.ts`, "builds the step of a judgment of direct on the record as the worktree holds it".
2. **`markStepTaken` is answered `done` once the mark is written, before its commit, as a reversal is.** The protocol's comment of the message says so, with the refusals and their sentences. Grounds: `Daemon#personWrote` and the message `reverseDecision` in `shared/protocol.ts`. Judged against `frame/design.md` *Scope* item 6.
3. **A step marked taken is a word of the person's that the daemon owes a commit of.** `OwedWords` gains `taken`, `holdsWords` reads a step that stands `taken`, and `owedWords` gives each step `taken` in the worktree's record and not in the committed one. The commit's subject is "chore: record that the person took step <id>" where that mark is the only word owed, and "chore: record the person's word" where it is owed beside another word, as `daemon.ts#wordSubject` already says for a mix. Grounds: the third item above. Judged against `frame/design.md` *Scope* item 6.
4. **`withStepTaken` throws the window's sentences itself.** "No step <id> stands in the work item's record." and "Step <id> is taken already." stand in `decision-record.ts`, and the daemon passes them on as it passes `withReversal`'s. An id that names a decision or a question names no step. Grounds: `frame/design.md` *Data & interfaces* *The words*, the row of `markStepTaken`.
5. **`lookStep` takes `Pick<OrchestratorRoute, "grounds" | "look"> & { route: "direct" }`, and gives `how` empty where the look is null.** A judgment of direct with no look then stops at `withStep`, whose grammar refuses an empty `how:`, and writes nothing. `chain.ts#routeJudgmentOf` refuses a direct with no look before that. Grounds: `frame/design.md` *Data & interfaces* gives `lookStep(judged: OrchestratorRoute & { route: "direct" })`, and the narrower type lets `recordRouteJudgment` pass the judgment without a cast.
6. **The work item carries `steps` always, and the last look keeps none.** `WorkItem.steps` is sent beside `decisions` and `questions`, an empty list where the record holds no step. `last-look.ts#lookOf` keeps its fields by name, so a look keeps no step, as it keeps no issue. The decision mark of phase 3 counts the steps `left` in the lists, which the look does not need. Grounds: `frame/design.md` *Data & interfaces*, `WorkItem gains: steps?: LeftStep[]`. The cases that pin a work item's fields, `test/daemon-run.ts#WORK_ITEM_FIELDS` and `#NO_RECORD`, and the look's `asLooked` in `test/daemon-inbox.test.ts`, name `steps`.
7. **A new record opens with a sentence that names the steps.** `decision-record.ts#head` said that each block is a decision or a question. It now says "one decision made for this work item without asking the person, one question it was parked with, or one step left for the person". A judgment of direct on a branch whose record does not stand creates the record with that head.
8. **The pane's `route` prints what it printed.** A judgment of direct on a built branch commits the step with the routing, and the command's answer names the route, the commit and `routeJudgedSays`, as before. The step stands in the commit the answer names. Phase 4 gives the bundle's row `route` its sentence about the step.

### What a later phase needs

- **The window reads `WorkItem.steps` and sends `markStepTaken`.** Phase 3 draws "1 step for you", the section "Steps for you" and "Mark taken" from them.
- **`decision-record.ts#changedRecord` is the record's text after a change, with nothing written.** `writeRecord` stands on it.

### Each case shown red

Every new or rewritten case was committed in `62f7fc03`, then shown red by `agentic mutate` with the unit it names broken, one call for each break, `--tests` naming that case alone with `-t` (executed). Each line gives the break, then the case that went red and the line it failed on:

- `STEP_BLOCK` taking `state: done`, and taking a block with no `does:`: `test/record-blocks.test.ts` "reads a step left for the person", on the line of each refusal.
- `KINDS` without `STEP_BLOCK`, `stepOf` reading every step `left`, and `stepOf` reading no `by:`: `test/decision-record.test.ts` "returns each step left for the person", on the line of the refusals and on the line of the steps.
- `nextId` reading no id of a refused step block: "gives a new block an id above one a refused block names", on `[1, 21]`.
- `withStep` writing no `by:`, and writing `state: taken`: "adds a step left for the person", on the block's text.
- `withStepTaken` with no guard of a step taken already, and finding a block of any kind by its id: "marks a step left as taken", on the throw of each.
- `owedWords` giving the steps `left`: "gives a step the written record holds `taken`", on `taken: [7]`.
- `head` with its earlier sentence: "creates the record with its head where none stands".
- `holdsWords` reading no step, `markStepTaken` writing no mark, and `owedCount` counting no step: `test/daemon-word.test.ts` "commits a step the person marked taken", on the wait for the commit. `wordSubject` with no line for one step: the same case, on the commit's subject. The record's read sending no step: the same case, on the inbox's step.
- `LOOK_DOES` cut, and `lookStep` giving the grounds as `how`: `test/chain-judgments.test.ts` "where it judges direct on a built branch", on the step's lines.
- The step written whether or not the branch holds a build, no step written, and the record not written: the same case, on the paths of the judgment's commit.
- The step built on an empty record in place of the worktree's: "builds the step of a judgment of direct on the record as the worktree holds it", on the reversed decision.
- The record's read sending no step: `test/chain-judgments.test.ts` "after the judgment of direct on a built branch", on the wait for the inbox's step. No step written: the same case, on the paths of the judgment's commit, and `test/chain-command.test.ts` "commits a judgment of direct on a built branch", on the same paths.
- `mergeOwed` with no guard of a cleared inspection: `test/chain-pull-request.test.ts` "from a branch the orchestrator judged direct", on the wait for the sentence that holds the merge.

The case of the held merge asserts that Owlery does not merge, so it stays green against the tree as it stood before the phase, and its red comes from the guard it names alone, as contract rule 15 asks. Each of the 27 breaks read `red`, and `git status` showed the source as committed after the last one (executed). The scripts and each run's output stand in this phase's scratch directory, `mutate.py` and `mutate/M01.txt` to `mutate/M27.txt`.

### What ran

Each run was from `apps/desktop`, one command at a time (executed). The runs before `62f7fc03` ran on the working tree that commit holds, but for two docstrings, of `chain-command.ts#route` and `Daemon#runRoute`, written after them; the baseline runs of `agentic mutate` at `62f7fc03` imported both modules and passed. The last two runs were at `31b18357`, whose one change is a comment of `daemon.ts`.

- `node scripts/test-in-electron.mjs test/record-blocks.test.ts test/decision-record.test.ts`, before the build: 14 failed and 106 passed, each new or rewritten case among the 14. After the build: 120 passed.
- `node scripts/test-in-electron.mjs test/record-blocks.test.ts test/decision-record.test.ts test/chain-command.test.ts`: 3 files, 163 passed.
- `node scripts/test-in-electron.mjs test/chain-judgments.test.ts`: 35 passed.
- `node scripts/test-in-electron.mjs test/daemon-word.test.ts`: 54 passed.
- `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts`: 22 passed.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`: first 3 failed and 106 passed. Two cases of the look failed on the new field `steps`, which the look does not keep, and one on the reader's refusal of an empty block, which now names `step:` among the openers. The phase rewrote the three expectations, and the second run passed 109.
- `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts`: 135 passed. It pins a work item's fields.
- `node scripts/test-in-electron.mjs test/records-migration.test.ts test/settle.test.ts test/inspection-state.test.ts`: 43 passed. Each reads `decisions.md` through `decision-record.ts`.
- At `31b18357`, `node scripts/test-in-electron.mjs test/chain-inspection.test.ts`: 20 passed. It reads the record of decisions through the daemon.
- At `31b18357`, `node scripts/test-in-electron.mjs test/chain.test.ts`: 129 passed. It reads `chain.ts`, which gained `lookStep`.
- `tsc -p <scratch>/tsconfig.json`, a scratch config over the changed source files, `daemon.ts`, `chain-command.ts`, `last-look.ts`, `settle.ts`, `github.ts`, the renderer's files that read the protocol, and every test file this phase changed or that reads the record: exit 0, with `--listFiles` naming the test files.
- Phase 4's search against `frame/keep-4.txt`: it prints the five lines opening with `<` that phase 1 left for phases 3 and 4, and none opening with `>`. The phase added no line of a kept kind, so the keep file is unchanged.

The plan's *Verified by* names `OWLERY_BACKGROUND=1 pnpm run test:app` at the phase's end. The spawn of this phase withheld it, and `gaps.md` names it.
