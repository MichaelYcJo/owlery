# Design: a branch's rename is told as it ended, and its routing is committed again

The tree as read at `5d64f8d7f`.

## Scope

In, for #1926:

1. The rename of a work item's branch is judged by what stands after git has ended, and not by git's exit code alone (A1 to A6). The judgment and the putting back are a new subject, in a module of their own, `apps/desktop/src/daemon/branch-rename.ts`, which `renameBranch` moves into from `apps/desktop/src/daemon/worktrees.ts`.
2. The rename, the removal of a branch and the making of a branch that tracks a remote's run under a limit of 60 seconds, in `apps/desktop/src/daemon/config-turns.ts`, through the bounded runner of git that `apps/desktop/src/daemon/worktree-stands.ts` holds already (A4 to A8). A daemon's option shortens the limit, as one does for a commit, so a case need not wait 60 seconds.
3. A creation from a remote's branch makes the local branch and writes its upstream in two commands of one turn, and removes the branch where the second fails (A9).
4. The answer `done` carries a sentence where the act was carried out and git did not end well, and the window shows it in the status line (H1).

In, for #1873:

5. The branch's new name in `routing.md` is committed by the path that commits a person's word (`apps/desktop/src/daemon/daemon-word.ts`): the same turn, the same pass, the same growing wait, and the tree as the only store of what is owed (B1 to B6). What the commit of the name is and when it is owed are decided in `apps/desktop/src/daemon/word-commit.ts`.
6. The work item's view says that this commit waits, and why (B2, B3, H2).

Out:

- **Moving the branch's settings in `config` after a rename that met the lock.** Git has not moved them, and the person reads that (A1). Owlery reads none of them for a branch it renames: such a branch has no upstream, since `planBranchRename` refuses one that has.
- **The settings git leaves in `config` when it removes a branch beside a held lock.** Git exits 0 there and the branch is gone, as the person asked.
- **The limit of `git switch -c`, `git worktree add` and `git worktree remove`.** They run the repository's hooks in the daemon's queue of changes too. None takes the turn of `config`, and each leaves another half state when it is ended. The hand-back gives the text of an issue.
- **A rename whose `routing.md` could not be written.** #1873 is about the commit. The hand-back names it.
- **A daemon that ends while git renames.** The next daemon's store then holds the old name, as today.

## User scenarios & acceptance *(mandatory)*

"Old" and "new" are the branch's two names. "Answered with an error" means that the work item keeps its name, its branch's name and its routing, and that the dialog "Rename" shows the sentence.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 A held `config.lock` | Given a `config.lock` that another process holds for the whole rename. When a person renames the work item with its branch. Then git exits 128 with the branch renamed, the daemon stores the new title and branch, writes the new name into the routing and answers `done`. Its sentence says that git did not move the branch's settings in the repository's `config`, with git's words. | A case of a running daemon on real git, with the lock file held. It is red today: the answer is an `error` and the lists keep the old branch |
| A2 Git refuses the rename | Given a rename that git refuses before it moves the branch, as where another branch took the new name after the plan. When it has ended. Then old stands, and the rename is answered with an error of git's words. A new that is another branch is not touched. | A case on real git |
| A3 A held `HEAD.lock` | Given a `HEAD.lock` that another process holds in the work item's worktree. When the branch is renamed. Then git exits 128 with new standing, old gone, and the worktree's `HEAD` still on old, which is no branch any more. The daemon puts old back at the commit new stood at, takes new away, and answers with an error of git's words. The worktree's status then reads as before the rename. | A case on real git |
| A4 A hook that hangs before the branch moved | Given a `reference-transaction` hook that does not end in its `preparing` or `prepared` phase. When the limit passes. Then git and its process group are ended, old stands, and the rename is answered with an error that says git did not end in the limit and was ended. | A case on real git with a short limit |
| A5 A hook that hangs after git took the old name away | Given a hook that does not end in its `committed` phase. When the limit passes. Then neither name stands. The daemon puts old back at the commit it read before the rename, with the repository's hooks off, and answers with the error of A4. Where git refuses the putting back, the error also names that commit. | As A4. A build that leaves the putting back out is red: the branch is gone |
| A6 A hook that hangs after the whole rename | Given a hook that does not end after the worktree's `HEAD` names new. When the limit passes. Then the rename stands, as in A1, and the sentence says that git did not end in the limit and was ended. | As A4 |
| A7 A removal that does not end | Given a delete of a work item whose branch Owlery made, and a hook that does not end. When the limit passes. Then git is ended. Where the branch is gone, the delete goes on and its `done` carries the sentence. Where it stands, the delete is answered with an error that says so, as a removal git refuses is today. | A case for each on real git with a short limit |
| A8 The turn is given back | Given a rename or a removal that hangs, and a write of the same repository's `config` asked for behind it. When the limit has ended the first and what A3 or A5 puts back has ended. Then the write behind it runs. The queue of changes, which creations and renames in every repository take, goes on too. | A case of the turn in `apps/desktop/test/config-turns.test.ts` |
| A9 A creation beside a held `config.lock` | Given a held lock. When a person creates a work item from a remote's branch that has no local one. Then the creation is refused with git's words, no work item and no folder is made, and the local branch it made is removed. Once the lock is gone, the same creation makes the branch with its upstream. A branch of that name that another process made between the daemon's read and its command is not removed. | A case on real git. It is red today: the branch stays, and the second creation checks it out with no upstream |
| B1 A refused commit is tried again | Given a rename whose commit of `routing.md` a hook refuses. When the hook lets it through. Then the daemon commits that file alone, with today's subject and trailer, at the pass at which a person's word would be tried: after a minute, then twice as long after each failure, to an hour at most, and sooner where the routing's text or the branch's head changed. | A case of a running daemon with a `pre-commit` hook, which it removes. It is red today: no second commit runs |
| B2 The view says so | While that commit waits after a failure, the lists carry H2 with `retry` and the hook's line, and the view says that the branch's new name in `routing.md` was not committed, why, and that Owlery tries again. The inbox's line carries no mark of it. | The case of B1 for the lists, a case of the sentence in `apps/desktop/test/view-decisions.test.ts`, and one of the built window |
| B3 A session at work | Given a rename while a pane's or a headless session of the work item works. Then nothing is committed, the lists carry H2 with `session` and why, and the pass commits the name once the session has ended. | A case with a working session |
| B4 A daemon that starts again | Given a worktree whose routing names the new branch and a head commit whose routing names the old one. When a daemon starts and a window connects. Then it finds the owed commit from the tree and tries it. | A case that starts a second daemon |
| B5 Another commit carried it | Given an owed name that a session's or a person's commit put at the head. When the daemon next reads. Then nothing is owed, no commit is made, and the view's sentence is gone. | A case |
| B6 A word and a name | Given a record that owes a word of the person's and a routing that owes the name. When the commit runs. Then one commit holds both files, under the word's subject, and the lists and the view say the word's wait, as today. | A case of `apps/desktop/test/word-commit.test.ts` |
| Older builds | A window of an earlier build shows no sentence of H1, and shows H2 as a word of the person's. A daemon of an earlier build sends neither, and the window then shows what it shows today. | The types and the cases of H1 and H2 with the field left out |

## User flow

The work changes no flow a user follows: the dialogs, the presses and their order stay, and the sentences after them change.

## What the daemon could do beyond the issue

- **Notice a rename made in a terminal.** The daemon could follow a branch that `git branch -m` renamed outside Owlery, by the worktree's `HEAD` and the branch's commits. The store keeps the old name today. No open issue was found that holds it, by a search for `rename branch` and `branch renamed terminal` on 2026-12-24.
- **Bound the other git commands of the queue of changes.** See *Scope*, out. No open issue was found that holds it.

Neither is inside the two issues.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The daemon's message `done` gains an optional field, `said?: string`: one sentence or more for a person, set where the act was carried out and git did not end well, or where git ended a rename well and a branch of the old name stands again, and absent otherwise. A `renameWorkItem`, a `deleteWorkItem` and a `removeRepository` that deletes set it. The window shows it in the status line, as it shows a refusal, and clears the line where it is absent, as today. | The window, and every client of the daemon |
| H2 | `WorkItem.wordOwed` (`apps/desktop/src/shared/protocol-work-item.ts`, `WordOwed`) gains an optional field, `of?: "branch"`: set where the branch's new name in `routing.md` is all that waits, and absent where a word of the person's record waits, alone or beside it. `waits` and `why` mean what they mean for a word. | The window |
| H3 | The name is owed where the `routing.md` of the work item's directory stands in the worktree and names the work item's branch there, HEAD holds that file, and HEAD's file declares a branch that is not the work item's. A routing HEAD does not hold, or that declares no branch there, owes nothing. The commit of the name alone keeps the subject `chore: name the renamed branch in the work item's routing` and the trailer `AICD-Routing: <directory>`. | The pull request check, a later daemon, and a person who reads the log |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 이름을 바꾸는 일과 리모트를 따르는 브랜치를 만드는 일도 git의 말과 함께 실패하지만, git은 이미 브랜치의 이름을 바꾸었거나 브랜치를 만든 뒤입니다. 데몬은 작업의 옛 브랜치 이름을 그대로 갖고 있고, 그렇게 실패한 작업 생성은 만든 브랜치를 남깁니다. 브랜치를 지우는 일에서는 git이 브랜치를 지우고 성공했을 때처럼 끝나며, 파일에 그 브랜치의 항목을 남깁니다.
  to: git이 오류로 끝낸 이름 바꾸기에는 그 뒤에 서 있는 것을 보고 답합니다. 브랜치가 새 이름으로 서 있고 옛 이름에 남은 워크트리가 없으면 작업은 새 이름을 갖고, 창은 git이 마치지 못한 일을 말합니다. git이 옛 이름을 없애고 마치지 못했으면 데몬은 옛 이름을 되돌려 놓고 git의 말로 답하며, 이름을 되돌려 놓을 수 없으면 브랜치의 커밋을 함께 말합니다. 리모트를 따르는 브랜치에 upstream을 적지 못한 작업 생성은 만든 브랜치를 지우고 git의 말과 함께 거절되며, 브랜치를 지우지 못했으면 그 말도 함께 합니다. 브랜치를 지우는 일에서는 git이 브랜치를 지우고 성공했을 때처럼 끝나며, 파일에 그 브랜치의 항목을 남깁니다. 이름 바꾸기, 지우기, 리모트를 따르는 브랜치 만들기에는 저마다 60초가 있습니다. 60초가 지나면 Owlery는 git을 프로세스 그룹째 끝내고, 서 있는 것을 읽은 다음, 차례를 넘깁니다. 창은 git을 끝냈다고 말합니다. 다만 브랜치를 다 만든 뒤에, 리모트를 따르는 브랜치면 upstream까지 적은 뒤에, 실패한 작업 생성의 브랜치를 지우던 중이었으면 데몬의 로그가 말합니다.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: apps/desktop/test/config-turns.test.ts
  to: apps/desktop/test/config-turns.test.ts apps/desktop/test/branch-rename.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 그런 말의 목록을 따로 두지 않으므로, 다시 시작한 데몬도 트리에서 하나하나 찾아냅니다. 데몬은 그 작업의 세션이 일하고 있지 않고 체인이 돌고 있지 않을 때 기록 파일을 커밋합니다. HEAD에 routing이 있고 worktree의 routing이 그와 다르면, 사람이 묶음에서 한 답이 경로를 고쳐 쓴 뒤처럼, 그 작업의 `routing.md`도 같은 커밋에 담습니다. 기록에 framer가 묶음에 낸 질문의 답이 있고 HEAD의 기록에는 그 답이 없으면, 커밋은 먼저 그 답을 프레임의 `questions.md`에서 그 질문의 행에 적습니다. 적는 방식은 **framer가 사람에게 묻는 질문은 framer의 선택지를 달고 배치에 들어갑니다.**로 여는 규칙에 있습니다. 그리고 worktree의 그 파일이 HEAD의 것과 다르면 기록과 같은 커밋에 담습니다. 그런 기록을 싣는 단계의 커밋도 같은 방식으로 행을 적고 그 파일을 담습니다. 사람의 말은 그 워크트리에서 진행 중인, 작업의 기록을 스테이징하는 커밋, 곧 앞선 말의 커밋이나 데몬이 만드는 단계의 커밋이 끝난 뒤에야 적으므로, 그 두 커밋 모두 행을 적은 뒤에 적힌 답을 함께 싣지 않습니다. 창이 그 말에 답하는 것은 그 커밋을 기다리고, 그 커밋에는 Owlery의 코드가 만드는 모든 커밋처럼 5분이 있습니다. 체인이 만드는 베이스 병합도 같은 순서를 따르므로 기다리지만, Changes 탭에서 사람이 누른 커밋이나 푸시처럼 그 워크트리의 다른 일은 기다리지 않습니다. 그래서 행을 적을 수 있는 한, 사람의 말을 담는 커밋이나 데몬이 만드는 단계의 커밋이 그런 답을 실으면 그 커밋에는 답한 행도 함께 있습니다. 커밋 전에 끝난 데몬이 남긴 답도 다음 커밋이 그 행을 적습니다. 칸의 체인 명령이 만드는 단계의 커밋도 같은 방식으로 행을 적습니다. 세션이 만든 커밋이나, 작업의 Changes 탭에서 만든 커밋을 포함해 사람이 만든 커밋처럼 그 밖의 커밋이 답을 HEAD에 실으면, 그 뒤로 그 답에는 적을 행이 없고 행은 그 커밋이 남긴 대로 있습니다. 세션이 일하는 동안 적힌 말은 기다리고, 세션이 끝나면 데몬이 커밋합니다. 그 사이에 거기서 만들어진 커밋이 그 말을 실었으면 데몬은 커밋하지 않습니다. 실패한 커밋은 1분 뒤에 다시 시도하고, 또 실패할 때마다 기다리는 시간이 두 배가 되며, 한 시간을 넘지 않습니다. 기록이 바뀌거나, 창이 열려 있는 동안 브랜치에 새 커밋이 생기면 기다림이 끝납니다. 작업 화면은 커밋되지 않은 말이 있다는 것과 그 까닭을 말하고, 커밋이 실패했으면 작업의 줄도 그렇게 말합니다.
  to: 브랜치의 이름을 바꾸면서 `routing.md`에 적은 새 이름도 같은 방식으로 커밋하고 다시 시도하며, 함께 커밋할 말이 없으면 그 파일만 커밋합니다. HEAD 커밋의 routing이 작업의 브랜치가 아닌 다른 브랜치를 적고 있으면 그 이름은 아직 커밋에 없습니다. 데몬은 그런 말과 이름의 목록을 따로 두지 않으므로, 다시 시작한 데몬도 트리에서 하나하나 찾아냅니다. 데몬은 그 작업의 세션이 일하고 있지 않고 체인이 돌고 있지 않을 때 기록 파일을 커밋합니다. HEAD에 routing이 있고 worktree의 routing이 그와 다르면, 사람이 묶음에서 한 답이 경로를 고쳐 쓴 뒤처럼, 그 작업의 `routing.md`도 같은 커밋에 담습니다. 기록에 framer가 묶음에 낸 질문의 답이 있고 HEAD의 기록에는 그 답이 없으면, 커밋은 먼저 그 답을 프레임의 `questions.md`에서 그 질문의 행에 적습니다. 적는 방식은 **framer가 사람에게 묻는 질문은 framer의 선택지를 달고 배치에 들어갑니다.**로 여는 규칙에 있습니다. 그리고 worktree의 그 파일이 HEAD의 것과 다르면 기록과 같은 커밋에 담습니다. 그런 기록을 싣는 단계의 커밋도 같은 방식으로 행을 적고 그 파일을 담습니다. 사람의 말은 그 워크트리에서 진행 중인, 작업의 기록을 스테이징하는 커밋, 곧 앞선 말의 커밋이나 데몬이 만드는 단계의 커밋이 끝난 뒤에야 적으므로, 그 두 커밋 모두 행을 적은 뒤에 적힌 답을 함께 싣지 않습니다. 창이 그 말에 답하는 것은 그 커밋을 기다리고, 그 커밋에는 Owlery의 코드가 만드는 모든 커밋처럼 5분이 있습니다. 체인이 만드는 베이스 병합도 같은 순서를 따르므로 기다리지만, Changes 탭에서 사람이 누른 커밋이나 푸시처럼 그 워크트리의 다른 일은 기다리지 않습니다. 그래서 행을 적을 수 있는 한, 사람의 말을 담는 커밋이나 데몬이 만드는 단계의 커밋이 그런 답을 실으면 그 커밋에는 답한 행도 함께 있습니다. 커밋 전에 끝난 데몬이 남긴 답도 다음 커밋이 그 행을 적습니다. 칸의 체인 명령이 만드는 단계의 커밋도 같은 방식으로 행을 적습니다. 세션이 만든 커밋이나, 작업의 Changes 탭에서 만든 커밋을 포함해 사람이 만든 커밋처럼 그 밖의 커밋이 답을 HEAD에 실으면, 그 뒤로 그 답에는 적을 행이 없고 행은 그 커밋이 남긴 대로 있습니다. 세션이 일하는 동안 적힌 말은 기다리고, 세션이 끝나면 데몬이 커밋합니다. 그 사이에 거기서 만들어진 커밋이 그 말을 실었으면 데몬은 커밋하지 않습니다. 실패한 커밋은 1분 뒤에 다시 시도하고, 또 실패할 때마다 기다리는 시간이 두 배가 되며, 한 시간을 넘지 않습니다. 기록이 바뀌거나, 브랜치의 새 이름이 아직 커밋에 없을 때 `routing.md`가 바뀌거나, 창이 열려 있는 동안 브랜치에 새 커밋이 생기면 기다림이 끝납니다. 작업 화면은 커밋되지 않은 말이 있다는 것과 그 까닭을 말하고, 기다리는 말이 없으면 커밋되지 않은 브랜치의 새 이름을 두고 그렇게 말합니다. 말의 커밋이 실패했으면 작업의 줄도 그렇게 말합니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/daemon-word-panes.test.ts apps/desktop/test/word-commit.test.ts apps/desktop/test/frame-answers.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-prerequisites.test.ts
  to: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-branch-name.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/daemon-word-panes.test.ts apps/desktop/test/word-commit.test.ts apps/desktop/test/frame-answers.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-prerequisites.test.ts
- change
  file: docs/architecture.md
  section: Overall layout
  from: Its rename and its making of a tracking branch fail with git's words too, though git has renamed or made the branch by then: the daemon keeps the work item's old branch name, and a creation that failed so leaves the branch it made. At a removal git removes the branch, exits as after a success and leaves the branch's section in the file.
  to: A rename that git ends with an error is answered by what stands after it. Where the branch bears its new name and no worktree is left on the old one, the work item takes the new name, and the window says what git did not finish. Where git took the old name away and did not finish, the daemon puts the old name back and answers with git's words, and names the branch's commit where the name cannot be put back. A creation whose tracking branch got no upstream removes the branch it made and is refused with git's words, which say so where the branch was not removed. At a removal git removes the branch, exits as after a success and leaves the branch's section in the file. The rename, the removal and the making of a tracking branch each have sixty seconds. Then Owlery ends git with its process group, reads what stands, and gives the turn on. The window says that git was ended, except where a creation failed once its branch was made, with its upstream where it follows a remote's, and that branch was being removed, which the daemon's log says.
- change
  file: docs/architecture.md
  section: Overall layout
  from: apps/desktop/test/config-turns.test.ts
  to: apps/desktop/test/config-turns.test.ts apps/desktop/test/branch-rename.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The daemon keeps no list of them, so a daemon that starts again finds each from the tree. It commits the record where no session of the work item is working and its chain is not running, with the work item's `routing.md` beside it where HEAD holds a routing and the worktree's differs from it, as after the person's answer in the batch rewrote the route. Where the record holds an answer to a framer's question of the batch that the record at HEAD does not hold, the commit first writes that answer into the question's row of the frame's `questions.md`, as the rule opening **A framer's question for the person reaches the batch with the framer's options.** states, and carries that file beside the record where the worktree's differs from HEAD's. A stage's commit that carries such a record writes and carries the row the same way. A person's word is written only once a commit under way in the worktree that stages the work item's record has ended, the commit of an earlier word or a stage's commit the daemon makes, so neither of those commits takes in an answer written after it wrote the rows. The window's answer to the word waits for that commit, which has the five minutes every commit Owlery's code makes has, and for a merge of the base that the chain makes, which takes the same order, but for no other act of the worktree, such as a commit or a push the person pressed in the Changes tab. So, wherever the row can be written, the commit of the person's word and a stage's commit the daemon makes that carry such an answer hold its row answered too, and a daemon that ended before the commit has the next one write the row. A stage's commit of a pane's chain command writes the rows the same way. An answer that reaches HEAD in any other commit, such as one a session made or one the person made, in the work item's Changes tab among them, owes no row after it, and its row stays as that commit left it. A word written while one works waits, and the daemon commits it once that has ended, unless a commit made there carried it. A commit that fails is tried again after a minute, and after each further failure the wait doubles, to an hour at most. A change of the record, or a new commit on the branch while a window is open, ends the wait. The work item's view says that a word is not committed and why, and its line says so where a commit failed.
  to: The new name that a rename of the branch wrote into `routing.md` is committed and tried again in the same way, in a commit of that file alone where no word is owed beside it, and it is owed where the routing at the head commit names another branch than the work item's. The daemon keeps no list of them, so a daemon that starts again finds each from the tree. It commits the record where no session of the work item is working and its chain is not running, with the work item's `routing.md` beside it where HEAD holds a routing and the worktree's differs from it, as after the person's answer in the batch rewrote the route. Where the record holds an answer to a framer's question of the batch that the record at HEAD does not hold, the commit first writes that answer into the question's row of the frame's `questions.md`, as the rule opening **A framer's question for the person reaches the batch with the framer's options.** states, and carries that file beside the record where the worktree's differs from HEAD's. A stage's commit that carries such a record writes and carries the row the same way. A person's word is written only once a commit under way in the worktree that stages the work item's record has ended, the commit of an earlier word or a stage's commit the daemon makes, so neither of those commits takes in an answer written after it wrote the rows. The window's answer to the word waits for that commit, which has the five minutes every commit Owlery's code makes has, and for a merge of the base that the chain makes, which takes the same order, but for no other act of the worktree, such as a commit or a push the person pressed in the Changes tab. So, wherever the row can be written, the commit of the person's word and a stage's commit the daemon makes that carry such an answer hold its row answered too, and a daemon that ended before the commit has the next one write the row. A stage's commit of a pane's chain command writes the rows the same way. An answer that reaches HEAD in any other commit, such as one a session made or one the person made, in the work item's Changes tab among them, owes no row after it, and its row stays as that commit left it. A word written while one works waits, and the daemon commits it once that has ended, unless a commit made there carried it. A commit that fails is tried again after a minute, and after each further failure the wait doubles, to an hour at most. A change of the record, or of the `routing.md` where the branch's new name is owed, or a new commit on the branch while a window is open, ends the wait. The work item's view says that a word, or the branch's new name where no word waits beside it, is not committed and why, and its line says so where a commit of a word failed.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/daemon-word-panes.test.ts apps/desktop/test/word-commit.test.ts apps/desktop/test/frame-answers.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-prerequisites.test.ts
  to: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-branch-name.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts apps/desktop/test/daemon-word-panes.test.ts apps/desktop/test/word-commit.test.ts apps/desktop/test/frame-answers.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-prerequisites.test.ts
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 사람의 말이 기록에는 적혔는데 아직 어느 커밋에도 없으면, 미리보기와 작업 화면의 결정 위에 그렇다고 말하는 문장 하나가 잘리지 않고 줄을 바꿔 가며 놓이고, 사람이 그 문장을 선택할 수 있습니다. 그 말이 세션을 기다리는 동안에는 `--ink-muted`이고, 커밋이 실패했으면 `--state-failed`입니다.
  to: 사람의 말이 기록에는 적혔는데 아직 어느 커밋에도 없거나, 기다리는 말은 없고 `routing.md`에 적은 브랜치의 새 이름이 아직 어느 커밋에도 없으면, 미리보기와 작업 화면의 결정 위에 그렇다고 말하는 문장 하나가 잘리지 않고 줄을 바꿔 가며 놓이고, 사람이 그 문장을 선택할 수 있습니다. 커밋이 세션을 기다리는 동안에는 `--ink-muted`이고, 커밋이 실패했으면 `--state-failed`입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Where the record holds a word of the person's that no commit holds yet, one sentence above the decisions says so in the preview and in the work item's view, whole and wrapped, and the person can select it: in `--ink-muted` while the word waits for a session, and in `--state-failed` where its commit failed.
  to: Where the record holds a word of the person's that no commit holds yet, or where no word waits and no commit holds the branch's new name in `routing.md` yet, one sentence above the decisions says so in the preview and in the work item's view, whole and wrapped, and the person can select it: in `--ink-muted` while the commit waits for a session, and in `--state-failed` where it failed.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rename's own commit, which is tried once and tells the log alone | `apps/desktop/src/daemon/daemon-work-items.ts#commitWord` | The path of a person's word in `apps/desktop/src/daemon/daemon-word.ts` |
| What that commit does at its turn | `apps/desktop/src/daemon/work-item-setting.ts#routingCommitTurn`, with its types `RoutingTurnReads` and `RoutingCommitTurn` | `apps/desktop/src/daemon/word-commit.ts`, whose turn holds a commit for the same two causes, a running chain and a working session |
| The rename in the module that makes worktrees | `apps/desktop/src/daemon/worktrees.ts#renameBranch` | `apps/desktop/src/daemon/branch-rename.ts` |
| The two cases of `routingCommitTurn` | `apps/desktop/test/work-item-setting.test.ts`, the block "the commit of a routing a rename rewrote, at its turn" | Cases of `apps/desktop/test/word-commit.test.ts` hold the path, the subject, the trailer and the two causes that hold the commit. The daemon's own commit stays held by the rename's case of `apps/desktop/test/daemon-word.test.ts` |

Amended 2026-12-24 by the orchestrator, by phase 1 (`trail/phases/phase-1.md`): the first two rows of `frame/plan.md` *Alternatives considered*, and the first `change` item of `## Rule changes` in each edition.

Amended 2026-12-24 by the orchestrator, by phase 2 (`trail/phases/phase-2.md`): H3 on a worktree whose routing kept the old name, and the other items of `## Rule changes`.

Amended 2026-12-24 by the orchestrator, by round 1 (`trail/rounds/round-1.md`): H1 on when `said` is set. Where git had made the new name, the old one is put back by git's own rename, so the branch's log goes with it.

Framed 2026-12-24 by framer, before the build.
