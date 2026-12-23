# Design: a chain reads its pull request before each stage

The tree as read at `e5d831c61`.

## Scope

In:

1. **The chain's read.** Each turn of the daemon's chain reads the pull request the work item stores, open or closed, from GitHub before it does anything else in the work item, the commit of a person's change of the route among it. The first turn is the one after a start. A stage that starts later in a turn, as a ruling, a crafter's pass or a second run of a check, has a read of its own right before it, where every session of the chain and every run of a check starts. The read at the top of a turn serves that turn's first stage, so no stage asks twice (S1 to S6, S10). The checks of the work item that open a turn are taken after GitHub answered, so an archive, a delete or a close of the daemon during the read counts.
2. **The read before `gh pr create`.** The sending that the pull request stage and a person's press share, `apps/desktop/src/daemon/pull-request-send.ts`, reads the stored pull request once more where it is about to open another one, after its push and its list, and opens none where that one merged (S7 to S9).
3. **A module of its own**, `apps/desktop/src/daemon/merged-meanwhile.ts`, for one subject: whether the pull request a work item stores has merged on GitHub, and what is said of it. It holds which stored pull requests are read, the read, what a failed read gives and the sentences. The chain's run, the sending, the stage and the press each keep a call to it.
4. **The store of the merge.** A merge that either read finds is stored through the one store the stage, the look and the press use, `storeRead` in `apps/desktop/src/daemon/daemon-pull-request.ts`, with the commit last sent as it stood.
5. **Statements of the tree that the work changes:** the comments on the chain's run in `apps/desktop/src/daemon/daemon-chain-run.ts`, on the pull request stage in `apps/desktop/src/daemon/daemon-pull-request.ts`, on the sending in `apps/desktop/src/daemon/pull-request-send.ts`, on the press in `apps/desktop/src/daemon/daemon-open-pull-request.ts`, on who follows a pull request while a chain runs in `apps/desktop/src/daemon/pull-request-watch.ts`, and on the chain's state `stopped` in `apps/desktop/src/shared/protocol-chain.ts`.
6. **Cases** in a new file, `apps/desktop/test/chain-merged-meanwhile.test.ts`, and the existing cases that count the calls of `gh` of a chain whose work item stores a pull request.
7. **Both editions of the architecture document**, by `## Rule changes`.

Out:

1. **#1510, which the tree already holds.** The stage takes a stranger's fork pull request neither to edit nor to store since pull request #1575, first released in `v0.10.4`, by the rule the look and the watch's rewrite go by. Nothing is left to build, so this pull request is #1892's alone, and the orchestrator closes the issue with a comment that names #1575 (`grounding.md` G2, G3).
2. **#1509.** It is closed, and its fix stands in `apps/desktop/src/daemon/push-name.ts`. This work changes no push and no name a push goes to, so the two do not meet.
3. **Ending a stage under way at the merge.** The issue asks for a stop at the next stage. A stage that runs when the merge comes, or that the chain has listed and that waits for its turn on the machine, runs to its end.
4. **A pull request the daemon never stored**, one a person opened by hand while the chain ran and merged before it ended. The daemon has no address to read, and the way to find one is a search by branch name, which a work merged in parts (#1824) and #1893 have a say in. The report of this frame holds it as the text of an issue.
5. **A pane's chain.** Its session opens its pull request itself, and the watch reads the work item's pull request while a pane works.
6. **A pull request closed on GitHub without a merge.** The chain goes on as it does today, and its stage opens another one.

## What the daemon could do beyond the issue

- End the stage under way as soon as the pull request merges, so no session spends on a merged branch. No open issue holds it. It needs a read on a timer beside the running stage and a rule for what a cut fix pass leaves. Not taken.
- Say in the work item's view that the branch holds commits the merge did not take, and offer a new work item for them. #1893 holds the offer for a merged work item's branch, and the commits belong in it. Not taken.
- Find a pull request that was opened and merged by hand during one run (*Scope*, Out 4). Not taken.

## User scenarios & acceptance *(mandatory)*

In each row the work item's `routing.md` sends the work to a pull request, and "the merge" is one made on GitHub that the daemon has not read.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The merge comes while a stage runs | Given a chain whose work item stores an open pull request, when it merges during a round, then that round ends and is recorded, no later stage starts, nothing is pushed and `gh pr create` is not called. The chain is `stopped`, its sentence names the pull request's number and says that it merged and that no step of the route is left, and the work item stores the pull request as merged with its merge commit. | `chain-merged-meanwhile.test.ts`, the merge set from the round's own answer |
| S2. A start comes after the merge | Given a rested chain and the merge, when a person's press or anything else starts the chain, then the pull request is read before any stage: no session starts, no commit is made, a person's change of the route that waits for its commit included, and the chain ends as in S1. | `chain-merged-meanwhile.test.ts` |
| S3. The pull request has not merged | Given a stored pull request that GitHub gives as open or closed, when the chain runs, then its stages are the ones it runs today, and the read alone changes nothing the work item stores. | `chain-merged-meanwhile.test.ts` for closed; `chain-pull-request.test.ts` for open |
| S4. A closed one was reopened and merged | Given a stored pull request that reads closed and has merged on GitHub since, when the chain runs, then it ends as in S1. | `chain-merged-meanwhile.test.ts` |
| S5. Nothing to read | Given a work item that stores no pull request, when its chain runs, then this work adds no call of `gh`. | the cases of `chain-pull-request.test.ts` that list every call of a first run |
| S6. The chain's read fails | Given no `gh`, no network, a call past its time limit or an answer Owlery does not read, when a turn reads, then the log says why, nothing is stored, the chain goes on with the stage it owes, and the next turn reads again. | `chain-merged-meanwhile.test.ts` |
| S7. The merge comes between the turn's read and the create | Given a pull request stage whose turn read an open pull request, when it merges before the stage would open one, then `gh pr create` is not called, the stage is `failed` and the chain `stopped` with a sentence that names the merged pull request, which is stored as merged. The head may have been pushed by then. "Retry pull request" is not offered. | `chain-merged-meanwhile.test.ts` |
| S8. The read before the create fails | Given a stage about to open a pull request beside a stored one, when the read of the stored one fails, then `gh pr create` is not called, and the stage fails with that reason. The stored pull request is as it was, and "Retry pull request" is offered. | `chain-merged-meanwhile.test.ts` |
| S9. A person's press of "Open pull request" | Given a stored pull request that reads closed and has merged on GitHub since, when the person presses, then no pull request opens, the answer names the merged one, and it is stored as merged. A read that fails refuses the press with its reason. | `chain-merged-meanwhile.test.ts` or `daemon-open-pull-request.test.ts` |
| S10. The merge is stored already | Given a chain that runs while another act of the daemon, such as the close of a release, stores its pull request as merged, when the next turn opens, then the chain ends as in S1 with no call of `gh`. | `chain-merged-meanwhile.test.ts` or a call of the module |
| S11. The work item changed while GitHub was asked | Given a turn's read under way, when the daemon closes, then the call is ended and nothing is stored. When the work item is archived, deleted, or stores another pull request meanwhile, the answer is stored nowhere, and the turn decides from what stands. | `chain-merged-meanwhile.test.ts` for the close; a call of the module for the other two |
| S12. Builds of different ages | Given a store or a window of an earlier build, when it reads a chain this work stopped, then it reads a stopped chain and a merged pull request in the fields it knows. | no field is added; `repositories.test.ts` as it stands |

## User flow

The work changes no flow a user follows: every press stays where it is, and a chain a merge ended says so where a stopped chain says why.

## Data & interfaces

The work has no handover. It adds no message, no field and no file, and no later phase stands on it.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 작업의 PR이 머지되었으면 경로에 남은 단계가 없으므로, 무엇이 시작을 요청하든 데몬은 그 작업에서 체인을 시작하지 않습니다.
  to: 작업의 PR이 머지되었으면 경로에 남은 단계가 없으므로, 무엇이 시작을 요청하든 데몬은 그 작업에서 체인을 시작하지 않습니다. 체인이 도는 동안에는 감시가 그 작업의 PR을 읽지 않으므로, 체인이 단계마다 그 앞에서, 시작한 뒤 첫 단계 앞에서도, 작업에 저장된 PR을 GitHub에서 다시 읽습니다. PR이 머지되었으면 머지를 저장하고, 단계를 더 돌리지 않고 까닭을 말하며 멈춥니다. 그 읽기 전에 체인이 목록에 올려 컴퓨터에서 차례를 기다리던 단계는 그대로 돕니다. 저장된 PR이 없으면 읽지 않고, 읽지 못하면 로그에 남기고 단계를 이어 갑니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/daemon-pull-request-retry.test.ts
  to: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/daemon-pull-request-retry.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 이 단계는 그런 PR의 본문을 고치지도 저장하지도 않고, 브랜치에 작업의 열린 PR이 없으면 그 곁에 작업의 PR을 새로 엽니다.
  to: 이 단계는 그런 PR의 본문을 고치지도 저장하지도 않고, 브랜치에 작업의 열린 PR이 없으면 그 곁에 작업의 PR을 새로 엽니다. 이 단계와 작업 화면의 누름은 작업에 저장된 PR이 있는데 새 PR을 열게 되면, 열기 직전에 저장된 PR을 다시 읽습니다. 그 PR이 머지되었거나 읽지 못하면 새 PR을 열지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
  to: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR 단계, 감시, 누름이 `gh pr view`로 PR을 읽을 때마다 GitHub의 `mergeable`과 `mergeStateStatus`도 읽어 PR과 함께 저장하고, 창은 그것을 단추 옆에서 말하며 어떤 머지도 그것을 읽지 않습니다.
  to: PR 단계, 감시, 누름은 `gh pr view`로 읽어 저장하는 PR마다 GitHub의 `mergeable`과 `mergeStateStatus`도 읽어 PR과 함께 저장하고, 창은 그것을 단추 옆에서 말하며 어떤 머지도 그것을 읽지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon starts no chain on a work item whose pull request merged, whatever asks for the start, since that leaves no step of its route to run.
  to: The daemon starts no chain on a work item whose pull request merged, whatever asks for the start, since that leaves no step of its route to run. The watch reads no pull request of a work item whose chain runs, so the chain reads the one the work item stores from GitHub again before each stage, the first after a start among them. Where it merged, the chain stores the merge, runs no further stage and stops with a sentence that says so. A stage that the chain listed before that read, and that waits for its turn on the machine, still runs. It reads nothing where the work item stores none, and where the read fails, the log says so and the chain goes on.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/daemon-pull-request-retry.test.ts
  to: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/chain-start-refusal.test.ts apps/desktop/test/chain-restart.test.ts apps/desktop/test/chain-turn.test.ts apps/desktop/test/daemon-pull-request-retry.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The stage neither edits nor stores such a pull request, and where no open pull request of the work item's stands on the branch, it opens the work item's own beside it.
  to: The stage neither edits nor stores such a pull request, and where no open pull request of the work item's stands on the branch, it opens the work item's own beside it. Where the stage, or a person's press in the work item's view, would open a pull request while the work item stores one, it reads the stored one again right before, and opens none where that one merged or the read fails.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
  to: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pull-request-fork.test.ts apps/desktop/test/chain-merged-meanwhile.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/unplaced-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-release-left-out.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Each read of a pull request with `gh pr view`, by the pull request stage, the watch and the press, also reads GitHub's `mergeable` and `mergeStateStatus` and stores them with the pull request, which the window says beside the button and no merge reads.
  to: Each read of a pull request with `gh pr view` that the pull request stage, the watch or the press stores also reads GitHub's `mergeable` and `mergeStateStatus` and stores them with the pull request, which the window says beside the button and no merge reads.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The assertion that a second start of a cleared chain, whose pull request already carries the head, makes no call of `gh` | `apps/desktop/test/chain-pull-request.test.ts`, the case that opens "runs no stage and calls no gh where the stored pull request was pushed at the branch's head" | The case stays, and holds that the one call is the read of the stored pull request and that no stage runs |
| The assertion that a chain that rests at a later head with no inspection makes no call of `gh` after the first run's | `apps/desktop/test/chain-pull-request.test.ts`, the case that opens "pushes nothing more and calls gh no more where a branch cleared once" | The case stays, and holds that every later call is a read of the stored pull request, with no push, list, create or edit |

Framed 2026-12-24 by framer, before the build.
