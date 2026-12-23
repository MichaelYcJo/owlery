# Design: a work item whose checks never come gives its base's turn on

The tree as read at `86f40ff06`.

Owlery brings one work item of a base up to date at a time, and that work item holds the base's turn. #1894 freed the turn of a holder whose merge Owlery can no longer judge. Four states are left in which the holder keeps it with no end: its pull request conflicts with the base and lists no check, it lists no check for another reason, a check never ends, and `gh pr view` fails for that pull request alone (`frame/grounding.md` F1).

## Scope

In:

1. **A pull request that conflicts with its base and lacks the check its merge needs has the merge of the base handed over** (S1 to S3). GitHub starts no `pull_request` workflow for such a pull request, so the conflict is what keeps the check away, and the merge of the base ends it. The judgment stands in `apps/desktop/src/daemon/chain/pull-request.ts`: where GitHub says the pull request conflicts and the one hold among the checks is that the check named in `Test runner`, or the check `inspection`, is not listed, the judgment goes on to the conditions after the checks and to the base's tip. A head that lacks the tip is then handed to the bring-up as today. No merge of the pull request is owed on this path, whatever the reads after it give.
2. **Two reads in a row that show no check, or that GitHub does not answer, end the turn** (S4 to S7), by the rule H1. The rule stands with the turn's other ends in `apps/desktop/src/daemon/base-bring-up.ts`, and its memory with the turns in `apps/desktop/src/daemon/daemon-bring-up.ts`.
3. **A check that has not ended for six hours ends the turn** (S8, S9), by the rule H2, in the same two files. The length is an option of the daemon beside the watch's own waits, so that a case can shorten it.
4. **The pull request that was passed over says so** (S10, S11). The sentence follows what `held` already carries, so no field, message or part of the window is added.
5. **The reads tell the turn what H1 and H2 judge**, in `apps/desktop/src/daemon/daemon-pull-request.ts`. That file stands at 989 lines of the 1,000 it may hold, so it gains the calls alone, and the judgments, the memory and the sentence stand in the two files of item 2.
6. **The comments that state the old fact**: those of the four files above on what frees a turn, on what a failed call of `gh` tells it and on what `mergeOwed` answers, and the one in `apps/desktop/src/shared/protocol-github.ts` that says no merge reads what GitHub says of the merge.
7. **Cases** for S1 to S11, and the stand-in `turnGh` of `apps/desktop/test/bring-up-world.ts`, which gains a pull request with no check and one in conflict. The daemon cases of S4 to S11 stand in `apps/desktop/test/daemon-stage-turn.test.ts`, and that of S1 in `apps/desktop/test/daemon-merge-pass.test.ts`.
8. **Both editions of the architecture document**, by `## Rule changes`.

Out:

1. **A pull request in conflict whose checks still run.** Those checks end, or H2 ends the turn, and the hand-over follows the passed checks as today.
2. **A shorter bound worked out from how long a repository's checks usually take.** #1741 holds that reading.
3. **Starting the missing checks again**, as by a rerun or an empty commit. It would push to a person's branch or spend their hosted minutes for a cause Owlery did not read.
4. **The window shows a hold twice where a named `Test runner` check is what is missing or running.** It leaves out a hold that says the same as the refused "Merge" beneath it, and a hold with the sentence of item 4 after it no longer says the same. Both sentences are true, and the change would be in the window alone.

## User scenarios & acceptance *(mandatory)*

In S4 to S11 two cleared work items of one base wait for Owlery's merge, the first holds the base's turn with its chain at rest, and the second waits behind it with its own checks passed.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 In conflict, no check | Given a cleared work item on the route that takes review rounds, whose open pull request GitHub calls conflicting and lists no check for, when the watch reads it, then its chain starts, the crafter is handed the merge of the base, and the merged head is pushed | a daemon case in `apps/desktop/test/daemon-merge-pass.test.ts` |
| S2 In conflict, the needed check missing among others | Given the same with another check listed and passed, and the check `inspection` or the check named in `Test runner` not listed, when the merge is judged, then it goes on to the base's tip as in S1. A check that failed, still runs, or judged nothing holds the merge as today | cases of `apps/desktop/test/pull-request-owed.test.ts` |
| S3 GitHub's word is out of date | Given GitHub still calls the pull request conflicting and its head holds the base's tip, when the merge is judged, then nothing is merged and the hold is the missing check's sentence | a case of `apps/desktop/test/pull-request-owed.test.ts` |
| S4 No check, no conflict | Given GitHub lists no check and no unended workflow run for the first's head, when H1 holds, then the turn is freed and the second is brought up at its next read that finds the turn free | a daemon case in `apps/desktop/test/daemon-stage-turn.test.ts` |
| S5 A run that has listed no check yet | Given GitHub lists no check for the first and a workflow run of its head that has not ended, when the watch reads it twice, then the turn stays, and H2 bounds it | a daemon case there |
| S6 GitHub fails for the first alone | Given `gh pr view` fails for the first and answers for the second, when H1 holds, then the turn is freed and the second is brought up at its next read that finds the turn free | a daemon case there |
| S7 GitHub fails for both, or once | Given `gh pr view` fails for both work items, or fails once for the first and then answers with checks that run, when the watch reads them, then the turn stays | a daemon case there for each |
| S8 A check that never ends | Given a check of the first's head has not ended at reads that lie as far apart as H2 says, when the later one ends, then the turn is freed | a daemon case there, with the length shortened by the option |
| S9 A long check that ends | Given a check that still runs inside H2's length, or a new head inside it, when the watch reads the first, then the turn stays, and a new head starts the length again | cases of `apps/desktop/test/base-bring-up.test.ts` or `apps/desktop/test/daemon-bring-up.test.ts` |
| S10 What the person sees | Given the turn was freed by H1 or H2, when the first's view is open, then under its checks stands its hold and after it one sentence that names the base, says the turn went on to the other work items that wait, and gives why: no check listed, a check not ended in six hours, or GitHub not answering for this pull request. It also says that Owlery goes on reading the pull request | asserted on the stored `held` in the cases of S4, S6 and S8, once at a second read too |
| S11 The first comes back | Given the turn was freed by H1 or H2, when a read of the first finds its checks passed or failed, or its pull request stage takes a turn again, then the sentence is gone, and the merge is judged as for any work item that holds no turn | a daemon case there |
| S12 The daemon starts again | Given the daemon ended after S4, S6 or S8, when another starts, then no turn is held and the sentence is gone, since both were kept in memory | the case of a daemon that starts again, which stands |

## User flow

The work changes no flow a user follows: no press is added, moved or removed, and one sentence stands in a place that already holds such sentences.

## What the daemon could do beyond the issue

- **Hand the merge over at the conflict**, where the issue would accept a freed turn alone. It is in scope as item 1, because a freed turn leaves the pull request itself with no check and no way on.
- **Bound the wait by how long this repository's checks took before.** #1741 holds the reading of those times.
- **Name the check that still runs, and tell one that waits for a runner from one that runs.** #1482 and #1264 hold them.
- **Name the check that GitHub counts as missing.** #1655 holds it.
- **Warn of a conflict before a work item is cleared.** #1710 holds it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The turn is freed at a read of the holder's open pull request that gives nothing to wait for, where the read of the holder before it gave nothing either, and between the two another work item asked for the same turn at a read or a stage of its own that GitHub had answered. A read gives nothing to wait for where the call that reads the pull request fails or its answer does not read, or where it lists no check and GitHub lists no workflow run of the head that has not ended. Where the list of runs cannot be read, the read counts as one whose checks still run. Any other read of the holder starts the count again. | the person, through `docs/architecture.md`, and the proofer |
| H2 | The turn is freed at a read that finds the holder's checks still running, or a workflow run of its head not ended while no check is listed, six hours or more after the first read in the row that found so at the same head, by the machine's clock. | the same |
| H3 | `held` of the stored pull request stays one text: the hold the last answered read gave, where it gave one, then one space and the sentence of S10, once. | the window, and an earlier build, which reads any text there |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: GitHub runs no check again when a base moves, so each merge into a base leaves every other pull request into it without the tip. The read of the watch that finds the merge owed on every other condition
  to: GitHub runs no check again when a base moves, so each merge into a base leaves every other pull request into it without the tip. GitHub also starts no workflow of the event `pull_request` for a pull request in conflict with its base. So where GitHub says a pull request conflicts, and the one hold among its checks is that the check named in `Test runner` or the check `inspection` is not listed, the read goes on to the base's tip as if that check had passed, and merges no pull request on that path. The read of the watch that finds the merge owed on every other condition
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: or it is archived or deleted. A read that a failed call to GitHub ends before it has judged the merge keeps the turn, since it says nothing of whether Owlery can still merge the work item.
  to: or it is archived or deleted. The turn also ends where the holder's checks do not come. Two reads of the holder in a row end it where each found no check and no workflow run that has not ended, or got no answer from GitHub, and where between them GitHub answered another work item that asked for the turn. One such read keeps the turn, since a check is listed some seconds after a push and a failed call may be the network's. Checks that a read finds still running six hours after the first read that found them so at the same head end it too. Six hours is the longest GitHub lets a job run on a runner it hosts, and no fact GitHub gives tells a longer check from one that never ends. A turn that ends too early costs a gate's run and a hosted run, since the merge itself still asks GitHub whether the head holds the base's tip. The pull request that was passed over says so after its hold.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: base가 움직여도 GitHub은 검사를 다시 돌리지 않으므로, base로 머지가 하나 들어갈 때마다 그 base로 가는 다른 PR은 모두 끝 커밋을 품지 않게 됩니다. 다른 조건으로는 머지할 차례인 PR을 읽은 감시는,
  to: base가 움직여도 GitHub은 검사를 다시 돌리지 않으므로, base로 머지가 하나 들어갈 때마다 그 base로 가는 다른 PR은 모두 끝 커밋을 품지 않게 됩니다. GitHub은 base와 충돌한 PR에는 `pull_request` 이벤트의 워크플로도 시작하지 않습니다. 그래서 GitHub이 PR이 충돌한다고 말하고, 검사 가운데 머지를 막는 것이 `Test runner`가 밝힌 검사나 `inspection` 검사가 목록에 없다는 것뿐이면, 감시는 그 검사가 통과한 것처럼 base의 끝 커밋을 확인하는 데까지 나아가고, 이 경로에서는 PR을 머지하지 않습니다. 다른 조건으로는 머지할 차례인 PR을 읽은 감시는,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 작업이 보관되거나 삭제될 때까지입니다. 머지를 판단하기 전에 GitHub 호출이 실패해 끝난 읽기는, Owlery가 그 작업을 아직 머지할 수 있는지를 알려 주지 못하므로 차례를 그대로 둡니다.
  to: 그 작업이 보관되거나 삭제될 때까지입니다. 앞선 작업의 검사가 오지 않을 때도 차례가 끝납니다. 앞선 작업을 잇달아 두 번 읽었는데 두 번 다 검사도 끝나지 않은 워크플로 실행도 없거나 GitHub이 답하지 않았고, 그 사이에 차례를 물은 다른 작업에는 GitHub이 답했다면 차례가 끝납니다. 한 번만 그랬다면 차례를 그대로 둡니다. 검사는 push하고 몇 초 뒤에 목록에 오르고, 실패한 호출은 네트워크 탓일 수 있기 때문입니다. 같은 head에서 검사가 돌고 있음을 처음 읽은 때부터 여섯 시간이 지난 읽기에서도 검사가 끝나지 않았으면 차례가 끝납니다. 여섯 시간은 GitHub이 자기가 제공하는 runner에서 작업 하나를 돌려 주는 가장 긴 시간이고, 그보다 긴 검사와 끝나지 않는 검사를 가르는 사실은 GitHub이 주지 않습니다. 머지 자체는 여전히 head가 base의 끝 커밋을 품는지를 GitHub에 묻으므로, 차례가 너무 일찍 끝나면 전체 검사 한 번과 GitHub의 실행 한 번이 더 듭니다. 차례를 넘긴 PR은 머지를 막은 까닭 뒤에 그 사실을 적습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The part of #1894's S5 case that keeps the turn through several failed reads of the holder while the other's reads are answered | `apps/desktop/test/daemon-stage-turn.test.ts`, the case that opens "is kept at a read of the holder's pull request that GitHub does not answer" | S6 states the opposite for a second failed read. The case keeps the first failed read, which S7 states, and S6's case holds what follows |
| The sentence that no merge reads what GitHub says of the merge | `apps/desktop/src/shared/protocol-github.ts#MergeState` | it is rewritten in place, since item 1 reads it |

Framed 2026-12-24 by framer, before the build.
