# Design: an archived work item keeps its record and its merge

The tree as read at `4a6ab8fee`.

Words used below. A **removed** work item is an archived work item whose folder an archive removed, and its **store** is the folder `archives/<work item id>/` of the daemon's run folder. A **waited-for** work item is an archived one that a resting chain waits for: the chain rests because its build is built after an issue, and the last read of that wait found the archived work item under that issue, with no merged pull request. A **folder gone by hand** is a work item's worktree folder that does not stand and for which no store stands.

## Scope

The three issues are one pull request of three phases, one issue each. `frame/plan.md` *Phases* names where it is cut if it grows.

1. **The daemon reads the pull request of a waited-for work item, and of no other archived one** (#1884; M1 to M8). `apps/desktop/src/daemon/daemon-prerequisites.ts` knows which archived work items its resting chains wait for, `apps/desktop/src/daemon/pull-request-watch.ts` and `apps/desktop/src/daemon/pull-request-find.ts` decide by it what is read and looked for, and the read itself stands in a module of its own, `apps/desktop/src/daemon/archived-pull-request.ts`, which `apps/desktop/src/daemon/daemon-pull-request.ts` calls. The sentence of the wait is `apps/desktop/src/daemon/prerequisite-hold.ts`'s (M6).
2. **An archive that removes a folder keeps a copy of the work item's directory of records in its store, by H1, and the lists read the record there while the store stands** (#1878; R1 to R9). `apps/desktop/src/daemon/worktree-archive.ts` keeps the copy, and `apps/desktop/src/daemon/daemon-record.ts` and `apps/desktop/src/daemon/late-reversals.ts` read it.
3. **A store an earlier build wrote is given its copy once, at a start of the daemon** (R5, R6). The module `apps/desktop/src/daemon/archived-issue.ts` becomes `apps/desktop/src/daemon/archived-record.ts`, since its subject grows from the issue to the record, and its reads of a commit move to `apps/desktop/src/daemon/record-at-commit.ts` (H2).
4. **A work item whose folder is gone by hand keeps its issue** (#1877; I1 to I8): the one last read while the daemon runs, and the one its branch holds after a start. A module of its own reads the branch, `apps/desktop/src/daemon/branch-issue.ts`. The lists, the refusal of a hand-over and the hand-over step of a release's opening in `apps/desktop/src/daemon/daemon-releases.ts`, and the sentence of a release's close in `apps/desktop/src/daemon/daemon-release-close.ts` take it.
5. **The comments that state the old facts are rewritten in place**: the heads of `apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/worktree-archive.ts` and `apps/desktop/src/daemon/repository-file.ts`, those on the watch and on the look, and the field `issue` in `apps/desktop/src/shared/protocol-work-item.ts`, which changes in its comment alone.

Out, with why:

- **A merge Owlery makes for an archived work item.** Owlery merges none today, and an archive is the person's word that the work item is put away. The person merges on GitHub, or restores the work item.
- **The decisions, questions and steps of a work item whose folder is gone by hand.** #1877 asks for the issue alone. The hand-back holds the text for an issue.
- **What the lists carry of a removed work item's branch**, such as its commits and its inspection, which the daemon reads for no archived work item after a start. #1878 names the record.
- **A folder a person emptied and left standing.** Its worktree answers for it, as today.
- **The hold's own read of a work item's issue at its branch**, which already finds one whose folder is gone.
- **The repository whose git hangs at the start.** #1888 holds it.

## User scenarios & acceptance *(mandatory)*

In M1 to M8 the work item of issue #7 is archived, and the build of another work item of the same base is built after #7 and rests on it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| M1 a merge after the archive | Given that #7's pull request is stored open, when a person merges it on GitHub and the base holds the merge, then a later read of the watch stores the merge and the waiting build starts with no press. The folder may be kept or removed, and the branch may be deleted, since the pull request is read by its address | a daemon case with git real and a stand-in for `gh`, which archives with the folder removed and then has the stand-in read the merge |
| M2 a restart between | Given M1, when the daemon starts again before the merge, then the build starts all the same once the merge is read, whether or not a window is connected | the same case, or a row beside it |
| M3 nobody waits | Given an archived work item that no resting chain waits for, whatever pull request it stores, then no call of `gh` is made for it. The same holds again once the waiting chain starts, is archived or is deleted | the case that stands in `apps/desktop/test/daemon-pull-request.test.ts`, and M1's case after the build started |
| M4 a pull request the store does not hold open | Given a waited-for work item that stores no pull request or a closed one, when its branch was pushed and the repository lists one open pull request of it, then the look stores that one and M1 holds. Where another work item of the repository holds the same branch name, it is not looked for, since the branch may be that one's by now | rows of `apps/desktop/test/pull-request-find.test.ts`, and a daemon case |
| M5 what is not done | Given a waited-for work item, also one whose route gave Owlery the merge, then Owlery does not merge its pull request, writes nothing to GitHub for it, and reads neither its comments nor the output of its failed checks | M1's case, by the calls the stand-in noted |
| M6 what the waiting chain says | Given that #7's pull request is stored open, then the sentence says that #7 was archived and names the open pull request by its number. Where it stores none open, the sentence stays as it is today | `apps/desktop/test/prerequisite-hold.test.ts` |
| M7 a read that fails | Given that `gh` fails, then the pull request keeps what was last read, the build waits, and the pull request is read again after the watch's rest wait | a daemon case or a row of the module's own |
| M8 a merge never seen open | Given a pull request that opened and merged between two looks, then the store does not hold it and the build waits with the sentence of today, as it does for a work item that is not archived | the look lists open pull requests alone, as today |
| R1 the same record after a restart | Given a removed work item, when the lists are read before and after the daemon starts again, then they carry the same decisions, questions, steps, unread lines and facts of its chain, the same time of each decision and question, and the same line on a reversal the merged commit does not hold | a daemon case that compares the work item of the two lists, with a decision, a question, a step and a round in the record, one of them not committed |
| R2 the commit is gone | Given R1, when the branch is deleted, the remote's branch is pruned and git's cleaning drops the archived commit, then the record is the same | R1's case with the commit removed from the clone |
| R3 while the archive runs | Given an archive that has kept its store and whose folder git is removing, when a pass reads the records, then the lists keep the record and its times | the case that stands in `apps/desktop/test/daemon-prerequisites.test.ts` |
| R4 no directory | Given a worktree that holds no directory of the work item, then the manifest says so, and the record is empty before and after a restart. No later start searches for one | a case of the store |
| R5 a store of an earlier build | Given a store with no copy, when the daemon starts, then it makes the copy from the files the store keeps and from the archived commit, and the first lists a client is sent carry the record and, where the manifest names no issue, the copy's issue. A later start asks git nothing for that store | a daemon case that takes the copy and the field out of a store, starts twice, and deletes the commit between |
| R6 an earlier store that cannot be read | Given that git no longer holds the commit, that no directory or more than one names the branch, that the directory found names another issue than the manifest does or one where the manifest says none, that the copy cannot be written, or that the five seconds ran out, then the work item has no record, the daemon starts, the times of its blocks stay as stored, and a later start tries again | rows of the module's own test file |
| R7 an earlier build over the same run folder | Given a store of this build, when a daemon of an earlier build reads it, then it restores and deletes the work item as before | the manifest's `version` stays 1 (`frame/grounding.md` F9) |
| R8 a folder at the path | Given a removed work item and a folder a person made at its path, then the record is the store's, and Owlery writes no decision and no step into that folder. A person's reversal, answer or step marked as taken is refused with the reason, and asks for the restore first | a daemon case |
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
| H1 | **The copy in a store**: the folder `record/` of the store holds the work item's directory at the path it had from the worktree's top, as `record/agentory/threads/<name>/`, committed or not, a link as a link, without the directory's `screenshots/`. It holds one work item's directory and no other. The manifest's field `record` is that path from the worktree's top, as `"agentory/threads/<name>"`, or `null` where the worktree held no directory of the work item. The manifest's `version` stays 1, and the copy stands before the manifest is written. A manifest without the field is an earlier store's: its copy is made whole beside its place and put at `record/` by a rename, so a `record/` that stands is whole, and the manifest is not rewritten. In a copy made so, a file that is no plain file in the commit, or that holds more than the daemon reads of one, is missing. The issue of a store is the manifest's `issue` where it has that field, and otherwise the copy's `issue.md`. Where no copy could be made, it is read from the files the store kept. | every later daemon of this build or a newer one; a daemon of an earlier build, which passes over both |
| H2 | **A work item's records at a commit**: `apps/desktop/src/daemon/record-at-commit.ts` gives, for a repository's folder, a commit or a branch and a branch name, the directories under `agentory/threads/` whose `routing.md` names that branch, and the text of the files asked for. Git enters the folder itself, asks nothing on a terminal, fetches nothing, and is ended at the signal the caller gives. A read that was cut is told apart from one that found nothing. | phase 3, for a branch; phase 2, for an archived commit |

## Rule changes

- change
  file: docs/architecture.md
  section: State lives in three places
  from: For a store of an earlier build, whose manifest says neither, the daemon reads the issue at its start, from the files the store keeps and from the archived commit while git holds it. After five seconds the daemon ends a git it still waits for there, and a store whose issue it has not read by then has none until a later start reads it.
  to: The store also keeps a copy of the work item's directory of records as the worktree held it at the archive, committed or not, without its `screenshots/`. While the store stands the daemon reads the work item's decisions, questions and steps and what its records say of its chain there, since git drops the archived commit once no branch and no tag holds it. A store an earlier build wrote holds no such copy, so the daemon makes it once, at its start, from the files the store keeps and from the archived commit while git holds it, and takes the issue from the copy where the manifest names neither an issue nor that there was none. After five seconds the daemon ends a git it still waits for there, and a store it has not read by then has no record, and no issue its manifest does not name, until a later start reads it.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: apps/desktop/test/archived-issue.test.ts apps/desktop/test/daemon-archived-issue.test.ts
  to: apps/desktop/test/archived-record.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and an issue the daemon holds no work item for on that base.
  to: and an issue the daemon holds no work item for on that base. While a chain rests so, the daemon reads the open pull request of each archived work item the chain waits for, and looks for one where the work item stores none or a closed one, so a merge a person makes on GitHub after the archive starts the build. It does not merge that pull request and writes nothing to GitHub for it. It reads the pull request of no other archived work item.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts
  to: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Once a person deletes it, the row offers "Hand over" for its issue again, unless another work item of the release was made from that issue.
  to: Once a person deletes it, the row offers "Hand over" for its issue again, unless another work item of the release was made from that issue. A work item whose folder a person removed by hand counts by the issue the daemon last read in that folder, and after the daemon's next start by the `issue.md` its branch holds.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 이전 빌드가 남긴 보관 장소의 manifest에는 그런 기록이 없으므로, 데몬은 시작할 때 보관 장소가 간직한 파일과, git이 아직 가지고 있는 동안에는 보관한 커밋에서 이슈를 읽습니다. 5초가 지나면 데몬은 이 읽기에서 아직 기다리는 git을 끝내고, 그때까지 이슈를 읽지 못한 보관 장소는 이후의 시작에서 읽을 때까지 이슈가 없습니다.
  to: 보관 장소는 보관할 때 worktree에 있던 그 작업의 기록 디렉터리도, 커밋했든 하지 않았든, `screenshots/`만 빼고 복사해 둡니다. 어떤 브랜치와 태그에도 없는 커밋은 git이 언젠가 지우므로, 보관 장소가 있는 동안 데몬은 그 작업의 결정과 질문과 단계, 그리고 기록이 체인에 대해 말하는 것을 이 복사본에서 읽습니다. 이전 빌드가 남긴 보관 장소에는 복사본이 없으므로, 데몬은 시작할 때 보관 장소가 간직한 파일과, git이 아직 가지고 있는 동안에는 보관한 커밋에서 복사본을 한 번 만듭니다. manifest에 이슈도, 이슈가 없었다는 사실도 없으면 이슈도 그 복사본에서 읽습니다. 5초가 지나면 데몬은 이 읽기에서 아직 기다리는 git을 끝내고, 그때까지 읽지 못한 보관 장소는 이후의 시작에서 읽을 때까지 기록이 없고, manifest가 적지 않은 이슈도 없습니다.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: apps/desktop/test/archived-issue.test.ts apps/desktop/test/daemon-archived-issue.test.ts
  to: apps/desktop/test/archived-record.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 base에서 데몬이 작업을 갖고 있지 않은 이슈도 적습니다.
  to: 그 base에서 데몬이 작업을 갖고 있지 않은 이슈도 적습니다. 체인이 이렇게 쉬는 동안 데몬은 그 체인이 기다리는 보관된 작업마다 열린 PR을 읽고, 저장된 PR이 없거나 닫혀 있으면 열린 PR을 찾습니다. 그래서 보관한 뒤에 사람이 GitHub에서 머지해도 구현이 시작됩니다. 데몬은 그 PR을 머지하지 않고, 그 PR 때문에 GitHub에 아무것도 쓰지 않습니다. 그 밖의 보관된 작업의 PR은 읽지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts
  to: check: apps/desktop/test/prerequisite-hold.test.ts apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/daemon-prerequisites.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 사람이 그 작업을 삭제하면, 같은 이슈로 만든 릴리스의 다른 작업이 없는 한 그 줄은 그 이슈에 "Hand over"를 다시 둡니다.
  to: 사람이 그 작업을 삭제하면, 같은 이슈로 만든 릴리스의 다른 작업이 없는 한 그 줄은 그 이슈에 "Hand over"를 다시 둡니다. 사람이 폴더를 직접 지운 작업은 데몬이 그 폴더에서 마지막으로 읽은 이슈로 세고, 데몬이 다시 시작한 뒤에는 그 브랜치가 담은 `issue.md`로 셉니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the module that reads only the issue of an earlier store | `apps/desktop/src/daemon/archived-issue.ts#archivedIssues` | `apps/desktop/src/daemon/archived-record.ts` and `apps/desktop/src/daemon/record-at-commit.ts` |
| the test file of that module | `apps/desktop/test/archived-issue.test.ts` | `apps/desktop/test/archived-record.test.ts`. Each behaviour it holds, the branch rule, the kept files, the limit and the shares of the repositories, is held there |
| the pass over the record while an archive removes the folder | `apps/desktop/src/daemon/daemon-record.ts#removingFolder` | the read of the store's copy, which stands before git is asked to remove the folder (R3). The case that holds the behaviour stays |
| the expectation that a decision written into a folder a person made at a removed work item's path is listed | `apps/desktop/test/daemon-archived-issue.test.ts`, the case of A3, A11 and A12 of #1706 | R8's case holds the opposite. The rest of that case stays |

## What the daemon could do beyond the issue

- **Say in the release's row that an issue's work item is archived, and offer its restore.** #1879 holds it.
- **Read the decisions and steps of a work item whose folder is gone by hand from its branch.** The daemon loses them at its next read, without a restart (`frame/grounding.md` F3). H2 would give them. No open issue holds it, and it is not taken, since the ticket asks for the issue alone. The hand-back holds its text.
- **Show an archived work item's whole record, its frame and rounds among them, in the archived screen.** The store's copy holds them after this work, and the window has no view that would read them. Not taken and not filed, since nobody asked for it.

Framed 2026-12-24 by framer, before the build.
