# Design: 1798136115-no-merge-while-the-chain-runs-again

The tree as read at `c81c330f179f13a181eb3ef2b2f0c7459efea620`.

## Scope

In:

1. **The last look before a merge and the merge itself run in the turn of the work item's worktree** (M1 to M6, H1). This holds for both merges Owlery asks of GitHub for a work item: the watch's, in `apps/desktop/src/daemon/daemon-pull-request.ts`, and the person's press of "Merge", in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`. The act is a new subject and stands in a module of its own, `apps/desktop/src/daemon/merge-ask.ts`, which both callers use. `daemon-pull-request.ts` stands at 995 lines under a limit of 1000, so the last look leaves that file.
2. **The merge never waits for that turn** (M4, M5). Where an act is under way or waits in the worktree, the watch merges nothing at that read, and the press is refused.
3. **The rule in the documents**, in both editions (`## Rule changes`).
4. **Two cases of `apps/desktop/test/chain-pull-request.test.ts` that race their own setup** (T1, T2): the one that opens "stops the stage, pushes nothing and calls no gh where the worktree's head moved", and the one of #393 scenario 32. The file stands at 991 lines, so the new cases of items 1 and 2 go into `apps/desktop/test/merge-ask.test.ts`. #1984 corrected the first of the two before this work did, so this work's diff holds the second alone.
5. **One case of `apps/desktop/test/screenshots-folder.test.ts` that races its own setup** (T4): the one that opens "answers a run that waits while the holding run's own thread is blocked". It failed the hosted `unit` job of release 0.19.6's pull request.
5. **The ten hosted `unit` jobs** the issue asks for (T3), run on GitHub before this work merges.

Out:

- **The merge #705 first met.** #977 closed it: the watch merges nothing while a change of the route waits for its commit, and it reads the chain and the head again before it merges (`frame/grounding.md` F1). Its cases stay as they are.
- **The merges a release's close makes**, of the release's pull request and of its settle's. No work item's chain judges their heads, and no work item's route sends them.
- **A pane's stage as a hold of the watch's merge.** `docs/architecture.md` says that a stage a pane's session left reads at work until the pane is closed, so such a hold could keep a delegated merge back with no end. A commit a pane's session makes moves the head, and the head read in the turn meets it.
- **A change of the route the person makes once GitHub was asked to merge.** Nothing takes that call back. The change's commit waits for the turn, and what follows is as it is today for a pull request that merged while the chain ran (#1914).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| M1 the watch, over a change that was committed | Given a delegated pull request whose every condition holds, and a read of the branch's head that git answers late / When the person changes the route, away from the merge or in any other way, and Owlery commits the change before that answer comes / Then no `gh pr merge` is called at the head from before the change, whether or not the chain has started again | a case with a held git, red at the commit this file names |
| M2 the press, over a change that was committed | Given a press of "Merge" that is still reading GitHub / When the person changes the route and Owlery commits the change / Then no `gh pr merge` is called, and the press is refused with a sentence that says why | a case with a held `gh`, red at the commit this file names |
| M3 the press, over a change that waits for its commit | Given a press that is still reading GitHub / When the person changes the route, and its commit is under way or was refused / Then no `gh pr merge` is called, and the press is refused with a sentence that says why | a case with a held `gh` and a hook, red at the commit this file names |
| M4 the watch, where an act is under way in the worktree | Given a commit in the worktree that a hook holds / When a read of the watch owes the merge / Then that read merges nothing and ends without waiting for the hook, the pull requests of the other work items are read on, and a later read merges where the merge is still owed | a case with a hook that hangs, and two work items |
| M5 the press, where an act is under way in the worktree | Given the same / When the person's press comes to its merge / Then it is refused, with a sentence that says something is under way in the worktree and that the person can press again, and it does not wait for the hook | a case |
| M6 the press, over an older change | Given a change of the route whose commit a hook refused before the press, with nothing under way in the worktree / When the person presses "Merge" / Then the press merges as it does today: it is the person's newer word | a case |
| M7 what stood | The merge of a pull request with nothing in the way goes out once, at the head judged, after the base is read again as the last read of GitHub and the branch's head after that; the hold of a release that closes and the order of the merges into one base stand | the cases of `watch-merge.test.ts`, `chain-pull-request.test.ts` and `daemon-merge-pull-request.test.ts` |
| T1 the moved head | Given the pull request stage of a cleared chain, and any other read of `routing.md` beside it / When the case's commit lands / Then it lands after the stage has read the records and before the stage reads the head, on any machine, and the case never lets the stage go on first | the case itself, with the setup of `frame/grounding.md` F5 seen red before and green after |
| T2 the two changes of the route | Given a first change whose commit a hook refuses / When the person makes the second change, which the hook lets through / Then the case reads the second change's commit and never the first's, on any machine | the case itself, with the delay of `frame/grounding.md` F6 seen red before and green after |
| T3 the hosted runner | Ten hosted `unit` jobs in a row pass `chain-pull-request.test.ts` | the orchestrator's run of phase 2 |
| T4 the answer before the wait | Given a waiting run that reads the holder's line before the case's thread starts its wait / When that wait returns at once / Then the case passes, since the thread gave its event loop no turn between the start of the waiting run and the line, and it fails where the bound passes with no line | the case itself, with a pause put before the wait seen red before and green after |

## User flow

The work changes no flow a user follows. A press of "Merge" gains two reasons to be refused, said where its other refusals are said, so it owes no drawing.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The act of `apps/desktop/src/daemon/merge-ask.ts`, in this order: where the worktree's turn is not free it merges nothing and says so at once; otherwise it takes the turn, reads the pull request's base on GitHub again as the last read of GitHub, then the branch's head with git, then, with nothing awaited before the call of `gh pr merge`, whether the chain runs, whether a change of the route stands in the way and whether a release holds the merge. For the watch, any change that waits for its commit stands in the way; for the press, one stored after the press began. The turn ends once GitHub has answered the merge, or once nothing is asked. The caller already holds the base's turn, and nothing that holds a worktree's turn may ask for a base's turn, since a start that brings a branch up to its base waits for the worktree's turn while it holds the base's | the watch and the press, both built in phase 1; a later change that takes either turn |

## Rule changes

- add
  file: docs/architecture.md
  section: Overall layout
  to: - **Owlery asks GitHub to merge a work item's pull request only in the turn of the work item's worktree, and never waits for that turn.** Owlery's own commits on the branch and a chain's start take the same turn, so none of them falls between the last look and the merge. In the turn it reads the pull request's base and then the branch's head again, and it merges nothing where either moved, where the work item's chain runs, or where the person changed the route meanwhile (#705). Where something is under way in the worktree, it merges nothing, since a hook can hold that for minutes and a wait would hold the other merges and reads with it. The watch then asks again at a later read, and a person's press is refused with a sentence that says why.
    check: apps/desktop/test/merge-ask.test.ts
- add
  file: docs/architecture.ko.md
  section: 전체 구성
  to: - **Owlery는 작업의 PR을 머지해 달라는 요청을 그 작업의 워크트리 차례 안에서만 GitHub에 보내고, 그 차례를 기다리지 않습니다.** Owlery가 브랜치에 하는 커밋과 체인의 시작도 같은 차례를 잡으므로, 마지막 확인과 머지 사이에 끼어들지 못합니다. 그 차례 안에서 PR의 base와 브랜치의 head를 차례로 다시 읽고, 둘 중 하나라도 움직였거나 작업의 체인이 돌고 있거나 그사이 사람이 경로를 바꿨으면 아무것도 머지하지 않습니다(#705). 워크트리에서 진행 중인 일이 있을 때도 머지하지 않습니다. 훅이 그 일을 몇 분씩 붙들 수 있고, 기다리면 다른 머지와 읽기까지 함께 붙들리기 때문입니다. 그러면 타이머로 PR을 읽는 쪽은 나중에 읽을 때 다시 요청하고, 사람의 누름은 이유를 말하는 문장으로 거절됩니다.
    check: apps/desktop/test/merge-ask.test.ts
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: In its turn of the base it reads the pull request's base on GitHub once more, as its last read of GitHub, and merges nothing where that base is no longer the one it read at the press or that read fails, as Owlery's merge of a work item's pull request does.
  to: In its turn of the base it reads the pull request's base on GitHub once more, as its last read of GitHub, and merges nothing where that base is no longer the one it read at the press or that read fails, as Owlery's merge of a work item's pull request does. It merges nothing either where the branch's head moved or the person changed the work item's route after the press (#705).
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 데몬은 그 base의 머지 차례에서 GitHub에서 하는 마지막 읽기로 PR의 base를 한 번 더 읽고, 그 base가 누르는 순간 읽은 base가 아니거나 그 읽기가 실패하면 Owlery가 작업의 PR을 머지할 때처럼 아무것도 머지하지 않습니다.
  to: 데몬은 그 base의 머지 차례에서 GitHub에서 하는 마지막 읽기로 PR의 base를 한 번 더 읽고, 그 base가 누르는 순간 읽은 base가 아니거나 그 읽기가 실패하면 Owlery가 작업의 PR을 머지할 때처럼 아무것도 머지하지 않습니다. 누른 뒤에 브랜치의 head가 움직였거나 사람이 작업의 경로를 바꿨을 때도 머지하지 않습니다(#705).

## Statements of a rewritten fact

### R1 What stands between the last look and the merge

*Scope* item 1 and H1 change it.

```
git grep -nE "mergeWaits|head again|head is read again|last read of GitHub|last call of gh" -- apps/desktop/src/daemon apps/desktop/test docs ':!docs/*.ko.md'
```

The lines the search prints of another subject, such as a rewrite of a body, a gate, a release's close or a file's head in the window, state nothing of this fact.

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-pull-request.ts`, the comment of the watch's merge, "base on GitHub again (`base-again.ts#readBaseAgain`), its last read of GitHub, and then the" | rewritten: it cites the module and names what its answers give |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, the comments "`--match-head-commit` pins the head on GitHub and nothing pins the base" and "The reads above, that of the base among them, take turns of the daemon's thread" | removed: the second row of `## Removes` |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "Whether a merge the watch owes waits, as the daemon holds the work item just before the merge is asked" | removed: the first row of `## Removes` |
| `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, "The base is the last read of GitHub in the turn" | removed: the third row of `## Removes` |
| `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, the module comment, "In that turn it reads the pull request's base on GitHub again, last", and the press's own comment | rewritten |
| `apps/desktop/src/daemon/base-again.ts`, "The base of a pull request read again as the last read of GitHub before a merge" | stands: it still is |
| `apps/desktop/test/watch-merge.test.ts`, the file's comment, "last read of GitHub and still the base judged, with the branch's head read" | stands: the order holds |
| `docs/aicd.md` *What holds for every workflow*, "Before it asks GitHub to merge a work item's pull request, Owlery reads that pull request's base" | stands: the order holds |
| `docs/aicd.md` *What holds for every workflow*, "In its turn of the base it reads the pull request's base on GitHub once more" | rewritten |

### R2 What takes a worktree's turn

*Scope* item 1 changes it.

```
git grep -nE "same turn until it has ended|a press that opens the pull request|press that opens the pull request takes|act after a start reads|reads the chain as running" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon.ts`, the comment of the worktrees' turns, "What takes it is every act of the chain's own turn" | rewritten: the list gains the merge |
| `apps/desktop/src/daemon/daemon.ts`, "and then every act asked for in a worktree's turn, a commit and a press that opens the pull request among them" | stands: its names are examples |
| `apps/desktop/src/daemon/daemon-chain-start.ts`, "so an act whose turn comes after the start's reads the chain as running" and "The start reads whether the chain can start and stores it running inside the worktree's turn" | stands: it holds for the merge too |
| `apps/desktop/src/daemon/daemon-hand-git.ts`, the module comment, "whose turn comes after a start reads the chain as running" | stands |
| `docs/architecture.md` *Overall layout*, "A person's press that opens the pull request takes the same turn until it has ended" | stands: the new rule beside it names the merge |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the read of the chain and of the owed change before the watch's merge | `apps/desktop/src/daemon/daemon-pull-request.ts#mergeWaits` | `apps/desktop/src/daemon/merge-ask.ts` |
| the read of the base, of the head and of the release's hold after it, and the call of `gh pr merge`, in the watch | `apps/desktop/src/daemon/daemon-pull-request.ts`, the watch's merge | `apps/desktop/src/daemon/merge-ask.ts` |
| the read of the base and the call of `gh pr merge` in the press | `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, the press | `apps/desktop/src/daemon/merge-ask.ts` |

## What the daemon could do beyond the issue

- **Merge as soon as the act in the worktree ends.** A read that merged nothing for a busy worktree waits for the watch's next read, five minutes where the checks have passed. The daemon knows when the act ends and could make the pull request due then. Cheap, a few lines; it saves at most that wait, and only where a commit and the merge fall on the same moment. Not taken.
- **Say on the pull request that a merge waits for the worktree.** A sentence in the work item's view. Cheap, but it would stand for less than a second in nearly every case. Not taken.
- **Take back a merge a change of the route overtook.** GitHub has no such call. A revert pull request would be a feature of its own, and costly. Not taken.

Framed 2026-12-25 by framer, before the build.
