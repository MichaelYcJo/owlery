# Design: a hook that does not end holds a change within a limit

The tree as read at `84223f721`.

## Scope

In, the limit (#1935 and #269):

1. Every git the daemon starts that can run a hook, a filter or a file system monitor of the person's repository ends within a limit. Where no caller names another, the limit is 10 minutes (A1, A2). The start of a git under a limit is a subject of its own, in `apps/desktop/src/daemon/bounded-git.ts`, which the bounded runner of `apps/desktop/src/daemon/worktree-stands.ts` moves into. The two runners of `apps/desktop/src/daemon/worktree-git.ts` start git through it, and so does each module that starts such a git by itself: `diff-reads.ts`, `file-reads.ts`, `index-acts.ts`, `hand-commit.ts`, `merge-drops.ts`, `merge-take-back.ts`, `records-place.ts` and `worktree-setup.ts`, all under `apps/desktop/src/daemon/`. The limits that stand today stay as they are: five minutes for a commit, 60 seconds for a turn of the repository's `config`, 30 seconds for a snapshot.
2. A removal of a worktree that git did not finish is answered by what stands (B1 to B3).
3. A making of a worktree that git did not finish leaves nothing behind (C1 to C5): in a creation, in a hand-over of issues, in a restore of an archived work item and in the making of a ready worktree.
4. A making of a work item's branch that git did not finish is answered by what stands (D1 to D6). It is a new subject, in `apps/desktop/src/daemon/branch-making.ts`, which `makeBranch` moves into from `apps/desktop/src/daemon/worktrees.ts`.
5. The daemon's close ends the making of a worktree, and the making, the rename and the removal of a branch, as it ends a commit (E1 to E5). It ends the command the person's change asked for. What Owlery then does to take back or put back runs with the hooks off and is not ended, so no state is left half by the close itself.
6. The work item's view says that its branch was not made, and why, or that it was made and what git had not finished (D4, H1).

In, the queue behind the title of #1935:

7. The daemon's changes wait only for the changes of their own repository (S1 to S6). The queue is a new subject, in `apps/desktop/src/daemon/change-queue.ts`, in place of the one promise in `apps/desktop/src/daemon/daemon.ts`.

Out:

- **The reads whose git starts nothing of the repository's**, such as `git cat-file`, `git check-ignore`, `git rev-parse` and `git remote`, where a module starts them by itself. Those that go through the runners of item 1 have its limit as well.
- **The programs a chain's session or a pane runs**, `apps/desktop/src/daemon/chain-main.ts` among them. They hold no change of the daemon's.
- **A signal of the close for a removal of a worktree.** A removal cut while git deletes files leaves half a folder, and no reader can tell that moment from a hook that hangs before it. The close waits for it, now within its limit.
- **What else lasts in a step of the queue**: a copy of the included paths, a wait for a session's end, a call of `gh`. None of them is a hook. Item 7 keeps each within its repository.
- **Turning hooks off for the person's creations.** The hooks are the person's, and a `post-checkout` hook can be what prepares the worktree. Hooks are off only where Owlery takes back what it made.

## User scenarios & acceptance *(mandatory)*

"Ended" is ended by the limit. "What git said" is git's own words, or the sentence that names the command and the limit that ended it. Every case runs real git with a real hook, except where the row says so.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 a git with no limit of its own | Given a hook, a clean filter or a `core.fsmonitor` program that does not end, when the daemon runs a git that starts it, then git and its process group are ended at the limit, the act that asked fails with a sentence that names the command and the limit, and none of those processes runs any more | cases of the new module on real git, for a write (`git reset`) and a read (`git status`, which starts `post-index-change`) |
| A2 a git that ends by itself | Given no limit was reached, when the daemon runs any git, then what it reads, its exit code, its error words and the size of output it takes are as today | the cases that stand |
| A3 the modules of item 1 | Given the list of *Scope* item 1, when the tree is read, then no module of `apps/desktop/src/daemon/` starts, in the daemon's process, a git that can run a hook, a filter or a monitor under no limit | the search of R1's second command; the proofer judges each line by the arguments the module gives |
| B1 a delete whose check does not end | Given a `post-index-change` hook that does not end, when a person deletes a work item, forced or not, then the delete is refused within the limit with what git said, the folder, the branch and the work item stand whole, and a creation queued behind it runs | a running daemon and the window's own message |
| B2 a delete after B1 | Given the hook is gone, when the person deletes again, then it is carried out | the same case |
| B3 a removal cut while git deleted files | Given `git worktree remove` was ended with part of the folder gone, its `.git` file among it, when the act answers, then the refusal says that a part of the folder may be gone, git still lists the worktree and reads the folder, and a next delete can remove it | a case that cuts the removal, or that removes the `.git` file by hand beside a removal that is ended |
| C1 a creation whose `post-checkout` hook does not end | When the limit passes, then the creation is refused with what git said, no folder, no entry in git's list, no branch the creation made and no work item stands, and the next queued change runs | a running daemon; one case with no branch, one with a branch picked from a remote |
| C2 a creation whose `post-checkout` hook refuses | Given git exits with the hook's code and leaves the worktree whole, then as C1. Today the folder stays | the same way |
| C3 a creation ended while git writes the files | Then git has up to 60 seconds to take back what it wrote before it is killed. Where a part still stands, the refusal names the folder | a case with a filter that does not end; the time to take back is read from the runner's case |
| C4 a restore | Given an archived work item whose folder was removed, when the restore's `git worktree add` does not finish, then the restore is refused with what git said, the store keeps every file, nothing of the half worktree stands, and the next restore is carried out | a running daemon |
| C5 a ready worktree | When its `git worktree add` does not end, then the repository's settings say that git did not make it and why, nothing of it stands, and it is not tried again while nothing it is made from changed | a case of the keeper |
| C6 a hand-over of several issues | When one worktree's making does not finish, then the whole hand-over is refused with that issue's number, and what was made for the others is taken away again, as today for any failure; what git cannot remove of it stays, and the log says so | a running daemon |
| D1 a rename that makes the branch, git ended or refused after the switch | Given the branch stands and the worktree is on it, then the rename is carried out: the work item has the branch as one Owlery made, and `done` says what git did not finish | a running daemon with a `post-checkout` hook, once hanging and once refusing |
| D2 the same, with the branch made and the worktree not on it | Then the branch is taken away again with the hooks off, or stays and is named in the refusal where something else took it up or git cannot remove it, or stays unnamed where git could not say beforehand whether the name was free, the worktree stands detached at its commit, and the rename is refused with what git said | a `reference-transaction` hook that hangs, and one that refuses, at the worktree's `HEAD` |
| D3 the same, with no branch made | Then the rename is refused with what git said, and nothing changed | the same way, at the branch's own ref |
| D4 the branch made at the first commit | Given D1's state, then the work item gets the branch as its own, the log holds what git said, and the work item's view says that the branch was made and what git had not finished, until the branch stands at another commit or the daemon starts again. Given D2's or D3's state after git was ended, then the work item's view says that the branch was not made, why, and that Owlery tries again at the next commit and at a rename; the daemon asks git no more while the worktree's `HEAD` stands at that commit | a running daemon; the sentence by a case of the built window |
| D5 a creation from an issue | Where the branch's making did not end with exit 0, then the creation is undone as today, whatever stands, except a branch that gained, after it was made, a commit no other ref holds and whose message has no `AICD-Routing` line, which stays and is named in the refusal and the log. A branch stays too where git cannot say this of it or cannot remove it, which the log says | the case that stands for a refusing hook, and one for a hanging one |
| D6 a commit made while the branch was made | Given a commit made in the worktree meanwhile, then no state above loses it: it is on the branch, or the worktree's `HEAD` still names it | a case of the new module |
| E1 the close | Given a creation or a making of a branch whose hook does not end, when the daemon closes, then it is ended after the few seconds a commit has, what stands is taken back or kept as above, and the close resolves. No work item is stored for a creation ended so | a running daemon |
| E2 a rename of a branch at the close | Given a rename whose hook does not end, when the daemon closes, then `git branch -m` is ended after the same few seconds and the rename is answered by what stands, as at its limit. Where the branch bears the new name and the worktree stands on it, the store and the `Branch` row of the routing take the new name before the close resolves, and the next daemon commits that row. Where that row cannot be written, the routing keeps the old name, and the log names the file and the row to write. In every other state the branch bears its old name again, at its commit, and the store and the routing keep the old name. So the store and git name one branch, and the routing names it too where its row could be written. The log says what git did not finish, since no window hears the answer | a running daemon and a `reference-transaction` hook that hangs once at the old name's removal, where neither name stands, and once after the move of the worktree's `HEAD` |
| E3 the same, and the old name cannot be put back | Then the log names the branch's commit and why. The store and the routing keep the old name. It is the one state in which the store names a branch git does not have, and it is the same at the limit | a case of the rename with the way back refused |
| E4 a removal of a branch at the close | Given a delete whose worktree is gone and whose `git branch -D` a hook holds, when the daemon closes, then the command is ended. Where the branch is gone, the delete goes on to its end and the work item leaves the store. Where it stands, the work item stays in the store with its branch, whole and at its commit, and without its folder, as one whose folder was removed by hand, and a delete the person asks for later removes the branch and the work item | a running daemon started again on the same store, and a `reference-transaction` hook that hangs once before and once after the ref's removal |
| E5 a turn that comes after the close's wait | Given a rename or a removal of a branch still waiting when the close ends its commands, then its command does not start, and nothing of the branch changed | a case |
| S1 another repository | Given a change of one repository that does not end, when a person creates, renames, archives, restores or deletes a work item in another, then that change begins at once | a running daemon, two repositories, and a hook that hangs for the whole case |
| S2 the same repository | Then its changes run one after another, in the order they were asked for, whether each names the repository by its main folder, a folder inside it, a linked worktree or its id | the same way |
| S3 two repositories whose folders bear one name | Given two repositories in folders of the same name, compared without case, then their changes wait for each other, since the worktrees of both stand in one folder | a case of the new module |
| S4 ports | Given two creations at once in two repositories, then no block of ports is given twice, and one that failed frees its block | a running daemon, or a case of the module that holds the blocks |
| S5 chains | Given chains of two repositories that rest on the usage limit or on work they are built after, when their hold passes, then a change that does not end in one repository holds the start of no chain of the other | cases of the two holds |
| S6 the start and the close | At the start, no change begins before the archives' stores are read. At the close, a step whose turn comes later starts nothing, and the close waits for the last step of every repository | the cases that stand, and one with two repositories |
| G1 builds beside each other | Given a window of an earlier build, then it shows nothing of H1 and reads every other field as today. Given a daemon of an earlier build, then the window shows no such sentence | a case of the view with the field absent |

## User flow

The work changes no flow a user follows, so no `user-flow.md` is owed. A person reads a refusal where the window waited for good, and one sentence more in a work item's view.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WorkItem.branchOwed`, optional, a text or null: what git said of the last try to make the work item's branch at its first commit, where git was ended and the worktree's `HEAD` still stands at that commit, without a period at its end. Null where nothing is owed: once the work item has a branch, once `HEAD` moved, and where it is archived. The daemon keeps it in memory, so a daemon that starts again tries once more. An absent field reads as null. `WorkItem.branchUnfinished`, optional, a text or null: what git said, or that it was ended, closed as a sentence, where the branch was made at the first commit and git did not end well (D1's state), while the branch stands at the commit the worktree's `HEAD` stood at then. It is kept as `branchOwed` is, is null where the work item is archived, and an absent field reads as null. At most one of the two holds a text | the window |
| H2 | The 10-minute limit stands as one exported value of `apps/desktop/src/daemon/bounded-git.ts`, and one option of the daemon shortens it for *Scope* items 1 to 4, beside `commitLimitMs` and `configLimitMs`, which keep their meaning. The answer of a bounded run says whether git was ended, apart from its exit code | phases 2 and 3 |
| H3 | A making of a worktree (phase 2), and a making, a rename and a removal of a branch (phase 3), each take the signal by which the daemon's close ends a commit, and each ends within its limit whatever its hooks do. A removal of a worktree takes the limit alone. So no step of the queue waits on a hook for longer than the limit for each git it runs | phase 4 |

## What the daemon could do beyond the issue

- **Ask git for no optional lock in the daemon's own reads** (`GIT_OPTIONAL_LOCKS=0`). `git status` and `git diff` then write no index, start no `post-index-change` hook and never stand in the way of a person's git. Cheap, one variable of the runner of *Scope* item 1. Not taken: the limit covers the hook, and the variable changes every read. No condition of `docs/roadmap.md` *Releases and the tracker* holds, so it stays a line of the report.
- **Show in the "New work item" form that git still works and since when, with a press that ends it.** The signal of H3 would carry it. It needs a new message and a new button. No condition holds, so it stays a line of the report.
- **Name the hook that did not end.** The daemon could read the process group's commands before it ends them and say which hook it was. Cheap, one `ps`. No condition holds, so it stays a line of the report.

## Rule changes

- change
  file: docs/architecture.md
  section: Overall layout
  from: It gives a commit, a save, an act of the Changes tab and a press that opens a pull request a few seconds to end by themselves, and then ends their writes of git and their calls of `gh`.
  to: It gives a commit, a save, an act of the Changes tab, a press that opens a pull request, the making of a worktree and the making, the rename and the removal of a work item's branch a few seconds to end by themselves, and then ends their writes of git and their calls of `gh`. What a creation ended so had made is taken away again, as after its limit. After a rename ended so the branch bears one name, the old one put back where git left neither, and the store names the same one. The routing names it too, except where Owlery could not write the new name into its file, and the log then names the file and the row to write. Where the old one cannot be put back, the log names the branch's commit. A work item whose branch a delete did not get to remove stays listed. A removal of a worktree is not ended, since git may be deleting its files, and the close waits for it within its limit.
- add
  file: docs/architecture.md
  section: Overall layout
  to: - **Every git the daemon starts that can run a hook, a filter or a file system monitor of the person's repository ends within a limit, and what it left is read before anyone is answered.** The limit is ten minutes where no other rule names one, since a checkout of a large repository and a hook that prepares a worktree take minutes. Git is ended with its process group, and what asked for it is told the command and the limit. A worktree git did not finish making, where it was ended or a hook refused, is taken away again, and the creation, the restore or the ready worktree is refused with git's words. A branch git did not finish making is the work item's where the worktree stands on it, and where it does not, Owlery takes the branch away again unless something else took it up or may have; a creation from an issue takes both the worktree and the branch away. Where git did not end while it removed a worktree, the act that asked for it goes on if the folder is gone and git lists the worktree no more. Otherwise the act is refused, the refusal says so where the folder or a part of it may be gone, and the next delete goes on from what stands. What Owlery takes back runs no hook of the repository. What git cannot remove stays, and the refusal or the daemon's log says so. Owlery takes back no branch that gained a commit of another's after it was made, as a hook can make one. The refusal or the log names such a branch with the commit, and Owlery keeps one git cannot say this of too. The undo of a creation from an issue reads a commit as another's only where no other ref of the repository holds it and its message has no `AICD-Routing` line. Where git was ended while it made the branch of a first commit, and the worktree does not stand on it, the work item's view says why, and the daemon tries again at the next commit, at a rename and once it has started again. Where the worktree stands on it, the view says what git had not finished until the branch stands at another commit or the daemon starts again, since the daemon keeps that in memory alone.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Owlery makes the branch at the first commit in the worktree, or when the person renames the work item, whichever comes first, named `owlery/` and the work item's name.
  to: Owlery makes the branch at the first commit in the worktree, or when the person renames the work item, whichever comes first, named `owlery/` and the work item's name. Where git did not end while it made the branch at the first commit, and the worktree does not stand on it, the work item's view says so and why, and Owlery tries again at the next commit or at a rename. Where git made the branch and did not finish, as where a hook it runs after that did not end, the view says what git had not finished until the next commit on that branch or until Owlery's daemon starts again.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Where the base holds no records place, or the commit fails as a hook can make it fail, the creation removes the worktree and the branch it made a moment ago and says why, and the form keeps the pick.
  to: Where the base holds no records place, or the commit fails as a hook can make it fail, the creation removes the worktree and the branch it made a moment ago and says why, and the form keeps the pick. Where that branch holds a commit that no other ref of the repository holds and whose message has no `AICD-Routing` line, as a hook can make one, the branch stays, and the creation names it.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 커밋, 저장, Changes 탭에서 사람이 하는 git 작업, PR을 여는 누름에는 스스로 끝날 시간을 몇 초 준 다음, 그때까지 끝나지 않은 git의 쓰기와 `gh` 호출을 끝냅니다.
  to: 커밋, 저장, Changes 탭에서 사람이 하는 git 작업, PR을 여는 누름, 워크트리를 만드는 일, 작업의 브랜치를 만들거나 이름을 바꾸거나 지우는 일에는 스스로 끝날 시간을 몇 초 준 다음, 그때까지 끝나지 않은 git의 쓰기와 `gh` 호출을 끝냅니다. 이렇게 끝낸 작업 생성이 만들어 둔 것은 제한 시간이 지났을 때처럼 다시 치웁니다. 이름 바꾸기를 이렇게 끝내면 브랜치는 한 이름을 갖습니다. git이 두 이름을 모두 없앤 채 끝났으면 Owlery가 옛 이름을 되돌려 놓고, 작업 목록도 브랜치와 같은 이름을 씁니다. 라우팅도 같은 이름을 쓰지만, Owlery가 새 이름을 라우팅 파일에 쓰지 못했으면 옛 이름이 남고, 로그가 그 파일과 적을 행을 말합니다. 옛 이름을 되돌리지 못하면 로그가 브랜치의 커밋을 적습니다. 삭제가 브랜치를 지우지 못한 작업은 목록에 남습니다. 워크트리를 지우는 일은 git이 파일을 지우는 중일 수 있어 끝내지 않고, 제한 시간 안에서 기다립니다.
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **사람의 저장소에 있는 훅, 필터, 파일 시스템 감시 프로그램을 돌릴 수 있는 git은 데몬이 띄운 것이면 모두 제한 시간 안에 끝나고, 데몬은 git이 남긴 것을 읽은 다음 답합니다.** 다른 규칙이 정하지 않으면 제한 시간은 10분입니다. 큰 저장소를 체크아웃하거나 훅이 워크트리를 준비하는 데 몇 분이 걸리기 때문입니다. git은 프로세스 그룹째 끝내고, 그 git을 부른 일에는 명령과 제한 시간을 말합니다. git이 끝나지 않았거나 훅이 거절해서 다 만들지 못한 워크트리는 다시 치우고, 작업 생성, 복원, 준비해 두는 워크트리는 git의 말과 함께 거절합니다. git이 다 만들지 못한 브랜치는 워크트리가 그 위에 서 있으면 작업의 브랜치가 되고, 서 있지 않으면 다시 치우되, 그사이 그 브랜치를 쓰기 시작한 곳이 있거나 있을 수 있으면 남깁니다. 이슈에서 시작하는 작업 생성은 이때 워크트리와 브랜치를 모두 치웁니다. 워크트리를 지우던 git이 끝나지 않았어도, 폴더가 없어졌고 git의 워크트리 목록에도 없으면 하던 일을 이어 갑니다. 그렇지 않으면 거절하고, 폴더나 그 일부가 없어졌을 수 있으면 그렇다고 말하며, 다음 삭제가 남은 것에서 이어 갑니다. Owlery가 만든 것을 되돌릴 때는 저장소의 훅을 돌리지 않습니다. git이 지우지 못한 것은 남고, 거절하는 말이나 데몬의 로그가 그렇다고 말합니다. Owlery는 자기가 만든 브랜치라도, 만든 뒤에 훅이 만든 커밋처럼 남의 커밋이 더해진 브랜치는 치우지 않습니다. 그런 브랜치와 커밋은 거절하는 말이나 로그에 적고, 더해졌는지 git이 말하지 못하는 브랜치도 남깁니다. 이슈에서 시작한 작업 생성을 되돌릴 때는, 저장소의 다른 ref가 갖고 있지 않고 메시지에 `AICD-Routing` 줄도 없는 커밋만 남의 커밋으로 봅니다. 첫 커밋 때 브랜치를 만들던 git을 끝냈고 워크트리가 그 브랜치 위에 서 있지 않으면 작업 화면이 이유를 말하고, 데몬은 다음 커밋 때, 이름을 바꿀 때, 그리고 다시 시작한 뒤에 한 번 더 만들어 봅니다. 워크트리가 그 브랜치 위에 서 있으면, 브랜치가 다른 커밋을 가리키거나 데몬이 다시 시작할 때까지 작업 화면이 git이 끝내지 못한 것을 말합니다. 데몬이 이것을 메모리에만 두기 때문입니다.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: Owlery는 worktree의 첫 커밋 때나 사람이 작업의 이름을 바꿀 때 중 먼저 오는 때에 브랜치를 만들고, 이름은 `owlery/` 뒤에 작업의 이름을 붙입니다.
  to: Owlery는 worktree의 첫 커밋 때나 사람이 작업의 이름을 바꿀 때 중 먼저 오는 때에 브랜치를 만들고, 이름은 `owlery/` 뒤에 작업의 이름을 붙입니다. 첫 커밋 때 브랜치를 만들던 git이 끝나지 않았고 워크트리가 그 브랜치 위에 서 있지 않으면 작업 화면이 그 사실과 이유를 말하고, Owlery는 다음 커밋 때나 이름을 바꿀 때 다시 만듭니다. git이 브랜치를 만들고 나서 끝나지 못했으면, 예를 들어 그 뒤에 도는 훅이 끝나지 않았으면, 그 브랜치의 다음 커밋 때까지, 또는 Owlery의 데몬이 다시 시작할 때까지 작업 화면이 git이 끝내지 못한 것을 말합니다.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 바탕에 기록 자리가 없거나, hook이 그렇게 만들 수 있듯 커밋이 실패하면, 만들기는 방금 만든 worktree와 브랜치를 지우고 까닭을 말하며, 양식은 고른 이슈를 그대로 둡니다.
  to: 바탕에 기록 자리가 없거나, hook이 그렇게 만들 수 있듯 커밋이 실패하면, 만들기는 방금 만든 worktree와 브랜치를 지우고 까닭을 말하며, 양식은 고른 이슈를 그대로 둡니다. 다만 hook이 만든 커밋처럼 저장소의 다른 ref가 갖고 있지 않고 메시지에 `AICD-Routing` 줄도 없는 커밋이 그 브랜치에 있으면, 브랜치를 남기고 그 이름을 말합니다.

## Statements of a rewritten fact

### R1 a git of the daemon's in the person's repository can run without end

*Scope* items 1 to 5 change it.

```
git grep -nE "takes no signal|to its own end before|has no bound|have no bound|holds for minutes" -- apps/desktop docs
git grep -nE "(execFile|spawn)\(\"git\"" -- apps/desktop/src/daemon
git grep -nE "It gives a commit, a save, an act of the Changes tab|커밋, 저장, Changes 탭에서 사람이 하는 git 작업" -- docs
```

The second command lists the starts of git, which are code and no statement. A3 is judged by it.

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon.ts`, "A creation's checkout takes no signal, so a `post-checkout` hook" | rewritten |
| `apps/desktop/src/daemon/daemon-archive.ts`, "The removals the read leaves to the daemon, which have no bound" | rewritten |
| `apps/desktop/src/daemon/worktree-archive.ts`, "since a removal of a folder that holds its dependencies has no bound" | rewritten |
| `apps/desktop/src/daemon/daemon-chain-run.ts`, "The wait has no bound: a setup command that never" | stands: it speaks of a setup command, and no git |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "which a step that clones or sets up a repository holds for minutes" | stands: a step can still last minutes |
| `docs/architecture.md` *Overall layout*, "It gives a commit, a save, an act of the Changes tab" | rewritten |
| `docs/architecture.ko.md` *전체 구성*, "커밋, 저장, Changes 탭에서 사람이 하는 git 작업" | rewritten |

### R2 one queue holds the changes of every repository

*Scope* item 7 changes it.

```
git grep -nE "Daemon\.changing|this\.changing|queue of (its )?changes|queue of that checkout|[Bb]ehind the( daemon's)? creations|runs one after another|every step queued|the daemon's queue" -- apps/desktop docs
```

A comment that says a step runs in the queue of changes, or waits behind the creations, holds for the step's own repository after the work, and stands. The rows below are the ones that say more.

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon.ts`, "What takes or gives up a folder or a branch runs one after another" | rewritten, in the new module |
| `apps/desktop/src/daemon/daemon.ts`, "Queues a step on `this.changing`, behind every step queued before it" | removed: `apps/desktop/src/daemon/daemon.ts#changing` |
| `apps/desktop/src/daemon/daemon-reads.ts`, "on `daemon.ts#Daemon.changing`, behind the creations" | rewritten |
| `apps/desktop/src/daemon/daemon-creation.ts`, "The block is chosen before anything is made, inside the queue of changes, so no other choice runs meanwhile" | rewritten |
| `apps/desktop/src/daemon/daemon-creation.ts`, "A creation calls it inside the queue" | rewritten |
| `apps/desktop/src/daemon/daemon-archive.ts`, "It runs in the queue of changes, as a creation's choice of a block does, so no two choices run at once" | rewritten |
| `apps/desktop/src/daemon/ready-worktree.ts`, "The block is chosen in the queue, as a creation's is" | rewritten |
| `apps/desktop/src/daemon/daemon-usage-hold.ts`, "The hold's turn, in one step of the queue of changes" | rewritten |
| `apps/desktop/src/daemon/daemon-prerequisites.ts`, "changes, and then, in one step of that queue" | rewritten |
| `apps/desktop/test/ready-keeper.ts`, "The daemon's queue of changes, one step after another" | stands: the harness holds one repository |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the bounded runner of git | `apps/desktop/src/daemon/worktree-stands.ts#commitRunner` | `apps/desktop/src/daemon/bounded-git.ts`, with its limits and its types; each import is re-pointed |
| the making of a branch among the makings of a worktree | `apps/desktop/src/daemon/worktrees.ts#makeBranch` | `apps/desktop/src/daemon/branch-making.ts` |

No case is removed. The cases of `apps/desktop/test/worktrees.test.ts` that hold the making of a branch keep what they assert, in that file or beside the new module.

## What phase 4 carries

`## Removes` and `## Rule changes` above hold what phases 1 to 3 do, the first pull request. Phase 4 does these, in a second one, which moves them there.

- It removes the one promise every change waits on, and its queueing (`apps/desktop/src/daemon/daemon.ts#changing`), which lands in `apps/desktop/src/daemon/change-queue.ts`.
- Changes of different repositories run beside each other from then on, so two large checkouts can load the disk at once.
- It adds this rule to *Overall layout* of `docs/architecture.md`: "**The daemon's changes of folders and branches run one after another in each repository, and no repository waits for another's.** Such a change is a creation, a rename or a making of a branch, an archive or a restore of a folder, a delete, a commit in the main checkout, a start of a chain and a ready worktree's making and removal. The changes of one repository run in the order they were asked for. Two repositories whose folders bear the same name share one order, since their worktrees stand in one folder. A block of ports is held from its choice until its work item is stored or its making failed, so two changes never choose the same one. The read of the archives at the daemon's start comes before every change."
- It adds the same rule to *전체 구성* of `docs/architecture.ko.md`: "**폴더와 브랜치를 바꾸는 데몬의 일은 저장소마다 하나씩 차례로 돌고, 어느 저장소도 다른 저장소의 일을 기다리지 않습니다.** 작업 생성, 브랜치의 이름 바꾸기와 만들기, 폴더를 지우는 보관과 그 복원, 삭제, 메인 체크아웃에 하는 커밋, 체인의 시작, 준비해 두는 워크트리를 만들고 지우는 일이 여기에 듭니다. 한 저장소의 일은 요청받은 순서대로 돕니다. 폴더 이름이 같은 두 저장소는 워크트리가 한 폴더에 서므로 순서를 함께 씁니다. 포트 묶음은 고른 때부터 작업이 저장되거나 만들기가 실패할 때까지 붙들어 두므로, 두 일이 같은 묶음을 고르지 않습니다. 데몬이 시작하면서 보관함을 읽는 일은 모든 일보다 먼저 끝납니다."

Framed 2026-12-24 by framer, before the build.
