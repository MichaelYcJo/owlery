# Design: what a cut stage left is told before the chain goes on and before a merge (#2031)

The tree as read at `d83094effd7d0fea11f4451eb65b470a81b3991b`.

Words used below. A **cut stage** is a stage of the daemon's chain that was working when the daemon ended. The **files that run** are the files another program runs without being asked to, as #469 lists them in `apps/desktop/src/daemon/run-files.ts`. The **kept read** is the read of them that the daemon takes before a stage's session and keeps in its run folder. To **tell** what a cut stage left is to write it into the work item's `decisions.md` as a heavy decision, in a commit of that record. A **delegated merge** is a merge of the work item's pull request that the person gave Owlery.

## Scope

In:

1. **The daemon tells what a cut stage left by itself, in the chain's next run, before any stage, gate, pull request stage or rest of that run** (T1 to T6). No later stage is asked to carry the names, so it does not matter which stage follows, or whether one does. The act is a subject of its own, in `apps/desktop/src/daemon/cut-stage-files.ts`: it reads the worktree against the kept read, writes the decisions of H2, commits them, and lets go of the kept read and of the names on the stage.
2. **Owlery asks no merge of a work item's pull request while such files stand untold** (T7 to T9). The same holds of what the commit of a stage carries while the daemon keeps that commit and has not made it: its decisions, its questions and its steps (T15). The two merges Owlery makes, the delegated one the watch asks and a person's press of "Merge", each take the act of item 1 first and ask no merge where it told something or could not.
3. **The `.env` files take the same course** (T4). The daemon's read of them before a stage stands in memory alone today, so a cut stage's edit of one is told by nobody. It is kept in the same file (H1) and told by the same act.
4. **What stood on "the next stage that writes" goes** (`## Removes`): the stage's own read against a kept one, the field `runFilesChanged` and the line's words "A file that runs changed". The heavy decision says it from the start of the run in their place.
5. The rules of `## Rule changes`, in both editions.

Out, with why:

- **Who changed the files.** The reads do not say it, as #469 states, and a hand that finished the phase may have changed them too. The decision names no writer.
- **A merge the person makes on GitHub.** Owlery does not make it and learns of it afterwards.
- **A work item whose chain never runs again and whose merge nobody asks of Owlery.** Its line keeps what #469 shows of a cut stage. `frame/plan.md` *Alternatives considered* weighs a telling at the daemon's start.
- **A stage a pane's session runs.** #469 reads none of those, and this work adds none.
- **The wait of a delegated merge for a heavy decision to be read.** It stands today, and #548 changes when one counts as read.
- change
  file: docs/architecture.md
  section: Overall layout
  from: where the work item's chain runs, or where the person changed the route meanwhile (#705).
  to: where the work item's chain runs, or where the person changed the route meanwhile (#705). Right before the call, with nothing awaited after it, the daemon judges a delegated merge again by what it holds itself: the person's choice of the merge, the branches the person merges, a release's hold, the heavy decisions the person has not read and the steps left. A change of one of these moves no head, so one that came in an earlier wait would pass unseen (#2031).
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 그사이 사람이 경로를 바꿨으면 아무것도 머지하지 않습니다(#705).
  to: 그사이 사람이 경로를 바꿨으면 아무것도 머지하지 않습니다(#705). 맡긴 머지는 GitHub에 요청하기 바로 전에, 그 뒤로 아무것도 기다리지 않는 자리에서 데몬이 스스로 쥔 것으로 한 번 더 판단합니다. 사람이 머지를 맡겼는지, 사람이 직접 머지하는 브랜치, 릴리스가 붙든 것, 사람이 읽지 않은 무거운 결정, 남은 단계입니다. 이런 것은 바뀌어도 head가 움직이지 않으므로, 앞서 기다리는 동안 바뀌면 드러나지 않습니다(#2031).

## User scenarios & acceptance *(mandatory)*

In each row a build or a fix pass was cut after its session wrote `.vscode/tasks.json`, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| T1 the stage does not run again at once | Given an account at its usage limit, or a work item at its budget. When the next daemon starts and the chain rests or stops on that hold. Then the branch's head already holds the heavy decision that names the file, the line counts it, and the line's words "Wrote a file that runs" are gone | a daemon case with the usage hold, red at the commit above |
| T2 the person finishes the phase by hand | Given T1's file, and a next daemon whose start of the chain was refused, so nothing is told yet. When the person finishes the phase, commits, and the chain starts. Then the decision's commit stands before the round starts, and it says that a commit carries the file where the person's commit does | a daemon case, red at the commit above; the run on the real path |
| T3 the stage runs again | Given a chain that runs the cut stage again. Then the decision stands before that stage's session starts, and the stage's own commit marks only what changed after that | the daemon case of #469 that closes the daemon during the session, rewritten |
| T4 a `.env` file | Given a cut stage that made or changed a `.env` file which the repository does not name as one it commits on purpose, or which git ignores. Then T1 to T3 hold for it, in the `.env` files' own heavy decision | a daemon case, red at the commit above |
| T5 nothing differs | Given a cut stage that wrote no such file, or whose file was put back since. When the chain runs next. Then no decision is written, no commit is made, and the line's words are gone | a daemon case |
| T6 there is nothing to read against | Given a kept read that does not read, or none though the cut stage names a file it was allowed to write. Then the decision says that Owlery did not read what became of the files, and names those the stage was allowed to write. Where neither stands, nothing is told, and both documents and the changelog say so | cases of the new module |
| T7 a delegated merge | Given a cut fix pass, a chain that has not run since, and a pull request that is owed its merge on every other condition, as after a person who fixed, inspected in a pane and pushed by hand. When the watch reads the pull request. Then Owlery commits the decision, calls no `gh pr merge`, and the pull request says that the merge waits because of it. The head moved, so a later merge also waits for a cleared inspection there, and for the decision to be read. Where the head did not move, as after a commit a hook refused, the merge still waits for that read: what the daemon itself holds of a delegated merge, the unread decisions among it, is judged again right before the call, with nothing awaited between (`apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeStands`) | a daemon case over the suite's stand-in for `gh`, which holds every call, red at the commit above |
| T8 a press of "Merge" | Given T7's work item, whose merge is not delegated. When the person presses "Merge". Then the same happens, and the press is refused with a sentence that says what was recorded and where it is read. A press after that is judged as any is | a daemon case |
| T9 Owlery cannot commit now | Given T7 or T8 where the worktree stands on another branch, holds a merge under way, is busy with an act, runs a pane's stage, or holds a repository that is new or changed since the stage began (#470). Then nothing is written, no merge is asked, the sentence says why, and of such a repository its name and what to do with it, and the next read or press tries again | a daemon case for one of them; cases of the new module |
| T10 git or a hook refuses the commit | Then the decision stands written in the worktree's record, where the line counts it, the log says so, the next commit of the record carries it, and the chain goes on, as for a failed stage's mark today. No merge is asked at that read or press | a daemon case with a hook that refuses once |
| T11 once | Given two askers at once, such as a read of the watch and a start of the chain, or a daemon that ends between the write and the commit, or between the commit and the removal of the kept read. Then the record holds the decision once. A stage that runs again and is cut again is told again, though it left the same files and the words are the same, whether or not the person reversed the first decision. The words a stage's own end wrote before its daemon ended count as that decision, and the next daemon commits them where no commit holds them | cases of the new module and a daemon case |
| T12 a stage at work | Given a chain that runs. Then no read of the watch and no press reads against the kept read of the stage at work, or lets go of it | a daemon case |
| T13 a cut commit | Given a stage whose session ended and whose commit was cut. Then the chain's run finishes its commit first, and what it says is not told again. A merge asked before that run is T15 | the daemon case of #469 for it, which stays; a case of the new module for the merge |
| T15 a commit that waits | Given a stage whose commit the daemon keeps and has not made, as where a repository the stage left holds it back (#470) or the daemon ended before it was written, and a person who finished in a pane without continuing the chain. When the watch or a press would merge. Then Owlery commits each decision, question and step of that commit that the worktree's record lacks, in the commit's own words, and asks no merge that time. The sentence says what waited and where it is read. Of the files that run and the `.env` files nothing else is said, and the kept read is let go of. The commit made later finds those blocks standing and says none of them again. Where the record holds each of them already, the commit that waits holds no merge back. Where that commit does not read and the chain's newest stage has not finished, one heavy decision says that it does not and names the stage, no merge is asked that time, and what the kept read owes is told beside it. The file is left where it stands, with the ids of the decisions that stood before that telling, so it is told once | two daemon cases from the stage up to the press, red at the head of round 2; a case of the new module |
| T16 unsigned commits | Given a cut stage whose session made a commit without a signature where git's settings sign commits (#2008). When the chain runs next, or the watch or a press would merge. Then the heavy decision of #2008 is told with what else the stage left, in the same commit, once for the work item, whether or not a file differs. A commit made after the session ended is not counted, where the daemon lived to keep the head the session left. Where it was killed during the session, every commit up to the branch's head counts. Where the kept read does not read, or git no longer holds the head it names, nothing is told of the commits. A commit the daemon keeps that holds this decision is T15's | daemon cases of the chain's next stage, of a rest and of a press, and of a person's own unsigned commit; cases of the new module |
| T14 other builds | Given a kept read written by the build of #469, also one that a round or an inspection of that build already passed over. Then this build tells it by T1 or T7. Given a stored stage that holds `runFilesChanged`. Then the field is dropped | a case of the kept read; a case of `apps/desktop/test/chain-store.test.ts` |
| D1 the rule is written | Given the tree after the build. Then the items of `## Rule changes` stand in both editions | `node scripts/documents-check.mjs`; review reads the items against the diff |

## User flow

The work changes no flow a user follows. The person meets the decision where they meet each heavy decision, and a merge that waits says why where it says so today.

## What the daemon could do beyond the issue

- **Keep the `.env` mark over the daemon's end.** Taken: *Scope* item 3.
- **Tell what a cut stage left at the daemon's start, though the chain cannot start.** The person would read it before opening the folder to finish the phase, and not at the chain's next run. It costs one more caller of the same act, and rules for the starts it could not commit in.
- **Read a pane's stage the same way.** The chain command knows where a pane's stage starts and ends. It costs the two reads and a commit in another process.
- **Name the files that run which the branch changed in the prompt of a round and of the inspection**, so the reviewer judges what each would run. It costs a read of the branch's changed paths at two prompts.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The kept read**, `run-files/<work item id>.json` in the daemon's run folder. It keeps the form number 1 and every field #469 gave it, and gains four optional fields. `stood` is the ids of the decisions the work item's record held before the session, an empty list where it held none. One of them tells of an earlier run of the stage, though its words are the same, and never counts as told, but for the decision of #2008, which comes once for the work item. `stood` is absent where the record did not read and in a file of an earlier build. There the act counts none of the decisions that stand as it begins, so a daemon that ended half way through the telling of such a read is followed by one that tells it once more. `ended` is the commit the worktree's head stood at once the session's process had ended, and is absent until then, where git did not give it, and in a file of an earlier build. `names` is the list of the names the read of the files that run looked for, and a file without it takes those of 0.20.0: a file of a name that either read did not look for is not told. `env` is an object of `head`, the commit the worktree stood at, and `hashes`, a list of pairs of a path and its hash, as the daemon's `.env` read gives them. `env` is absent where that read failed, and in a file of the build of #469. Where the read of the files that run failed and the `.env` read did not, the file holds `env` without `names`, `head`, `merging`, `files` and `staged`. It is written before the session starts and readable by the user alone | the next daemon, of this build or of an earlier one, which ignores `stood`, `ended`, `env` and `names` and reads a file without the four fields of #469 as none |
| H2 | **The decisions a cut stage owes.** Up to three blocks of `decisions.md`, each of the kind `local`, by `owlery`, with the `heavy:` line its kind of file has today: one for the files that run, one for the `.env` files, and the one of #2008 on unsigned commits, in that work's own words, which name no stage. The `decided:` of the first two names each path with what became of it and where it stands, in the words those decisions use today. It says that this is since Owlery read the worktree before a stage that the daemon's end cut, and names that stage where the chain's newest stage is the cut one. It does not say that the stage did it, and the `grounds:` says that the reads name no writer and that the second read came after the daemon's end. Where the daemon keeps the commit of the chain's newest stage, a merge has the blocks of that commit written in their place (T15), under the next free ids where another block took theirs, and the kept commit then names those ids. The commit holds the record of decisions, bears the subject a failed stage's mark bears today, and carries the routing trailer | the daemon's reader of `decisions.md`; the window; the pull request's body; the person; the reader of Owlery's own record commits |

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: The read before the session stands in the run folder until the decision is written, so what a stage left that the daemon's end cut is named by the work item's next stage whose grant writes.
  to: The read before the session stands in the run folder, with the read of the `.env` files, until the decision is written. What differs after a stage that the daemon's end cut is named in such a decision before the chain's next stage, whichever that is, and before Owlery asks a merge of the work item's pull request. Where the daemon kept no read at all, such a decision comes only where the stage was allowed to write a file of the list, and says that the files were not read.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 세션 앞에서 읽은 것은 그 결정이 적힐 때까지 실행 폴더에 남으므로, 데몬이 끝나면서 끊긴 단계가 남긴 것은 그 작업에서 파일을 쓰도록 허락받은 다음 단계가 밝힙니다.
  to: 세션 앞에서 읽은 것은 `.env` 파일을 읽은 것과 함께 그 결정이 적힐 때까지 실행 폴더에 남습니다. 데몬이 끝나면서 단계가 끊긴 뒤에 달라져 있는 것은, 체인의 다음 단계가 무엇이든 그 단계보다 먼저, 그리고 Owlery가 작업의 풀 리퀘스트를 머지하기 전에 그런 결정으로 밝힙니다. 데몬이 앞서 읽은 것을 전혀 남기지 못했으면, 그 단계가 위 목록의 파일을 쓰도록 허락받았을 때만 그런 결정이 오고, 그 결정은 파일을 읽지 못했다고 말합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Otherwise, where such a file changed between the start of a stage that the daemon's end cut and the start of the next, they read "A file that runs changed", since the stage, the person or another program may have changed it. To a pointer and a screen reader they name each path, under the words true of it.
  to: To a pointer and a screen reader they name each path.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그렇지 않고 데몬이 끝나면서 끊긴 단계가 시작하기 전과 그다음 단계의 시작 사이에 그런 파일이 달라졌으면 "A file that runs changed"라고 씁니다. 끊긴 단계나 사람이나 다른 프로그램이 바꿨을 수 있기 때문입니다. 포인터와 화면 낭독기에는 경로를 하나하나, 그 경로에 맞는 문구 아래에 밝힙니다.
  to: 포인터와 화면 낭독기에는 경로를 하나하나 밝힙니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: A stage's edit of a file the key names is no heavy decision.
  to: A file the key names that differs after a stage is no heavy decision.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 키가 이름 붙인 파일을 단계가 고친 것은 무거운 결정이 아닙니다.
  to: 키가 이름 붙인 파일이 단계의 앞과 뒤에서 다른 것은 무거운 결정이 아닙니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A stage's edit of a `.env` file is marked heavy, whether or not git ignores the file
  to: A `.env` file that differs after a stage is marked heavy, whoever changed it, whether or not git ignores the file
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 단계가 `.env` 파일을 고친 것은 git이 그 파일을 무시하든 아니든, 커밋이 그것을 담든 아니든 무거운 결정으로 표시하며
  to: 단계의 앞과 뒤에서 다른 `.env` 파일은 누가 고쳤든, git이 그 파일을 무시하든 아니든, 커밋이 그것을 담든 아니든 무거운 결정으로 표시하며
- change
  file: docs/architecture.md
  section: Agent adapters
  from: check: apps/desktop/test/run-files.test.ts apps/desktop/test/chain-run-files.test.ts apps/desktop/test/chain-run-files-live.test.ts
  to: check: apps/desktop/test/run-files.test.ts apps/desktop/test/chain-run-files.test.ts apps/desktop/test/chain-run-files-live.test.ts apps/desktop/test/cut-stage-files.test.ts apps/desktop/test/chain-cut-files.test.ts apps/desktop/test/cut-files-merge.test.ts
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: check: apps/desktop/test/run-files.test.ts apps/desktop/test/chain-run-files.test.ts apps/desktop/test/chain-run-files-live.test.ts
  to: check: apps/desktop/test/run-files.test.ts apps/desktop/test/chain-run-files.test.ts apps/desktop/test/chain-run-files-live.test.ts apps/desktop/test/cut-stage-files.test.ts apps/desktop/test/chain-cut-files.test.ts apps/desktop/test/cut-files-merge.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The file is no position of the chain: the records still say which stage is owed.
  to: Where Owlery is about to ask a merge of the work item's pull request while the file stands, it first commits the decisions, questions and steps of that commit that the record in the worktree lacks, and asks no merge that time; the commit made later says none of them again. Where the file does not read, it commits a heavy decision that says so in their place, once, and asks no merge that time either. The file is no position of the chain: the records still say which stage is owed.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 이 파일은 체인의 위치가 아닙니다. 다음에 돌릴 단계는 여전히 기록이 정합니다.
  to: 이 파일이 남아 있을 때 Owlery가 작업의 풀 리퀘스트를 머지하려 하면, 그 커밋이 담을 결정과 질문과 사람에게 남긴 단계 가운데 워크트리의 기록에 없는 것을 먼저 커밋하고, 그때는 머지하지 않습니다. 나중에 하는 그 커밋은 이것들을 다시 적지 않습니다. 이 파일을 읽을 수 없으면 그 대신 읽을 수 없다는 무거운 결정을 한 번 커밋하고, 그때도 머지하지 않습니다. 이 파일은 체인의 위치가 아닙니다. 다음에 돌릴 단계는 여전히 기록이 정합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-stage-cut.test.ts apps/desktop/test/chain-stage-cut-worktree.test.ts apps/desktop/test/chain-frame-cut.test.ts apps/desktop/test/chain-build-cut.test.ts apps/desktop/test/chain-inspection-cut.test.ts apps/desktop/test/chain-merge-cut.test.ts apps/desktop/test/chain-stage-refused.test.ts apps/desktop/test/chain-stage-recorded.test.ts apps/desktop/test/stage-commit-kept.test.ts apps/desktop/test/cut-commit.test.ts apps/desktop/test/left-git.test.ts
  to: check: apps/desktop/test/chain-stage-cut.test.ts apps/desktop/test/chain-stage-cut-worktree.test.ts apps/desktop/test/chain-frame-cut.test.ts apps/desktop/test/chain-build-cut.test.ts apps/desktop/test/chain-inspection-cut.test.ts apps/desktop/test/chain-merge-cut.test.ts apps/desktop/test/chain-stage-refused.test.ts apps/desktop/test/chain-stage-recorded.test.ts apps/desktop/test/stage-commit-kept.test.ts apps/desktop/test/cut-commit.test.ts apps/desktop/test/left-git.test.ts apps/desktop/test/cut-stage-files.test.ts apps/desktop/test/cut-files-merge.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-stage-cut.test.ts apps/desktop/test/chain-stage-cut-worktree.test.ts apps/desktop/test/chain-frame-cut.test.ts apps/desktop/test/chain-build-cut.test.ts apps/desktop/test/chain-inspection-cut.test.ts apps/desktop/test/chain-merge-cut.test.ts apps/desktop/test/chain-stage-refused.test.ts apps/desktop/test/chain-stage-recorded.test.ts apps/desktop/test/stage-commit-kept.test.ts apps/desktop/test/cut-commit.test.ts apps/desktop/test/left-git.test.ts
  to: check: apps/desktop/test/chain-stage-cut.test.ts apps/desktop/test/chain-stage-cut-worktree.test.ts apps/desktop/test/chain-frame-cut.test.ts apps/desktop/test/chain-build-cut.test.ts apps/desktop/test/chain-inspection-cut.test.ts apps/desktop/test/chain-merge-cut.test.ts apps/desktop/test/chain-stage-refused.test.ts apps/desktop/test/chain-stage-recorded.test.ts apps/desktop/test/stage-commit-kept.test.ts apps/desktop/test/cut-commit.test.ts apps/desktop/test/left-git.test.ts apps/desktop/test/cut-stage-files.test.ts apps/desktop/test/cut-files-merge.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: since neither `git config --get` nor `git log --format=raw` enters one.
  to: since neither `git config --get` nor `git log --format=raw` enters one. Those of a stage that the daemon's end cut are read before the chain's next stage, and before Owlery asks a merge of the work item's pull request, up to the head the session left, where the daemon kept it. Where the daemon cannot read the head from before that stage, or git no longer holds one of the two, nothing is said of them.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/decision-handed.test.ts apps/desktop/test/stage-outcome.test.ts apps/desktop/test/chain-role-signing.test.ts apps/desktop/test/role-signing.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/decision-handed.test.ts apps/desktop/test/stage-outcome.test.ts apps/desktop/test/chain-role-signing.test.ts apps/desktop/test/role-signing.test.ts apps/desktop/test/cut-stage-files.test.ts apps/desktop/test/cut-files-merge.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `git config --get`도 `git log --format=raw`도 그 저장소에 들어가지 않기 때문입니다.
  to: `git config --get`도 `git log --format=raw`도 그 저장소에 들어가지 않기 때문입니다. 데몬이 끝나면서 끊긴 단계의 커밋은 체인의 다음 단계보다 먼저, 그리고 Owlery가 작업의 풀 리퀘스트를 머지하기 전에 읽습니다. 세션이 남긴 head를 데몬이 적어 두었으면 그 head까지만 읽습니다. 그 단계 앞의 head를 데몬이 읽지 못하거나 git에 두 head 가운데 하나가 더는 없으면, 그 커밋에 대해서는 아무 말도 하지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/decision-handed.test.ts apps/desktop/test/stage-outcome.test.ts apps/desktop/test/chain-role-signing.test.ts apps/desktop/test/role-signing.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/decision-handed.test.ts apps/desktop/test/stage-outcome.test.ts apps/desktop/test/chain-role-signing.test.ts apps/desktop/test/role-signing.test.ts apps/desktop/test/cut-stage-files.test.ts apps/desktop/test/cut-files-merge.test.ts

## Statements of a rewritten fact

### R1 Who tells what a cut stage left

*Scope* items 1 and 2 change it.

```
git grep -n -e 'next stage whose grant writes' -e 'next stage that writes' -e 'no decision names yet' -e 'until the chain lists its next stage' -e 'which one the daemon.s end cut held until now' -e '허락받은 다음 단계' -- docs apps/desktop scripts
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters*, "The read before the session stands in the run folder until the decision is written" | rewritten |
| `docs/architecture.ko.md` *에이전트 어댑터*, "세션 앞에서 읽은 것은 그 결정이 적힐 때까지" | rewritten |
| `apps/desktop/src/daemon/chain/store.ts`, "A stage before it keeps no files another program runs" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "so the work item's next stage whose grant writes is" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "It may edit a file that another program runs too" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "It keeps the files another program runs that it names, which no decision names yet" | stands: the names stay on the cut stage until the act of *Scope* item 1 takes them |
| `apps/desktop/src/daemon/run-files-kept.ts`, "session runs takes no read after it, and the next stage that writes would" | rewritten |
| `apps/desktop/src/shared/protocol-chain.ts`, "Kept where the daemon ended while the stage worked, until the chain lists its next stage" | rewritten |
| `apps/desktop/test/chain-run-files-live.test.ts`, "leaves the kept read of a cut stage to the next stage whose grant writes" | removed: `## Removes`, the row of that case |

### R2 The field and the words for a file that changed across a cut stage

*Scope* item 4 takes them out.

```
git grep -n -e runFilesChanged -e RUN_FILES_CHANGED -e 'A file that runs changed' -- docs apps/desktop scripts
```

| Statement | The build |
|---|---|
| `docs/design.md` *Components and their states*, "Otherwise, where such a file changed between the start of a stage" | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, "그렇지 않고 데몬이 끝나면서 끊긴 단계가" | rewritten |
| `apps/desktop/src/shared/protocol-chain.ts`, "The files of the same kind that differed, as the stage began" | removed: `## Removes`, the row of the field |
| `apps/desktop/src/daemon/chain/store.ts`, the read of a stored stage and the comment above it | rewritten |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "read against it, and holds from its start" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, the strip of a stage that ended | rewritten |
| `apps/desktop/src/daemon/repositories.ts`, the list of the stored fields of a stage | rewritten |
| `apps/desktop/src/renderer/view/line.ts`, "What a line says of such a file that changed since" and the comment of the mark | removed: `## Removes`, the row of the words |
| `apps/desktop/src/renderer/index.html`, "Wrote a file that runs" or "A file that runs changed" after the count | rewritten |
| `apps/desktop/src/renderer/list.ts`, "After the text, how many heavy decisions the person has not seen" | rewritten |
| `apps/desktop/test/chain-store.test.ts`, "keeps the files the stage the daemon's end cut was allowed to write and those that changed before it" | rewritten |
| `apps/desktop/test/chain-run-files-live.test.ts`, the two cases that close the daemon during the session | rewritten |
| `apps/desktop/test/view-line.test.ts`, "says of a file that changed since before a stage the daemon's end cut" | removed: `## Removes`, the row of that case |

### R3 A cut stage's edit of a `.env` file is told by nobody

*Scope* item 3 changes it.

```
git grep -n -e 'file unmarked' -e 'since that read ends' -- docs apps/desktop scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "A stage the daemon's end cut leaves its edits of a `.env` file unmarked" | rewritten |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| a stage's use of a kept read as the read before its session, and the names it lists from it | `apps/desktop/src/daemon/daemon-chain-stage.ts#runStage` | the act of *Scope* item 1 tells the kept read before any stage is listed, so each stage takes a read of its own |
| the field | `apps/desktop/src/shared/protocol-chain.ts#runFilesChanged` | nothing sets it any more; the heavy decision says what changed |
| the words "A file that runs changed" | `apps/desktop/src/renderer/view/line.ts#RUN_FILES_CHANGED_WORDS` | the line's count of heavy decisions stands in their place |
| the case that a round and an inspection pass over the kept read, which held the fault | `apps/desktop/test/chain-run-files-live.test.ts`, "leaves the kept read of a cut stage to the next stage whose grant writes, over a round and an inspection, which write nothing (M8)" | T2's case holds the opposite: the decision stands before the round |
| the case of those words | `apps/desktop/test/view-line.test.ts`, "says of a file that changed since before a stage the daemon's end cut that it changed" | the words go; the cases beside it hold what the line still says |

Framed 2026-12-25 by framer, before the build.
