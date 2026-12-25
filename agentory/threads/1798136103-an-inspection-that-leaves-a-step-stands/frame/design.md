# Design: 1798136103-an-inspection-that-leaves-a-step-stands

The tree as read at `c81c330f1`. The files the release before this one still changes, those of #1940, were read on that work's branch on 2026-12-25, since the build takes them by merging the base. The issue's *Done when* is read as its comment of 2026-12-25 amended it.

## Scope

In:

1. One rule, H1, says which change of `decisions.md` leaves an inspection standing: a commit that does nothing to it but mark steps taken, or add the inspector's own steps with the verdict. Such a change counts as a closing record. Every other change of the file is judged as it is today.
2. The pull request check reads H1 wherever it asks what followed a commit: the inspected commit, and the commit of a run of the broad gate or of another check of the inspector module. H1's reader is a module of its own, `pr-check/lib/left_steps.py`.
3. The daemon reads H1 in the same places, and wherever it names the commit an inspection is owed on or the commit that lapsed one. H1's reader is a module of its own, `apps/desktop/src/daemon/left-steps.ts`. The chain in the daemon and the chain command of a pane take it from there. So a merge the person delegated goes on after the mark with a push and no second inspection (S13).
4. The sentences that say what may follow the inspected commit, and the ones that say the check reads no `decisions.md`, state the new rule, and so do the ones that say a mark lapses the inspection: R1, R2 and R3.

Out:

- A mark committed with anything else, such as a reversal, an answer, or a decision no commit held. It is judged as today (S12).
- A step put back from `taken` to `left`, and a step's words changed. Both are judged as today (S4).
- Pushing a mark's commit where the person merges the pull request. The daemon pushes it by itself only where the merge was delegated, as today. Elsewhere the merge button's refusal tells the person to push the branch, as today.
- A step another role leaves after the verdict. The crafter's, the framer's and the orchestrator's come before the inspection, so the inspector reads them, and a later one is judged as today (S4).
- A step that #1940's finishing of a cut or a refused commit adds in a commit of its own, because the head already holds the verdict, as where a person committed `inspection.md` alone. That commit adds no verdict block, so it costs one more inspection, as today.
- A step of the inspector's that the person marked taken while the commit of the verdict was held. The finishing keeps the person's word, so the commit adds a step that reads `taken`, which H1 does not name, and it costs one more inspection, as today.
- What the window refuses to save. `apps/desktop/src/daemon/hand-save.ts` keeps reading the closing records by path, so a hand edit of `decisions.md` is saved as today, and its commit is read by H1 as any commit is (S14).
- Which steps hold a merge the person delegated. The inspector's step holds it as any other step does, and so does a mark whose commit has not landed.

### What else a stage's commit writes beside its record

The issue names one stage and one file. The other writes were read, and none needs a second rule.

| What the commit can carry | Whether something lapses over it |
|---|---|
| `decisions.md`, with the steps the role left | The inspection, for the inspector's own commit alone, and this work ends that. The other roles' commits come before the inspection |
| `decisions.md`, with a decision, a reversal or an answer that the worktree held and no commit did | The inspection, as today (S5) |
| `decisions.md`, with a mark that the worktree held and no commit did | The inspection today, and nothing once H1 stands |
| `trail/refusals.md` | Nothing. It is a closing record |
| `frame/questions.md`, with a person's answers | The inspection, as today. The inspector never read the answer |
| The decision on an edit of an `.env` file | Nothing here. Only a role that writes files makes one, and the inspector writes none |

A review round never lapses over any of these, since it reads the changes outside the work item's directory alone. The broad gate lapses over `decisions.md` only where a repository's `Check inputs` selects the records, and there it lapses the same way as the inspection. H1 covers it, for the inspector's step and for a mark (S7).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the chain goes on | Given the inspector's answer clears the work and leaves one step. When its verdict is committed. Then the inspection reads cleared at the head, no second inspector starts, and the chain takes the step after it. The step stands in `decisions.md` as `left` | A case that runs the daemon's chain, and the run on the real path of phase 2 |
| S2 the check agrees | Given the branch of S1. When the check runs on its head. Then the inspection's arm and the broad gate's arm pass | A case that gives one history to both readers |
| S3 a verdict that does not clear | Given a `withheld` or an `undecided` verdict whose commit adds a step. When the order is read. Then the step owed is the one owed had the inspector left no step, and the commit the next inspection is owed on is the same | A case of the daemon's reading |
| S4 a later change | Given the branch of S1. When a later commit changes `decisions.md` in any way but a mark: a decision, an answer, a reversal, a step put back to `left`, or a new block that itself reads `by: inspector` and `state: left`. Then both readers say the inspection lapsed and name the file | Cases that give each history to both readers |
| S5 something else in the verdict's commit | Given a reversal, an answer or a decision that the worktree held uncommitted. When the verdict's commit carries it with the inspector's step. Then both readers say the inspection lapsed, as today | A case for both readers |
| S6 the step is taken | Given a cleared inspection and a step left by the inspector, or by any other role before it. When the person presses "Mark taken". Then the inspection reads cleared at the mark's commit for both readers, and no second inspector starts | A case for both readers, a case that marks through the daemon, and the run on the real path of phase 2 |
| S7 a gate whose input holds the records | Given `Check inputs` selects the work item's directory for `Broad gate`, or for another check of the inspector module. When a commit after its run adds the inspector's step, or marks a step taken. Then the run holds at the head for both readers. Any other later change of `decisions.md` owes it again | A case for both readers, of the step and of the mark |
| S8 a merge of the base after it | Given the branch of S1 or of S6. When the base is merged into it and git makes the resolution. Then the inspection stands wherever it would have stood with no step and no mark. Where the merge's commit holds a text of `decisions.md` its first parent does not, the file is judged as today, by which the inspection stands where git made the merge cleanly and the branch has not changed the file since the verdict | A case for both readers |
| S9 an inspection after a real lapse | Given the branch of S1 and a later commit of source. When the order is read. Then the inspection is owed on that commit, and the commit named as lapsing it is that one and never the verdict's | A case of the daemon's reading |
| S10 a git that cannot answer | Given a history H1 cannot be read from. When either reader asks. Then the change is judged as today, and never as the inspection's own | A case for each reader |
| S11 older builds | Given a branch whose verdict, step or mark an earlier build committed. When this build reads it. Then it reads cleared, since no record changes its form. An app or a workflow still on an earlier version refuses the branch as today until it moves | S2's and S6's cases hold the first half: the records are the ones an earlier build writes |
| S12 a mark with another word | Given a cleared inspection. When one commit marks a step taken and holds a reversal, an answer, a decision or a step no commit held before. Then both readers say the inspection lapsed, as today | A case for both readers |
| S13 a delegated merge | Given a merge the person delegated, held by one step alone. When the person marks the step taken. Then the merge waits until the mark's commit is pushed, no inspector starts, and the merge goes out at that commit once its checks passed | A case that runs the daemon's chain with a stand-in for GitHub |
| S14 the mark made by hand | Given the branch of S6. When a commit made in the window's Files tab, in a pane or with git writes the same bytes as the mark. Then both readers answer as for the mark | The same case as S6's, since both readers read bytes |

## User flow

The work changes no flow a user follows. The person presses "Mark taken" as before, and what follows it is shorter.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **When a change of `decisions.md` leaves an inspection standing.** A commit K of the branch changes left steps alone where all of these hold. (a) K has one parent. (b) `decisions.md` of the work item's directory holds at K the text the parent holds, but for one or both of two changes. The first is a mark: in a step block the parent holds, the line `state: left` reads `state: taken` and no other byte differs, for one step or several, whoever left each. The second is an addition after the parent's last line: blank lines and one or more step blocks, each with the one line `by: inspector` and the one line `state: left`. Where the parent holds no `decisions.md`, the heading and the prose Owlery opens a new record with may stand before the first added block, and no other block may. An empty new file is taken too, since it holds no text. (c) Where K makes an addition, `inspection.md` of the same directory holds at K every verdict block it holds at the parent, in the same order, and exactly one more after them. **For one commit**, `decisions.md` is left out of the paths K changed, as a closing record is. **For a range**, from a commit F to a head, `decisions.md` is left out where each commit of the branch's own after F that changed it is such a K, and no merge after F holds a text of it that differs from its first parent's, and where the line of first parents from the head reaches F and each commit of that line after F, one the base holds among them, meets the same two tests. The second half refuses a merge whose first parent does not hold F, and a decision after the verdict that the base has since taken. Where one of these does not hold, or git does not answer, the file is judged as it is today. A range at whose two ends the file is the same is read as today too, with no question asked of H1. Neither the words of the verdict, a step's id, nor the author, the subject or the trailers of K are read. `decisions.md` is a regular file with its parent's mode, `inspection.md` a regular file, and each text is UTF-8, or K is no such commit. The heading and the prose of a new record are exact: the heading with the directory's name and one of the wordings Owlery has written. A last line with no end may gain one where an addition follows. The docstring of `pr-check/lib/left_steps.py` states the rule whole, and both readers hold to it | The daemon and the pull request check, two programs that must give one answer for one history |

## What the daemon could do beyond the issue

- **The daemon could push a mark's commit where the person merges the pull request.** The inspection now stands at that commit, while GitHub still shows the commit before it, so "Merge" is refused until the person pushes. It would cost one condition on when the chain runs its pull request stage again, and a case. It meets no condition: the refusal says what to do, and nothing is lost.
- **The finishing of a cut commit could put a step it adds alone under H1.** It would cost a record of which stage the step came from. It meets no condition: nobody met it, and it costs one inspection where it happens.
- **The window could say that a step was left by the inspection that cleared the work.** It would cost one sentence on the inspection sheet and its two editions in `docs/design.md`. It meets no condition: the step's row already names who left it.

## Rule changes

- add
  file: docs/aicd.md
  section: A work item's directory
  to: **A step left for the person counts as a closing record in two changes of `decisions.md` alone: the commit of a verdict that adds the inspector's own step, and a commit that marks a step taken and changes nothing else there.** The first is a part of what the inspector said. The second says that the person did an act outside the branch, which no inspector could read in it. Every other change of the file is read as a change of any other file is, a mark committed with another word of the person's among them. The daemon and the pull request check read bytes and not authors, so a mark written by hand counts as one made with "Mark taken".
    check: apps/desktop/test/left-steps.test.ts
- add
  file: docs/aicd.ko.md
  section: 작업의 디렉터리
  to: **사람에게 남긴 단계는 `decisions.md`의 두 가지 변경에서만 마감 기록으로 칩니다. 판정의 커밋이 검수자 자신의 단계를 더한 것과, 단계를 끝냈다고 표시할 뿐 거기서 다른 것은 바꾸지 않은 커밋입니다.** 앞의 것은 검수자가 한 말의 일부입니다. 뒤의 것은 사람이 브랜치 밖에서 할 일을 했다는 말이라, 검수자가 브랜치에서 읽을 것이 없습니다. 그 파일의 다른 변경은 모두 여느 파일의 변경처럼 읽고, 사람의 다른 말과 함께 커밋한 표시도 그렇습니다. 데몬과 PR 검사는 누가 썼는지가 아니라 적힌 글자를 읽으므로, 손으로 적은 표시도 "Mark taken"으로 한 표시와 같습니다.
    check: apps/desktop/test/left-steps.test.ts
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: The pull request check reads no `decisions.md`, so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared.
  to: The pull request check reads `decisions.md` only to know a step the inspector left and a step marked taken ([A work item's directory](#a-work-items-directory)), so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: PR 검사는 `decisions.md`를 읽지 않습니다.
  to: PR 검사는 `decisions.md`에서 검수자가 남긴 단계와 끝냈다고 표시한 단계만 알아봅니다([작업의 디렉터리](#작업의-디렉터리)).
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: the daemon reads `decisions.md` and the check does not, and the check reads whether the inspector built the work and the daemon does not.
  to: the daemon reads the questions and the decisions of `decisions.md` and the check does not, and the check reads whether the inspector built the work and the daemon does not.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 `decisions.md`를 읽고 검사는 읽지 않으며, 검사는 검수한 세션이 작업을 만든 세션인지 읽고 데몬은 읽지 않습니다.
  to: 데몬은 `decisions.md`의 질문과 결정을 읽고 검사는 읽지 않으며, 검사는 검수한 세션이 작업을 만든 세션인지 읽고 데몬은 읽지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the issue it files changes nothing of the pull request, and marking the step taken commits to the branch, which lapses the inspection.
  to: the issue it files changes nothing of the pull request.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 단계가 올리는 이슈는 PR을 바꾸지 않고, 단계를 끝냈다고 표시하면 브랜치에 커밋이 생겨 검수가 무효가 되기 때문입니다.
  to: 그 단계가 올리는 이슈는 PR을 바꾸지 않기 때문입니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Wherever the work happens, a commit that lands after the inspection lapses it, but for a merge
  to: Wherever the work happens, a commit that lands after the inspection and changes more than the closing records lapses it, but for a merge
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 어디서 작업하든 검수 뒤에 커밋이 들어오면 검수가 효력을 잃습니다.
  to: 어디서 작업하든 검수 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 검수가 효력을 잃습니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Both paths end in the same inspection, and a commit that lands after the inspection lapses it, but
  to: Both paths end in the same inspection, and a commit that lands after the inspection and changes more than the closing records lapses it, but
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 두 길 모두 끝은 같은 검수이고, 검수 뒤에 커밋이 들어오면 효력을 잃습니다.
  to: 두 길 모두 끝은 같은 검수이고, 검수 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 효력을 잃습니다.
- change
  file: docs/product.md
  section: What we promise
  from: The inspection is bound to one commit, and it lapses if any commit lands after it.
  to: The inspection is bound to one commit, and it lapses if a later commit changes more than the closing records.
- change
  file: docs/product.ko.md
  section: 무엇을 약속하는가
  from: 검수는 커밋 하나에 묶이고, 그 뒤에 커밋이 들어오면 효력을 잃습니다.
  to: 검수는 커밋 하나에 묶이고, 그 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 효력을 잃습니다.
- change
  file: docs/design.md
  section: The voice of the window's words
  from: An inspection binds to one commit and lapses if another lands after it.
  to: An inspection binds to one commit and lapses if a later one changes more than the closing records.
- change
  file: docs/design.ko.md
  section: 창의 문구가 가진 말투
  from: An inspection binds to one commit and lapses if another lands after it.
  to: An inspection binds to one commit and lapses if a later one changes more than the closing records.
- change
  file: docs/product.md
  section: The inspection
  from: Any other commit that lands after the inspection lapses it.
  to: A commit of the branch's own that lands after the inspection and changes more than the closing records lapses it.
- change
  file: docs/product.ko.md
  section: 검수
  from: 검수 뒤에 들어온 그 밖의 커밋은 모두 검수의 효력을 잃게 합니다.
  to: 검수 뒤에 들어와 마감 기록보다 많이 바꾼 브랜치 자신의 커밋은 검수의 효력을 잃게 합니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: and an edit after the inspection lapses it.
  to: and an edit after the inspection lapses it where that commit changes more than the closing records.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 검수 뒤의 편집이면 검수가 효력을 잃습니다.
  to: 검수 뒤의 편집은 그 커밋이 마감 기록보다 많이 바꿨으면 검수의 효력을 잃게 합니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: A commit made this way lapses a cleared inspection like any other.
  to: A commit made this way lapses a cleared inspection where it changes more than the closing records, like any other.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 이렇게 만든 커밋도 다른 커밋처럼 통과한 검수를 실효시킵니다.
  to: 이렇게 만든 커밋도 다른 커밋처럼 마감 기록보다 많이 바꿨으면 통과한 검수를 실효시킵니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: That commit lapses a cleared inspection like any other, and the file's head offers the new inspection.
  to: That commit lapses a cleared inspection where it changes more than the closing records, like any other, and the file's head then offers the new inspection.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 그 커밋은 다른 커밋과 마찬가지로 통과된 검수를 무효로 만들고, 파일의 머리가 새 검수를 내놓습니다.
  to: 그 커밋은 다른 커밋과 마찬가지로 마감 기록보다 많이 바꿨으면 통과된 검수를 무효로 만들고, 그때 파일의 머리가 새 검수를 내놓습니다.

## Statements of a rewritten fact

### R1 which changes may follow the inspected commit

*Scope* item 1 changes it: the inspector's own step and a mark join the closing records.

```
git grep -n -E "only files that may follow|[Tt]he closing records are|touching only the closing records|the closing records never|never input|any other file on the branch owes|counts as a change|마감 기록은 " -- . ':!agentory'
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *A work item's directory*, "**The closing records are" | stands: it names the files, and the paragraph `## Rule changes` adds after it names the two changes of a step |
| `docs/aicd.ko.md` *작업의 디렉터리*, "**마감 기록은" | stands, as its English edition does |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "The records root's `config.json` is always input" | stands: the step counts as a closing record, and closing records are never input |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "마감 기록은 결코 입력이 아닙니다" | stands, as its English edition does |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, each "a commit that lands after the inspection lapses it", and the same sentences of its Korean edition | rewritten: found by phase 3, since the command above prints none of them |
| `apps/desktop/src/renderer/index.html`, the note under the inspection's words, "lapses if another lands after it", and `docs/design.md` and `docs/design.ko.md` *The voice of the window's words*, which quote it | rewritten: found by review round 1 |
| `docs/product.md` *What we promise*, "it lapses if any commit lands after it", and the same sentence of its Korean edition | rewritten: found by review round 1 |
| `docs/product.md` *The inspection*, "Any other commit that lands after the inspection lapses it", and the sentences of *File explorer and editor* on a person's edit, on a commit from the Changes tab and on a save, with the same sentences of its Korean edition | rewritten: found by fix pass 1, since a commit of marks alone can be made in each of those ways |
| `README.md` and `README.ko.md`, "A commit pushed after the inspection lapses it" | rewritten: found by phase 3, as the row above |
| `docs/product.md` *File explorer and editor*, "The closing records of a work item, which no reading" | stands: it speaks of the files the window does not save, which stay the same |
| `docs/product.ko.md` *파일 탐색기와 편집기*, the sentence on the closing records | stands, as its English edition does |
| `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The inspection*, "The closing records are" and "a change to any other file on the branch owes a new run" | rewritten |
| `apps/desktop/role-bundle/agents/inspector.md` *Rules*, "except a commit touching only the closing records" | rewritten |
| `apps/desktop/test/role-bundle-review.test.ts`, the cases that quote those two texts | rewritten, with the texts they quote |
| `apps/desktop/test/role-bundle-review.test.ts`, "A commit after it, other than one touching only the closing records" | stands: it holds that an older sentence stays gone |
| `apps/desktop/src/daemon/chain/record-names.ts`, "they are the files that may follow the commit" | rewritten |
| `apps/desktop/src/daemon/chain/step.ts`, "A closing record is never input" | stands: the step counts as one |
| `apps/desktop/src/daemon/commit-reads.ts`, "The closing records are among the paths" | stands: the caller still leaves them out |
| `apps/desktop/src/daemon/hand-save.ts`, "is a closing record of the work item, which no reading", and the cases of `apps/desktop/test/daemon-hand-save.test.ts`, `apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/hand-save.test.ts` that quote it | stands: the sentence is said of the files by path, and `decisions.md` is none of them |
| `apps/desktop/test/chain.test.ts`, "a decision committed after a cleared commit is read by the inspector" | stands: a decision is no mark, and it is judged as today |
| `pr-check/skills/code-review/scripts/chain_check.py`, "the only files that may follow the commit the inspection names" | rewritten |

### R2 whether the check reads `decisions.md`

*Scope* item 2 changes it.

```
git grep -n -E 'reads? no `decisions\.md`|reads `decisions\.md` and the check|`decisions\.md`를 읽지|`decisions\.md`를 읽고 검사는' -- . ':!agentory'
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them*, "The pull request check reads no `decisions.md`" | rewritten |
| `docs/aicd.ko.md` *Owlery가 읽는 세 상태*, "PR 검사는 `decisions.md`를 읽지 않습니다" | rewritten |
| `docs/architecture.md` *Records are committed to the repository*, "the daemon reads `decisions.md` and the check does not" | rewritten |
| `docs/architecture.ko.md` *기록은 저장소에 커밋합니다*, "데몬은 `decisions.md`를 읽고 검사는 읽지 않으며" | rewritten |
| `pr-check/README.md` *The pull request check*, "the check reads no `decisions.md`, for one" | rewritten |

### R3 whether a step marked taken lapses the inspection

*Scope* item 1 changes it: a commit of marks alone lapses nothing.

```
git grep -n -E "marking the step taken|A step taken is a commit|whose commit would owe|its commit is still owed|mark's commit owes|since it owes the inspection again|단계를 끝냈다고 표시하면" -- . ':!agentory'
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "marking the step taken commits to the branch" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "단계를 끝냈다고 표시하면 브랜치에 커밋이 생겨" | rewritten |
| `apps/desktop/src/daemon/daemon-word.ts`, "A step taken is a commit of records alone" | rewritten: the chain still starts again, for the push alone where nothing else is owed |
| `apps/desktop/src/daemon/daemon-word.ts#commitOwed`'s comment, "since the commit owes the inspection again", which stands over two lines, so the command above prints none of it | rewritten to the same fact; the first inspection found it |
| `apps/desktop/src/daemon/pull-request-watch.ts`, "its commit is still owed, and owes the inspection again" | rewritten: the mark still holds the merge until its commit lands, so that the merge carries it |
| `apps/desktop/src/daemon/chain/says.ts`, "whose commit would owe the inspection again" | rewritten |
| `apps/desktop/test/chain-pull-request.test.ts`, the title and the comment that say the mark's commit owes the inspection again | rewritten: the case itself stands, since its commit also carries a decision and a step no commit held (S12), and the words give that as the reason |

## Removes

- nothing
  why: the work adds one exception to a reading that stays, and every sentence it touches is rewritten in place. The case that holds a change of `decisions.md` as a lapse stays, since it holds that any other change is judged as today.

Framed 2026-12-25 by framer, before the build.
