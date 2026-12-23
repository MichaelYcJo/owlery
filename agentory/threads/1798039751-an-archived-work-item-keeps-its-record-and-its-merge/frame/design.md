# Design: an archived work item keeps its record, and one whose folder is gone its issue

The tree as read at `4a6ab8fee`.

Words used below. A **removed** work item is an archived work item whose folder an archive removed, and its **store** is the folder `archives/<work item id>/` of the daemon's run folder. A **folder gone by hand** is a work item's worktree folder that does not stand and for which no store stands that reads and belongs to a listed work item.

## Scope

This work item holds #1878 and #1877. It was framed with #1884, which the orchestrator cut out on 2026-12-24 into a work item of its own, as `frame/plan.md` *Phases* had named the cut. So items and scenarios keep their numbers, and item 1 and M1 to M8 stand in that work item's frame.

2. **An archive that removes a folder keeps a copy of the work item's directory of records in its store, by H1, and the lists read the record there while the store stands** (#1878; R1 to R9). `apps/desktop/src/daemon/worktree-archive.ts` keeps the copy, and `apps/desktop/src/daemon/daemon-record.ts` and `apps/desktop/src/daemon/late-reversals.ts` read it.
3. **A store an earlier build wrote is given its copy once, at a start of the daemon** (R5, R6). The module `apps/desktop/src/daemon/archived-issue.ts` becomes `apps/desktop/src/daemon/archived-record.ts`, since its subject grows from the issue to the record, and its reads of a commit move to `apps/desktop/src/daemon/record-at-commit.ts` (H2). The start's limit and the shares of the repositories stand in `apps/desktop/src/daemon/start-reads.ts`, which these reads and those of item 4 share.
4. **A work item whose folder is gone by hand keeps its issue** (#1877; I1 to I8): the one it last named while the daemon runs, and the one its branch holds after a start. A module of its own reads the branch, `apps/desktop/src/daemon/branch-issue.ts`. The lists, the refusal of a hand-over and the hand-over step of a release's opening in `apps/desktop/src/daemon/daemon-releases.ts`, and the sentence of a release's close in `apps/desktop/src/daemon/daemon-release-close.ts` take it.
5. **The comments that state the old facts are rewritten in place**: the heads of `apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/worktree-archive.ts` and `apps/desktop/src/daemon/repository-file.ts`, and the field `issue` in `apps/desktop/src/shared/protocol-work-item.ts`, which changes in its comment alone. So are the messages of a person's word in `apps/desktop/src/shared/protocol.ts`, and the comments in `apps/desktop/src/daemon/`, `apps/desktop/src/shared/protocol-chain.ts` and `apps/desktop/src/shared/protocol-work-item.ts` that said the record is read in the worktree alone, among them the heads of `chain-records.ts` and `late-reversals.ts`.

Out, with why:

- **The pull request of an archived work item a build waits for.** #1884 holds it, in a work item of its own.
- **The decisions, questions and steps of a work item whose folder is gone by hand.** #1877 asks for the issue alone. The hand-back holds the text for an issue.
- **What the lists carry of a removed work item's branch**, such as its commits and its inspection, which the daemon reads for no archived work item after a start. #1878 names the record.
- **A folder a person emptied and left standing.** Its worktree answers for it, as today.
- **The hold's own read of a work item's issue at its branch**, which already finds one whose folder is gone.
- **The repository whose git hangs at the start.** #1888 holds it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| R1 the same record after a restart | Given a removed work item, when the lists are read before and after the daemon starts again, then they carry the same decisions, questions, steps, unread lines and facts of its chain, the same time of each decision and question, and the same line on a reversal the merged commit does not hold | a daemon case that compares the work item of the two lists, with a decision, a question, a step and a round in the record, one of them not committed |
| R2 the commit is gone | Given R1, when the branch is deleted, the remote's branch is pruned and git's cleaning drops the archived commit, then the record is the same | R1's case with the commit removed from the clone |
| R3 while the archive runs | Given an archive that has kept its store and whose folder git is removing, when a pass reads the records, then the lists keep the record and its times | the case that stands in `apps/desktop/test/daemon-prerequisites.test.ts` |
| R4 no directory | Given a worktree that holds no directory of the work item, then the manifest says so, and the record is empty before and after a restart. No later start searches for one | a case of the store |
| R5 a store of an earlier build | Given a store with no copy, when the daemon starts, then it makes the copy from the files the store keeps and from the archived commit, and the first lists a client is sent carry the record and, where the manifest names no issue, the copy's issue. A later start asks git nothing for that store | a daemon case that takes the copy and the field out of a store, starts twice, and deletes the commit between |
| R6 an earlier store that cannot be read | Given that git no longer holds the commit, that no directory or more than one names the branch, that the directory found names another issue than the manifest does or one where the manifest says none, that the copy cannot be written, or that the five seconds ran out, then the work item has no record, the daemon starts, the times of its blocks stay as stored, and a later start tries again | rows of the module's own test file |
| R7 an earlier build over the same run folder | Given a store of this build, when a daemon of an earlier build reads it, then it restores and deletes the work item as before | the manifest's `version` stays 1 (`frame/grounding.md` F9) |
| R8 a folder at the path | Given a removed work item and a folder a person made at its path, then the record is the store's, and Owlery writes no decision and no step into that folder. A person's reversal, answer or step marked as taken is refused with the reason, and asks for the restore first. An answer to a batch that names a removed work item, or one an archive is under way for, is refused whole, unless the archive begins between two of the batch's writes, and then the answers written before stand. From an archive's turn to its end each word is refused, with a sentence that asks to restore the work item once the archive has ended, if it is archived, and then to send the word again. An archive that keeps the folder refuses them too, while it ends the sessions. After it a reversal, an answer to a park and a step are taken, and an answer to a batch once the work item is restored, since a batch leaves archived work items out | daemon cases, one for each state of the path and for each moment of an archive, and those on a batch |
| R9 restore, delete, failed archive | Given a restore, then the record is read from the worktree again; given a delete, then the copy goes with the store; given a directory that cannot be copied, then the archive goes on as it did before the copy, the partial copy goes, the daemon's log says why, the manifest names no copy, and the next start tries again | the cases that stand for a store, with the copy in them |
| I1 counts | Given a work item of an open release made from #7, whose folder is gone by hand and whose branch holds its `issue.md`, when the daemon reads its records again and when it starts again, then the lists name #7, the release's row offers no "Hand over" for #7, and a press that names #7 is refused | a daemon case that removes the folder, reads the lists, restarts, and sends the press |
| I2 archived with the folder kept | Given I1 for an archived work item whose archive kept the folder, then it counts after a restart | a row beside I1's |
| I3 the branch does not say | Given that the branch is gone, that no directory or more than one there names it, that its `issue.md` is missing or does not read, that another work item of the repository holds the branch name, or that git cannot read the repository, then the work item names no issue after a start, and the row offers what it offers today | rows of the module's own test file |
| I4 the folder comes back | Given I1, when the folder stands again, then the issue is its `issue.md`'s | a row beside I1's |
| I5 the time at a start | Given any number of such work items and earlier stores, then the start waits five seconds at most for all their reads together, and one not read has no issue until a later start | a row of the module's own test file with a git that does not answer |
| I6 what a tick costs | Given a work item whose folder is gone, when a timer has the daemon read the work items, then git is not asked for its issue | the branch is read at the start alone |
| I7 a release's close | Given I1 and that the work item has not merged, then the sentence of the release's close names it by #7 | a row of the close's cases |
| I8 an `issue.md` nobody committed | Given one in a folder that is then removed by hand, then the work item keeps its issue until the daemon ends and names none after | stated, held by I1 and I3 |

## User flow

The work changes no flow a user follows: no press is added, moved or taken away.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The copy in a store**: the folder `record/` of the store holds the work item's directory at the path it had from the worktree's top, as `record/agentory/threads/<name>/`, committed or not, a link as a link, without the directory's `screenshots/`. It holds one work item's directory and no other. The manifest's field `record` is that path from the worktree's top, as `"agentory/threads/<name>"`, or `null` where the worktree held no directory of the work item. The manifest's `version` stays 1, and the copy stands before the manifest is written. A manifest without the field is an earlier store's: its copy is made whole beside its place and put at `record/` by a rename, so a `record/` that stands is whole, and the manifest is not rewritten. In a copy made so, a file that is no plain file in the commit, or that holds more than the daemon reads of one, is missing. Where the store keeps something at a path, the commit's file there is left out. The issue of a store is the manifest's `issue` where it has that field, and otherwise the copy's `issue.md`. Where no copy could be made, it is read from the files the store kept, and from the commit while git holds it. | every later daemon of this build or a newer one; a daemon of an earlier build, which passes over both |
| H2 | **A work item's records at a commit**: `apps/desktop/src/daemon/record-at-commit.ts` gives, for a repository's folder, a commit's id or the whole name of a branch's ref (`refs/heads/<name>`), and a branch name, the directories under `agentory/threads/` whose `routing.md` names that branch, and the bytes of the files asked for. Git enters the folder itself, asks nothing on a terminal, fetches nothing, and is ended at the signal the caller gives. A read that was cut is told apart from one that found nothing. | phase 3, for a branch; phase 2, for an archived commit |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 이전 빌드가 남긴 보관 장소의 manifest에는 그런 기록이 없으므로, 데몬은 시작할 때 보관 장소가 간직한 파일과, git이 아직 가지고 있는 동안에는 보관한 커밋에서 이슈를 읽습니다. 5초가 지나면 데몬은 이 읽기에서 아직 기다리는 git을 끝내고, 그때까지 이슈를 읽지 못한 보관 장소는 이후의 시작에서 읽을 때까지 이슈가 없습니다.
  to: 보관 장소는 보관할 때 worktree에 있던 그 작업의 기록 디렉터리도, 커밋했든 하지 않았든, `screenshots/`만 빼고 복사해 둡니다. 어떤 브랜치와 태그에도 없는 커밋은 git이 언젠가 지우므로, 보관 장소가 있는 동안 데몬은 그 작업의 결정과 질문과 단계, 그리고 기록이 체인에 대해 말하는 것을 이 복사본에서 읽습니다. 디스크가 가득 찬 때처럼 복사본을 만들 수 없으면 보관은 복사본 없이 끝까지 진행됩니다. 이전 빌드가 남긴 것처럼 복사본이 없는 보관 장소에는 데몬이 시작할 때, 보관 장소가 간직한 파일과, git이 아직 가지고 있는 동안에는 보관한 커밋에서 복사본을 만듭니다. manifest에 이슈도, 이슈가 없었다는 사실도 없으면 이슈도 거기서 읽습니다. 5초가 지나면 데몬은 이 읽기에서 아직 기다리는 git을 끝내고, 그때까지 읽지 못한 보관 장소는 이후의 시작에서 읽을 때까지 기록이 없고, manifest가 적지 않은 이슈도 없습니다.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/archived-issue.test.ts apps/desktop/test/daemon-archived-issue.test.ts
  to: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/archived-record.test.ts apps/desktop/test/daemon-archived-record.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 작업의 워크트리에서 이 파일을 커밋 여부와 상관없이 읽고, 읽지 못한 블록은 읽지 못했다고 밝힐 뿐 그 블록의 값은 하나도 쓰지 않습니다.
  to: 데몬은 이 파일을 작업의 워크트리에서 커밋 여부와 상관없이 읽거나, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본에서 읽고, 읽지 못한 블록은 읽지 못했다고 밝힐 뿐 그 블록의 값은 하나도 쓰지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그 뒤집기를 커밋한 브랜치를 읽는 settle이 없기 때문입니다.** 작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을 GitHub이 머지한 head의 기록과 견줍니다.
  to: 그 뒤집기를 커밋한 브랜치를 읽는 settle이 없기 때문입니다.** 작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본의 기록을 GitHub이 머지한 head의 기록과 견줍니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 보관한 작업은 사람이 되돌릴 수 있으므로, 데몬이 그 이슈를 아는 한 보관이 그 폴더를 남겼든 지웠든 셉니다.
  to: 보관한 작업은 사람이 되돌릴 수 있으므로, 데몬이 그 이슈를 아는 한 보관이 그 폴더를 남겼든 지웠든 셉니다. 사람이 폴더를 직접 지운 때처럼 폴더를 지운 보관이 없는데 폴더가 없는 작업은, 데몬이 도는 동안 그 작업이 마지막으로 밝힌 이슈로 셉니다. 데몬이 시작할 때는 그 작업의 브랜치에 있는 `issue.md`에서 이슈를 읽습니다. 이 읽기는 [상태는 세 곳에 둡니다](#상태는-세-곳에-둡니다)의 보관 장소를 읽는 5초 안에서 함께 하고, 어떤 타이머도 이 이슈를 git에 묻지 않습니다. 브랜치에서 이슈를 알 수 없거나 그 시간 안에 읽지 못했거나, 저장소의 다른 작업이 같은 브랜치 이름을 가지고 있으면 그 시작 뒤로 작업은 이슈가 없습니다. 잘못 읽은 이슈는 작업이 없는 이슈를 맡기지 못하게 막기 때문입니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts
  to: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts apps/desktop/test/branch-issue.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: For a store of an earlier build, whose manifest says neither, the daemon reads the issue at its start, from the files the store keeps and from the archived commit while git holds it. After five seconds the daemon ends a git it still waits for there, and a store whose issue it has not read by then has none until a later start reads it.
  to: The store also keeps a copy of the work item's directory of records as the worktree held it at the archive, committed or not, without its `screenshots/`. While the store stands the daemon reads the work item's decisions, questions and steps and what its records say of its chain there, since git drops the archived commit once no branch and no tag holds it. An archive that cannot make the copy, as on a full disk, goes on without it. A store that holds no copy, as each one an earlier build wrote, is given it at a start of the daemon, from the files the store keeps and from the archived commit while git holds it, and the daemon takes the issue from there where the manifest names neither an issue nor that there was none. After five seconds the daemon ends a git it still waits for there, and a store it has not read by then has no record, and no issue its manifest does not name, until a later start reads it.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/archived-issue.test.ts apps/desktop/test/daemon-archived-issue.test.ts
  to: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/archived-record.test.ts apps/desktop/test/daemon-archived-record.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The daemon reads the file in the work item's worktree, whether or not it is committed, and names a block it cannot read without taking any value from it.
  to: The daemon reads the file in the work item's worktree, whether or not it is committed, or, where an archive removed the folder, in the copy the archive's store holds, and names a block it cannot read without taking any value from it.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: **A reversal the merged commit does not hold is carried from the work item's view, since no settle reads the branch it is committed on.** Where a work item's pull request reads merged, the daemon compares the record in the worktree with the record at the head GitHub merged.
  to: **A reversal the merged commit does not hold is carried from the work item's view, since no settle reads the branch it is committed on.** Where a work item's pull request reads merged, the daemon compares the record in the worktree, or in the copy the store of an archive that removed the folder holds, with the record at the head GitHub merged.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: An archived work item whose issue the daemon knows counts, whether the archive kept its folder or removed it, since a person can restore it.
  to: An archived work item whose issue the daemon knows counts, whether the archive kept its folder or removed it, since a person can restore it. A work item whose folder is gone with no archive that removed it, as after a person removed the folder by hand, counts by the issue it last named while the daemon ran. A daemon that starts takes that issue from the `issue.md` the work item's branch holds, within the five seconds it gives the stores of [State lives in three places](#state-lives-in-three-places), and no timer asks git for it. Where the branch does not say or was not read in that time, or another work item of the repository holds the same branch name, the work item names no issue after that start, since a wrong one would refuse the hand-over of an issue that has no work item.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts
  to: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts apps/desktop/test/branch-issue.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the module that reads only the issue of an earlier store | `apps/desktop/src/daemon/archived-issue.ts#archivedIssues` | `apps/desktop/src/daemon/archived-record.ts` and `apps/desktop/src/daemon/record-at-commit.ts` |
| the test file of that module | `apps/desktop/test/archived-issue.test.ts` | `apps/desktop/test/archived-record.test.ts`. Each behaviour it holds, the branch rule, the kept files, the limit and the shares of the repositories, is held there |
| the pass over the record while an archive removes the folder | `apps/desktop/src/daemon/daemon-record.ts#removingFolder` | the read of the store's copy, which stands before git is asked to remove the folder (R3). The case that holds the behaviour stays |
| the issue a store answers for a work item with no folder | `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.storedIssueOf` | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.issueWithoutFolder`, which names a store's issue, the one last named or the branch's |
| the expectation that a decision written into a folder a person made at a removed work item's path is listed | `apps/desktop/test/daemon-archived-issue.test.ts`, the case of A3, A11 and A12 of #1706 | R8's case holds the opposite. The rest of that case stays |

## What the daemon could do beyond the issue

- **Say in the release's row that an issue's work item is archived, and offer its restore.** #1879 holds it.
- **Read the decisions and steps of a work item whose folder is gone by hand from its branch.** The daemon loses them at its next read, without a restart (`frame/grounding.md` F3). H2 would give them. No open issue holds it, and it is not taken, since the ticket asks for the issue alone. The hand-back holds its text.
- **Show an archived work item's whole record, its frame and rounds among them, in the archived screen.** The store's copy holds them after this work, and the window has no view that would read them. Not taken and not filed, since nobody asked for it.

Framed 2026-12-24 by framer, before the build.
