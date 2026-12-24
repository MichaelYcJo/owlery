# Design: a commit two branches share no longer lapses a cleared inspection

The tree as read at `7d720c259`, whose code is that of `5d64f8d7f`.

A branch and its base can share more than one newest commit: neither holds the other, and git calls each a merge base. It happens where another work item's branch holds a commit of this branch, and reaches the base by a merge commit or a fast-forward, while this branch had merged the base before that. The daemon and the pull request check each ask git for one such commit and get one of them. What only the other one holds then reads as a change of the base or of the branch.

In this frame the *shared commits* are all of those commits, and the *shared state* is git's own merge of them (H1).

## Scope

In:

1. A module that reads the shared state of two names for the daemon, `apps/desktop/src/daemon/shared-state.ts`, by H1.
2. A module that reads it for the check, `pr-check/lib/shared_state.py`, by H1.
3. The reading of a lapse takes the shared state in both places where it takes one shared commit: for the cleared commit and for the head. In the daemon this is `apps/desktop/src/daemon/commit-reads.ts`, whose same reading also gives the gate the paths a merge left without the base's content. In the check it is `pr-check/skills/code-review/scripts/chain_check.py`.
4. The reading of a check's name that a merge of the base brought in `Test runner`, and of the workflow files the branch changed, takes the shared state too: `apps/desktop/src/daemon/chain/standing.ts` and `apps/desktop/src/daemon/test-runner-changes.ts`. It lapses an inspection by the same single commit.
5. The daemon's walks of the branch's own commits leave out the commits the base holds, as the check's walks do, in place of the commits one shared commit holds. The places are the rounds' walk in `apps/desktop/src/daemon/chain/standing.ts`, the gate's in `apps/desktop/src/daemon/gate-checks.ts`, the inspection prompt's list of commits no round read in `apps/desktop/src/daemon/stage-records.ts`, and a verifying round's changes in `apps/desktop/src/daemon/build-stages.ts`. Where the base names no commit, they leave out nothing, as before.
6. `pr-check/README.md` says what the inspection's arm compares with where there is more than one shared commit.

Out:

- A base that takes squash merges alone. The other branch's commit does not enter it, so the squash commit is a change of the base, and a path it moved is read as one.
- The other readers of one shared commit: round 1's diff, the config changes the inspection's prompt names, where a build's phases start, and the check's list of the paths a pull request changes. None of them is read to lapse an inspection. The report names them for an issue.
- Which paths lapse an inspection. The conditions on the paths stay as they are, and what they are compared with changes. A history they miss stands in #1948: the branch reverted the common commit before its inspection, and the base gained that commit after it.
- The reading of a merge's resolution, which reads the merge commit alone.

## User scenarios & acceptance *(mandatory)*

In each row, two work item branches hold one commit, the first one reaches the base with that commit in it, and the second one is cleared. "Both readers" are the daemon and the pull request check.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the other branch merges after this one took the base | Given the second branch merged the base after its cleared commit and before the first one merged, when both readers read its head, then the inspection is cleared in both | a case in `apps/desktop/test/pr-check-shared-commits.test.ts`, for a merge commit and for a fast-forward |
| S2 the head takes the other branch's merge | Given the cleared commit already held a merge of the base, and the branch changes the file the common commit wrote, when git merges the base that now holds the first branch into it, then the inspection is cleared in both readers | a case in the same file |
| S3 the order the two shared commits were made in | Given the common commit is newer than the base's commit, or older, then S1 and S2 give the same answers, and neither order owes a review round | S1 and S2 run in both orders |
| S4 Owlery merges the second work item | Given two delegated work items as in S1, on a base that moved again, when the daemon reads the second one's pull request, then it merges the base into that branch, the inspection stays cleared, and the pull request is merged | a daemon case on the world of `apps/desktop/test/bring-up-world.ts` |
| L1 the base changed the file, and the merge keeps the branch's side | Given two shared commits, when the base changes a file after the cleared commit and a merge with `-s ours` leaves that out, then both readers say the inspection lapsed at that file | a case in both orders |
| L2 a hunk dropped in a hand-resolved merge | Given two shared commits, when the base adds a hunk to a file the branch also changed, and the merge commit writes the file without that hunk, then both readers say it lapsed at that file | a case in both orders |
| L3 the base takes back a line it had shared | Given two shared commits, one of which holds a line the other lacks, when the base removes the line and the head's merge keeps it, then both readers say it lapsed at that file. Today one of the two orders reads it as cleared (`frame/grounding.md` F4) | a case in both orders, for a line of the common commit and for a line of the base's own commit |
| L4 the branch's own commit after the verdict | Given two shared commits, when a commit of the branch changes a file after the cleared commit, then both readers say it lapsed at that file | a case |
| L5 the resolution takes the inspected change back, or removes the branch's file | Given two shared commits, when a merge commit does either, then both readers say it lapsed at that file | a case for each |
| L6 the shared commits conflict with each other | Given a file at which git's merge of the shared commits conflicts, when the base resolved it otherwise and the head's merge keeps its own side, then both readers say it lapsed at that file | a case |
| L7 a check's name came with the merge | Given two shared commits and a branch that changed a workflow, when a merge after the cleared commit brings a name in `Test runner`, then the daemon says it lapsed. Where the cleared commit already held the merge that brought the name, that name does not lapse it | a case for each, in both orders |
| N1 more than two shared commits | Given a branch that holds a commit of two other branches, both merged by a merge commit, then S2 and L1 hold | a case |
| N2 git cannot merge the shared commits | Given a git whose `merge-tree --write-tree` fails, as one older than 2.38, and two shared commits, then each path at which the cleared commit and the head differ lapses the inspection, the closing records aside, as where the two share no commit today. Where the cleared commit and the head share different commits with the base, each path a merge may have left without the base's content lapses it too, so a merge with `-s ours` does not stand | a case with a git that refuses the command |
| N3 one shared commit | Given a branch and a base with one shared commit, then the answers are those of today, except that the daemon reads no merge under an attributes file of the person's or the machine's (amended 2026-12-24, by round 1) | the cases that stand in `apps/desktop/test/commit-reads.test.ts` and `apps/desktop/test/pr-check-gate.test.ts`, unchanged |

At a file where the shared commits conflict, the shared state holds git's conflict marks, or one side whole where the file is binary or one side deleted it. So both readers take each path git names in conflict as one the base moved, whatever git wrote there. A merge that dropped nothing there can still lapse the inspection, as it does today (`frame/grounding.md` F5). The frame keeps that side of the error: it costs a new inspection.

## User flow

The work changes no flow a user follows. The inspection's place and the merge say what they say today, at heads where they said otherwise.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The shared state of two names.** The shared commits are what `git merge-base --all <one> <other>` prints. With none, or where git names no commit, there is no shared state. With one, it is that commit. With more, taken in the order of their ids, it is the result of `git merge-tree --write-tree` of the first two, then of that result and the next, each result standing as a commit whose parents are the two it merged, so git finds their own shared commits. A run that exits 1, which is a conflict, gives the tree git wrote and the paths git names in conflict. A run that exits otherwise gives no shared state. Where there is no shared state, or it conflicts at `agentory/config.json`, the daemon reads the name in `Test runner` at the base itself. The daemon runs the merge with no global and no system configuration of git and no attributes file of the person's or the machine's, as it reads a merge's resolution. The reading writes objects, and no ref, no index and no file of a worktree | the daemon and the check, which have to give one answer; phase 2's cases |

## Rule changes

- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 기기에서 돌든 기준이 밝힌 검사에서 돌든 그렇습니다.
  to: 기기에서 돌든 기준이 밝힌 검사에서 돌든 그렇습니다. 브랜치와 베이스가 함께 가진 가장 새 커밋이 둘 이상이고 그 가운데 어느 것도 다른 것을 담지 않을 때가 있습니다. 이 브랜치가 베이스를 머지한 뒤에, 이 브랜치의 커밋을 가진 다른 작업의 브랜치가 머지 커밋으로 베이스에 들어간 때가 그렇습니다. 그때 두 독자는 그 커밋들을 git이 스스로 머지한 결과, 곧 `git merge-tree --write-tree`가 쓴 것을 둘이 갈라진 커밋으로 삼습니다. 그 커밋들이 서로 충돌하는 경로에는 git의 충돌 표시가 담기고, 바이너리 파일이나 한쪽이 지운 파일에는 한쪽의 내용이 그대로 담깁니다. head가 베이스와 함께 가진 커밋이 합격한 커밋의 것과 다르면, 두 독자는 그런 경로를 베이스의 내용이 바뀐 경로로 읽으므로, 거기서 아무것도 빠뜨리지 않은 머지도 검수의 효력을 잃게 할 수 있습니다. 2.38보다 오래된 git처럼 그 머지를 만들지 못하면 둘이 함께 가진 커밋이 없을 때처럼 읽어서, 마감 기록이 아니면서 head와 합격한 커밋이 다른 경로마다 검수가 효력을 잃습니다. 그때는 작업의 디렉터리 밖에서, head와 head가 베이스와 함께 가진 커밋 사이에서도 다르고 head가 함께 가진 커밋과 합격한 커밋이 함께 가진 커밋 사이에서도 다른 경로에서도 효력을 잃습니다. 두 커밋이 베이스와 같은 커밋들을 함께 가졌으면 그렇지 않습니다.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: apps/desktop/test/merge-resolution.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain.test.ts
  to: apps/desktop/test/merge-resolution.test.ts apps/desktop/test/shared-state.test.ts apps/desktop/test/pr-check-shared-commits.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 브랜치가 아직 머지하지 않은 이름은 검수의 효력을 잃게 하지 않고, 그런 경로를 바꾸지 않는 브랜치에 온 이름도 그렇습니다.
  to: 둘 가운데 하나가 기준과 함께 가진 커밋이 둘 이상이면, 그 커밋들을 git이 머지한 결과에서 키를 읽습니다([Owlery가 읽는 세 상태](#owlery가-읽는-세-상태)). git이 그 머지를 만들지 못하거나 머지가 `config.json`에서 충돌하면, head의 이름은 기준 자체에서 읽고 합격한 커밋은 아무 이름도 없는 것으로 읽으므로, 머지가 가져오지 않은 이름도 검수의 효력을 잃게 할 수 있습니다. head와 합격한 커밋이 기준과 같은 커밋들을 함께 가졌으면 가져온 이름은 없습니다. 기준 자체에서 읽는 그 한 경우를 빼면, 브랜치가 아직 머지하지 않은 이름은 검수의 효력을 잃게 하지 않고, 그런 경로를 바꾸지 않는 브랜치에 온 이름도 그렇습니다.
- change
  file: docs/aicd.ko.md
  section: 데이터로서의 워크플로
  from: 같은 두 커밋 사이에서 `Test runner`가 바뀌었으면 기준이 검사를 밝혔든 아니든 두 값과 함께 밝힙니다.
  to: 검수한 커밋과, 그 커밋이 그 기준과 마지막으로 공유한 것 사이에서 `Test runner`가 바뀌었으면 기준이 검사를 밝혔든 아니든 두 값과 함께 밝힙니다.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: The commits of the base that a merge brought are not walked, since the base's own rounds read them, and neither is the content git's own merge of them gave, which the broad gate reads at the merged head, on the machine or in the check the base names.
  to: The commits of the base that a merge brought are not walked, since the base's own rounds read them, and neither is the content git's own merge of them gave, which the broad gate reads at the merged head, on the machine or in the check the base names. A branch and its base can share more than one newest commit, none of which holds another, as where another work item's branch that held a commit of this one reached the base by a merge commit after this branch had merged the base. Both readers then take git's own merge of those commits, which `git merge-tree --write-tree` writes, as the commit the two forked at. At a path where those commits conflict, that merge holds git's conflict marks, or one side whole for a binary file or a file one side deleted. Where the head shares other commits with the base than the cleared commit does, both readers read such a path as one whose content on the base moved, so a merge that dropped nothing there can lapse the inspection. Where git cannot make the merge, as one older than 2.38 cannot, they read as where the two share no commit: the inspection lapses at each path but a closing record at which the head and the cleared commit differ. It then also lapses at each path outside the work item's directory that differs between the head and a commit the head shares with the base, and between a commit the head shares and one the cleared commit shares, unless the two share the same commits.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: apps/desktop/test/merge-resolution.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain.test.ts
  to: apps/desktop/test/merge-resolution.test.ts apps/desktop/test/shared-state.test.ts apps/desktop/test/pr-check-shared-commits.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: A name the branch has not merged lapses nothing, and neither does a name brought to a branch that changes no such path.
  to: Where one of the two shares more than one commit with the base, the key is read at git's merge of them ([The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them)). Where git cannot make that merge, or it conflicts at `config.json`, the head's name is read at the base itself, and the cleared commit is read as standing on none, so a name no merge brought can lapse the inspection. Where the head and the cleared commit share the same commits with the base, no name is brought. That one reading at the base itself aside, a name the branch has not merged lapses nothing, and neither does a name brought to a branch that changes no such path.
- change
  file: docs/aicd.md
  section: A workflow as data
  from: It names a change of `Test runner` between the same two commits with both values too, whether or not the base names a check.
  to: It names a change of `Test runner` between the inspected commit and what it last shared with that base with both values too, whether or not the base names a check.

## Removes

- nothing
  why: the work changes what two readings compare with, and takes no unit, rule or case out of the tree.

## What the daemon could do beyond the issue

- **Read the shared state once for a stage and hand it to every reader of the stage.** #1653 holds the same for the shared commit, in its third part.
- **Give the prompts the shared state too.** Round 1's diff and the config changes the inspection's prompt names can show the base's work as the branch's where there is more than one shared commit. No open issue was found that holds it, and the report gives its text.

Amended 2026-12-24 by the orchestrator after phase 1 (`trail/phases/phase-1.md` *Departures from the frame, for the framer and the round*): N2, the paragraph under the scenarios, H1 and *Scope* *Out*.

Amended 2026-12-24 by the orchestrator after phase 2 (`trail/phases/phase-2.md`): F6 of `frame/grounding.md`, on which commits of the base owed a round.

Amended 2026-12-24 by the orchestrator, by rounds 1 and 2: N3 and H1 on attributes files.

Framed 2026-12-24 by framer, before the build.
