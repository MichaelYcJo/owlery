# Design: a stage's question outlives a failed stage and the settle (#2009)

The tree as read at `b7ab18e64084b3339c344be27be1555a797272d6`.

## Scope

"A stage's question" is an `asks:` block in the answer of a build, a round or a fix pass of the daemon's chain, the passes on line comments, on a failed check and on a merge of the base among the fix passes. "The record" is the work item's `decisions.md`. "The ruling" is the orchestrator's decision or step on such a question. "The take-back" is what the daemon does with a stage's kept commit that cannot stand (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening "The daemon keeps the commit of a finished stage's record").

In:

1. **A stage that failed after its session answered has its questions committed all the same** (S1 to S4, S6, S7), in the commit a failed stage already has for what it changed on the machine. The decision stands in `apps/desktop/src/daemon/stage-outcome.ts`, where that commit's is, and `apps/desktop/src/daemon/daemon-chain-stage.ts` makes it.
2. **The take-back leaves the stage's questions in the record** (S5), in `apps/desktop/src/daemon/cut-commit.ts`.
3. **The settle keeps a directory whose record holds a stage's question with no ruling, and names the question** (S9 to S11), in `apps/desktop/src/daemon/settle.ts`, by the one reading `apps/desktop/src/daemon/chain/stage-questions.ts` already gives the order.
4. The rules of `## Rule changes`, in both editions.

Out, with why:

- **What fails a stage.** A round and a fix pass still refuse a worktree with a change no commit holds, and the chain still stops for the person. The refusal is right, and only the question goes missing with it.
- **A step the failed stage left for the person.** It is dropped as today. The stage runs again and leaves it again where it is still owed. Kept from both runs, in other words each time, it would have the person take one act twice, where a question kept twice costs one ruling (`frame/grounding.md` *Alternatives dropped*).
- **A framer's and an inspector's question.** A framer's stands in `frame/questions.md`, which a failed frame leaves as the next one's draft. An inspector's is its verdict: with no verdict committed the inspection is owed again whole.
- **An answer the daemon never took** (S8).
- **A pane's stage.** Its session holds its own answer, and hands it to the chain command again.
- **A ruling after the merge, and a carry of a question to an issue.** The chain starts on no merged work item. *What the daemon could do beyond the issue* names the carry.
- **This repository's own settle.** It runs the AgenticSeal plugin's command (`docs/roadmap.md` *Releases and the tracker*), whose reader is not Owlery's.
- **#2010, a work item merged in parts.** One reading does not hold both. An unruled question is a fact of the record's text, and a part still to merge is none: the record does not say it. The two would share the form of the row that names why a directory stays, which stands already.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a fix pass and a loose file | Given a fix pass that asks, while the worktree holds a file outside the work item's directory that no commit holds. When its session ends. Then the pass fails with today's sentence, a commit of the record alone holds the question, and the file stands with its bytes, in no commit and not staged. Once the file is out of the way, the next start's first stage is the ruling on that question, and the fix pass follows | a daemon case, red at the commit above |
| S2 every other stage that asks | Given any stage whose questions the record takes, whose session finished and whose record the daemon then refuses, whatever the refusal but S7's. Then its questions are committed as in S1, on the head as it stands, a head the stage moved or rewrote among them, as the mark of an edit on the machine is today | daemon cases for a round and for a build that wrote its phase record, each with a loose file, and for an answer that asks and holds no round record, red at the commit above |
| S3 once | Given a stage whose own commit holds its questions and which then fails, or whose commit is kept for the next start. Then no second commit is made for them. A question handed back as it stands in the record gains no second block, as today | the daemon cases that hold both today, unchanged; a case for the commit that is kept |
| S4 a question and a mark | Given a failed stage that also owes a decision for a file it edited on the machine. Then one commit holds the questions and the decision | a case of `apps/desktop/test/stage-outcome.test.ts` |
| S5 a take-back | Given a stage's kept commit that the daemon takes back. Then the commit that says why also holds the stage's questions, they get their ruling, and the stage runs again after it | the case for a commit refused twice, red at the commit above; the two cases of `## Removes` |
| S6 the commit is refused | Given S1, where git or a hook refuses the commit of the record. Then the question stands in the worktree's record, the log says so, the stage's failure stays the sentence the chain stops with, and the next commit of the record holds the question. A build's next start is refused over that file until the person commits it, as it is today over a mark whose commit was refused | a daemon case with a hook that refuses once |
| S7 a build that changed the record itself | Given a build that asks and that failed because the worktree's `decisions.md` holds a change no commit holds. Then its questions are written into that file and no commit is made for them, so Owlery commits no edit a session made there, and the next start is refused over that file as today | a daemon case |
| S8 nothing to record | Given a session that failed, was stopped or was cut by the daemon's end, an answer with a block the reader refuses, or a kept commit that does not read. Then nothing is recorded, as today | the cases that stand |
| S9 the settle keeps and names | Given a directory whose record holds a stage's question with no ruling. Then each reader of the settle's rule keeps it: the plan of "Settle the records…", the settle the daemon starts for a release, and the settle command, which exits 1. The row stands at the question's line and names its id, that it has no ruling, and what it asks | cases of `apps/desktop/test/settle.test.ts` and `apps/desktop/test/settle-removal.test.ts`, red at the commit above |
| S10 what does not keep | Given a question that has its ruling, one the person reversed or a step they took among them. Then it keeps nothing. The close of a release goes on over a directory kept for S9, as over one kept for a reversed decision | cases of `apps/desktop/test/settle.test.ts` |
| S11 how it ends | Given a directory kept for S9. Then no act of Owlery's rules on the question, since the work merged. The person reads it and removes the directory in a commit of their own | the rule of `## Rule changes` |
| S12 an earlier build | Given a record this work wrote, read by an earlier build that knows a stage's question. Then that build has it ruled on first, as this one does. No form changes | no new case: the block is the one #1969 writes |

## User flow

The work changes no flow a user follows. The chain stops where it stopped before, and the settle's dialog shows one more reason of the kind it already shows.

## What the daemon could do beyond the issue

- **"Carry to an issue…" on a question that keeps a directory**, as a reversed decision has it. The dialog, the carry's draft and a mark in the record that the question went to an issue: about one work item.
- **Keep the steps a failed stage left for the person**, told apart from the ones the stage leaves when it runs again. Cheap to write, and it needs a way to know two wordings of one act.
- **Say in the work item's view that a stage which failed had asked something.** The window is sent no stage's question today, so it takes a field of the protocol and a line.

## Data & interfaces

The work has no handover: it has one phase, and it changes no form of the record, no field of the protocol and no subject of a commit. The commit of S1 carries a subject the reader of Owlery's own record commits already knows, so a build of an earlier version reads it as Owlery's too.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon writes each question of a stage's answer into `decisions.md` in the commit of the stage's record, or in a commit of its own where the stage commits no record.
  to: The daemon writes each question of a stage's answer into `decisions.md` in the commit of the stage's record, or in a commit of the decisions alone where the stage commits no record, whether it only asked or failed on what it left.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 단계의 답에 있는 질문마다 `decisions.md`에 적어 그 단계의 기록 커밋에 싣고, 단계가 기록을 커밋하지 않으면 따로 커밋합니다.
  to: 데몬은 단계의 답에 있는 질문마다 `decisions.md`에 적어 그 단계의 기록 커밋에 싣고, 단계가 묻기만 했든 남긴 것 때문에 실패했든 기록을 커밋하지 않으면 `decisions.md`만 따로 커밋합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A block that carries a person's word stays, and so do a step, a question or a decision the head holds and the decision on an edit of a `.env` file or of a file another program runs: a take-back removes only what no commit of the branch holds, but for the block of a batch that held no question, which the frame writes again.
  to: A block that carries a person's word stays, and so do a step, a question or a decision the head holds, each question the stage asked, which gets its ruling before the stage runs again, and the decision on an edit of a `.env` file or of a file another program runs: a take-back removes only what no commit of the branch holds, but for the block of a batch that held no question, which the frame writes again.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사람의 말이 있는 블록은 남고, head에 있는 단계 블록과 질문과 결정, `.env` 파일이나 다른 프로그램이 실행하는 파일을 고친 일을 적은 결정도 남습니다.
  to: 사람의 말이 있는 블록은 남고, head에 있는 단계 블록과 질문과 결정, `.env` 파일이나 다른 프로그램이 실행하는 파일을 고친 일을 적은 결정도 남습니다. 그 단계가 물은 질문도 남아, 단계가 다시 돌기 전에 판단을 받습니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A `reversed` decision and an `open` question are open rows of the record, and so is a block the daemon cannot read: a release's settle keeps the work item's directory while its record holds one ([Releases and the tracker](roadmap.md#releases-and-the-tracker)).
  to: A `reversed` decision, an `open` question and a stage's question with no ruling are open rows of the record, and so is a block the daemon cannot read: a release's settle keeps the work item's directory while its record holds one ([Releases and the tracker](roadmap.md#releases-and-the-tracker)). No chain rules on a stage's question once the work item has merged, so a person who has read it removes the directory in a commit of their own.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: `reversed`인 결정과 `open`인 질문, 데몬이 읽지 못한 블록은 기록의 열린 줄입니다. 릴리스의 settle은 그 작업의 기록에 열린 줄이 있는 동안 작업 폴더를 남겨 둡니다([릴리스와 트래커](roadmap.ko.md#릴리스와-트래커)).
  to: `reversed`인 결정과 `open`인 질문, 판단을 받지 못한 단계의 질문, 데몬이 읽지 못한 블록은 기록의 열린 줄입니다. 릴리스의 settle은 그 작업의 기록에 열린 줄이 있는 동안 작업 폴더를 남겨 둡니다([릴리스와 트래커](roadmap.ko.md#릴리스와-트래커)). 작업이 머지된 뒤에는 단계의 질문을 판단하는 체인이 없으므로, 질문을 읽은 사람이 그 폴더를 자신의 커밋으로 지웁니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A directory is kept while its `decisions.md` holds a `reversed` decision, an `open` question or a block the reader refuses,
  to: A directory is kept while its `decisions.md` holds a `reversed` decision, an `open` question, a stage's question with no ruling or a block the reader refuses,
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문, 리더가 읽지 못한 블록이 있는 동안 남고,
  to: 작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문, 판단을 받지 못한 단계의 질문, 리더가 읽지 못한 블록이 있는 동안 남고,
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: names each directory that holds a `reversed` decision, an `open` question or a block it cannot read, with each row that keeps it.
  to: names each directory whose `decisions.md` holds an open row ([Records are committed to the repository](architecture.md#records-are-committed-to-the-repository)), with each such row.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: `reversed`인 결정이나 `open`인 질문, 읽지 못한 블록이 있는 작업 폴더를 그 폴더를 남긴 줄과 함께 하나하나 밝힙니다.
  to: `decisions.md`에 열린 줄이 있는([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)) 작업 폴더를 그 줄과 함께 하나하나 밝힙니다.

## Statements of a rewritten fact

### R1 Which rows of the record keep a directory

*Scope* item 3.

```
git grep -n -i -E '`open`$|`open` question|`open`인 질문|reversed decision(,| or) an open question' -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, "A `reversed` decision and an `open` question are open rows of the record" | rewritten |
| `docs/architecture.md` *Records are committed to the repository*, "A directory is kept while its `decisions.md` holds a `reversed` decision" | rewritten |
| `docs/architecture.ko.md` *기록은 저장소에 커밋합니다*, "`reversed`인 결정과 `open`인 질문, 데몬이 읽지 못한 블록은 기록의 열린 줄입니다" | rewritten |
| `docs/architecture.ko.md` *기록은 저장소에 커밋합니다*, "작업 폴더는 그 `decisions.md`에 `reversed`인 결정이나 `open`인 질문" | rewritten |
| `docs/roadmap.md` *Releases and the tracker*, "names each directory that holds a `reversed` decision, an `open` question" | rewritten |
| `docs/roadmap.ko.md` *릴리스와 트래커*, "`reversed`인 결정이나 `open`인 질문, 읽지 못한 블록이 있는 작업 폴더를" | rewritten |
| `docs/roadmap.md`, the row 0.11.0 of the releases, "a directory stays while it holds a reversed decision, an open question" | stands: it says what that release shipped |
| `apps/desktop/src/daemon/settle.ts`, "A directory is kept while its record holds a `reversed` decision, an `open`" | rewritten |
| `apps/desktop/src/daemon/settle.ts`, "One row of a record that keeps its directory: a reversed decision, an open question" | rewritten |
| `apps/desktop/test/settle.test.ts`, "lets a directory a settle keeps stand, a reversed decision or an open question among them" | stands: it names two of the rows and claims no whole list |
| `apps/desktop/src/daemon/chain/step.ts`, "Whether the work item's record of decisions and questions holds an `open` question" and "The record holds an `open` question: the chain is parked" | stands: it speaks of what parks a chain |
| `apps/desktop/src/daemon/decision-record-text.ts`, "The text with the person's answer to an `open` question" | stands: it speaks of the person's answer |

The search's other lines hold the word `open` of a finding, a release or a form, and state nothing of a settle.

### R2 What a failed stage commits

*Scope* item 1.

```
git grep -n -i -E "failed stage's|stage that failed commits|stage commits no record|단계가 기록을 커밋하지 않으면|the daemon commits no record" -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "The daemon writes each question of a stage's answer into `decisions.md`" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "데몬은 단계의 답에 있는 질문마다 `decisions.md`에 적어" | rewritten |
| `docs/architecture.md`, the rule opening "No stage of the Owl Chain rewrites a commit", "In its own chain the daemon commits no record of a build or a fix pass whose head does not descend" | stands: the questions' commit is no record of the build or the pass, and the stage still fails with that sentence |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "no record. A failed stage's edit of a `.env` file that no" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "A stage that failed commits nothing of its own, so its edit of a `.env` file is recorded" | rewritten |
| `apps/desktop/src/daemon/stage-outcome.ts`, "The subject of the commit that records a failed stage's edit of a `.env` file" | rewritten |
| `apps/desktop/src/daemon/stage-outcome.ts`, "The commit of its own that records a failed stage's decision of the kind" | rewritten |
| `apps/desktop/test/stage-outcome.test.ts`, "as it ends, and the commit of its own that records a failed stage's" | rewritten |
| `apps/desktop/test/stage-outcome.test.ts`, "records a failed stage's `local` decision in a commit of the record of decisions alone" | rewritten |
| `apps/desktop/test/chain-build.test.ts`, "The failed stage's commit is the phase's too" | stands: it speaks of a commit the crafter made |
| `apps/desktop/src/renderer/index.html` and `apps/desktop/src/renderer/view/words.ts` with `apps/desktop/test/view-approval-line.test.ts`, "a failed stage's failure" | stands: they speak of what the window shows of a failure |

### R3 What a take-back takes out of the record

*Scope* item 2.

```
git grep -n -i -E 'no commit of the branch holds|어느 커밋에도 없는 것만|taken back with (its step and its question|the questions)' -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A block that carries a person's word stays, and so do a step" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "사람의 말이 있는 블록은 남고, head에 있는 단계 블록과" | rewritten |
| `apps/desktop/src/daemon/cut-commit.ts`, "there and no commit of the branch holds. Of the blocks the commit adds," with the list under it | rewritten |
| `apps/desktop/test/chain-merge-cut.test.ts`, "is taken back with its step and its question where the branch was put back" | rewritten |
| `apps/desktop/test/cut-commit.test.ts`, "and otherwise is taken back with the questions, since the build that runs again asks" | rewritten |
| `apps/desktop/test/menu-dialogs.test.ts`, "so no commit of the branch holds the rule" | stands: it speaks of a git ignore rule |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the expectation that a take-back of a build's questions alone leaves no question | `apps/desktop/test/cut-commit.test.ts`, the case opening "of a build's questions alone is made once" | the same case, which then holds that the question stays (S5) |
| the expectation that the question of a merge pass goes with a merge the branch lost | `apps/desktop/test/chain-merge-cut.test.ts`, the case opening "is taken back with its step and its question" | the same case, which then holds that the step goes and the question stays (S5) |

Framed 2026-12-25 by framer, before the build.
