# Design: an archived work item's issue is not offered again

The tree as read at `8d525a3ee`.

Words used below. A **removed** work item is an archived work item whose folder an archive removed. Its **store** is the folder `archives/<work item id>/` of the daemon's run folder, which holds what that archive kept, and the store's **manifest** is the file `manifest.json` in it. An **earlier store** is one whose manifest was written before this work.

## Scope

1. **An archive that removes a work item's folder writes the work item's issue into its store's manifest**, by H1: the issue as the `issue.md` of the work item's directory in the worktree names it at the archive, committed or not. `apps/desktop/src/daemon/worktree-archive.ts` holds the manifest, and `apps/desktop/src/daemon/daemon-archive.ts` the act (A1 to A4).
2. **A module of its own reads the issue of an earlier store**, `apps/desktop/src/daemon/archived-issue.ts`, by H2, at each daemon's start and before the daemon listens. It writes nothing, neither in the store nor in the repository (A5 to A8).
3. **While a store of a work item stands, the store's issue is the work item's issue for every reader of the daemon**: the lists, whose reader is `apps/desktop/src/daemon/daemon-record.ts`, and the refusal of a hand-over and the hand-over step of a release's opening, both in `apps/desktop/src/daemon/daemon-releases.ts` (A1, A2, A9). The hold on a build in `apps/desktop/src/daemon/daemon-prerequisites.ts` reads the records at the branch for a work item whose folder is gone, and takes the issue from the lists' record where the branch gives none, or gives another than the lists' record holds, in which case it reads none of the branch's records (A10). Where the store gives no issue, the hold takes the one the branch gives.
4. **The two editions of the architecture document** say what items 1 to 3 decide and no longer name the exception, as `## Rule changes` lists. So do the comments that state the old fact: on the field `issue` in `apps/desktop/src/shared/protocol-work-item.ts`, on the lists' record in `daemon-prerequisites.ts`, on the read of the record in `daemon-record.ts`, on the archive's read of the record in `daemon-archive.ts`, on the manifest in `worktree-archive.ts`, and on the release's work items in `daemon-releases.ts`.

### Out

- **The close of a release, its settle and its number.** Each counts a removed work item as a member already, by its base branch, and an archived work item holds nothing there, whatever its issue is. `apps/desktop/src/daemon/daemon-release-close.ts` keeps its own read of `issue.md`.
- **The read of the milestone.** It asks GitHub for the milestone's issues and reads no work item. The window's row compares the two.
- **The window's code and what it draws.** The row, the field that lists issues in the form "New work item" and the archived screen read the field `issue` of the lists, and draw after a restart what they drew before it.
- **A worktree's folder that a person removed by hand**, whether or not the work item is archived. No archive removed it, so no store stands. The hand-back holds its text for an issue.
- **The decisions, the steps and the chain's records of a removed work item**, which the lists also lose at a restart. The issue asks for the count of a release alone.
- **An earlier store whose archived commit git no longer holds.** A8 states what it gives.

## User scenarios & acceptance *(mandatory)*

In A1 to A4 a release is open, its milestone holds issue #7, and a work item of the release was made from #7. "Counts" means three things together: the lists name #7 as the work item's issue, the release's row offers no "Hand over" for #7, and a press that names #7 is refused with the sentence for an issue that has a work item of the release.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 the archive removed the folder | Given an archive that removed the folder, when the lists are read before and after the daemon starts again, then the work item counts both times, and no second work item is made | a daemon case that archives, restarts, hands the lists it is sent to the row's own function in `apps/desktop/src/renderer/view/release.ts`, and sends the press |
| A2 the branch is gone, renamed or moved | Given A1, when the branch is deleted, renamed or given another commit after the archive, then the work item counts, before and after a restart | the same case with the branch deleted; a renamed and a moved branch read nothing else |
| A3 an `issue.md` nobody committed | Given a worktree whose directory holds an `issue.md` that no commit holds, when an archive removes the folder, then the work item counts | a case of the archive's store, or a row of A1's |
| A4 no issue | Given a work item whose directory names no issue, or whose `issue.md` does not read, when an archive removes the folder, then the manifest holds `issue` as null, no later start searches for one, and the row offers what it offers for a work item whose folder stands and names none | a case of the archive's store |
| A5 an earlier store | Given a store whose manifest has no `issue`, whose `issue.md` and routing the archived commit holds, when the daemon starts, then the work item counts in the first lists a client is sent, also where the branch was deleted, renamed or moved, but for the three states H2 names | a daemon case that takes the field out of a manifest and deletes the branch |
| A6 an earlier store with files nobody committed | Given an earlier store that kept the `routing.md` or the `issue.md` among its files, then each kept file answers before the commit's, and a file the manifest names as deleted answers as none | rows of the module's own test file |
| A7 an earlier store with no one directory | Given that no directory, or more than one, names the branch, or that the `issue.md` there does not read, then the work item has no issue, and the daemon starts | rows of the module's own test file |
| A8 an earlier store whose commit is gone | Given that the repository cannot be read, or that git no longer holds the archived commit and the store kept no `issue.md` and routing of its own, then the work item has no issue, the row offers "Hand over" for it as today, and the daemon starts | a row of the module's own test file |
| A9 a stopped opening goes on | Given an opening of a release that stopped at its hand-over, whose work item of #7 is removed, when a person continues it, then #7 is not handed over again | the read of the release's work items is the one A1's press shows, and the opening's case in `apps/desktop/test/daemon-releases.test.ts` holds that the step passes over an issue that has one |
| A10 a build that waits for the removed work item | Given a build built after #7, whose work item is removed and whose branch is deleted, when the daemon starts again, then the hold finds the work item of #7: it passes where that pull request merged and the base holds the merge. Where the base does not hold it yet, it waits and says so, and where no merge was read, it says that the work item was archived. It never says that Owlery holds no work item for #7 | a daemon case beside those of `apps/desktop/test/daemon-prerequisites.test.ts` |
| A11 a restore | Given a removed work item, when a person restores it, then its issue is read from its worktree from then on, and it still counts. A restore that fails or is cut leaves the store, and the store's issue stands | a daemon case |
| A12 a delete from the archive | Given a removed work item, when a person deletes it, then the store goes with it, nothing of it can be restored, and the row offers "Hand over" for #7, as for any deleted work item, unless another work item of the release was made from #7 | A11's case, or a row beside it |
| A13 an archive that keeps the folder | Given an archive that keeps the folder, then the work item counts by its worktree's `issue.md`, as today | the cases that stand |
| A14 an earlier build over the same run folder | Given a manifest with the field `issue`, when a daemon of an earlier build reads it, then it restores and deletes the work item as before. A store that build keeps is an earlier store at the next start of this one | the manifest's `version` stays 1, and no reader of it refuses a field it does not know (`frame/grounding.md` F5) |
| A15 what a tick costs | Given any number of removed work items, when a client's timer has the daemon read the work items, then neither a store nor git is read for a removed work item's issue | the issue is read at the start and at the archive alone, which A1's restart and the module's caller show |

## User flow

The work changes no flow a user follows: a press that was offered by mistake is no longer offered.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The manifest's field `issue`**: `{ "number": <number>, "title": <string>, "url": <string> }`, the shape `WorkItemIssue` of `apps/desktop/src/shared/protocol-github.ts`, or `null` where the worktree named no issue at the archive. The manifest's `version` stays 1. A manifest with no such field, or whose field is neither null nor of that shape, is an earlier store's. | every later daemon of this build or a newer one; a daemon of an earlier build, which passes over it |
| H2 | **The issue of an earlier store** is the one its worktree named at the archive. The branch is the work item's stored branch, by which the lists found the directory while the folder stood. Only where no directory names that branch, the manifest's `head` names another, and that other branch stands no longer in the clone, as after a rename of the archived work item, is it the branch `head` names. Where git cannot say whether that branch stands, it is taken to stand, and the store has no issue. So the issue is not the one the lists named at the archive in these states: a work item renamed after its archive has none where a branch has its earlier name again or git cannot say, and has another work item's issue where the archived commit or the store holds a directory that names the new branch, as one of an earlier work item that bore the name; and a worktree that stood on another work item's branch, deleted since, gives that work item's issue where its commit holds no directory of the stored branch. The directory is the one under `agentory/threads/` whose `routing.md` names that branch, where exactly one does. Each file is read from the store's kept files first, is none where the manifest names it as deleted, and is otherwise read at the commit the manifest's `head` names, in the clone. The branch's present commit is not read. Git has five seconds for all earlier stores together at a start, half of what the launcher gives a daemon to start. At that limit the git still running is ended, and a store not read has no issue until a later start reads it. A repository whose git does not answer keeps no other repository from its own share of the reads, and the readers the others do not need read the remaining stores of the repository that answered last. A store with no stored branch counts there as an answer, though git was not asked, which #1888 holds. | the person, through the row; `docs/architecture.md` states it |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 목록 파일인 manifest는 맨 마지막에 쓰고 그 판을 적습니다.
  to: 목록 파일인 manifest는 맨 마지막에 쓰고 그 판을 적습니다. worktree의 `issue.md`가 담고 있던 이슈나 이슈가 없었다는 사실도 적으므로, 폴더가 없어지고 브랜치가 어떻게 되더라도 데몬은 그 작업의 이슈를 압니다. 이전 빌드가 남긴 보관 장소의 manifest에는 그런 기록이 없으므로, 데몬은 시작할 때 보관 장소가 간직한 파일과, git이 아직 가지고 있는 동안에는 보관한 커밋에서 이슈를 읽습니다. 5초가 지나면 데몬은 이 읽기에서 아직 기다리는 git을 끝내고, 그때까지 이슈를 읽지 못한 보관 장소는 이후의 시작에서 읽을 때까지 이슈가 없습니다.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
  to: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/archived-issue.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 보관한 작업은 보관이 그 폴더를 남겼을 때만 셉니다. 보관이 폴더를 지운 작업에서는 데몬이 이슈를 읽지 못하므로 그 줄은 그 이슈에 "Hand over"를 다시 두며, 이 결함은 이슈 #1706이 맡습니다.
  to: 보관한 작업은 사람이 되돌릴 수 있으므로, 데몬이 그 이슈를 아는 한 보관이 그 폴더를 남겼든 지웠든 셉니다. 사람이 그 작업을 삭제하면, 같은 이슈로 만든 릴리스의 다른 작업이 없는 한 그 줄은 그 이슈에 "Hand over"를 다시 둡니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts
  to: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: Its manifest is written last and names its version.
  to: Its manifest is written last and names its version. It also names the issue the worktree's `issue.md` held, or that it held none, so the daemon knows the work item's issue with the folder gone, whatever becomes of the branch. For a store of an earlier build, whose manifest says neither, the daemon reads the issue at its start, from the files the store keeps and from the archived commit while git holds it. After five seconds the daemon ends a git it still waits for there, and a store whose issue it has not read by then has none until a later start reads it.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
  to: apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/archived-issue.test.ts apps/desktop/test/daemon-archived-issue.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: An archived work item counts where the archive kept its folder. One whose folder the archive removed holds no issue the daemon reads, so the row offers "Hand over" for its issue again, a defect issue #1706 holds.
  to: An archived work item whose issue the daemon knows counts, whether the archive kept its folder or removed it, since a person can restore it. Once a person deletes it, the row offers "Hand over" for its issue again, unless another work item of the release was made from that issue.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts
  to: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the sentences that name the exception, with this issue's number | `docs/architecture.md` *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* | the third and the seventh item of `## Rule changes` |

No code leaves the tree: each reader keeps its read of the worktree for a work item with no store.

## What the daemon could do beyond the issue

- **Say in the release's row that an issue's work item is archived, and offer its restore there.** The daemon knows both. After this work the row lists such an issue with no press and no reason, as it does today for an archive that kept the folder. No open issue holds it; #1678 is the nearest, on the pick of issues before a release opens. Not taken, since it changes the window, and the hand-back holds its text.
- **Keep the whole record of a removed work item in its store**, so the archived screen shows its decisions and steps after a restart. Not taken: the issue asks for the count alone. The hand-back holds its text.

Framed 2026-12-23 by framer, before the build.
