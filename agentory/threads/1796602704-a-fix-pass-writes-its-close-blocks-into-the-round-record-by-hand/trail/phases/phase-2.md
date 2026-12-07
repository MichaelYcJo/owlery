# Phase 2: 1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand

## What this phase found

The phase was built on `9e3f1534`, phase 1's closing record. Its code, cases and bundle texts are `fad1496d`. `79823c78` adds a case of the comments pass's chain for S10. `51d2b8f5` corrects what the read of the range found: the crafter's *Job* named "it" and "your" for one party, the names of two cases, in `comment-stages.test.ts` and `daemon-line-comments.test.ts`, said the pass closed the record, and `chain-command.test.ts` and `chain-command-inspection-reads.test.ts` imported `closeFinding` and used it no more. After it, the five files it touches ran again, 58 cases passing (executed, `<p2>/after-read.log`), and the typecheck exited 0. `<p2>` below is the folder `1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/phase-2` of the session's scratchpad, where each command's output stands.

### The frame, judged before the build

The frame holds for *Scope* items 4 to 9, H1 to H4 and S1 to S14. Phase 1's record and its hand-back were read first. Its writer (`record-closes.ts#withCloses`), its reader of a pass's closes (`chain/answers.ts#closesOf`) and its sentence ending (`closesRule`) stood at `9e3f1534` as that record names them, and this phase builds on them unchanged.

*Scope* item 10 changes `docs/architecture.md` "through *Rule changes*". That section is applied to the policy document by the settle of the release, so this phase writes no line of `docs/architecture.md` or of `docs/architecture.ko.md`. `docs/architecture.md:335` still states the old rule at `fad1496d`: it is the `from:` of the design's *Rule changes* operation.

*Removes* rows 2 to 4 are this phase's, and each is taken: `chain/answers.ts#fixPassRecord`, `#padding` and `RecordReading` are gone, and the cases under "the record a fix pass left" in `chain-answers.test.ts` are replaced by the cases under "the record a pass's closes make".

### Departures from the frame

- **The next pass reads the newest `fix-pass` stage of the round, and not the newest stage of every kind.** *Scope* item 6 says "where the newest stage of the work item's chain failed". In the daemon's chain, a restart after a failed fix pass of round 2 or later first runs the orchestrator's judgment of convergence (`chain/step.ts#gateBefore`), so a stage of the kind `judgment` stands between the failed pass and the pass that follows. Read as written, the item would name nothing in that case. `chain/step.ts#failedPass` reads the newest stage of the kind `fix-pass` since the round's own stage, a stage of an earlier start of the chain among them, and gives its failure where it failed. The pass of a batch of line comments is such a stage too. Judged against S10, which asks that the prompt of the pass after the restart names the sentence. The cases are in `chain.test.ts` under "gives the next pass the sentence its round's last fix pass failed with", and the chain cases in `chain-judgments.test.ts` (S2 and S10) and `comment-stages.test.ts` (S10).

### Choices taken from `left to the build` rows

The row "The exact words of each refusal and of each prompt's new lines" was taken so. The proofer of round 1 reads them.

- **S4, a record the pass changed:** "the round record at `<path>` differs from the committed one at line `<n>`: " and `closesRule`. The comparison is byte for byte, a blank line and a line end among it, and `<n>` is the first line, 1-based, at which the two texts differ. For the batch's record the sentence names "the batch's record" and ends with the batch's form of `closesRule`.
- **A record that no longer stands in the worktree:** "the round record no longer stands at `<path>`: " and `closesRule`. The earlier sentence was kept, with the rule's ending added.
- **A pass of line comments that leaves a comment open:** `comment-stages.ts#commentsLeftOpen` now reads "the pass of the person's line comments, batch `<n>`, handed back no `closes:` block for comment(s) `<list>`, and the batch's record is committed only once every comment holds a close block". It named a record the pass left before, which no pass writes now.
- **The prompts.** The fix pass's prompt (`chain/prompts.ts#fixPassPrompt`) says to run the typecheck "once before you hand back your answer", then to hand back, in the final message, one `closes:` block for each finding the pass answers, in the form `closesForm` shows, and none for a finding the record closes already. It then says to edit no line of the round record, that Owlery places each block at the end of its finding's section and commits the record, and which answers and records Owlery refuses. The prompt of the pass of line comments (`chain/comments-prompt.ts`) says the same of every comment, with `fixed <commit>` or `rejected` and an `answer:` line. Where the chain's last pass stopped, a line of each prompt's list, after the line of the record of decisions, reads "- The chain's last pass stopped: `<sentence>`. Read why before you hand back your answer." (`stoppedLine`).

The row "The names, arguments and inner shape of the writer and of the answer's reader" left the recorders' shape to the build too. `chain/answers.ts#passedRecord(given, reading)` takes the committed record, the record the worktree holds, its path and the answer, and gives the text to write, the closes placed and the findings still open. `PassReading` is the record's reader with what a sentence calls the record and one of its findings: `ROUND_PASS` for a fix pass, and `comment-stages.ts#BATCH_READING` for a batch.

The row "Each further place outside the policy root that states that a pass appends close blocks to the record" was taken so. The search ran at `fad1496d`'s tree before the commit: `git grep -n -i "append" -- src test role-bundle | grep -i "close\|round record\|the record"` in `apps/desktop`. It is a sample. Beyond *Scope* items 8 and 9, the places it found and this phase corrected are:

- the docstrings of `apps/desktop/src/daemon/adapters/fake.ts` (`pieces` and `work`) and `chain/answers.ts` (its opening comment and `ClosedFinding`);
- the stand-in crafter's helpers of `apps/desktop/test/chain-roles.ts` (`closeFinding`'s docstring, `fixes`, `builds`, `roles`, and the new `closesBlock`, `answered`, `workedAnswers` and `CrafterWork`), and the helpers of `comment-stages.test.ts` and `daemon-line-comments.test.ts`;
- the cases that pin the bundle's sentences in `role-bundle.test.ts` and `role-bundle-frame.test.ts`, and the prompts' in `chain-prompts.test.ts`.

The other lines it prints stand. `comment-batch.test.ts:158` reads a close block that stands under a comment, which is still the record's shape. `chain-judgments.test.ts:119` and `:131` and `chain-answers.test.ts:169` name a block appended by hand as the case Owlery refuses. `chain-start.test.ts:627` names a block an earlier build's pass appended (S13). `stages-before-build.ts:138` and `role-bundle/docs/forms/the-inspection.md:25` are about other records. `round-record.ts` needed no change: its header names no writer of close blocks, and phase 1 rewrote its docstring that does.

### Decisions settled while building

- **The pane's command reads the answer's file before it reads `--by`.** `fix-pass` and `comments` with no file are refused with "`fix-pass` takes the file that holds the role's answer." and the usage, as `round` refuses its call, and before the check of the records' root. So `chain-command.test.ts`'s case of the earlier root now passes `fix-pass` an answer's file, as it passes one to `round`. Judged against H3 and S8.
- **Owlery writes the record in the worktree inside the commit's `write`, and not before.** `build-stages.ts#recordFixPass` and `comment-stages.ts#recordComments` hand `writeRecordFile` to `stage-commit.ts#commitRecords` as its `write`, after every check that refuses. A pass refused under S2, S3 or S4 therefore leaves the record as committed, and so does a pass the daemon's end cut (S12).
- **A record commit that git refuses leaves the written record in the worktree.** `commitRecords` leaves the files written and not committed where git refuses the commit, a hook's refusal among them. The next pass is then refused by S4 until that draft is undone, and its prompt names the record as a draft no party has read, as S13 states. The frame states no case of a refused record commit. The phase keeps `commitRecords` as it stands, since a hook that refuses a record commit stops every stage the same way. The proofer of round 1 reads this.
- **The fake adapter asks a session's answer after its work.** `adapters/fake.ts` computed the answer's pieces before the session's work, so a stand-in crafter could not name in its answer the commit its work made. `pieces` now runs after `work`. A case's stand-in crafter returns its `closes:` blocks from its work, and `chain-roles.ts#roles` gives them back as the answer after the opening line `crafterSays` gives.
- **The pass of line comments in the daemon's chain reads the last failure too.** `daemon-chain-run.ts` passes `failedPass` to `commentsStage` as to `fixPassStage`, since a pass of round 0 that a refusal stopped is a `fix-pass` stage like any other.

### Seen red

Each new case was shown red by a mutant that removes the one guard it names (`agentic mutate`, below), and the mutant's run was read for that guard's failure (executed).

- The S4 cases of `chain-answers.test.ts`, by mutants 1, 2, 3, 4, 8 and 9 of `<p2>/mutate-answers.txt`. The assertion that a close the committed record already holds is no close of the pass, by mutant 6.
- The S10 cases of `chain.test.ts`, by the four mutants of `step.ts` in `<p2>/mutate-logic.txt`.
- The prompt cases of `chain-prompts.test.ts`, by the mutants of `prompts.ts` and `comments-prompt.ts` in `<p2>/mutate-logic.txt`.
- The pane cases of `chain-command-stages.test.ts` and `chain-command-comments.test.ts`, the chain cases of `chain-judgments.test.ts`, `chain-handover.test.ts` and `comment-stages.test.ts`, by the mutants of `<p2>/mutate-chains.txt`.
- The S4 expectations of `chain-judgments.test.ts`, `chain-start.test.ts` and `chain-command-stages.test.ts` first named line 19 and failed with line 18 in the first run of the set (`<p2>/narrow-run-1.log`). In those three, the hand-written block stands right after the finding's last line, so line 18 is the first line that differs. The expectations now name 18. `chain-answers.test.ts` keeps 19, where its record's block follows a blank line.

### Mutation

Each run used `agentic mutate` after the commits it reads, `fad1496d` and `79823c78`, one call for each file, with `--bail 1` in `--tests`, and each file was restored from the command's copy (executed). `git status --short` after the runs named no file under `apps/desktop`.

- `src/daemon/chain/answers.ts` against `test/chain-answers.test.ts`, 9 mutants, 9 red (`<p2>/mutate-answers.txt`): each of the two refusals of `passedRecord` removed, the line `firstDifference` gives one lower, its walk turned the other way, the closes not placed, a close the committed record held counted as the pass's, the open findings filtered the other way, and `closesRule` dropped from each of the two sentences.
- `src/daemon/chain/step.ts` against `test/chain.test.ts`, 4 mutants, 4 red (`<p2>/mutate-logic.txt`): `failedPass` reading the oldest pass, reading the newest stage of every kind, giving a finished pass's failure, and reading the stages of every round.
- `src/daemon/chain/prompts.ts` against `test/chain-prompts.test.ts`, 4 mutants, 4 red (`<p2>/mutate-logic.txt`): `stoppedLine` turned the other way, the fix pass's stopped line removed, the form's `closes:` line named for no item, and the fix pass's form named for a comment.
- `src/daemon/chain/comments-prompt.ts` against `test/chain-prompts.test.ts`, 2 mutants, 2 red (`<p2>/mutate-logic.txt`): the stopped line removed, and the form removed.
- `src/daemon/build-stages.ts` against `test/chain-judgments.test.ts` and `test/chain-handover.test.ts`, 1 mutant, red (`<p2>/mutate-chains.txt`): the record not written before the commit. The case "commits nothing where a fixed names a commit that changed no path its finding's location names" timed out, since its finding stayed open and the chain never reached the step it waits for.
- `src/daemon/comment-stages.ts` against `test/comment-stages.test.ts`, 1 mutant, red (`<p2>/mutate-chains.txt`): the batch's record not written. The first case timed out for the same reason.
- `src/daemon/chain-command-stages.ts` against `test/chain-command-stages.test.ts`, 2 mutants, 2 red (`<p2>/mutate-chains.txt`): an empty answer handed to the recorder, and the file's path taken as the answer with no read of the file.
- `src/daemon/chain-command-comments.ts` against `test/chain-command-comments.test.ts`, 2 mutants, 2 red (`<p2>/mutate-chains.txt`): the same two.
- `src/daemon/daemon-chain-run.ts` against `test/chain-judgments.test.ts` and `test/comment-stages.test.ts`, 2 mutants, 2 red (`<p2>/mutate-chains.txt`): no failure handed to the fix pass's prompt, and none to the comments pass's prompt. `79823c78` added the case of `comment-stages.test.ts` before this run, since no chain case named the comments pass's stopped line.

`adapters/fake.ts` was not mutated. It is the suite's stand-in adapter, and the move of `pieces` after `work` is what every case whose stand-in crafter returns its closes stands on: with `pieces` before `work`, those cases' answers would name no commit the work made.

### The set the phase ran

Each run went one at a time, under the session's lock.

- **The listing.** `node apps/desktop/scripts/tests-reading.mjs` over the 40 paths the phase had changed, from `git diff --name-only 9e3f1534` and the untracked files before the commit, printed 145 test files (executed, `<p2>/tests.txt`): 25 of the layer `logic`, 31 of `process`, 71 of `pty` and 18 of `app`. Among them stand `citations.test.ts`, `file-sizes.test.ts` and the five `role-bundle*.test.ts` files that read the bundle's texts in the tree.
- **The files that are not built-app files.** `node scripts/test-in-electron.mjs` over the 127 of them, in `apps/desktop` (executed, `<p2>/narrow-run-1.log`): 121 files passed and 6 failed, 2102 cases passed and 7 failed, exit 1. Each failure was the phase's own: two pane cases expected the usage with one line end too many, two cases of `chain-command.test.ts` called `fix-pass` with no answer's file, three S4 expectations named line 19 (see *Seen red*), and `chain-handover-cut.test.ts`'s fold case had a stand-in crafter whose answer carried no closes. After the fixes, the eight files those failures and the new assertion touched ran again, `chain-answers`, `chain-command-comments`, `chain-command-stages`, `chain-command`, `chain-handover-cut`, `chain-judgments`, `chain-start` and `role-bundle` (`<p2>/rerun-1.log`), then the two still red, `chain-answers` and `chain-command-stages` (`<p2>/rerun-2.log`), each with exit 0 at the end, and `comment-stages.test.ts` with `79823c78`'s case, 3 cases passing (executed). The other 119 files did not change after the first run.
- **The built-app files.** The *Verified by* cell names the listing alone. `docs/testing.md` *The runs of a work item* has a change under `apps/desktop/src/` run every built-app file in one batch, so `OWLERY_BACKGROUND=1 pnpm run test:app` ran in `apps/desktop` at `79823c78` (executed, `<p2>/set-app.log`): 38 files passed and 3 were skipped, 342 cases passed and 11 were skipped, exit 0. That command is the one the cell does not name.
- **The typecheck.** `npx tsc --noEmit -p .` in `apps/desktop` printed nothing and exited 0 before `fad1496d` and before `79823c78` (executed).
- **The citations.** `node apps/desktop/scripts/citations.mjs` at the top printed "Each citation of a unit names a file that declares it." and exited 0 at `fad1496d` (executed).
- **The sizes.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` names five files past the guide of 800 lines that the phase grew: `daemon-chain-run.ts` (893, 889 at the merge base), `chain-command-stages.test.ts` (933), `chain-judgments.test.ts` (952), `chain.test.ts` (820) and `role-bundle.test.ts` (859) (executed). Whether each still holds one subject is the proofer's judgment.

S1 and S2 on the real path, which the *Verified by* cell names, are the orchestrator's run, since it spawns an agent. The phase leaves it `unverified`, in a row of `gaps.md` `## Not verified`.
