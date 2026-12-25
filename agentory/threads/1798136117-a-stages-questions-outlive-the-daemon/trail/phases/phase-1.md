# Phase 1: 1798136117-a-stages-questions-outlive-the-daemon

## What this phase found

**The pull request check takes a branch whose record holds the block.** A probe committed a `decisions.md` with an `ask:` block and a step, ran the daemon's chain on the fake adapter to its open pull request, and ran `chain_check.py` over the branch as a ready pull request. The check of `release/next` at `f0f13ca08`, the one of `v0.19.5` and the one of #1977's branch at `327fad208` each exited 0. After a commit that marks the step taken, #1977's check exited 0 too, so its reader of `decisions.md` finds a mark beside the block. The two others refuse that commit as they do with no block, which is what #1977 changes.

**What an earlier build does with the block, which `frame/grounding.md` F11 left open.** Both were run at `60afb3111`, whose reader does not know the block:

- Its window shows the work item as before and one line more under the decisions: "Line 24 of decisions.md was not read: `ask: 9` opens no `aicd` block this record holds: a block's first line opens with `decision:`, `question:`, `batch:` or `step:`". It shows no question and asks the person nothing.
- **Its chain does not stop.** F11 and `frame/plan.md` *Operational impact* say it stops with the reader's words. The chain ran both rounds, the gate and the inspection to an open pull request, and the question got no ruling. A person who goes back to an earlier build has the question passed over, and this build's chain rules on it later.
- **It gives the question's id again.** That build takes the next id from the blocks it knows, so beside `ask: 1` it wrote `step: 1`.

**A gap of the frame, filled: a stage's question and another block may hold one id.** With the frame's rule of one id over the record, this build would refuse the step an earlier build wrote under a question's id, and a step left for the person would no longer hold the merge. So `decision-record-text.ts#blocksOf` refuses an id given twice among stage questions, and among the other blocks, and not across the two. A new block still takes an id above every id of the record, as H1 has it. A ruling's grounds name a stage's question alone, so the id stays clear. The round reads the choice. Judged against `frame/design.md` H1 and H2.

**What the rows `left to the build` of `frame/plan.md` *Alternatives considered* took:**

- The one statement of R2 that its search did not print is the prose a new record opens with (`decision-record.ts#head`), which lists what a block can be. It stands, and phase 3 rewrites it with the first write of the block. #1977's check compares that prose word for word (`pr-check/lib/left_steps.py#OPENINGS`), so a new wording has to join that list, and the daemon's reader of the same rule, in the change that writes it. Without that, an inspector's step in a new record would lapse the inspection.
- No file went past the limit of `scripts/file-sizes.mjs`. `record-blocks.ts`, past the guide of 800 lines before this work, grew by the block's kind, as the frame places it.

**What phases 2 and 3 need:**

- `decision-record-text.ts#readDecisionRecord` gives `stageQuestions`, each with `at: { stage, number }`, the number being the phase for a build and the round otherwise. `withStageQuestion` writes one. `chain/stage-questions.ts` holds `stageRulingGrounds` (H2) and `unruledQuestions`, in the record's order.
- `at:` takes 0 under `fix-pass` alone, for a pass on line comments, on a failed check or on a merge that ran before any round (`comment-stages.ts#commentsRound`).
- `addedBlocks` names the block `ask`, and `withAddedBlocks` may give it another id. `stage-commit-kept.ts#isBlock` still refuses `ask`, since `form` 2 is phase 3's (H5).
- `withStageQuestion` does not look for the same question already in the record. Q9 is phase 3's.
- The settle (`settle.ts#rowsOf`) keeps no directory for a stage's question with no ruling, while it keeps one for an open question. The frame says nothing of it. Such a record merges only where no chain of this build ran after the question, as under a pane's inspection or an earlier build's chain.

**Q15** is held here as far as no commit goes: the block is no question of the record's, no word of the person's, and nothing a client is sent. That the chain is not parked on it follows from the first, since the order parks on `questions` alone.

**Each new case was seen red with the change taken out**, each run from the repository's top, `<cases>` being `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/stage-questions.test.ts test/record-blocks-text.test.ts`:

```
agentic mutate apps/desktop/src/daemon/chain/stage-questions.ts --replace ... --tests "<cases>"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (16.1s)
agentic mutate apps/desktop/src/daemon/decision-record-text.ts --replace ... --tests "<cases>"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (18.6s)
agentic mutate apps/desktop/src/daemon/record-blocks.ts --replace ... --tests "<cases>"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (11.3s)
```

The kept commit's name for the block, and the case that no reader of the person's questions takes a stage's:

```
agentic mutate apps/desktop/src/daemon/decision-record-text.ts --replace 'kind === STAGE_QUESTION_BLOCK ? "ask" : "batch"' '"batch"' --timeout 1700 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/stage-commit-kept.test.ts -t blocks"
red: the cases failed against the mutation (exit 1) (49.4s)
agentic mutate apps/desktop/src/daemon/decision-record-text.ts --replace 'block.kind === QUESTION_BLOCK).map(questionOf)' 'block.kind === QUESTION_BLOCK || block.kind === STAGE_QUESTION_BLOCK).map(questionOf)' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/stage-questions.test.ts -t beside"
red: the cases failed against the mutation (exit 1) (4.0s)
```

**The suite's runs, each in `apps/desktop`, exit 0.** `tests-reading.mjs` prints 491 of the 777 test files for this phase's paths. The phase ran every file of the layer `logic` among those that read `decision-record-text.ts` (90 files), and of the layers `process`, `daemon` and `pty` each file that imports a changed module or reads a changed document, with the chain's, the record's and the check's own (55 files, 890 cases). `test/stage-commit-kept.test.ts` and `test/decision-record-text.test.ts` ran once more under `OWLERY_TEST_SLOW=1`, and `test/citations.test.ts` and `test/file-sizes.test.ts` on their own. The rest is the broad gate's, as a row of `gaps.md` says.
