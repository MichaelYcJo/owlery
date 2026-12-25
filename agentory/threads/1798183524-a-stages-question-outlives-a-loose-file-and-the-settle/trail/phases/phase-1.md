# Phase 1: 1798183524-a-stages-question-outlives-a-loose-file-and-the-settle

## What this phase found

**The frame holds, and the tree had moved under it with #469.** `failedStageCommit` of `apps/desktop/src/daemon/stage-outcome.ts` takes a list of marks, one for an edit of a `.env` file and one for a file another program runs, where the frame speaks of one mark or more. The read of those files is kept in the run folder too (`run-files-kept.ts`), which this work leaves alone. Four sentences the R2 table quotes from `daemon-chain-stage.ts`, `stage-outcome.ts` and `stage-outcome.test.ts` stood in other words after #469, and were rewritten as they stood. The two items of `## Rule changes` on the take-back rule of `docs/architecture.md` and its Korean twin quoted that rule as it read before #469, so both were rewritten to the tree's text before they were written.

**Where the build goes beyond the frame's words:**

- The commit of a failed stage's questions is kept in the run folder until it stands, as a stage's own commit is (`stage-commit-kept.ts`). The frame gives the commit and does not say what holds the questions where the daemon ends during it. A daemon that ends there leaves the commit to the next start, which makes it once, starts no session, and stops with the stage's own failure. Judged against `docs/architecture.md` *Code runs the order, the orchestrator judges*, "an end of the daemon ... lose no question". The proofer reads the result.
- That commit is made before the stage is listed as failed, where #469 made it after. A daemon that closes meanwhile leaves the stage listed as working, so the next one starts the chain itself. The marks of #469 share that commit and move with it.
- A commit of the questions that git or a hook refuses is kept no longer (S6), but for two cases: the worktree can take no commit, as on another branch or with a merge under way, and the worktree's record does not hold the question. There the next start makes it.
- A commit that an earlier build's take-back left without the questions is completed for every stage, and not for the pass on a merge alone (`cut-commit.ts#finishCut`), since the blocks of its kept commit hold them.

**A rule written otherwise than its item stated.** `docs/roadmap.md` and its Korean twin name an open row of the record and link to `docs/architecture.md` *Records are committed to the repository*, which says what one is. The items had both documents hold the whole list, which the records check of the base refuses as a repeated passage. The two items were rewritten with it.

**Choices taken where the frame left them open:**

- S7 holds for a build that owes questions alone. Where it also owes a mark of #469, S4's one commit is made as before this work, which takes the record as it stands.
- The row of the settle reads `question <id>, which a stage asked, has no ruling; asks: <its words>`, from the row of the plan left to the build.
- The reading of which questions have no ruling moved from `chain/stage-questions.ts` to a module of its own, `chain/stage-rulings.ts`. The settle's command runs on Node with none of the daemon's native modules, and the old module's imports reach `node-pty`, so the command ended with an error at its first run. The case of `apps/desktop/test/settle.test.ts` that starts the package's script showed it.

**The cases seen red over the code before the change:**

```
agentic red --from 799c26526 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-failed-questions.test.ts test/cut-commit.test.ts test/chain-merge-cut.test.ts test/settle.test.ts test/settle-removal.test.ts" apps/desktop/src/daemon/daemon-chain-stage.ts apps/desktop/src/daemon/cut-commit.ts apps/desktop/src/daemon/settle.ts
agentic red: red (exit 1 with the paths as 799c26526 holds them, exit 0 at HEAD d7675aade; 0 of 3 paths did not stand at 799c26526, and 0 files of HEAD's were taken out; 2268.4s)
```

18 cases failed over that code: the 11 of `chain-failed-questions.test.ts` that stood then (S1, S2, S3, S5, S6 and S7), three of `cut-commit.test.ts` (S4, S5), one of `chain-merge-cut.test.ts` (S5), two of `settle.test.ts` and one of `settle-removal.test.ts` (S9, S10). S4's one commit with its marks is held by `stage-outcome.test.ts`, which hands the unit both, and no case runs a chain whose failed stage owes both.

**The mutations:**

```
agentic mutate apps/desktop/src/daemon/stage-outcome.ts <4 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/stage-outcome.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.1s)
```

```
agentic mutate apps/desktop/src/daemon/settle.ts <2 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/settle.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.3s)
```

```
agentic mutate apps/desktop/src/daemon/cut-commit.ts <3 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/cut-commit.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (93.9s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts <7 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-failed-questions.test.ts --bail 1"
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (381.8s)
```

The survivor took out a check for a closed daemon between that commit and the listing of the stage. A case for a daemon that closes while git holds the commit was written, and passed with the check and without it, so the check was taken out.

**The settle on the real path**, in a scratch repository with the tag `v0.0.1` and one directory whose `decisions.md` holds a stage's question: with no ruling it printed `agentory/threads/1-asked/decisions.md:3: question 1, which a stage asked, has no ruling; asks: Which store holds the drafts?` and exited 1. With the orchestrator's ruling added and committed it printed `Kept no directory.` and exited 0.

**The search of the facts this change changed:**

```
git grep -n -i -E '`open`$|`open` question|`open`인 질문|reversed decision(,| or) an open question' -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
git grep -n -i -E "failed stage's|stage that failed commits|stage commits no record|단계가 기록을 커밋하지 않으면|the daemon commits no record" -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
git grep -n -i -E 'no commit of the branch holds|어느 커밋에도 없는 것만|taken back with (its step and its question|the questions)' -- docs apps/desktop
git grep -n -i -E "asks again|asks it again|build that runs again|unruled|no ruling|with (its|the) (step|question)s?( and|\b)|with the questions" -- apps/desktop/src/daemon apps/desktop/src/shared apps/desktop/role-bundle apps/desktop/test
git grep -n "stage-questions.ts" -- apps docs scripts
```

- `docs/architecture.md` and `docs/architecture.ko.md`, "a take-back removes only what no commit of the branch holds": it stands, since what a take-back removes is still of that kind, and the sentence before it names what stays.
- `apps/desktop/test/menu-dialogs.test.ts`, "no commit of the branch holds the rule": it speaks of an ignore rule.
- Every other line speaks of the ruling's order, of an inspector's question, or of another subject's asking again, and states no fact this work changed.
