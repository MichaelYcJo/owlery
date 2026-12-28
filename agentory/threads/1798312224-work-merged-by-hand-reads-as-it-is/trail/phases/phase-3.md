# Phase 3: 1798312224-work-merged-by-hand-reads-as-it-is

## What this phase found

**The frame against the tree.** The frame was drawn on 2026-12-27, and the base moved after it. The branch took the base in first, and `62c87719b` folded the frame, judged against the code of the merges themselves:

- #2127 made a merged line count every step left for the person. *Scope* item 6 and R4 asked for that, so the phase changes nothing on the line, and its row in *Rule changes* is gone.
- #2023 lets a person answer or carry a stage's question in "Settle the records…". H2 said that a block by the orchestrator is the only ruling, and now names that answer and that carry too.
- #2059 and #2026 changed no statement of this phase.

**Taken from the rows left to the build.**

- What wakes the act: the daemon's pass over the commits (`daemon-reads.ts`), which runs every three seconds while a window is connected, and each read of the lists. It holds the worktree's turn where that turn is free, and asks again at the next pass where it is not. After git, a hook or a planted repository stopped it, it waits as long as an owed word waits (`word-tries.ts`), or until the head moves. Judged against S20 and S21.
- The step's `how:`: `unruled-questions.ts#unruledStep`. It gives the question's options and default, and says whether the work merged and whether the step can be marked taken now. The proofer reads the four texts in `apps/desktop/test/unruled-questions.test.ts`.

**One question stands in one place.** The frame did not say what joins the step to a settle, since #2023 came after it. Judged against `docs/architecture.md`, the rule on the states of a decision and a question.

- The window is sent no stage's question, so in the work item's view the question stands as the step alone. A settle lists the question, and lists no such step.
- An answer or a carry at a settle is written in the main checkout. The daemon writes it into the work item's own record too, and marks the step there taken (`UnruledQuestionsSubject.ended`).
- "Mark taken" is written in the worktree, which no settle reads. The view says so under the step, as it does under a step that files an issue. `docs/design.md` states that sentence, which no row of *Rule changes* names.
- A step once taken is a ruling (`stage-rulings.ts`), so a record that reaches the base with it asks nothing at a settle.

**Gaps of the frame filled.**

- The act before a merge wrote its decision first and the kept blocks after it. The ids then differed from those the window had shown. The kept blocks now come first, then the steps, then the decision (`cut-stage-files.ts#tells`), so a step keeps the id it was shown under. The proofer reads it in "tells it once the work merged" of `apps/desktop/test/cut-stage-files.test.ts`.
- "Mark taken", or any other word of the person, can come before the act wrote the step. The word then writes what is owed first (`daemon-word.ts`, `UnruledQuestionsSubject.owed`). The third case of `apps/desktop/test/daemon-unruled-questions.test.ts` holds it.
- A pull request can merge while the chain runs. That chain may still have the question ruled on, so the step waits until it rests.
- The commit has a subject of its own, `UNRULED_SUBJECT`, where it holds the steps alone. Where it holds what a stage left, the subject is the one that act had.
- The rule on such a question stands in `docs/architecture.md` and its Korean edition, as the row of *Rule changes* has it.

**What decides the control, and what decides the step after it.**

| The act | Decides by | What it writes decides by |
|---|---|---|
| A step is shown | the record as read, the kept commit, whether the work merged, is archived, has its worktree and has a running chain | the act after a merge and a person's word read the same four and the record again in the worktree's turn; a test compares the ids |
| "Mark taken" | the step's id as shown | the record's text once the owed blocks are in it, by the same ids |
| An answer or a carry at a settle | the question's id in the main checkout's record | the work item of that repository whose own directory bears the name, and the question of that id in its record. The two texts are not compared: a record's ids only grow, and the main checkout's record is the work item's own as it merged |

**Where each text of a stage stands, and whether a merge by hand keeps its question in sight.** Read from what `stage-commit.ts#commitRecords` and `daemon-chain-stage.ts#recordFailed` keep, over the kinds of `stage-commit-kept.ts#KEPT_KINDS`, after the inspection of the second pull request found the inspector's question in none of the blocks. "Kept" is the commit the daemon keeps while git or a hook refuses it.

| The stage, and what it can leave to the person | Where it stands, committed or kept | After a merge by hand | What holds that |
|---|---|---|---|
| A build, a round, a fix pass, a pass on line comments, on a failed check or on a merge: a question | an `ask` block of `decisions.md`, kept in `blocks` | a step | `unruledQuestions`; `apps/desktop/test/daemon-unruled-questions.test.ts` (S17, S18) |
| An inspection: the question of an `undecided` verdict | `inspection.md`, kept in `texts` and in no block | a step, by this fix. It was lost before | `chain/inspector-ruling.ts`; the same file (S30) |
| An inspection past the ceiling of rulings that asks again | in no record: Owlery refuses the answer and the stage fails | as before a merge: the session's answer alone holds it. The orchestrator ruled on the questions before it, or carried one to the person as a heavy decision | `stage-records.ts#recordVerdict` |
| An inspection: the reason of a `withheld` verdict | `inspection.md`, kept in `texts` | no question. *Cases left out* | none |
| A frame: a row of `frame/questions.md` a person answers, of a work item handed over from an issue | a `question` block of the batch, kept in `blocks` | the question it was, which the person still answers where they did before | `unruled-questions.ts` leaves it; `apps/desktop/test/cut-stage-files.test.ts` |
| A frame: the same row of a work item with no issue, and a row the work or a measurement answers | `frame/questions.md`, a file of the framer's session that `paths` names | as before a merge: nobody is asked, and the default is built | `stages-before-build.ts#recordFrame` |
| A route judged by the orchestrator | `routing.md`, with its reasons as decisions | no question. A decision stays as it is, a heavy one on the line. Its commit is not kept: what is refused stands in the worktree's record | the record as read |
| A round: a finding | the round's record, kept in `texts` | no question. One put off to the person is a step of the judgment that put it off. *Cases left out* | the kept blocks |
| A weighing, a settlement or a ruling: a step, or a question carried to the person | a `step` or a heavy `decision` block. The commit is not kept, and what is refused stands in the worktree's record | the step and the decision stay. Where that record goes with the worktree, the question it ruled on has no ruling again and becomes a step | `stage-rulings.ts`, `chain/inspector-ruling.ts` |
| Any stage: an action it leaves, a finding outside the work, a file it changed on the machine | `step` and `decision` blocks, kept in `blocks` | the same step and decision | S17 |
| A stage that failed | the same blocks, kept, but where it ended at the usage limit: then in the worktree's record alone | the same as each kind above, from the record or what is kept | `daemon-chain-stage.ts#recordFailed` |
| A kept commit that does not read | nowhere | a heavy decision that says so | S22 |
| The gate and the pull request's stage | they run no session | no question | none |

**For #2037, which holds a record against a session's own writing.** Read in its branch at `29cc4e800`; no program ran over the two together.

- Both change `cut-stage-files.ts#tells` and `#mayOwe` and the call of `commitRecords` there. The order of the blocks (kept, steps, decision) has to survive the merge of the two.
- A step with `by: owlery` and the opening of H2 is written by the daemon alone. Once `taken` it is a ruling, so its guard has to refuse a session both the block and that state.
- Both change `stage-rulings.ts`, `record-names.ts`, `daemon-word.ts`, `daemon-settle.ts` and `daemon-carry.ts`.

**The seams and the units, each broken alone.** `<scratch>` is the builder's scratch folder; each command ran in `apps/desktop` with `--tests "node scripts/test-in-electron.mjs <the file named> --bail 1"`.

```
agentic mutate src/daemon/unruled-questions.ts <34 pairs: each condition of the steps' words, of what is shown, of the act, of a person's word and of a settle's end> over test/unruled-questions.test.ts --out <scratch>/mutants-unruled
agentic mutate: 34 mutants, 34 red, 0 SURVIVED, 0 with no verdict (77.3s)
```

```
agentic mutate src/daemon/chain/stage-rulings.ts <3 pairs> over test/unruled-questions.test.ts and test/stage-questions.test.ts --out <scratch>/mutants-rulings-b
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (34.7s)
```

```
agentic mutate src/daemon/cut-stage-files.ts <10 pairs> over test/cut-stage-files.test.ts --out <scratch>/mutants-cut-b
agentic mutate: 10 mutants, 8 red, 2 SURVIVED, 0 with no verdict (266.5s)
```

The two survivors were one check made twice, before the worktree's turn and in it. `b3f06c2fc` keeps the one in the turn:

```
agentic mutate src/daemon/cut-stage-files.ts <2 pairs: a running chain, another holder of the worktree> over test/cut-stage-files.test.ts --out <scratch>/mutants-cut2-c
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.6s)
```

```
agentic mutate src/daemon/daemon-record.ts <3 pairs: the record read, the record of no files, the worktree gone> over test/daemon-unruled-questions.test.ts --out <scratch>/mutants-seams-record-c
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (39.2s)
```

Before the case of a worktree and a branch that are both gone was written, two of those three survived.

```
agentic mutate src/renderer/view/decisions.ts <4 pairs> over test/view-decisions.test.ts --out <scratch>/mutants-view
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (24.9s)
```

One pair each, every one with the last line `red: the cases failed against the mutation (exit 1)`: `src/shared/finding-step.ts` (who left the step) over `test/unruled-questions.test.ts` and `test/view-decisions.test.ts`, `src/daemon/chain/record-names.ts` (the subject) over `test/chain-prompts.test.ts`, and over `test/daemon-unruled-questions.test.ts` the calls in `src/daemon/daemon-word.ts` (what is owed goes before a word), `src/daemon/daemon-reads.ts` (the pass asks for the act), `src/daemon/daemon-settle.ts` (an answer at a settle) and `src/daemon/daemon-carry.ts` (a carry).

The units of the inspector's question, added after the inspection of the second pull request, each broken alone:

```
agentic mutate src/daemon/chain/inspector-ruling.ts <10 pairs> over test/unruled-questions.test.ts: 10 mutants, 10 red
agentic mutate src/daemon/unruled-questions.ts <8 pairs> over test/unruled-questions.test.ts: 8 mutants, 8 red
agentic mutate src/daemon/cut-stage-files.ts <6 pairs> over test/cut-stage-files.test.ts and test/unruled-questions.test.ts: 6 mutants, 6 red
agentic mutate src/daemon/daemon-record.ts <1 pair: the verdict read> over test/daemon-unruled-questions.test.ts: red
agentic mutate src/renderer/view/decisions.ts <1 pair> over test/view-decisions.test.ts: red
```

**What ran.** `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints 648 files: 141 of the layer `logic`, 197 `process`, 172 `daemon`, 40 `pty` and 98 `app`.

- The 141 `logic` files ran and passed at `225945aef`.
- The 110 files of the layers `process`, `daemon` and `pty` that name a unit the phase changed ran and passed at `f3c788e67`. After the later changes, the 41 files of the layers `process` and `daemon` whose names hold a cut stage, a settle, a carry, a record, a word, a stage's question, or merged or archived work ran and passed at `225945aef`.
- `apps/desktop/test/daemon-unruled-questions.test.ts`, `apps/desktop/test/cut-stage-files.test.ts` and `apps/desktop/test/record-source.test.ts`, the files of the layers `process` and `daemon` that the phase added or changed, ran once more with `OWLERY_TEST_SLOW=1` and passed.
- `pnpm run typecheck` and `node scripts/documents-check.mjs` passed.
- The run on the real path is the first case of `apps/desktop/test/daemon-unruled-questions.test.ts` (S17, S19, S23): the daemon's own chain, a real git and a real hook, with the agent's session and `gh` as stand-ins.
- No file of the layer `app` and no screenshot ran.

**The two reads of the change's sentences.** They cover this branch's commits. `changelog.md` holds nothing of this phase, and its part of the first read goes with the commit that writes it.

```
git grep -nE 'before its chain.s next stage|before the chain.s next stage' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
git grep -nE 'has its ruling where|ruling is the mark|answer is its ruling|is its ruling' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
git grep -cE 'steps? (left )?(by|of) Owlery|by Owlery itself|by: owlery' -- docs apps CLAUDE.md scripts
git grep -cE 'that has no ruling|no ruling on|has no ruling' -- docs apps CLAUDE.md scripts
git grep -cE 'no settle reads' -- docs apps CLAUDE.md scripts
git grep -cE 'record holds a step|steps? left for (the|a) person' -- docs apps CLAUDE.md scripts
```

- `apps/desktop/src/daemon/daemon-chain-stage.ts`: says that the reads kept in the run folder tell a cut stage's files before the chain's next stage, which is still so; it says nothing of a merge.
- `apps/desktop/src/daemon/kept-row-ends.ts`: says what ends the row of a settle, where the question has no ruling. The step ends no row there.
- `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/chain/step.ts` and `apps/desktop/src/daemon/chain/judgments.ts`: speak of a question that has no ruling, by the function the phase extended or of an inspector's question.
- `apps/desktop/src/daemon/carry-place.ts` and `apps/desktop/src/daemon/decision-carry.ts`: a settle still reads no work item's branch.
- `apps/desktop/src/daemon/decision-record.ts` and `apps/desktop/src/daemon/left-steps.ts`: the opening of a record names a step left for the person, which this one is.
- `apps/desktop/src/daemon/chain/settlement.ts`, `apps/desktop/src/daemon/judgment-left.ts` and `apps/desktop/src/daemon/chain/standing.ts`: speak of other steps of Owlery's.
- `docs/product.md` and `docs/aicd.md`: a step left for the person stays on the line of merged work, and the kinds of a record's blocks are the same.
- The files under `apps/desktop/test` and the other lines the last two searches print: they state a step of another kind, or a mark that no settle reads, and both still hold.

Cases that drive another program:

- none in `apps/desktop/test/daemon-unruled-questions.test.ts`: the daemon in the case's own process, each request awaited to its answer; what the daemon commits after an answer is read behind a wait for that commit, for the text it writes or for the removal of the kept commit, and that nothing more was written is read once the daemon closed; `apps/desktop/test/cut-stage-files.test.ts`: the act called as a function and awaited, over a git run to its end; `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/chain-prompts.test.ts`: functions called with values; `apps/desktop/test/record-source.test.ts`: a stand-in given one more field
