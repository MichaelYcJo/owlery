# Design: a merge with a later edit is taken back

The tree as read at `e5d831c61`.

Words used below. A **handed merge** is the merge of the base that git could not make alone and that the chain left under way for the crafter. The **merge pass** is the crafter's session on it. The **take-back** is what Owlery does to a merge of its own that is still under way. **Written text** is each file that the take-back would change and that differs from what git's own merge put there, and each staged text that differs from the file on disk, from the commit and from git's merge. Files are compared by their bytes, and a text the branch's head holds too is none of it. Where git's record of its merge is newer than the merge itself, as after a `git stash apply` during the pass, that record says nothing, and each file of the merge that stands counts as written.

## Scope

In:

1. **One take-back, which git does not refuse over what the worktree holds** (A1, A2). It stands in a new module, `apps/desktop/src/daemon/merge-take-back.ts`, and every place that takes a merge back calls it: the end of a merge pass, in `apps/desktop/src/daemon/merge-pass-stages.ts`; a pass whose prompt was not written, in `apps/desktop/src/daemon/daemon-merge-pass.ts`; a chain's start after a rest or after the daemon's end, and the merge of the base itself, both in `apps/desktop/src/daemon/take-base.ts`.
2. **A copy of the written text before anything is taken back** (H1; A1 to A6, A12). The copies stand in a new module, `apps/desktop/src/daemon/taken-back-copies.ts`.
3. **A sentence that names the copy, wherever one was made** (H2; A1, A7, A8, A9).
4. **A merge pass that a usage limit ended rests also where git used to refuse** (A7).
5. **The sentence a person's start is refused with says what `git merge --abort` drops** (H3; A10). In `apps/desktop/src/daemon/daemon-chain-start.ts`.
6. **The copies go with a deleted work item** (A11), beside what the daemon drops of it today, in `apps/desktop/src/daemon/daemon-wiring-work-items.ts`.
7. **Both editions of the architecture document**, by `## Rule changes`, and the docstrings of the files above that say git can refuse the take-back over an edited file.

Out:

1. **A merge a person started.** It is never taken back, as today.
2. **A person's press and a read of the watch on a handed merge that still stands.** They take nothing back, since the person may have resolved it (#1738). After this work such a merge stands only where a take-back failed (A6).
3. **A deletion and a change of a file's mode alone.** The take-back undoes both, and neither is text, so no copy names them.
4. **What stands in the worktree and the take-back does not touch**: an untracked file, and an unstaged edit of a file the merge did not change. It stays there, as today, and the next pass's prompt or the next start's refusal names it.
5. **A file written while the take-back runs.** The session has ended by then, and git checks each file again at the first try.
6. **Handing the copy to the next merge pass** (*What the daemon could do beyond the issue*).

## User scenarios & acceptance *(mandatory)*

Each row starts from a merge of the base that Owlery began and that stands under way in the work item's worktree.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 Edited after staging | Given the pass staged `f` and edited it again, when the pass ends with no merge, then the merge is taken back, the worktree holds the head before it, both texts of `f` stand in the copy, and the chain's stop names `f` and the copy's folder | a case on git alone, and a daemon case |
| A2 Every state in which git refuses | Given, one at a time: a file git merged by itself edited, given another mode, or replaced by a folder; a file the base added edited; a folder replaced by a file; a path taken out of the index and written again; a path the base deleted written again; a new file staged and edited, or added with intent to add; an ignored file staged and edited; a staged link pointed elsewhere; a staged move edited. When the merge is taken back, then git no longer refuses, no merge is under way, and each written text stands in the copy | cases on git alone, one per state, each shown red against a take-back of `git merge --abort` alone |
| A3 The states git does not refuse | Given a resolution written and not staged, a resolution staged, a new file staged, or a file staged and then deleted, when the merge is taken back, then the text git drops today stands in the copy | cases on git alone |
| A4 An uncommitted change from before the merge | Given a file held a change no commit holds before the merge, and the pass staged everything, when the merge is taken back, then that change stands in the copy. Where the pass did not stage it, it stays in the worktree and in no copy | cases on git alone |
| A5 Nothing written | Given only what git wrote stands in the merge, when it is taken back, then no copy is made and each sentence reads as today | the cases that stand, and the folder read for no copy |
| A6 The take-back fails | Given the copy cannot be made, or another git holds the index's lock, or git cannot change a file, then the merge stays under way and the sentence says why. Where the copy failed, nothing in the worktree or the index changed. A copy made before the failure goes again only where the worktree and the index still hold everything it holds, and otherwise it stays and the sentence names it. A daemon with no run folder can make no copy, so it takes back only a merge with nothing written | cases on git alone, one per cause |
| A7 A usage limit ended the pass | Given A1 where a limit that names its reset ended the session, then the merge is taken back at once and the chain rests on the limit, as after any pass a limit ended. The pass's stage names the copy, also after the chain's own sentence was written again while it rests. A later read of the watch hands the merge over once the limit lets the chain go on | the daemon case of `apps/desktop/test/daemon-merge-pass-left.test.ts` that holds the stop today, changed |
| A8 The daemon ended during the pass | Given A1 and a daemon that ended before the pass did, when the next daemon starts the chain again, then it takes the merge back, the stage the end cut names the copy, and the chain goes on. What a person wrote in the merge between the two daemons stands in the copy too | a daemon case |
| A9 The merge itself fails | Given a merge git could make alone and a hook that edited a merged file and then refused the commit, then the merge is taken back, the chain stops with the hook's words, and the hook's edit stands in the copy the sentence names. Where a take-back fails here, the sentence says so, and never says that the merge was taken back | cases of `mergeBase` in `apps/desktop/test/take-base.test.ts` |
| A10 A person's start | Given a take-back that failed, when the person presses a start, then H3 refuses it and the merge stands as it is | the daemon case that stands, with the lock as what left the merge |
| A11 The work item goes | Given a copy, when the work item is deleted, then the copies of the work item go. An archive keeps them, and so does a removal of its repository from Owlery, which removes nothing on disk unless the person chooses to delete the work items too (`docs/product.md`). Where git reads nothing in the repository's folder, a delete leaves the copies, as it leaves an archive's store | a case of the module, and one of the wiring |
| A12 The daemon ends between two steps | Given a daemon that ended while it copied, then the merge still stands under way, no folder H1 names holds half a copy, and the next start copies and takes back. Where it ended after the copy and before the take-back, the next start makes a second copy, and the first stays | a case on git alone |

## User flow

The work changes no flow a user follows: no press is added, moved or removed.

## What the daemon could do beyond the issue

- **Keep what git drops without refusing.** In scope, as A3 and A4: the same act loses it.
- **Hand the copy to the next merge pass**, so a resolution a limit cut is gone on with and not made again. A crafter's commands read no file of the run folder, so it needs a way in. No open issue holds it, and it adds a capability, so it goes to `backlog: ideas`.
- **Show in the view that a merge stands under way.** #1729 is near it: it names the runs such a merge drops.
- **Raise a notification where a merge pass made no merge.** #1721 holds it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A copy is the folder `taken-back/<work item id>/<n>/` of the daemon's run folder, `<n>` the first number from 1 that no folder there has. `files/` in it holds each file of the written text at its path from the worktree's top, a link as a link and a file with its mode. `staged/` holds each staged text that differs from its file, at the same path. Only the person's user can read the folder. It appears under its name once it is whole. Nothing edits it, and only A11, and A6's failed take-back, remove it | the person; phase 2 |
| H2 | The clause after `Owlery took it back`: ` and keeps for the person a copy of what was written in it, at <paths>, in <folder>`. `<paths>` are the paths of `files/` and `staged/`, each once, written as the sentence writes the paths in conflict, and `<folder>` is the copy's whole path in backticks. Where the take-back failed and its copy stayed, the clause follows git's words. It stands in the sentence the pass's stage failed with. Where that stage was stored as failed before the take-back, by a usage limit, by the daemon's end or by any other end of its session, a person's stop among them, the clause is written after its failure, following `; Owlery took back its merge of <base>`, and every reader of that failure takes the stage as it did without the clause: a stage the daemon's end cut is still read as cut, and its files as a draft. Where a start takes a merge back with a copy and the chain's newest stage is no failed fix pass, that start is refused with the sentence, and the next one goes on. Where a limit holds the pass before its stage is listed and a copy was made, the chain stops with the sentence that names the copy, and does not rest. The daemon's log alone names the copy where the daemon closes or the work item leaves during the take-back itself, and nothing names it where the daemon ends between the copy and the sentence | the person, in the work item's view; `apps/desktop/src/daemon/chain-restart.ts` and `apps/desktop/src/daemon/chain-start-refusal.ts` |
| H3 | ``A merge of <base> that Owlery began stands under way in the worktree, so nothing starts. Finish it with a commit, or take it back with `git merge --abort`, and the chain can start again. The abort drops what the merge's files hold now, so first copy what you want to keep. Where git refuses to take it back over a file, run `git add` on each file it names first.`` The sentence for a chain that rests on the usage limit stays as it is | the person, at a press and on the pull request |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 머지가 아직 진행 중이면 그 머지를 되돌리고 체인은 멈춥니다. git이 되돌리지 못하면 머지는 그대로 남고, 멈춘 체인의 문장이 git의 말을 전합니다.
  to: 머지가 아직 진행 중이면, "Owlery는 자신이 시작한 base의 머지를"로 시작하는 규칙대로 그 머지를 되돌리고 체인은 멈춥니다. 되돌리지 못하면 머지는 진행 중인 채로 남고, 멈춘 체인의 문장이 까닭을 전합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 스테이지한 뒤에 다시 고친 파일처럼 worktree에 있는 것 때문에 git이 머지를 되돌리기를 거절하거나 head가 머지 전의 head를 더는 품지 않으면, 체인은 쉬는 대신 멈추고 그렇게 말합니다. 한도가 다시 채워져도 둘 다 달라지지 않기 때문입니다. 다른 git이 잡은 잠금처럼 다른 까닭으로 되돌리지 못했으면 체인은 쉬고, 쉰 뒤의 시작이 되돌리기를 다시 해 봅니다.
  to: head가 머지 전의 head를 더는 품지 않으면, 체인은 쉬는 대신 멈추고 그렇게 말합니다. 한도가 다시 채워져도 그것은 달라지지 않기 때문입니다. 다른 git이 잡은 잠금 같은 까닭으로 머지를 되돌리지 못했으면 체인은 쉬고, 쉰 뒤의 시작이 되돌리기를 다시 해 봅니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: git이 되돌리지 못하면 그 시작은 git의 말과 함께 거절됩니다.
  to: 되돌리지 못하면 그 시작은 까닭과 함께 거절됩니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **Owlery는 자신이 시작한 base의 머지를 crafter나 hook이나 사람이 그 안에 무엇을 썼든 되돌리고, 되돌리면서 사라질 글은 먼저 사본으로 남깁니다.** `git merge --abort`는 스테이지한 뒤에 다시 고친 파일이나 git이 스스로 머지한 파일을 고친 것이 있으면 거절하고, 거절하지 않을 때는 스테이지한 해결과 충돌한 경로에 쓴 것을 말없이 버립니다. 그래서 데몬은 되돌리기 전에, 되돌리면 바뀔 파일 가운데 git의 머지가 써 둔 것과 다른 파일을 하나하나 실행 폴더의 `taken-back/<작업 id>/` 아래에 그대로 복사하고, 디스크에는 더 없는 스테이지된 내용도 복사합니다. 사본을 남기지 못하면 아무것도 되돌리지 않습니다. 사본을 남겼으면 패스의 실패를 말하는 문장이 그 경로와 폴더를 밝힙니다. 머지가 건드리지 않았고 스테이지되지 않은 파일은 worktree에 그대로 남습니다. 저장소에 두는 stash나 ref를 쓰지 않은 까닭은 보관과 같습니다([「상태는 세 곳에 둡니다」](#상태는-세-곳에-둡니다)). 작업을 지우면 사본도 함께 지우고, 보관하면 남깁니다. 사람이 시작한 머지는 되돌리지 않습니다.
    check: apps/desktop/test/merge-take-back.test.ts apps/desktop/test/merge-pass-stages.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/daemon-merge-pass-left.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where a merge is still under way, it takes the merge back and the chain stops. Where git does not take it back, the merge stays as it is, and the sentence of a chain that stops gives git's words.
  to: Where a merge is still under way, it takes the merge back, as the rule that opens "Owlery takes back a merge of the base it began" states, and the chain stops. Where the take-back fails, the merge stays under way, and the sentence of a chain that stops says why.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where git refuses to take the merge back over what the worktree holds, such as a file edited after it was staged, or the head no longer holds the head before the merge, the chain stops and says so in place of the rest, since no reset of the limit changes either. Where the take-back failed for another reason, such as a lock another git held, the chain rests, and its start after the rest tries the take-back again.
  to: Where the head no longer holds the head before the merge, the chain stops and says so in place of the rest, since no reset of the limit changes that. Where the take-back failed, as on a lock another git held, the chain rests, and its start after the rest tries the take-back again.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where git does not take it back, the start is refused with git's words.
  to: Where the take-back fails, the start is refused, with why.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Owlery takes back a merge of the base it began whatever the crafter, a hook or a person wrote in it, and first keeps a copy of the text the take-back drops.** `git merge --abort` refuses over a file edited after it was staged and over an edit of a file git merged by itself, and where it does not refuse, it drops a staged resolution and what was written at a path in conflict without a word. So before the take-back the daemon copies each file that the take-back would change and that differs from what git's merge wrote, as it stands, into `taken-back/<work item id>/` of its run folder, with each staged text the disk no longer holds. Where the copy cannot be made, nothing is taken back. Where one was made, the sentence of the pass's failure names its paths and its folder. A file the merge did not touch and nobody staged stays in the worktree. A stash or a ref in the repository is not used, for the reasons an archive uses none ([*State lives in three places*](#state-lives-in-three-places)). The copies go with a deleted work item, and an archive keeps them. A merge a person started is never taken back.
    check: apps/desktop/test/merge-take-back.test.ts apps/desktop/test/merge-pass-stages.test.ts apps/desktop/test/take-base.test.ts apps/desktop/test/daemon-merge-pass-left.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The mark that git refused the take-back over what the worktree holds, and the reading of git's words that gives it | `apps/desktop/src/daemon/merge-pass-stages.ts#MergeJudgment`, the field `refused` of the case `under way` | A take-back is no longer refused over a file's content, and one that fails is tried again after the rest, whatever made it fail |
| The stop, in place of the rest, on such a refusal | `apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass` | A7. The stop on a rewritten branch stays |
| The bare calls of `git merge --abort` | `apps/desktop/src/daemon/merge-pass-stages.ts#afterMergePass`, `apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass`, `apps/desktop/src/daemon/take-base.ts#mergeBase`, `apps/desktop/src/daemon/take-base.ts#takeBackHanded` | `apps/desktop/src/daemon/merge-take-back.ts` |
| The assertions that git refuses the take-back over five states | `apps/desktop/test/merge-pass-stages.test.ts`, the case "tells a take-back git refused over what the worktree holds from one that failed otherwise" | the cases of A2 hold each state as taken back with its copy; the lock, the file written again with its own content and the deleted file stay asserted |
| The two cases that the chain stops at once with git's words after a limit | `apps/desktop/test/daemon-merge-pass-left.test.ts`, the case "stops the chain at once with git's words" | A7's daemon case, on the same two states |
| The set-up that leaves a merge standing by an edit after staging | `apps/desktop/test/daemon-merge-pass-left.test.ts`, the case "keeps what the person resolved and staged in a merge git refused to take back" | the case stays, with a lock and a limit that names no reset as what leaves the merge (A10) |

Framed 2026-12-24 by framer, before the build.
