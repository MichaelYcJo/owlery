# Phase 1: 1797542330-an-answer-in-the-batch-leaves-its-row-open

## What this phase found

**The frame holds.** Judged against the tree at the frame's commit: `frame/design.md` G1 to G9 matched what was read (`apps/desktop/src/daemon/daemon-word.ts`, `word-commit.ts`, `stage-commit.ts`, `frame-questions.ts`, `decision-record-text.ts`), and no row of *Judgments of the run* corrects the frame.

**One gap of the frame filled: a retry of two rows that read alike.** *Scope* item 1 finds a row as the first open row that reads like the block, and S7 says a retried commit writes no row a second time. Where two open rows read alike and the first try wrote the first row and failed, the retry would have found the second row open and written it with the same answer. The write is therefore decided in `frame-answers.ts#writeFrameAnswers`, and `frame-answers.ts#framerAnswersWritten` stays a pure function of the text it is given. `writeFrameAnswers` takes the rows from the file HEAD holds, so the write is the same at each try, and where the worktree's file is that result but for the days of its written rows, it keeps the worktree's file and its days. A file the worktree changed in another way takes the rows as it stands, and a file the person edited with no row to write is left uncommitted. Read by: the proofer and the inspector, in `apps/desktop/src/daemon/frame-answers.ts` and its cases in `apps/desktop/test/frame-answers.test.ts` (S7). Judged against `frame/design.md` *Scope* items 2 and 4 and S7.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- How `frame-questions.ts` lends its reading: it exports `tableRows`, `openQuestions` and `rawCellsOf`, and `openRows` and `rowQuestion` stay its own. `openRows` is `tableRows` filtered to the rows a person answers that read `open`.
- The subject of a commit that carries `questions.md`: unchanged, `word-commit.ts#wordSubject` names the answers as it did, since the file is no word of its own.
- The words of the log's line: `work item <directory name>: the row of a framer's answer was not written: <why>`.
- The places beyond G9's search that state what the two commits carry: `apps/desktop/src/shared/protocol.ts`, the comment on `reverseDecision`, which said the commit carries no file but `routing.md`; it now names `questions.md`. The comments on `answerBatch`, the docstring of `daemon-word.ts#commitOwed` and the head of `stage-commit.ts#commitRecords` state the row's write. No other place was found.

**What the commits carry.** The changelog fragment stands in the first commit of the phase, beside the code, and the phase record and the Status cell stand in the commit that closes it. `changelog.md` names no process change, since the diff changes none of the files `docs/layout/the-record-layout.md` *A change to the way of working writes its process row in its own fragment* names. The version is not moved: another work item of the release carries it.

**A refactor of `frame-questions.ts` that broke a case, found by the broad set.** The first form of `openRows` kept every row whose `Status` read `open`, whatever its `Who can answer` cell said, so a row a measurement answers entered the batch. `test/decision-record-text.test.ts` failed in the set of the phase's paths, for two cases. The filter now reads both cells, as the file did before, and the file passes with the others (`node scripts/test-in-electron.mjs test/decision-record-text.test.ts test/frame-batch.test.ts test/frame-answers.test.ts` printed `Test Files  3 passed (3)`).

**Runs, labelled.**

- Done when 1 and 2 on the real path: the case of `apps/desktop/test/daemon-word-questions.test.ts` that opens "writes each answer of a framer's question into its row" starts the daemon on a temporary repository, commits the frame's `questions.md`, sends `answerBatch`, and reads `decisions.md` and `frame/questions.md` at HEAD with the daemon's own git. `executed`: it passed, and S1 and S11 hold.
- The set of the phase's paths, `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changes, run with `node scripts/test-in-electron.mjs`: 317 files, 3 failed in the first run. `test/decision-record-text.test.ts` was this change's and is fixed above. `test/chain-pull-request.test.ts` (the case of the stage's short wait, the subject of #1351) and `test/daemon-work-items-archive-panes.test.ts` passed in a second run of the two together, so they failed in one run of two; the change reads neither's subject.
- Each file the phase adds or changes under `OWLERY_TEST_SLOW=1`: `test/frame-answers.test.ts`, `test/word-commit.test.ts`, `test/daemon-word-questions.test.ts` and `test/chain-start.test.ts` passed (exit 0).
- `OWLERY_BACKGROUND=1 pnpm run test:app`: `Test Files  52 passed | 7 skipped (59)`.
- `pnpm run typecheck`: exit 0, again after the last comment edit.
- The repository's `agentory/config.json` holds no `Fast checks` key, so no run of it stood to be taken.
- No screenshot run: no path of the phase is one the `screenshots` entry of `Check inputs` selects (design G8).

**Cases seen red, by `agentic mutate` over a copy of each file, run from `apps/desktop`.** `frame-answers.ts`, with `--tests "node scripts/test-in-electron.mjs test/frame-answers.test.ts"`, seven mutants: the options cell not gained (`if (false) {`), the `by: framer` guard removed, the carry condition without `early`, the asterisk escape removed, `early` made false, the first open row taken in place of the row that reads alike, and the implication made empty. Last line: `agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (568.9s)`. `daemon-word.ts`, with `test/daemon-word-questions.test.ts -t 1034`, two mutants (the carry flag false, the write removed): `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (66.7s)`. `word-commit.ts`, with `test/word-commit.test.ts`, the `questions.md` path removed: `red: the cases failed against the mutation (exit 1) (1.8s)`. `stage-commit.ts`, with `test/chain-start.test.ts -t 1034`, `framed` left out of the committed files: `red: the cases failed against the mutation (exit 1) (619.3s)`. The first call over `stage-commit.ts` held a second pair whose OLD text does not occur, and was refused with nothing written; the pair was left out of the second call.

**The next phase.** None: this is the work item's only phase.
