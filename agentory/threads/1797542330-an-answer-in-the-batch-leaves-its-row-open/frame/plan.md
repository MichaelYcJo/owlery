# Implementation Plan: an answer the person gives in the batch leaves its row of frame/questions.md reading open (#1034)

## Technical context

The tree as read at `90c6132ee`.

- `apps/desktop/src/daemon/frame-questions.ts`, the reading of the open rows a person answers into the batch's questions, which the new module uses to find a row again (`frame/design.md` G2, G3).
- `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/daemon/word-commit.ts`, the commit of the person's owed words and its paths (G1, G5).
- `apps/desktop/src/daemon/stage-commit.ts`, the commit of a stage's records, which carries the record of decisions wherever it stands (G5).
- `apps/desktop/src/daemon/decision-record-text.ts`, the reader of the record's question blocks and of the words a record owes against HEAD's (G2).
- `apps/desktop/src/shared/protocol.ts`, the comment on `answerBatch` (G9).
- `docs/architecture.md` and `docs/architecture.ko.md`, the two rules `## Rule changes` changes.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep `decisions.md` as the one store of the batch's answers, and write the row from what the record owes, in the turn of the commit of the person's words and of a stage's commit, the commits Owlery's code makes that carry an answer, with the person's word written only once a commit under way in the worktree that stages the work item's record has ended, the commit of an earlier word or a stage's commit, in an order of their own beside the worktree's turn (`frame/design.md` *Scope* items 1 to 3) | A commit that never runs leaves the row open in the worktree, as it leaves the answer uncommitted; the next commit of a word or a stage writes both | chosen: one writer serves the commits Owlery's code makes that carry an answer, so a failed try, a waiting commit and a daemon that ended before its commit each end with both files in one commit. The premise that keeps the record as the store is the rule opening **A work item's records are the one source of the decisions made for it without asking** of `docs/architecture.md` *Records are committed to the repository*, read at `90c6132ee` (design, *Grounding*) |
| Make the frame's questions file the store of the answers, and read the batch's state from it | The window, the request's hold and the chain read the answers from the record's blocks (`docs/architecture.md`, the rule above), and the route's and the models' questions have no row, so the state would stand in two stores and the batch's hold would read the one the window does not write | rejected |
| Write the row when the answer is written, beside the record, as the route's answer writes `routing.md` | A write that throws, or a daemon that ends between the record's write and the row's, leaves the two files disagreeing, and nothing writes the row again. An answer whose commit waited reaches HEAD in a stage's commit, which carries no `questions.md` (G5) | rejected |
| Name the row in the batch's block, with a new line holding the row's `#` cell | The record's block form changes, and every batch an earlier build wrote lacks the line, so its answers find no row. The batch's reading of a table needs no `#` column, so an older table gives no name | rejected |
| Find the row by position: the n-th block of the framer's to the n-th open row | A row answered or moved by hand between the frame's commit and the answer moves each later block onto another row, and the write answers the wrong question | rejected |
| The symptom alone: keep `questions.md` as it is, and have each later stage's prompt say that the record's answers win | The producer stands in the repository (G1). The AgenticSeal plugin's parties and a person read `questions.md` alone, and the two files in the tree still disagree | rejected |
| Refuse the person's answer where its row cannot be written | A frame file a person edited by hand holds the whole request's batch, and with it every work item of the hand-over | rejected |
| The write stands in a module of its own, `apps/desktop/src/daemon/frame-answers.ts` (*Scope* item 1) | None the build meets: the two commits call one function | chosen: finding the row an answer came from and writing it back is one judgment with its own failures, and two commits call it |
| Put the write in `apps/desktop/src/daemon/frame-questions.ts` | That module answers what the batch asks of a row and writes nothing; the write back adds a second judgment, which answers what an answer does to a row | rejected |
| Put the write in `apps/desktop/src/daemon/daemon-word.ts` | The stage's commit in `stage-commit.ts` needs it too, and `daemon-word.ts` answers for the person's word and its commit | rejected |
| The person's own words become the new option's name (H1) | None the build meets | chosen: the `Status` then says the answer by itself, and a round reads what was chosen without the options cell |
| A fixed name for a typed answer, such as "The person's answer" | The `Status` names nothing a reader can act on without opening the options cell | rejected |
| `<who>` is `the person` (H1) | None the build meets | chosen: the daemon's records already name the person so (G7), and the batch's screen knows no other name of who pressed it |
| `<who>` is the person's git user name | The record names a person's account, and the batch's screen reads no such name | rejected |
| `<day>` is the day of the write (H1) | Where a commit waits past midnight, the row names the day after the answer | chosen: the record holds no clock (`apps/desktop/src/daemon/decision-record-text.ts`, its opening comment), and keeping the answer's day would change the block's form for that one case |
| The subject of a commit that carries `questions.md` | None | left to the build: no check reads a commit's subject, and the squash merge drops it |
| The words of the log's line where the row is not written | None | left to the build: no program and no later phase reads the daemon's log |
| How `frame-questions.ts` lends the new module its reading of a row, and how the stage's commit reads the record at HEAD | None | left to the build: no other program imports those units, and *Scope* item 1 fixes what the reading gives |
| Each further place outside the policy root that states what the two commits carry, beyond those G9's search printed | A docstring the search missed still says the commit carries the record and `routing.md` alone | left to the build: the proofer stands on the build's account of each place it found, which it reads in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | An answer the person gives in the batch to a framer's question is written back into its row of `frame/questions.md`, in the commit that carries the answer. *Scope* items 1 to 5 of `frame/design.md`. Delivers H1. Writes the operations of `## Rule changes` on `docs/architecture.md` and its `.ko.md` edition. Model: Sonnet. | In `apps/desktop`, `node scripts/test-in-electron.mjs` with the test files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, run from the repository's top, `test/frame-answers.test.ts`, `test/frame-batch.test.ts`, `test/word-commit.test.ts`, `test/daemon-word-questions.test.ts`, `test/daemon-word.test.ts` and `test/chain-start.test.ts` among them, under the launcher's slots; each file of the layers `process`, `daemon`, `pty` and `app` the phase adds or changes once more under `OWLERY_TEST_SLOW=1`; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the phase changes `apps/desktop/src/` (G8); `pnpm run typecheck`. Done when 1 and 2 on the real path are one case of `test/daemon-word-questions.test.ts`: it starts the daemon on a temporary repository whose work item holds a committed frame and batch, sends `answerBatch` as the window does, and reads `decisions.md` and `frame/questions.md` at the commit the daemon made, with the daemon's own git and no stand-in for either; S1 and S11 hold. | ba6ae5d2c21706bd6b0ffc20d0257b6bfc1be7c6 |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1351, chain-pull-request's case of the stage's short wait | It carries the release's version move, as the milestone's description read on 2026-12-18 by `gh issue view 1034 --json milestone` says of the release's first pull request. Its issue names `apps/desktop/test/chain-pull-request.test.ts`, which no file of this work changes. | #1351 | The release's first pull request carries the version move, and this work's build takes it by merging the release branch. |
| #1146, an operation of Rule changes whose `from` matches only the start of a longer line | Its issue names how a design's operations are placed and settled. This work's `## Rule changes` changes two `check:` lines, and each `from` quotes the whole line as the tree holds it at `90c6132ee`. | Neither | Each `from` here matches a whole line, so this design reads the same under the placement before #1146 and after it, and neither item reads the other's files. |
| #1448, the records root's marker | Its issue widens the reading of the root's marker that `apps/desktop/src/daemon/decision-record.ts` stands on to find a work item's directory, which this work's commits reach through it. Neither changes a file the other changes. | Neither | The directory is found by the same call before and after #1448, and this work changes no reader of the marker. |

On 2026-12-18, `git branch -r` after a fetch listed no branch of the release's other work items on `origin`, so no sibling's frame was read. #1463, #1435, #1466, #1420 and #1441 name the pull request's watch, its body and the merge offer; #1189 names the pull request check's reading of `pr.md`; #1453, #1444 and #1335 name the screenshot scene and the suite's stand-ins for `gh`. None names a file this work changes. Any of them that writes an operation into `docs/architecture.md` or its `.ko.md` edition changes another rule than the two this work changes, and the item that merges later merges the release branch and keeps both.

```aicd
build-after: none
```

## Operational impact

No stored file changes its form, and no environment variable or dependency is added. The window's answer to a person's word now waits for a commit under way in the worktree that stages the work item's record, an earlier word's commit, a stage's commit or the chain's merge of the base, each bound by the five minutes every commit Owlery's code makes has, and for no other act of the worktree, such as a push the person pressed in the Changes tab. A daemon of an earlier build that answers a batch leaves the row open, as before. A row this build answers is read as no open row by the batch's reading of every build since #1029's work (`frame/design.md` S10).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. It frames the change of what produces the symptom, the word commit and the stage commit that carry an answer without its row, in one phase; no question for a person. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which frame statement this corrects: the `to:` of the `## Rule changes` operations on the section *Records are committed to the repository* of `docs/architecture.md` and `docs/architecture.ko.md`, their two `check:` operations, and the chosen row of *Alternatives considered*, rewritten in place. Round 1's finding 2 showed that only the commits Owlery's code makes write the row, not every commit that carries an answer; finding 3's fix orders a person's word after a commit the daemon has under way; a stage's commit of a pane's chain command runs outside that order, which the documents now name. The `check:` lines take `daemon-word-questions.test.ts`, which holds the order. | `trail/rounds/round-1.md` findings 2 and 3 and their closes (`81c6da0fd`, `deaf964aa`, `15459806c`, `7369ac3ec`) | `frame/design.md` `## Rule changes`, `frame/plan.md` *Alternatives considered* |
| 2026-12-18 | Which frame statement this corrects: the `to:` of the `## Rule changes` operations on the section *Records are committed to the repository* of `docs/architecture.md` and `docs/architecture.ko.md`, the chosen row of *Alternatives considered*, *Operational impact* in this file and *User flow* in `frame/design.md`, rewritten in place. Round 2's findings showed the word waiting behind every act of the worktree's turn, a Changes-tab push among them, and a pane window that does not open; fix pass 2 gave the commits that stage the record an order of their own (`WordSubject.recordCommits`, taken through `inWorktree`'s `stagesRecord`), which the chain's merge of the base also takes, and removed the pane sentences, so each `to:` now quotes the documents as they stand and the wait is named. The earlier correction row of this day stands as the record of round 1's reading. | `trail/rounds/round-2.md` findings 1 to 3 and their closes (`bc5a73e50`, `645350dc1`, `0f7d6d1f9`, `6ae778c39`) | `frame/design.md` `## Rule changes` and *User flow*, `frame/plan.md` *Alternatives considered* and *Operational impact* |
