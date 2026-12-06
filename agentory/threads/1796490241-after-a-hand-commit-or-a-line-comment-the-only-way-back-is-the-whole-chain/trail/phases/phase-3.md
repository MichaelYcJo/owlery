# Phase 3: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

## What this phase found

**The merge of #65.** Phase 3 stands on #65's merge into `release/v0.5.0`, which landed as #960 at `130b5604`.

- `origin/release/v0.5.0` at `130b5604` was merged into the branch at `dcb77fe9`, with no rebase, in commit `d07a9038`.
- Seven files conflicted. Each resolution keeps both works whole:
  - `src/daemon/build-stages.ts`: the imports take both `CLOSING_RECORDS` and `LapsedRun` (this work item's phase 1) and `commentsPassSubject` (#65's).
  - `src/daemon/daemon-handlers.ts` and `src/daemon/daemon.ts`: the handler table takes `chainStart` (this work item's H1) beside `lineComments` (#65's) and `handGit` (#63's).
  - `test/screenshots.ts`: the views run in the order "changes", "comment", "comments", "finding", and on to "staging", "staged", "cleared-again". The account of the views says each work's views.
  - `test/screenshot-command.test.ts`: the count is 342, with each work's files listed.
  - `test/screenshots-app.ts` and `test/screenshots-views.ts`: each import line takes the names of both works.
- The long lines were merged name by name, with `git merge-file` over one name a line against the merge base `103c14d1`. A script checked that no name either side removed came back and that every name of either side stands once.
- After the merge:
  - `pnpm run typecheck` exited 0.
  - `node scripts/file-sizes.mjs` exited 0.
  - `src/daemon/daemon.ts` stands at 992 lines, under the limit of 1,000, so no subject's construction was moved out.
- #65's waits for drawn elements in `test/hand-git-view.test.ts` and `test/line-comments-view.test.ts` stand. `git diff origin/release/v0.5.0 HEAD` over the two files shows one line only, phase 4's selector of `.way-back-says`.
- `node apps/desktop/scripts/tests-reading.mjs` over the seven conflicted paths named 101 files.
  - The 93 outside the `app` layer ran through `node scripts/test-in-electron.mjs <files>`: 93 files and 1,410 cases passed.
  - The other 8 are built-app files, and ran in the one `test:app` of this phase.

**The frame held against #65's merged code, with one difference of place.** #65's merged code was read for what it is, at `130b5604`:

- `chain/record-names.ts`: `COMMENTS_FOLDER`, `batchFile` and `batchNumber`.
- `chain/standing.ts#batchesOwed`.
- The step `comments` of `chain/step.ts#stepOwed`.
- `comment-stages.ts#commentsRound`.
- `chain-command-comments.ts`.

Each matches what `frame/design.md` G4 read from #65's frame and phase 1:

- A batch is `trail/comments/batch-<N>.md`.
- Its pass is owed after the park, the route's judgment and the frame, and before every other step.
- Its pass enters the ledger as a fix pass of the newest round, or of round 0.

The difference is one of place:

- *Scope* item 5 names `build-stages.ts` as the place where a round's stage is given what its prompt reads. The inspection's stage is given in `src/daemon/stage-records.ts#inspectionStage`.
- So the inspection's batches are read there (`batchesCleared`), and the round's in `build-stages.ts#roundStage`.
- Both chains, the daemon's and the pane's, call these two stages. So one change covers both, as *Scope* item 5 asks.

**What the build added.**

- `src/daemon/chain/standing.ts#batchesSince`: the records of the batches one commit holds and another does not.
- `Standing.batchesAfter` (`src/daemon/chain/step.ts`): those batches read from the last round record's target.
- The condition in `stepOwed`: a batch the last record's target does not hold owes the verifying round, whatever the count. It is read beside the rejected finding and the merge's resolution, which owe the round whatever the count too.
- `batches` in `src/daemon/chain/prompts.ts#roundPrompt` and `#inspectionPrompt`, with one line from `batchesLine`.
- The comment of `src/daemon/comment-batch.ts` and the doc comment of the step `comments` in `stepOwed` said what follows a batch's pass. They now name the round.

**Gaps of the frame, and what the build took.** The orchestrator reads each for the fold, and the proofer reads the cases.

- **A batch before any round.** *Scope* item 5 names each batch that the last round record's target does not hold, and says nothing where no round record stands.
  - The build names every batch the head holds in round 1's prompt, since round 1 reads the whole branch and no round read the batch.
  - Case: "names in round 1's prompt each batch the branch holds" of `test/chain-command-comments.test.ts`.
- **The newest cleared verdict.** For a route with no review round, *Scope* item 5 names each batch "that the commit of the newest cleared verdict does not hold, or each batch where none cleared".
  - The build reads the newest verdict block that reads `cleared`, whatever blocks follow it.
  - Where the repository holds no commit of its name, the build names every batch.
  - Judged against `frame/design.md` H3, which reads the verdict blocks the same way.
- **`Inspection` `none`.** *Scope* item 4 says "Where the route takes review rounds". The review alone takes rounds and no inspection, so the batch owes its round there too.
  - There, a batch whose closes changed the records alone would otherwise end the review at `reviewed`.
  - Case: the step case of `test/chain.test.ts`, its lines under `Inspection` `none`.

**Departures from the frame.**

- Acceptance row 3 names `test/chain.test.ts` and `test/chain-prompts.test.ts`, and row 12 a test file of the chain command. Their cases stand there.
- The pane's run of row 3 from a cleared inspection to `cleared` again stands in `test/chain-command-comments.test.ts`, which reads real commits:
  - a batch sent after the cleared inspection;
  - its pass small by count;
  - the verifying round, the gate and the inspection.
- Acceptance row 4's round of the way back that leaves a finding open is read on the standing alone, in the step case of `test/chain.test.ts`. The order gives the fix pass and the later round as it does after every round, and nothing of the batch changes that.
- Acceptance row 3 sends a batch of three comments. The pane's cases send two, and the step's case names one batch's path: the order reads which batches the last round's target holds, and no count of comments.
- No built-app case was added, so the hosted runner's lesson that a built-app case waits for each element it presses or focuses touches none of this phase's cases.
- `test/chain.test.ts` stands at 806 lines, past the guide of 800 and under the limit. It still holds one subject, the step a chain owes.

**Seen red.** Each new case ran against `d07a9038`'s code, with the field `batchesAfter` added to the cases' standings alone (`red-1.txt` in the scratch folder). Each failed on its own assertion:

- **`test/chain.test.ts`**, the step case: `expected { is: 'inspection', round: 1, … } to deeply equal { is: 'round', round: 2, … }`.
- **`test/chain-prompts.test.ts`**, the round's case: the lines after the lapse held no batch's line.
- **`test/chain-prompts.test.ts`**, the inspection's case: `expected '' to be '- The person's line comments no revi…'`.
- **`test/chain-command-comments.test.ts`**:
  - the pane's way back: `expected { step: 'gate', round: 1, … } to match object { step: 'round', round: 2, … }`;
  - round 1's prompt: the line was missing from its 117 lines;
  - the inspection with no round: the line was missing from its 129 lines.
- After the build, the three files passed 99 cases.
- One expectation of the pane's case was the case's own mistake. The inspection after round 2 is owed on the commit that records round 2, not on round 2's target. It was set before the commit.

**Mutation runs.** Each ran through `agentic mutate` in a scratch clone of the worktree at `a32cfb40`, whose `node_modules` link to the worktree's. Each ran over the case that reads the unit. `git hash-object` of the file was the same before and after each run.

- **`src/daemon/chain/step.ts`, the batch's condition**, over `test/chain.test.ts`, hash `b2a2a624`: 3 mutants, 2 red, 1 SURVIVED.
  - The red ones made the condition false and asked for two batches.
  - The survivor held the condition only where the route takes an inspection. The case's line under `Inspection` `none` had a commit outside the directory, which owes the round there anyway.
  - The line now reads a pass that changed the records alone. It was red against the survivor, and that run's hash was the same.
- **`src/daemon/chain/prompts.ts`**, over `test/chain-prompts.test.ts`, hash `741161d6`: 3 mutants, 3 red. They dropped the round's line, dropped the inspection's line, and joined the paths with no comma.
- **`src/daemon/chain/standing.ts#batchesSince` and its read in `standingOf`**, over `test/chain-command-comments.test.ts`, hash `dadad57b`: 3 mutants, 3 red.
  - Two kept every batch whatever the commit held.
  - One kept the held batches alone.
  - One read every batch whatever the last round.
- **`src/daemon/stage-records.ts#batchesCleared`**, over the same file, hash `8497eeff`: 3 mutants, 2 red, 1 SURVIVED.
  - The red ones read the batches under every route, and read none.
  - The survivor named every batch whatever the cleared verdict held. Two inspections had cleared, and the batch was the one after both.
  - The case now clears run 2, sends a second batch and reads run 3's line, which names the second batch alone.
  - Over the case at `ae0fde70`, the survivor and a mutant that reads the oldest cleared verdict in place of the newest were both red, with the same hash.
- **`src/daemon/build-stages.ts#roundStage`'s hand-over of the batches**, over the same file, hash `4c659516`: 1 mutant, red.

**The phase's set** (`frame/plan.md` *Verified by* of phase 3), at `ae0fde70`:

- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0.
- **The files that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, the code's and the cases', named 129 files.
  - The 113 outside the `app` layer ran through `node scripts/test-in-electron.mjs <files>`: 112 files passed, and 1 failed, with 1,878 cases passed and 1 failed.
  - The failure was `test/daemon-hand-git.test.ts`, #63's case "refuses staging while the work item's chain runs, naming the chain, and stages nothing (scenario 7)". It found the chain's own `routing.md` in the index where it asserts an empty one.
  - Run alone at the same head, the file passed 13 of 13. It had passed in the merge's run too, and this phase changes no read of the index or of the chain's start.
  - It is labelled failing in one run of two, and not chased.
  - The other 16 are built-app files, and ran in `test:app`.
- **`OWLERY_BACKGROUND=1 pnpm run test:app`**, through the launcher's turn, once for the merge and the phase: 37 files. 33 passed, 3 were skipped and 1 failed, with 318 cases passed, 11 skipped and 1 failed.
  - The built-app files of both lists ran among them: the phase's 16, which hold the merge's 8.
  - The failure was `test/line-comments-view.test.ts`, #65's case of the composer over lines a commit changed since. Its composer held `NEW` where the case reads `three` right after the press of the third line.
  - Run alone at the same head, the file passed 4 of 4. This phase changes nothing the renderer draws.
  - It is labelled failing in one run of two, and not chased.
  - `test/hand-git-view.test.ts`, `test/new-inspection-view.test.ts` and `test/diff-view.test.ts` passed in that run.
- **The shots, after the merge.** #65's merge changed paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects: `src/renderer/`, `src/shared/`, `test/screenshots.ts` and `test/screenshots-views.ts`. So the run took this work item's committed views again.
  - `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` in `apps/desktop`, at `f5b8fdb2`, exited 0 with 114 shots of the theme the run takes.
  - The four views this work item commits, "lapsed", "staging", "staged" and "cleared-again", were opened beside the committed shots. They differ: the Changes tab's bar now holds #65's "0 comments" and "Send comments", the sidebar holds one more work item than phase 1's "lapsed" shot, and each still shows "New inspection" in its places.
  - The eight files under `screenshots/` are those of this run.
- **The promise of *Done when* 2.** Cases with no agent drive it: the step and the prompts on standings, and the chain command over real commits. No run on the real path started a `claude` session. The cell gives that run to the owner after the merge, as #931.

**The range read before the phase closed.** Run from the top of the worktree, with `A` the plugin's `agentic` binary of AgenticSeal 0.51.0:

- `"$A" range agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain --from d07a9038 --out <scratch>/range-phase.txt` wrote 2,068 lines: the phase's own commits after the merge, with `routing.md`, `frame/` and `gaps.md` whole. They were read whole at `f5b8fdb2`.
- `git show --cc --format="%H %s" d07a9038 > <scratch>/merge-cc.txt` wrote 161 lines, the merge's resolutions. They were read whole.
- The read found three things, each fixed in the commit that adds this paragraph:
  - `gaps.md` named `test/daemon-hand-git.test.ts` and not `test/line-comments-view.test.ts` among the files failing in one run of two. It now names both.
  - Phase 3 is the last phase to close, and no `changelog.md` stood. It now stands.
  - The committed shots were older than the merge, which changed what the Changes tab draws. They are now the run's above.
