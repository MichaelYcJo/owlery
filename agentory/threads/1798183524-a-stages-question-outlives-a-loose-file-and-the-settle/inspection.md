# Inspection: 1798183524-a-stages-question-outlives-a-loose-file-and-the-settle

Every command below ran in a clone of the repository at the audited commit, in `apps/desktop`. `RUN` stands for `node scripts/test-in-electron.mjs`. A break was made in one file, its cases were run, and the file was restored; the clone's `git status --porcelain` was empty before the runs, after the unbroken run and at the end. The unbroken run of the seven test files the breaks draw on, `chain-failed-questions`, `cut-commit`, `settle`, `settle-removal`, `stage-outcome`, `chain-merge-cut` and `stage-questions`, passed 126 of 126 cases.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the issue's two halves are red over the code before the change | `trail/phases/phase-1.md`, *The cases seen red over the code before the change* | `daemon-chain-stage.ts`, `cut-commit.ts` and `settle.ts` of `apps/desktop/src/daemon` at `d6e569f4f`, then `RUN test/chain-failed-questions.test.ts test/settle.test.ts test/settle-removal.test.ts -t "S1, S3\|S9, S10"` | holds: 3 of 3 failed, the first since the head holds no `decisions.md`, the two of the settle since the directory was not kept |
| A daemon that closes during the commit of a failed stage's question stores nothing of the stage, and the next one commits the question over the loose file with no session (`round-1#1`) | `trail/rounds/round-1.md`, the close of finding 1 | the check for a closed daemon after `recordFailed` removed, then `RUN test/chain-failed-questions.test.ts -t "over the file a fix pass left"` | holds: the case failed, waiting for the pass's own failure that the next daemon then never says |
| A start after the chain said the failure goes on in the same press (`round-1#2`) | `trail/rounds/round-1.md`, the close of finding 2 | the condition on the stored failure in `cut-commit.ts#finishCut` made false, then `RUN test/chain-failed-questions.test.ts test/cut-commit.test.ts -t "another branch\|S1, S4, S5"` | holds: 2 of 2 failed |
| A fix pass whose session changed the record still gets its question committed, and a question the refusing hook took out stays kept (`round-1#3`) | `trail/rounds/round-1.md`, the close of finding 3 | `stage.kind === "build" && ` removed, and apart from it ` && written()` removed, each with the case it guards of `test/chain-failed-questions.test.ts` | holds: each failed its case |
| The settle's reading of a question with no ruling is held by cases | `trail/phases/phase-1.md`, *The mutations* | the line of `unruledQuestions` in `settle.ts#rowsOf` removed, then `RUN test/settle.test.ts test/settle-removal.test.ts -t "S9, S10\|lets a directory a settle keeps stand"` | holds: 3 of 3 failed |
| A take-back keeps the question the stage asked | `trail/phases/phase-1.md`, *The mutations* | `block.is === "ask"` removed from `cut-commit.ts#withoutKept`, then `RUN test/cut-commit.test.ts -t "S5"` | holds: 2 of 3 failed; the third is the case of an earlier build's take-back, which another unit holds |
| The commit of a failed stage's question is held by cases | `trail/phases/phase-1.md`, *The mutations* | the answer's questions no longer handed to `recordFailed`, then `RUN test/chain-failed-questions.test.ts -t "S1, S3"`; and the line that hands them to a kept commit alone removed, then the same file with `-t "S3, S5"` | holds: each failed its case |
| The fix pass on the real path: an agent's question stands in a commit of the record alone, the loose file keeps its bytes, and the ruling is the next start's first stage | `gaps.md`, row 2 | the run's own output was read, and the run was not repeated, since it starts agent sessions | holds as read: the pass failed over `notes.txt`; the commit "chore: record the questions a stage asked" holds `decisions.md` alone; the next start ran `ruling` finished before the pass; the record holds one question and one ruling whose grounds open "On question 1: " |
| The two removals of `frame/design.md` *Removes* are gone | `frame/design.md` *Removes* | `git grep -n "taken back with its step and its question\|otherwise is taken back with the questions"` | holds: only the design names them, and each case now holds that the question stays |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A fix pass that asks and leaves a person's loose file has its question recorded | `apps/desktop/src/daemon/daemon-chain-stage.ts#recordFailed`, `apps/desktop/src/daemon/stage-outcome.ts#failedStageCommit` | holds |
| ... and the file stands as it was | the commit names `decisions.md` alone; the case compares the file's bytes and git's status | holds |
| ... a case holds it | `apps/desktop/test/chain-failed-questions.test.ts:81`, red over the code before the change | holds |
| The settle keeps the directory of a work item whose stage asked something nobody has ruled on | `apps/desktop/src/daemon/settle.ts#rowsOf`, which the command, the window's plan and a release's settle read | holds |
| ... and names the question | the row gives the question's id, that it has no ruling and what it asks | holds |
| ... a case holds it | `apps/desktop/test/settle.test.ts:119`, `apps/desktop/test/settle-removal.test.ts:288`, red over the code before the change | holds |
| No decision of the run cuts an item | `frame/questions.md` and the judgments of `frame/plan.md`; the issue has no comment | holds: none is cut |
| The release note | `changelog.md`, each sentence read against the code | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md:53`, "so the check was taken out" | `apps/desktop/src/daemon/daemon-chain-stage.ts` holds that check for a closed daemon again since `e0de3eeda`, as the close of `round-1#1` says |

```aicd
target: 8ec3ee1914773dc44a7dce650cf89264996abfdc against d6e569f4fc72f48e5960b3b6094066839ff7eecd
Verdict: cleared
```
