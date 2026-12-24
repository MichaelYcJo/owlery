# Design: a work item merged in parts keeps its rounds

The tree as read at `c81c330f1`.

## Scope

In:

1. The pull request check reads a close of an earlier part as standing by the round record the base already holds, as H1 states (S1 to S9). The reading is a subject of its own and stands in `pr-check/lib/merged_rounds.py`; `pr-check/skills/code-review/scripts/chain_check.py` loads it as it loads its other readers.
2. Owlery's daemon and its chain command read the same records by the same rule, so the step they owe on a later part is the one the check asks for (S10 to S12). The reading stands in `apps/desktop/src/daemon/merged-rounds.ts`, and H2 states what the standing takes from it.
3. The documents say how a work item merged in parts keeps its earlier closes, and what a session does whose installed plugin still asks for the earlier commits on the branch (S13): the items of *Rule changes*, `pr-check/README.md` and the two texts of the role bundle R1 names.

Out:

- **A join of the earlier branch's commits, made by Owlery.** `frame/grounding.md` *Alternatives dropped* gives why. A join a session makes stays accepted (S4).
- **The checks of the installed plugin.** Its own copy refuses a later part in the same words, and its repository is another. `docs/roadmap.md` *Releases and the tracker* has such a defect filed in both repositories, so the orchestrator files the plugin's issue.
- **The gate and the inspection of the earlier part.** Neither holds on a later part, and that is right: the later part is another tree, so each runs again on its head, as the check, the daemon and `scripts/gate-course.mjs` already have it.
- **The count of finding chains.** `apps/desktop/src/daemon/chain/finding-chains.ts` reads record numbers and no commit, so it refuses nothing. A finding reopened in a later part is the same finding, and goes on counting.
- **The ceiling of rounds**, which counts an earlier part's rounds too. It refuses no later part, and *What the daemon could do beyond the issue* names it.

## User scenarios & acceptance *(mandatory)*

In each row, a *later part* is a branch cut from the base after an earlier part of the same work item merged, with the earlier part's records in the same directory and the new branch named in `routing.md`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a squash | Given an earlier part merged by a squash, whose records close findings `fixed`, when the check judges the later part with rounds, a gate run and an inspection of its own, then it refuses nothing | a case of `apps/desktop/test/pr-check-merged-parts.test.ts`, and the run on #1794's second part in phase 1's *Verified by* |
| S2 the commits are gone | Given S1 in a clone that does not hold the earlier branch's commits, as GitHub's runner is once that branch is deleted, then the answer is the same | a case of the same file |
| S3 a rebase merge | Given S1 with the earlier part merged by a rebase, then the answer is the same | a case of the same file |
| S4 the commits are on the branch | Given a later part whose head holds the earlier commits, by a merge commit into the base or by a session's join, then the check judges as before this work, and a `fixed` commit is still held to its finding's places | a case of the same file, and the cases that stand |
| S5 a close edited after the merge | Given a later part that changes the commit or the places of a close the base holds, or closes there a finding the base holds open or closed another way, by a commit the branch does not hold, then the check refuses that close in the words it uses today | a case of the same file, for each |
| S6 a base that does not hold it | Given a base rewritten to a commit without the earlier part, or a record the base never held, then the check refuses each such close as today; so it does where the base's tip holds the record and the branch has not taken that commit | a case of the same file, for a record at the tip alone |
| S7 a record that does not read | Given a round record the shared commit holds and the reader refuses, or one at which the shared commits conflict, then it holds no close for a later part | a case of the same file |
| S8 a later part with no round | Given a later part whose own commits change code and are not small by count, and no round of its own, then the check says that a verifying round is owed, with the count | a case of the same file |
| S9 a small later part | Given S8 with commits small by count, or commits that touch the work item's records alone, then the check asks for what it asks on one branch after its last round: the `confirms:` lines in the first case, no round in the second | a case of the same file |
| S10 the daemon's step | Given the later parts of S1, S2, S8 and S9, when the daemon or the chain command reads the step owed, then the step is the one the check asks for, and no stop names a commit the repository does not hold | cases of `apps/desktop/test/merged-rounds.test.ts` |
| S11 what the round reads | Given a base that gained other work between the earlier part's last round and the later part's branch, when a round of the later part is prompted, then its paths and its diff hold the later part's own changes and none of that other work | a case of the same file |
| S12 a target the base does not hold | Given a last round record whose target names no commit of the repository and that the shared commit does not hold with that target, then the daemon stops with the sentence it uses today | the case that stands in `apps/desktop/test/chain-standing.test.ts` |
| S13 the documents | Given a session that meets a later part, when it reads `docs/`, then it finds that earlier closes stand, and the join for a plugin whose check still asks for the commits | the reading in phase 2's *Verified by* |

A connected repository's workflow fetches the check of the version it pins, so an older pin refuses a later part until the workflow is moved. No record changes its form, so an older build reads every record this work leaves.

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The shared commit** is the state the branch's head last shared with the base, as `pr-check/lib/shared_state.py` and `apps/desktop/src/daemon/shared-state.ts` read it, and never the base's tip. **A held close** is a `fixed` close whose commit the head does not hold, where the shared commit holds a record at the same path that reads whole and closes the finding of that number `fixed` by the same commit, with the same `location:` paths of the finding and its close. A held close needs no commit on the branch, and no reading of what its commit changed: it is a fix of the records alone where every one of those paths lies in the work item's directory. **A held last round** is the newest round record, where the head does not hold its target and the record at the shared commit reads whole and names the same target. The commits after it are then the branch's own commits the base does not hold, and every rule on the commits after the last round reads those. What the head holds is read as before. | phase 2, whose reading in the daemon gives the same answers; the pull request check of a connected repository |
| H2 | For a held last round the standing gives, in place of the record's target, the commit `git merge-base` names for the head and the base, and where it names several the one that holds the earlier part's record, as the commit the changes, the merges, the count, the line comments, the failures and the closing memo are read from, and as the first commit of a verifying round's `fixes <a>..<b>`. For any other last round it is the record's target. | the steps, the prompts and the inspection of the daemon and of the chain command; the check, which reads the round's `target:` line |

## Rule changes

- add
  file: docs/aicd.md
  section: The inspection and its check
  to: **A work item merged in parts keeps its rounds: a later part's branch needs no commit of a fix that the base already holds as closed.** A squash or a rebase leaves the commits an earlier part's round records name on that part's branch alone. So where the head does not hold the commit of a `fixed` close, the check and Owlery's chain read the close as standing where the commit the branch last shared with its base holds the same round record with that finding closed by the same commit at the same places, since the pull request that brought the record there was judged on it. Any other `fixed` commit has to stand on the branch. The changes of the later part are its own commits that the base does not hold, and they owe what commits after a last round owe on one branch: a verifying round, or, where they are small, the inspector's confirmation of the last round's fixes. The later part goes on with the numbers of the rounds and takes a gate and an inspection of its own.
    check: apps/desktop/test/pr-check-merged-parts.test.ts apps/desktop/test/merged-rounds.test.ts
- add
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  to: **여러 부분으로 나눠 머지한 작업은 앞서 한 리뷰 회차를 그대로 잇습니다. 베이스에 이미 닫힌 것으로 들어간 수정은, 뒷부분의 브랜치에 그 커밋이 없어도 됩니다.** 스쿼시나 리베이스로 머지하면 앞부분의 회차 기록이 가리키는 커밋은 앞부분의 브랜치에만 남습니다. 그래서 `fixed`로 닫은 커밋이 head에 없을 때, 검사와 Owlery의 체인은 브랜치가 베이스와 마지막으로 공유한 커밋을 봅니다. 거기에 있는 같은 회차 기록이 그 발견을 같은 커밋과 같은 위치로 닫았으면 그 닫음을 인정합니다. 그 기록을 베이스에 넣은 PR이 이미 그 닫음으로 검사를 받았기 때문입니다. 그 밖의 `fixed` 커밋은 브랜치에 있어야 합니다. 뒷부분의 변경은 베이스에 없는 그 브랜치 자신의 커밋이고, 한 브랜치에서 마지막 회차 뒤에 온 커밋과 같은 것을 요구받습니다. 회차를 한 번 더 돌거나, 작은 변경이면 검수자가 마지막 회차의 수정을 확인합니다. 뒷부분은 회차 번호를 이어서 쓰고, 게이트와 검수는 따로 받습니다.
    check: apps/desktop/test/pr-check-merged-parts.test.ts apps/desktop/test/merged-rounds.test.ts
- add
  file: docs/roadmap.md
  section: Releases and the tracker
  to: - **Where one work item merges in more than one pull request, each later branch is cut from the integration branch after the earlier one merged, and keeps the work item's directory, with the new branch named in `routing.md`.** Its earlier rounds stand as [The inspection and its check](aicd.md#the-inspection-and-its-check) says, so Owlery's check needs nothing more. A session under a release of the AgenticSeal plugin whose own check refuses the later branch, because it does not hold the commits the earlier rounds name, joins those commits once: `git commit-tree '<squash>^{tree}' -p <squash> -p <the earlier branch's head> -m "<subject>"` prints a commit that changes no file, and the session merges that commit into the later branch. Owlery's check accepts a branch with the join and one without it.
- add
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  to: - **작업 하나를 PR 여러 개로 머지할 때, 뒷부분의 브랜치는 앞부분이 머지된 뒤의 통합 브랜치에서 자릅니다. 작업의 디렉터리는 그대로 쓰고 `routing.md`에 새 브랜치 이름을 적습니다.** 앞서 한 회차는 [검수와 그 검사](aicd.ko.md#검수와-그-검사)에 적힌 대로 인정되므로, Owlery의 검사에는 더 할 일이 없습니다. AgenticSeal 플러그인의 검사는 릴리스에 따라, 앞 회차가 가리키는 커밋이 없다며 뒷부분의 브랜치를 거절할 수 있습니다. 그때 세션은 그 커밋들을 한 번 이어 붙입니다. `git commit-tree '<squash>^{tree}' -p <squash> -p <the earlier branch's head> -m "<subject>"`가 파일을 하나도 바꾸지 않는 커밋을 만들고, 세션은 그 커밋을 뒷부분의 브랜치에 머지합니다. Owlery의 검사는 이어 붙인 브랜치도, 그러지 않은 브랜치도 받아들입니다.

## Statements of a rewritten fact

### R1 where the commit of a `fixed` close has to stand

*Scope* item 1.

```
git grep -n -E 'HEAD does not descend from|HEAD descends from|`fixed` commit is on the branch|a commit on this branch|squash orphans' -- pr-check docs apps/desktop/role-bundle apps/desktop/src CLAUDE.md README.md README.ko.md
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/docs/forms/the-round-record.md` *The round record* "A squash orphans the commit after the merge, and the" | rewritten |
| `apps/desktop/role-bundle/skills/core/SKILL.md` *The first value: efficient development through the AICD process* "No review without a build" | rewritten |
| `pr-check/skills/code-review/scripts/chain_check.py` "finding has a close block; a `fixed` commit is on the branch" | rewritten |
| `pr-check/skills/code-review/scripts/chain_check.py` "its heading; a `fixed` whose commit HEAD does not descend from; a" | rewritten |
| `pr-check/skills/code-review/scripts/chain_check.py` "close block; a `fixed` naming a commit HEAD does not descend from, or" | rewritten |
| `pr-check/skills/code-review/scripts/chain_check.py` "HEAD does not descend from `{commit}`: a `{FIXED}` names a commit on this branch" | stands, since it is printed only for a close the base does not hold either |
| `pr-check/skills/code-review/scripts/chain_check.py` "names, which HEAD does not descend from", the sentence `follows_reason` gives for `off` | stands, since it is printed only for a target that is no held last round |
| `pr-check/skills/code-review/scripts/chain_check.py`, the other lines printed, on the cleared commit and the answers `off` and `unread` | stands, since the inspection and the helpers' own answers do not change |

### R2 which commits follow the last round

*Scope* items 1 and 2.

```
git grep -n -E "last (round )?record's .?target|last round's target" -- pr-check docs/aicd.md docs/aicd.ko.md apps/desktop/src/daemon/chain/step.ts apps/desktop/src/daemon/chain/standing.ts apps/desktop/src/daemon/stage-records.ts apps/desktop/src/daemon/memo-unread.ts apps/desktop/src/daemon/build-stages.ts apps/desktop/src/daemon/round-commits.ts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/standing.ts` "paths the branch's own commits after the last record's target changed," | rewritten |
| `apps/desktop/src/daemon/chain/step.ts`, the comments of the fields that name the last record's target, and "`from` is the last record's target in a verifying round, and null in round 1." | rewritten, once, at the field that holds H2's commit |
| `pr-check/skills/code-review/scripts/chain_check.py`, the module's lines on the last record's `target:` | rewritten, once, where the records arm is described |
| `pr-check/README.md` "With `--post`, which the workflow Owlery writes passes," | rewritten, by a sentence that points to the rule of `docs/aicd.md` |
| `docs/aicd.md` "A merge's resolution is what its commit changed", "A round's prompt lists the runs" | stands, since a held last round only says from where the commits after it are read, which the rule *Rule changes* adds states |
| `apps/desktop/src/daemon/memo-unread.ts`, `stage-records.ts`, `round-commits.ts`, each line printed | stands, since each speaks of the commits after the last round, which H1 defines for a later part |

## Removes

- nothing
  why: the work narrows two refusals and takes no text, case or reader out of the tree

## What the daemon could do beyond the issue

- **Count the ceiling of rounds from the later part's first round.** The daemon settles, and a pane stops for the person, from round 6 on, and the earlier part's rounds count (`apps/desktop/src/daemon/chain/step.ts`). A work item whose first part took four rounds has one ordinary round left in its second. It is cheap once H1's reading stands, but it changes how long a chain spends, which the issue does not ask.
- **Start the next part from the window.** After a part merged, a press could cut the next branch from the base, name it in `routing.md` and keep the directory. It needs a place in the window, a state for a work item with more parts, and a rule for the merged pull request that ends a work item today, so it is a work item of its own.

Framed 2026-12-25 by framer, before the build.
