# Design: a branch's merged pull request is looked for before another opens

The tree as read at `6a7826d68`.

## Scope

In:

1. **The list before `gh pr create`.** Where the sending of `apps/desktop/src/daemon/pull-request-send.ts` is about to open a pull request, it asks GitHub for the merged pull requests of the branch's name, after the read of the stored pull request that #1892 put there. The chain's pull request stage and a person's press share that sending, so both ask. It asks whether the work item stores no pull request or a closed one, since a person can open and merge another beside a closed one (S1, S2, S5).
2. **What tells the branch's merged work from another's.** A listed pull request is the branch's own merged work where all of these hold, and otherwise it is passed over:
   - It is this repository's, and not a fork's (S4).
   - It merged after the work item was made. A work item made on a branch whose earlier part merged by a squash or a rebase starts from before that part, so the two marks below would take the earlier part for its own (S3).
   - It holds a commit that the head to be sent holds too and that the commit the work item starts from does not hold. A pull request that merged from an earlier branch of the same name holds none (S3).
   - The head to be sent does not hold its merge commit. A branch that holds it goes on from the merge, as the next part of a work merged in parts does, whether it was cut from the base after the merge, took the base in, or was joined to the first part's branch as #1824 describes (S3).
3. **What follows where one is found.** The pull request is read by its address and stored with the work item as merged, through the store that #1892's reads use, and no pull request opens. The commit pushed is stored as the empty string, as the look stores a pull request that Owlery sent nothing to (S1, S2).
4. **The names asked for.** The list is asked for the branch the push goes to. Where the local branch's upstream names another branch by the rule of `apps/desktop/src/daemon/push-name.ts`, which the sending reads before its push, the list is asked for that one too (S6). Where the two names differ, the push writes the upstream only right before the pull request is created or tied, so the retry of a stage that failed after its push still reads the other name. The look for a pull request that a person opened takes both names too, the upstream's first, and the body of the pull request it follows is rewritten by the name that pull request stands on (amended 2026-12-24, by round 1).
5. **A module of its own**, `apps/desktop/src/daemon/merged-of-branch.ts`, for one subject: which merged pull request of a branch's name is the branch's own merged work. It holds the list, its reading and the test of *Scope* item 2. `apps/desktop/src/daemon/merged-meanwhile.ts` calls it and stores what it found.
6. **Statements of the tree that the work changes:** the comments on the read before the create in `apps/desktop/src/daemon/merged-meanwhile.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/daemon-open-pull-request.ts`, and on the name of a push in `apps/desktop/src/daemon/push-name.ts`.
7. **Cases.** The stage and the press on a running daemon stand in a new file, `apps/desktop/test/chain-merged-by-hand.test.ts`, and the test of *Scope* item 2 on real git in a new file, `apps/desktop/test/merged-of-branch.test.ts`. The stand-in for `gh` of `apps/desktop/test/chain-run.ts` answers the list of merged pull requests apart from the list of open ones. The cases that count each call of `gh` of a sending that opens a pull request count one more (`grounding.md` G8).
8. **Both editions of the architecture document**, by `## Rule changes`.

Out:

1. **An earlier stop.** The chain still runs its round, its gate and its inspector after such a merge, and stops at its last stage. The issue asks for the stage. A list at each turn would cost a call before every stage of every chain that has no pull request yet, which is nearly each first run.
2. **A push that recreates the branch.** Where GitHub deleted the branch at the merge, the stage's push makes it again before the list is asked, as #1892 leaves it for a stored pull request (its S7). The branch then holds the chain's records and no pull request.
3. **A person's fork.** A pull request opened from a fork is passed over, by the rule the look and the sending go by.
4. **#1893**, a newer open pull request of a merged work item's branch, and **#1824**, the check's refusal of a second part. Neither is changed here.

## What #1892 leaves to reuse

The place right before `gh pr create`, which both callers reach, and its refusal there; the store of a merge a read found, with the lists sent; the daemon's own refusal of each later start on merged work; and the absence of "Retry pull request" once the merge is stored. What it lacks is an address: it asks nothing where the work item stores none.

## What the daemon could do beyond the issue

- Say in the work item's view that a pull request of its branch merged between two looks, before a chain or a press meets it. The look lists open pull requests alone, so such a work item shows none. No open issue holds it. The text is in this frame's report. Not taken.
- Find a pull request whose head is the branch's tip under a name the clone does not know. #1551 holds it for an open one.
- Follow a newer pull request of a merged work item's branch, or offer a new work item for it. #1893 holds it.

## User scenarios & acceptance *(mandatory)*

In each row the work item's `routing.md` sends the work to a pull request, and "by hand" means by a person on GitHub or with `gh`, unseen by the daemon.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. Opened and merged by hand during a run | Given a chain that runs on a work item with no stored pull request, when a person pushes the branch, opens a pull request and merges it during a round, then the pull request stage calls no `gh pr create`. The stage is `failed` and the chain `stopped`, with a sentence that names the merged pull request's number and says that Owlery opens no other. The work item stores that pull request as merged, with its merge commit. "Retry pull request" is not offered, and the next start is refused as on any merged work. | `chain-merged-by-hand.test.ts`, the push and the merge made from the round's own answer, for a work item that stores none and for one that stores a closed one |
| S2. A person's press | Given the same merge and a cleared head, when the person presses "Open pull request", then none opens, the answer names the merged one, and it is stored as merged. | `chain-merged-by-hand.test.ts` |
| S3. The next part of a work merged in parts | Given a merged pull request of the same branch name, when the stage sends a branch cut from the base after that merge, a branch that took the base in after it, a branch joined to the first part's head and its merge as in #1824, or a branch that holds neither the pull request's commits nor its merge, or a new work item made on the first part's branch after it merged, then the stage opens the work item's own pull request. It does so after a squash merge, a merge commit and a rebase merge. | `merged-of-branch.test.ts` on real git for each of these branches after each of the three merges, and for a pull request whose only commits in the branch are ones the work's start holds; `chain-merged-by-hand.test.ts` for a stage that opens one |
| S4. A stranger's fork | Given a merged pull request of the branch's name from another repository's fork, when the stage is about to open one, then it opens the work item's own and stores nothing of the fork's. | `merged-of-branch.test.ts`, with a fork's pull request that holds a commit of the branch |
| S5. The list or the read fails | Given a stage about to open a pull request, when the list of merged ones fails or gives an answer Owlery does not read, or the read of the one found fails, then `gh pr create` is not called, the stage fails with that reason, what the work item stores is as it was, and "Retry pull request" is offered. | `chain-merged-by-hand.test.ts` |
| S6. Pushed under another name | Given a branch whose upstream names another branch by the rule of `push-name.ts`, when the pull request opened from that branch merged by hand, then the chain ends as in S1. | `chain-merged-by-hand.test.ts` or `pull-request-send-head.test.ts` |
| S7. A commit the clone does not hold | Given a listed pull request that holds commits or a merge commit the clone lacks, as after "Update branch" on GitHub, when the test asks git for them, then each such commit reads as one the branch does not hold, and the other commits of the pull request decide. | `merged-of-branch.test.ts` |
| S8. The work item changed while GitHub was asked | Given a list or a read under way before a create, when the daemon closes, then nothing is stored and no pull request opens. When the work item is archived or deleted before the read of the merge that was found ends, that merge is stored nowhere, and no pull request opens. | `chain-merged-by-hand.test.ts` for the close; a call of the module for the others |
| S9. The calls to GitHub | Given a sending that opens a pull request, when it runs, then it makes one more call of `gh` than before, and two more where S6's other name stands. Where it finds a merged one, the read of it stands in place of the create. A sending that updates an open pull request, a turn of the chain and the watch make no further call. | the cases of `chain-pull-request.test.ts` that list every call |
| S10. Builds of different ages | Given a store or a window of an earlier build, when it reads what S1 stored, then it reads a merged pull request and a stopped chain in the fields it knows. | no field is added |

## User flow

The work changes no flow a user follows: each press stays where it is, and the chain's stopped line and the press's answer say why, in the places that say it today.

## Data & interfaces

The work has no handover. It adds no message, no field and no file, and no later phase stands on it.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 PR이 머지되었거나 읽지 못하면 새 PR을 열지 않습니다.
  to: 그 PR이 머지되었거나 읽지 못하면 새 PR을 열지 않습니다. 저장된 PR이 있든 없든 그다음에는 `gh pr list`로 그 브랜치 이름의 머지된 PR을 찾고, upstream이 다른 브랜치를 가리켰으면 그 이름의 머지된 PR도 찾습니다. 데몬이 PR을 찾지 않는 사이에 사람이 PR을 열고 머지할 수 있기 때문입니다. 이 저장소의 PR이고, 브랜치의 head에는 있고 작업이 시작한 커밋에는 없는 커밋이 들어 있으며, 그 머지 커밋이 head에 없으면 그 브랜치의 작업이 머지된 것으로 봅니다. 그때는 새 PR을 열지 않고 그 PR을 머지된 것으로 저장합니다. 머지 커밋이 들어 있는 브랜치는 나누어 머지하는 작업의 다음 부분처럼 그 머지에서 이어 가는 것이므로 자기 PR을 엽니다. 목록을 읽지 못하거나 거기서 찾은 PR을 읽지 못하면 새 PR을 열지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
  to: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts apps/desktop/test/chain-merged-by-hand.test.ts apps/desktop/test/merged-of-branch.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the stage, or a person's press in the work item's view, would open a pull request while the work item stores one, it reads the stored one again right before, and opens none where that one merged or the read fails.
  to: Where the stage, or a person's press in the work item's view, would open a pull request while the work item stores one, it reads the stored one again right before, and opens none where that one merged or the read fails. Whether or not the work item stores one, it then lists the merged pull requests of the branch's name with `gh pr list`, and those of the branch its upstream named where that is another, since a person can open one and merge it while the daemon looks for none. It takes one for the branch's own merged work where the pull request is this repository's, holds a commit that the branch's head holds and the commit the work item starts from does not, and has no merge commit that the head holds. It then opens none, and stores that one as merged. A branch that holds the merge commit goes on from the merge, as the next part of a work merged in parts does, and opens its own. Where the list or the read of the one found fails, it opens none.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
  to: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts apps/desktop/test/chain-merged-by-hand.test.ts apps/desktop/test/merged-of-branch.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The assertion that the read before a create asks GitHub nothing where the work item stores no pull request | `apps/desktop/test/chain-merged-meanwhile.test.ts`, the case that opens "stop a chain whose stored pull request another act of the daemon stored as merged" | The case stays, and holds that a turn asks nothing there. What the read before the create asks is S9's |
| The assertions that a sending that opens a pull request makes a list, a create and a view and no further call | `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/chain-pull-request-fork.test.ts`, `apps/desktop/test/daemon-open-pull-request.test.ts` and each other file of `grounding.md` G8 that lists those calls | Each case stays, and lists the one call more (S9) |

Amended 2026-12-24 by the orchestrator, by phase 1 (`trail/phases/phase-1.md`): *Scope* item 4 on when the upstream is written, and the words of `## Rule changes`.

Amended 2026-12-24 by the orchestrator, by round 1 (`trail/rounds/round-1.md`): the mark of *Scope* item 2 on when the pull request merged, and S3.

Framed 2026-12-24 by framer, before the build.
