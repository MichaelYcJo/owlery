# Design: two acts of one repository, or of one worktree, take turns

The tree as read at `86f40ff06`.

Two names are used below. **The worktree's turn** is the queue the daemon keeps for each worktree (`wordCommits`): an act that takes it runs after every act asked for there before it. **The queue of changes** is the daemon's one queue for what takes or gives up a folder or a branch.

## Scope

In:

1. **A turn for a repository's `config` file (#1569).** A new module, `apps/desktop/src/daemon/config-turns.ts`, holds one turn for each repository. The daemon's four writers of that file take it: the upstream a push records (`apps/desktop/src/daemon/github.ts`), the making of a local branch that tracks a remote's and its removal where the creation fails (`apps/desktop/src/daemon/worktrees.ts`), the rename of a branch (the same file), and the removal of a branch (`apps/desktop/src/daemon/worktree-loss.ts`). A push whose upstream the file names already writes nothing: the daemon reads the two keys of the upstream first, and writes one only where the file does not hold it. Results T1 to T5.
2. **A person's press that opens the pull request takes the worktree's turn (#967)**, in `apps/desktop/src/daemon/daemon-open-pull-request.ts` and its wiring, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts`. A chain's start takes that turn already. Results P1 to P5.
3. **The pass counts the request's own try of a route change as a try under way (#987)**, in `apps/desktop/src/daemon/daemon-route.ts`. Results R1 to R3.
4. **A case for #956, and no code.** The tree closes both windows of #956 already (`frame/grounding.md` F5, F6). What is missing is a case for a send that arrives while a chain's start makes its checks. Result C1.
5. **The comments that state the old facts.** In `apps/desktop/src/daemon/daemon.ts`: the comments on `wordCommits` and `routeRunning`, and the one in the close that says what ends a press. In `apps/desktop/src/daemon/daemon-parts.ts` and `apps/desktop/src/daemon/daemon-chain-start.ts`: what takes the worktree's turn. In `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/daemon/daemon-route.ts`: whose tries `routeRunning` holds.
6. The items of `## Rule changes`.

Out:

- **#193, the owl chain's command in a pane.** That command is another process, and every turn here lives in the daemon's memory. This work leaves #193 whole. What it can build on: the worktree's turn is the one place in the daemon where acts of one worktree meet, now with the press among them, and the press still refuses while a pane's stage stands. A pane's stage that begins during a press is not held by the press.
- **A git that another process runs**, such as the person's in a terminal, and that holds the lock of `config` while the daemon has something to write there. That write then goes as it does today. An upstream fails with git's words. A rename and the making of a tracking branch fail with git's words too, though git has renamed or made the branch by then: the daemon keeps the work item's old branch name, and the creation leaves the branch it made. A removal takes the branch, exits as after a success and leaves the branch's section in the file.
- **The stage's push beside a push of the Changes tab on one worktree.** `docs/architecture.md` *Overall layout* lets that push run while the chain runs. Only their writes of the upstream take turns now.
- **The other failure #1569's last comment names**, a push into a bare repository on the same disk that could not write an object. 720 rounds of a probe did not produce it, so what produces it is not shown (`frame/grounding.md` F4).
- **Two fetches of one clone that meet**, which #1664 holds.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| T1 two stages at once | Given two work items of one repository whose pull request stages push at the same moment, when both write their upstream, then the second write begins once the first has ended, and both branches hold their upstream | a case where a stand-in for `git` keeps the repository's `config.lock` for as long as it holds the first write, red without the turn; and the case S11, S12 of `apps/desktop/test/daemon-usage-hold.test.ts` |
| T2 a branch renamed beside a push | Given a push of one work item that writes its upstream, when another work item's branch is renamed, or made to track a remote's branch, in the same repository, then that command runs after the write and ends well | a case for each on real git, with T1's stand-in |
| T3 a write that fails | Given a write of the config that fails, when the next one waits for the turn, then the next one runs, and the first one's caller gets git's words as today | a case of the module |
| T4 two repositories | Given two repositories, when each has a write of its config, then neither waits for the other | a case of the module |
| T5 an upstream that stands | Given a branch whose upstream the config names already, when it is pushed again while another git holds the config's lock, then the push ends well and writes nothing there | a case on real git in `apps/desktop/test/pull-request.test.ts`, red with the read taken out |
| P1 a start during a press | Given a press of "Open pull request" that has not ended, when a chain of the same work item is started, then no chain is stored running until the press has ended, and the start then makes its checks | a daemon case that holds the press at `gh pr create`, red today |
| P2 one pull request | Given P1 with a route that opens the pull request, once the press has opened it and the chain has rested, then one push and one `gh pr create` were made, and the chain says that the pull request is open | the same case, by the calls `gh` and `git` got |
| P3 a press during a start | Given a chain's start that makes its checks, when the press comes, then the press waits for the start, and is refused with today's sentence where the chain runs | a daemon case that holds the start's checks |
| P4 a press that fails | Given a press that git or `gh` refused, when a start waits for it, then the start goes on | a case |
| P5 the daemon closes | Given a press under way at the close, the close waits for it as it waits for a commit, up to `COMMIT_CLOSE_WAIT_MS`. It then ends the press's push, git's write of its upstream and its calls of `gh`, and waits for the git by which the press reads the repository and its worktree, which takes no signal. Nothing is stored. A press whose turn comes after the close calls neither git nor `gh` and stores nothing | the case of the close in `apps/desktop/test/daemon-open-pull-request.test.ts`, and a second press queued behind it |
| R1 the first try fails | Given the request's own try of a route change held in its commit, when the pass turns and the try then fails, then no second try starts before the first wait of the retry is over, where the routing's text and the branch's head stay as they were at the failure | a case in `apps/desktop/test/daemon-route-commit.test.ts`, red today |
| R2 the wait is counted once | Given R1, the wait to the next try is the first wait and not its double | the same case |
| R3 a second change during a try | Given a second change of the route sent while the first one's try is held, when that try ends, then the newer change is committed too, and the pass starts no try before both requests' tries have ended | a case |
| C1 a send during a start | Given a chain's start held in its checks, when a send of line comments comes, then the send waits, is refused because the chain runs, commits nothing and keeps the comments | a case in `apps/desktop/test/daemon-line-comments.test.ts`, red with the start's checks taken out of the worktree's turn |

## User flow

The work changes no flow a user follows: no control, no sentence and no order of steps changes. A start asked for during a press of "Open pull request" begins once the press has ended. Until then that start holds the daemon's one queue of changes, so creations, branch renames, archives that remove a folder, deletes and other chains' starts wait too, in every repository.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The turn of a repository's config is held for git's commands on `config` alone. What runs in it takes no other turn, and awaits neither the queue of changes, a worktree's turn, a base's turn nor a press. Its key is the repository's common git directory, which is one for the main checkout and each of its linked worktrees; where git does not name it, the key is the folder itself, and the command then runs and says git's own words | a later change that writes a repository's config, and #193's work |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: PR 감시가 부르는 `gh`, 작업을 만들 때 이슈를 읽는 것, 워크트리를 재는 것, 기다림이 지난 베이스와 커밋의 fetch, 나눠 쓰는 워크플로의 출처를 읽는 것, 나눠 쓰는 워크플로를 GitHub에서 찾고 그 사본을 세고 저장소의 표시를 읽거나 다는 `gh` 호출이 그런 것입니다.
  to: PR 감시가 부르는 `gh`, 작업을 만들 때 이슈를 읽는 것, 워크트리를 재는 것, 베이스의 fetch, 나눠 쓰는 워크플로의 출처를 읽는 것, 나눠 쓰는 워크플로를 GitHub에서 찾고 그 사본을 세고 저장소의 표시를 읽거나 다는 `gh` 호출이 그런 것입니다. 커밋, 저장, Changes 탭에서 사람이 하는 git 작업, PR을 여는 누름에는 스스로 끝날 시간을 몇 초 준 다음, 그때까지 끝나지 않은 git의 쓰기와 `gh` 호출을 끝냅니다.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 푸시한 뒤에는 PR 단계처럼 그 브랜치를 로컬 브랜치의 upstream으로 적고, 거절되면 git의 출력을 모두 남깁니다.
  to: 푸시한 뒤에는 PR 단계처럼, 저장소의 `config`에 아직 없으면 그 브랜치를 로컬 브랜치의 upstream으로 적고, 거절되면 git의 출력을 모두 남깁니다.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 푸시는 작업의 상태를 읽지 않으므로 검사가 끝난 뒤에 돕니다.
  to: 푸시는 작업의 상태를 읽지 않으므로 검사가 끝난 뒤에 돕니다. 사람이 PR을 여는 누름도 끝날 때까지 같은 차례를 잡습니다. 그래서 누름이 도는 동안 청한 시작은 누름이 끝나기를 기다리고, 시작하는 동안 온 누름은 체인이 돌면 거절됩니다. 브랜치를 base까지 끌어올리는 시작은 차례를 기다리는 동안 그 base의 차례를 잡고, 그 밖의 시작은 데몬에 하나뿐인 변경의 대기열을 잡고 있으므로, 작업의 생성, 브랜치의 이름 변경, 삭제와 그 대기열의 다른 일도 모든 저장소에서 함께 기다립니다.
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: check: apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/daemon-line-comments.test.ts

    - **한 저장소의 워크트리들이 함께 쓰는 git `config`에 데몬이 쓰는 일은 저장소마다 한 번에 하나씩 돕니다.** git은 이 파일의 잠금을 기다리지 않고 잡으므로, 다른 쓰기가 잠금을 잡고 있는 동안 시작한 쓰기는 반영되지 않습니다. 데몬은 리모트의 브랜치를 따르는 로컬 브랜치를 만들 때, 브랜치의 이름을 바꾸거나 브랜치를 지울 때, 그리고 푸시한 뒤 그 브랜치가 아직 upstream으로 적혀 있지 않을 때 이 파일에 씁니다. upstream이 이미 적혀 있으면 푸시는 파일을 읽기만 하고, 읽기는 잠금을 잡지 않습니다. 이 차례는 데몬이 돌리는 명령끼리의 순서입니다. 다른 프로세스가 돌리는 git도 잠금을 잡을 수 있습니다. 그때 upstream을 적는 일은 git의 말과 함께 실패합니다. 이름을 바꾸는 일과 리모트를 따르는 브랜치를 만드는 일도 git의 말과 함께 실패하지만, git은 이미 브랜치의 이름을 바꾸었거나 브랜치를 만든 뒤입니다. 데몬은 작업의 옛 브랜치 이름을 그대로 갖고 있고, 그렇게 실패한 작업 생성은 만든 브랜치를 남깁니다. 브랜치를 지우는 일에서는 git이 브랜치를 지우고 성공했을 때처럼 끝나며, 파일에 그 브랜치의 항목을 남깁니다.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: apps/desktop/test/daemon-hand-save.test.ts
  to: apps/desktop/test/config-turns.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 그 브랜치를 로컬 브랜치의 upstream으로 적고, 그 브랜치의 PR을 찾고 고치고 엽니다.
  to: 데몬은 저장소의 `config`에 아직 없으면 그 브랜치를 로컬 브랜치의 upstream으로 적고, 그 브랜치의 PR을 찾고 고치고 엽니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 작업의 칸이나 헤드리스 세션이 일하거나, 칸이 알린 단계나 워크트리의 전체 검사가 서 있으면, 사람의 밀린 말을 도는 작업이 그것이 끝난 뒤 커밋하고, 실패한 커밋은 다시 시도합니다.
  to: 작업의 칸이나 헤드리스 세션이 일하거나, 칸이 알린 단계나 워크트리의 전체 검사가 서 있으면, 사람의 밀린 말을 도는 작업이 그것이 끝난 뒤 커밋하고, 기다리거나 도는 시도가 있으면 새로 시작하지 않으며, 실패한 커밋은 다시 시도합니다.
- change
  file: docs/architecture.md
  section: Overall layout
  from: - **The daemon's close leaves no git or `gh` it started at work.** The close ends what the daemon started in the background, the pull request watch's calls of `gh`, a creation's read of its issue, a measure of a worktree, the fetches of a base and a commit past its wait, the reads of a shared workflow's source, and the calls of `gh` that search GitHub for shared workflows, count their copies and read or set a repository's mark among them, and waits until each process has exited, so no git or `gh` of the daemon writes into a repository, a worktree or the run folder after the close.
  to: - **The daemon's close leaves no git or `gh` it started at work.** The close ends what the daemon started in the background, the pull request watch's calls of `gh`, a creation's read of its issue, a measure of a worktree, the fetches of a base, the reads of a shared workflow's source, and the calls of `gh` that search GitHub for shared workflows, count their copies and read or set a repository's mark among them. It gives a commit, a save, an act of the Changes tab and a press that opens a pull request a few seconds to end by themselves, and then ends their writes of git and their calls of `gh`. It waits until each process has exited, so no git or `gh` of the daemon writes into a repository, a worktree or the run folder after the close.
- change
  file: docs/architecture.md
  section: Overall layout
  from: It pushes the branch's tip by its id, never by force, to the remote and the branch the pull request stage pushes to, picked by the rule [Code runs the order, the orchestrator judges](#code-runs-the-order-the-orchestrator-judges) states, and writes that branch as the local branch's upstream, as the stage does.
  to: It pushes the branch's tip by its id, never by force, to the remote and the branch the pull request stage pushes to, picked by the rule [Code runs the order, the orchestrator judges](#code-runs-the-order-the-orchestrator-judges) states, and writes that branch as the local branch's upstream where the repository's `config` does not name it yet, as the stage does.
- change
  file: docs/architecture.md
  section: Overall layout
  from: A push reads nothing of the work item, and runs once the checks end.
  to: A push reads nothing of the work item, and runs once the checks end. A person's press that opens the pull request takes the same turn until it has ended, so a start asked for during the press waits for it, and a press asked for during a start is refused once the chain runs. While it waits for the turn, every start but the one that brings a branch up to its base holds the daemon's one queue of changes, so creations, branch renames, deletes and the other steps of that queue wait with it, in every repository; that one holds its base's turn instead.
- add
  file: docs/architecture.md
  section: Overall layout
  to: check: apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/daemon-line-comments.test.ts

    - **The daemon's own writes of the git `config` a repository's worktrees share run one at a time for each repository.** Git takes that file's lock without waiting, so a write that begins while another holds the lock does not happen. The daemon writes the file where it makes a local branch that tracks a remote's, renames a branch or removes one, and after a push where the file does not name the pushed branch as the upstream yet. A push whose upstream the file names already only reads it, and a read takes no lock. The turn orders the daemon's own commands. A git that another process runs can hold the lock too. The daemon's write of an upstream then fails with git's words. Its rename and its making of a tracking branch fail with git's words too, though git has renamed or made the branch by then: the daemon keeps the work item's old branch name, and a creation that failed so leaves the branch it made. At a removal git removes the branch, exits as after a success and leaves the branch's section in the file.
- change
  file: docs/architecture.md
  section: Overall layout
  from: apps/desktop/test/daemon-hand-save.test.ts
  to: apps/desktop/test/config-turns.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It writes that branch as the local branch's upstream, and lists, edits and opens the pull request of that branch, so a branch the person pushed under another name, and the pull request they opened from it, take the cleared head and its inspection section, and no second branch or pull request opens beside them.
  to: It writes that branch as the local branch's upstream where the repository's `config` does not name it yet, and lists, edits and opens the pull request of that branch, so a branch the person pushed under another name, and the pull request they opened from it, take the cleared head and its inspection section, and no second branch or pull request opens beside them.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where a pane's or a headless session of the work item works, or a pane's stage or a gate of the worktree stands, the pass over the person's owed words commits it once that has ended, and tries a failed commit again, with `routing.md` written back as it stood after each failure, so no build stage meets a routing no commit holds.
  to: Where a pane's or a headless session of the work item works, or a pane's stage or a gate of the worktree stands, the pass over the person's owed words commits it once that has ended, starts no try while one is queued or under way, and tries a failed commit again, with `routing.md` written back as it stood after each failure, so no build stage meets a routing no commit holds.

## Removes

- nothing
  why: the work puts acts into turns and adds one turn, and takes out no rule and no case. Two pieces of code go because the new order replaced them: the press's own queue of presses, since the worktree's turn orders them, and the check in `RouteSubject.tryRoute`, since the pass makes the same one.

## What the daemon could do beyond the issue

None of these is in scope.

- **Say that a chain's start waits for the press.** A start asked for during a press shows nothing until the press has ended. No open issue holds it, and the hand-back gives its text.
- **Order the daemon with a pane's chain command.** #193 holds it.

Framed 2026-12-24 by framer, before the build.
