# Design: one repository's change holds no other

The tree as read at `c81c330f1`.

## Scope

In:

1. A block of ports is held from its choice until it is stored or its making failed (P1 to P4, H1). Holding blocks is a new subject, in `apps/desktop/src/daemon/port-claims.ts`. The pure choice stays in `apps/desktop/src/daemon/worktree-ports.ts`. Every place that chooses a block goes through the new module: a creation, a hand-over of issues, a restore, the making of a ready worktree and the daemon's start.
2. The hold on an account's usage limit, in `apps/desktop/src/daemon/daemon-usage-hold.ts`, and the hold on the work a chain is built after, in `apps/desktop/src/daemon/daemon-prerequisites.ts`, each take a turn for one repository at a time (C1, C2, H2).
3. The daemon's changes wait for the changes of their own repository alone (S1 to S8). The order of the changes is a new subject, in `apps/desktop/src/daemon/change-queue.ts`. It takes the place of the one promise and its queueing in `apps/desktop/src/daemon/daemon.ts`.
4. The two rules of `docs/architecture.md`, and of its Korean edition, that this work adds or corrects, and one sentence beside them on the branch Owlery takes back (`## Rule changes`).

A change here is each step the daemon queues today: what the search of R1 finds at `queueChange` in `apps/desktop/src`. The read of the archives' stores at the start is the one step of no repository.

Out:

- **What the changes of one repository wait for among themselves.** They share its branches, its main checkout and the folder its worktrees stand in, so a long step still holds its own repository.
- **An act that waits for no other change today**, such as a plan, a read of a loss, a rename of the name alone, an archive that keeps the folder, and a start of a chain that brings a branch up to its base. It goes on waiting for none.
- **How long a git may run.** The limits of #1935 stay as they are.
- **How many checkouts run at once on the machine.** Two repositories can load the disk together from now on. No count is set: a count would let one repository's hook hold another's change again.
- **The branch a hook commits on, leaves and then refuses.** Owlery takes such a branch back, as it did. Only the sentence that says otherwise is corrected.

## User scenarios & acceptance *(mandatory)*

A case that names a running daemon uses real git and a client that sends the window's own messages. The hook of S1, S2 and S7 hangs for as long as the case runs, and no limit ends it before the case has read what it asks.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| P1 two choices at once | Given two makings of two repositories that choose a block at the same moment, then each gets a block of its own, and each gets the lowest block that is free, since the probe of one choice does not run beside the probe of another | a case of the new module, with the real probe |
| P2 a block that is not stored yet | Given a block was chosen and its work item is not stored, when another choice runs, then it does not give that block. The same holds for the block of a ready worktree that a creation has taken and not stored yet | cases of the new module; the taken ready worktree by a case of the creation or of the keeper of ready worktrees |
| P3 a making that failed | Given a creation, a hand-over or a making of a ready worktree chose a block and then failed or was ended, when the next choice runs, then the block is free again. So is a block that was chosen and not used, because the creation took a ready worktree with its own block | a running daemon with a hook that refuses, for the creation; cases for the others |
| P4 no block is free | Then the work item is stored with none, and the log says so, as today | the cases that stand |
| C1 the usage limit | Given chains of two repositories rest on the usage limit, when the limit lets them go and a change of one repository does not end, then the chain of the other starts, and the first one's starts once its own repository's change ended | a case of the hold |
| C2 the work a chain is built after | The same, for chains that rest on the work they are built after. A read of git, or a fetch, that lasts in one repository also holds no chain of the other | a case of the hold |
| S1 another repository | Given a change of one repository that does not end, when a person creates, renames with the branch, archives with the folder's removal, restores or deletes a work item in another, then that change begins at once and is answered | a running daemon, two repositories, and the hook |
| S2 the same repository | Then its changes run one after another, in the order they were asked for, whether each names the repository by its main folder, a folder inside it, a linked worktree or its id | a running daemon and the hook |
| S3 two repositories whose folders bear one name | Given two repositories in folders of one name, compared without case and with both Unicode spellings of an accented letter read as one, then their changes run in one order | a case of the new module |
| S4 a folder whose repository is not known yet | Given a creation names a folder that is no main folder the store holds, when changes are asked for after it, then they wait for the one read that says which repository the folder is in, and for nothing else of that creation where it is another repository's. The read runs no hook of the repository | a case of the new module |
| S5 a change that names nothing the daemon holds | Given a change names a work item or a repository the store does not hold, or a folder in no repository, then it is refused with the sentence it has today, makes nothing, and holds no other change | the cases that stand, and one of the new module |
| S6 the start | Given the archives' stores are not read yet, then no change of any repository begins. The removals that read leaves run each in the order of the repository its store or its work item names, and one that names none waits only for the read | the cases that stand, and one with two repositories |
| S7 the close | Given changes of two repositories under way and one waiting behind each, when the daemon closes, then the ones that wait start nothing, the ones under way get the few seconds and the signal they get today, both at once, and the close resolves once the last of every repository has ended. That holds for a creation whose repository is still being read too | a running daemon with two repositories and the hook |
| S8 a step that fails | Then it holds back no later step of its repository | a case of the new module |

## User flow

The work changes no flow a user follows: every press, form and answer stays, and a press answers sooner where another repository is busy.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A block of ports counts as held from the moment it is chosen until its maker says it is stored or its making failed, whatever other step runs meanwhile. Choices run one after another in the whole daemon. No choice of a block relies on the order of the changes any more | phase 2 |
| H2 | Each of the two holds asks for its turn for one repository, and that turn reads, writes and starts the chains of that repository alone. A turn asked for in one repository, whether it waits, reads git or starts a chain, delays no turn of another. The daemon's close waits for the turns of every repository | phase 2 |

## Rule changes

- add
  file: docs/architecture.md
  section: Overall layout
  to: - **The daemon's changes of folders and branches run one after another in each repository, and a change of one repository does not wait for another's.** What takes or gives up a work item's folder, a ready worktree's folder or a work item's branch, or commits in the main checkout, waits for the changes of its repository that were asked for before it, since they share the branches, the checkout and the folder the worktrees stand in. A hook of the repository or a large checkout can hold such a change for minutes, and until issue #1981 it held every other repository's too. The presses that open a release, continue its opening or hand further issues of it over keep such an order of their own, since a press lasts as long as the hand-over it asks for. Two repositories whose folders bear one name, compared without case, share one order, since the worktrees of both stand in one folder. Every block of ports is chosen in one place, which holds it until its work item or its ready worktree is stored or its making failed, so no two hold one block. At its start the daemon reads the archives' stores before any change begins.
- change
  file: docs/architecture.md
  section: Overall layout
  from: While it waits for the turn, every start but the one that brings a branch up to its base holds the daemon's one queue of changes, so creations, branch renames, deletes and the other steps of that queue wait with it, in every repository; that one holds its base's turn instead.
  to: While it waits for the turn, every start but the one that brings a branch up to its base holds the order of its repository's changes, so creations, branch renames, deletes and the other changes of that repository wait with it; that one holds its base's turn instead.
- change
  file: docs/architecture.md
  section: Overall layout
  from: Owlery takes back no branch that gained a commit of another's after it was made, as a hook can make one.
  to: Owlery takes back no branch that gained a commit of another's after it was made, as a hook can make one, unless the work item's worktree stands at that commit or after it.
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **폴더와 브랜치를 바꾸는 데몬의 일은 저장소마다 하나씩 차례로 돌고, 한 저장소의 일은 다른 저장소의 일을 기다리지 않습니다.** 작업의 폴더나 준비해 두는 워크트리의 폴더, 작업의 브랜치를 새로 쓰거나 내놓는 일과 메인 체크아웃에 커밋하는 일은 같은 저장소에서 먼저 요청받은 일을 기다립니다. 브랜치와 체크아웃, 워크트리가 서는 폴더를 함께 쓰기 때문입니다. 저장소의 훅이나 큰 체크아웃은 이런 일을 몇 분씩 붙들 수 있고, 이슈 #1981 전까지는 다른 저장소의 일까지 모두 붙들었습니다. 릴리스를 여는 누름, 여는 일을 이어 가는 누름, 이슈를 더 넘기는 누름도 저장소마다 따로 이런 차례를 지킵니다. 누름 하나는 자기가 부탁한 넘기기가 끝날 때까지 이어지기 때문입니다. 대소문자를 가리지 않고 견주어 폴더 이름이 같은 두 저장소는 워크트리가 한 폴더에 서므로 차례를 함께 씁니다. 포트 묶음은 모두 한곳에서 고릅니다. 그곳은 작업이나 준비해 두는 워크트리가 저장되거나 만들기가 실패할 때까지 묶음을 붙들어 두므로, 둘이 같은 묶음을 갖지 않습니다. 데몬은 시작할 때 보관함을 다 읽은 다음에야 이런 일을 시작합니다.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: 브랜치를 base까지 끌어올리는 시작은 차례를 기다리는 동안 그 base의 차례를 잡고, 그 밖의 시작은 데몬에 하나뿐인 변경의 대기열을 잡고 있으므로, 작업의 생성, 브랜치의 이름 변경, 삭제와 그 대기열의 다른 일도 모든 저장소에서 함께 기다립니다.
  to: 브랜치를 base까지 끌어올리는 시작은 차례를 기다리는 동안 그 base의 차례를 잡고, 그 밖의 시작은 자기 저장소의 변경 차례를 잡고 있으므로, 그 저장소에서 하는 작업의 생성, 브랜치의 이름 변경, 삭제와 다른 변경도 함께 기다립니다.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: Owlery는 자기가 만든 브랜치라도, 만든 뒤에 훅이 만든 커밋처럼 남의 커밋이 더해진 브랜치는 치우지 않습니다.
  to: Owlery는 자기가 만든 브랜치라도, 만든 뒤에 훅이 만든 커밋처럼 남의 커밋이 더해진 브랜치는, 작업의 워크트리가 그 커밋이나 그 뒤의 커밋에 서 있지 않은 한 치우지 않습니다.

## Statements of a rewritten fact

### R1 one queue holds the changes of every repository

*Scope* items 2 and 3 change it.

```
git grep -nE "Daemon\.changing|this\.changing|\[\"changing\"\]|queue of (its )?changes|queue of that checkout|[Bb]ehind the( daemon's)? creations|runs one after another|every step queued|the daemon's queue|변경의 대기열" -- apps/desktop docs
git grep -nE "queueChange" -- apps/desktop
```

A comment that says a step runs in the queue of changes, or waits behind the creations, the renames or the deletes, holds for the step's own repository after the work.

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout*, "While it waits for the turn, every start but the one" | rewritten |
| `docs/architecture.ko.md` *전체 구성*, "브랜치를 base까지 끌어올리는 시작은" | rewritten |
| `apps/desktop/src/daemon/daemon.ts`, "What takes or gives up a folder or a branch runs one after another" | removed: `apps/desktop/src/daemon/daemon.ts#changing` |
| `apps/desktop/src/daemon/daemon.ts`, "Queues a step on `this.changing`, behind every step queued before it" | removed: `apps/desktop/src/daemon/daemon.ts#queueChange` |
| `apps/desktop/src/daemon/daemon.ts`, "Then the last step of the queue and the last measure" and the other comments of the close and its options that name one step of the queue under way | rewritten: each repository can have one under way |
| `apps/desktop/src/daemon/daemon-parts.ts`, "The root's queue of what takes or gives up a folder or a branch" | rewritten |
| `apps/desktop/src/daemon/daemon-reads.ts`, "on `daemon.ts#Daemon.changing`, behind the creations" | rewritten |
| `apps/desktop/src/daemon/daemon-usage-hold.ts`, "The hold's turn, in one step of the queue of changes", with its module comment and "Asks for the hold's turn" | rewritten |
| `apps/desktop/src/daemon/daemon-prerequisites.ts`, "The hold's turns, one after another", with its module comment, "Asks for the hold's turn" and "in one step of that queue" | rewritten |
| `apps/desktop/src/daemon/worktree-archive.ts`, "which the daemon runs once it listens, in its queue of changes" | rewritten: each in its repository's order |
| `apps/desktop/src/daemon/daemon-archive.ts`, "a creation, an archive, a restore or a delete queued after waits for them" | rewritten: those of the same repository |
| `apps/desktop/src/daemon/ready-worktree.ts`, "Queues a step behind every step that takes a folder or a branch" | rewritten |
| `apps/desktop/test/daemon-request-without-folder.test.ts` and `apps/desktop/test/daemon-work-items.test.ts`, `d["changing"]` | rewritten: each reads the end of its repository's order, and keeps what it asserts |
| `apps/desktop/test/ready-keeper.ts`, "The daemon's queue of changes, one step after another" | stands: the harness queues the steps of the repositories it holds itself |
| Every other line the first search prints under `apps/desktop/src/daemon` and `apps/desktop/src/shared/protocol.ts`, and in the other tests | stands: it says that a step waits in the queue, which holds for its own repository |
| `apps/desktop/src/renderer/view/machine.ts`, "in the daemon's queue" | stands: it is the queue of the sessions that wait for the machine |

### R2 the one queue keeps two choices of a block apart

*Scope* item 1 changes it.

```
git grep -nE "no two choices|so no other choice|chosen in the queue|block in the queue|readyPorts|chooseBlock" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-creation.ts`, "The block is chosen before anything is made, inside the queue of changes, so no other choice runs meanwhile" | rewritten |
| `apps/desktop/src/daemon/daemon-creation.ts`, "A creation calls it inside the queue of changes, so no two choices run at once" | rewritten |
| `apps/desktop/src/daemon/daemon-archive.ts`, "It runs in the queue of changes, as a creation's choice of a block does, so no two choices run at once" | rewritten |
| `apps/desktop/src/daemon/ready-worktree.ts`, "The block is chosen in the queue, as a creation's is" | rewritten |
| `apps/desktop/test/ready-worktree.test.ts`, "chooses a ready worktree's block in the queue of changes" | stands: that making still waits for its repository's changes |
| The calls of `chooseBlock` and of `readyPorts` outside the new module | rewritten where they choose a block; the case that reads the keeper's blocks stands |

### R3 Owlery takes back no branch that gained another's commit

The third `change` of each edition in `## Rule changes` changes it.

```
git grep -nE "gained a commit of another|gained another's commit|남의 커밋이 더해진" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout*, "Owlery takes back no branch that gained a commit of another's" | rewritten |
| `docs/architecture.ko.md` *전체 구성*, "Owlery는 자기가 만든 브랜치라도" | rewritten |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The one promise every change of every repository waits on | `apps/desktop/src/daemon/daemon.ts#changing` | `apps/desktop/src/daemon/change-queue.ts`, which keeps an order for each repository |
| Its queueing | `apps/desktop/src/daemon/daemon.ts#queueChange` | The same module. A step is queued there with the repository it changes, and the cases that call the method queue through the module |

No case is removed.

## What the daemon could do beyond the issue

- **Say in the window what a repository's changes wait for, and since when.** The daemon would send the change under way with its start, and the sidebar would show it on the repository, so a person whose delete waits sees the creation in front of it. It costs one field of the lists and one line of the view.
- **Let a person's change go ahead of a ready worktree's making that has not begun.** A person's creation can wait minutes for a checkout nobody asked for. It costs a rank in the new module and a case. A making under way would still finish first.
- **End a ready worktree's making when a person's creation of the same repository is asked for.** The daemon's close already ends such a making and takes it back. It costs a signal for each making and the making again later.

Framed 2026-12-25 by framer, before the build.
