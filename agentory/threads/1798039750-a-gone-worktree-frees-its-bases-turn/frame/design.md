# Design: a work item whose worktree is gone frees its base's turn

The tree as read at `e5d831c61`.

Owlery brings one work item of a base up to date at a time, and that work item holds the base's turn. A read of the holder's pull request tells the turn what it found, and that report frees the turn. The read stops before the report where it cannot reach the records the merge is judged from. A gone worktree is one such place, and there are three more (`frame/grounding.md` F2). In each of them the next work item of the base waits with no end.

## Scope

In:

1. **Every read of an open pull request that reaches the judgment of its merge reports to the turn, also where it cannot make that judgment** (S1 to S4). A read that cannot judge the merge reports that Owlery makes no merge there, so a turn the work item holds is free from that read on. The change stands in the watch's merge read in `apps/desktop/src/daemon/daemon-pull-request.ts`.
2. **The comments that say when a read reports, and what frees a turn**, in `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/base-bring-up.ts` and `apps/desktop/src/daemon/daemon-bring-up.ts`.
3. **Cases** for S1 to S5. Those of S1 to S4 stand beside the A12 cases of `apps/desktop/test/daemon-bring-up.test.ts`.
4. **Both editions of the architecture document**, by `## Rule changes`.

Out:

1. **A holder whose checks never end, or whose pull request GitHub lists no check for.** The read judges the merge there and reports it, and the turn is kept on purpose while checks run (#1081). What is missing is a rule for checks that never come, which is another cause (`frame/grounding.md` F3). The framer's report holds it as the text of an issue.
2. **A holder whose pull request GitHub does not answer for** (S5). Such a read found nothing of the work item. A call of `gh` that fails for one pull request usually fails for all of them, so a turn freed there would be lost at each break of the network. The same issue's text names it.
3. **What the pull request says where the branch or the records are not found.** It carries no sentence today, and Owlery merges nothing. The framer's report holds it as the text of an issue.
4. **The reads of GitHub that still run when the merge read throws.** #1829 holds it.

## User scenarios & acceptance *(mandatory)*

In each row two cleared work items of one base wait for Owlery's merge, the first holds the base's turn, its chain has ended, and the second waits behind it. *Freed* means that the second is brought up at that turn of the watch or at its own next read.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The folder is gone | Given the folder of the first's worktree is gone, when the watch reads the first's pull request, then the turn is freed. The first's pull request still says that its folder is gone and that the merge on GitHub is the person's, and Owlery does not merge it | a daemon case beside the A12 cases of `apps/desktop/test/daemon-bring-up.test.ts`, which asserts both |
| S2 The branch is gone | Given the first's branch was deleted, or renamed by git outside Owlery, when the watch reads the first's pull request, then the turn is freed | a daemon case there |
| S3 The records are not found | Given the first's worktree holds no one directory of records that names its branch, when the watch reads the first's pull request, then the turn is freed | a daemon case there |
| S4 The judgment throws | Given an error ends the read while it judges the first's merge, as where the clone no longer has the remote of the first's base and has several others, none named `origin`, when the watch reads the first's pull request, then the turn is freed, and the daemon's log says why the merge was not read, as today | a daemon case there |
| S5 GitHub does not answer | Given `gh pr view` fails for the first's pull request, when the watch reads both, then the first keeps the turn and the second waits behind it, as today | a daemon case, which waits for the first's failure and for the second's read after it |
| S6 The checks still run | Given the first's checks still run and its records are found, when the watch reads both, then the first keeps the turn, as today | the cases of `apps/desktop/test/daemon-stage-turn.test.ts` that stand |
| S7 The holder comes back | Given the turn was freed by S1 to S4, when the first's folder, branch or records stand again, then the first takes no turn back by that alone. It takes one as any work item does, where none holds it | the rule of taking a turn does not change, and its cases stand |

## User flow

The work changes no flow a user follows: no press is added, moved or removed.

## What the daemon could do beyond the issue

- **Free the turn wherever a read cannot judge the merge**, and not only at a gone folder. It is in scope, as S2 to S4.
- **Tell a holder whose checks never come from one whose checks run.** The daemon already reads from GitHub whether the pull request conflicts with its base, in which case GitHub should start no workflow for it. The search of the open issues found none that holds it (*Scope*, Out 1).
- **Say for how long the work item ahead has held the turn.** The daemon knows when each turn was taken, and the waiting pull request's sentence names the holder alone. No open issue holds it. It adds a capability, so it is not taken.
- **Give the turn by the order that leaves the fewest merges to resolve.** #1689 holds it.

## Data & interfaces

The work has no handover: it has one phase, and it changes no message, no stored field and no sentence a person reads.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 앞선 작업의 PR이 머지되거나 닫힐 때, 그 체인이 멈출 때, 그 검수가 더는 합격으로 읽히지 않을 때, 그 head의 검사가 실패할 때, 그 검사가 통과했는데도 읽기가 머지하지 않을 때, 그 머지가 계정의 사용 한도를 기다린다는 것을 읽기가 알아냈을 때, 그 작업이 보관될 때까지입니다.
  to: 앞선 작업의 PR이 머지되거나 닫힐 때, 그 체인이 멈출 때, 그 검수가 더는 합격으로 읽히지 않을 때, 그 head의 검사가 실패할 때, 그 검사가 통과했는데도 읽기가 머지하지 않을 때, 그 머지가 계정의 사용 한도를 기다린다는 것을 읽기가 알아냈을 때, 열린 PR을 읽다가 그 작업의 worktree 폴더나 브랜치가 없거나 기록 디렉터리를 하나로 정할 수 없음을 알아냈을 때, 그 읽기가 저장소를 읽으며 머지를 판단하다가 오류로 끝났을 때, 브랜치 head의 `routing.md`나 사람의 선택이 PR의 base로 가는 머지를 더는 Owlery에 맡기지 않을 때, 그 작업이 보관되거나 삭제될 때까지입니다. 머지를 판단하기 전에 GitHub 호출이 실패해 끝난 읽기는, Owlery가 그 작업을 아직 머지할 수 있는지를 알려 주지 못하므로 차례를 그대로 둡니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The others wait with a sentence that names the work item ahead of them, until its pull request has merged or closed, its chain stops, its inspection no longer reads cleared, a check of its head fails, a read finds its checks passed and does not merge it, a read finds that its merge waits for its account's usage limit, or it is archived.
  to: The others wait with a sentence that names the work item ahead of them, until its pull request has merged or closed, its chain stops, its inspection no longer reads cleared, a check of its head fails, a read finds its checks passed and does not merge it, a read finds that its merge waits for its account's usage limit, a read of its open pull request finds the folder of its worktree gone, its branch gone or no one directory of its records, or ends in an error while it judges the merge from the clone, the routing at its branch's head or the person's choice no longer gives Owlery its merge into the pull request's base, or it is archived or deleted. A read that a failed call to GitHub ends before it has judged the merge keeps the turn, since it says nothing of whether Owlery can still merge the work item.

## Removes

- nothing
  why: the work adds a report to returns that made none, and no unit, case or rule goes.

Framed 2026-12-24 by framer, before the build.
