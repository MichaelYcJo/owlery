# Design: a work item without its folder shows its records

The tree as read at `86f40ff06`.

Words used below. A **removed** work item is an archived work item whose folder an archive removed, which the lists carry as `folderRemoved`. A folder is **gone by hand** where a work item's worktree folder does not stand and no archive's store gives its records, as `apps/desktop/src/daemon/daemon-record.ts` decides it today. The **committed record** is what the work item's directory holds at the head of its branch.

## Scope

1. **A work item whose folder is gone by hand shows its committed record** (#1902; B1 to B9). The reading of the branch carries it. It takes the decisions, the questions, the steps, the `batch: none` block, the unread lines and what the records say of the chain. One read of the branch gives them all, and the lists carry them together. The issue keeps the rule #1877 gave it: the one last named while the daemon runs, and the branch's at a start.
   - The module `apps/desktop/src/daemon/branch-issue.ts` becomes `apps/desktop/src/daemon/branch-record.ts`, since its subject grows from the issue to the record. It reads the branch for the daemon's start and for the pass over the work items (H1).
   - The start's read stays in `apps/desktop/src/daemon/start-reads.ts`, within the limit it has.
   - The pass is the read in `apps/desktop/src/daemon/daemon-reads.ts` of the work items that are not archived.
   - `apps/desktop/src/daemon/daemon-record.ts` holds what was read. `apps/desktop/src/daemon/chain-records.ts` keeps one judgment of what the records say of the chain, for files on disk and for files of a commit.
2. **A person's word on a work item whose folder is gone is refused with a sentence that says so** (W1 to W3), in `apps/desktop/src/daemon/daemon-word.ts` with the sentence's words beside those of `apps/desktop/src/daemon/word-taken.ts`. Today it is refused with `spawn git ENOENT`. Nothing is written on the branch.
3. **The menu of a removed work item leaves out "Open in" and "Copy path"** (#887; M1, M2), in `apps/desktop/src/renderer/view/menus.ts`. Its "Restore" says already that the restore puts the folder back.
4. **The comments that state the old facts are rewritten in place**: the heads of `apps/desktop/src/daemon/daemon-record.ts`, `apps/desktop/src/daemon/start-reads.ts`, `apps/desktop/src/daemon/chain-records.ts` and `apps/desktop/src/daemon/daemon-archive.ts`, the comment of the pass in `apps/desktop/src/daemon/daemon-reads.ts`, and the fields' comments in `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/shared/protocol-chain.ts`, which change in comments alone.

Out, with why:

- **Writing a person's word on the branch without a folder.** It needs a commit made with no worktree, past the repository's hooks and the turn of the worktree's commits. The issue asks for the reading alone.
- **What a request's other work items wait for while one member's folder is gone.** The daemon reads that member's batch in its worktree, so it counts as not framed. It does so today. #1922 holds it.
- **The line that says a merged commit does not hold a reversal, for a folder gone by hand after a restart.** It is missing today, and the issue names the decisions, the questions and the steps. #1922 holds it.
- **The route, the roles, the workflow and the inspection of a work item whose folder is gone, where the daemon reads the head of its branch in that time.** The daemon reads the head's facts through the work item's directory in the worktree, and each reader takes that worktree: the route, the inspection, the marks of the commits, what came back, the build's commits and the work the branch took. A reading from the branch needs the directory found at the commit and handed to each of them, so it goes to #1922. Once the worktree holds the directory and its `.git` again, they are read again at the same head. The sheet of the view says that the worktree is gone in place of its records.
- **What a refused change of the route says while the folder is gone.** Its commit can be refused in the system's words, and not with W1's sentence. #1922 holds it.
- **The menu of a work item whose folder is gone by hand.** The lists do not carry that fact, and #887 names a folder the archive removed. "Open in" answers there that the folder is gone (`frame/grounding.md` F8).
- **The worktree's path in a line's tooltip and in the restore dialog.** Neither opens the folder, and the restore puts the folder back at that path.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| B1 while the daemon runs | Given a work item that is not archived, with a decision, a question, a step and a round in its committed record, when its folder is removed by hand and the pass has read its branch, then the lists carry the committed record, and a decision, an answer or a reversal nobody committed is not in it | a daemon case that removes the folder and reads the lists |
| B2 after a restart | Given B1, when the daemon starts again, then the first lists a client is sent carry the committed record, where the start read the branch within its limit | the same case, with a second start |
| B3 a half-removed folder | Given a pass that read the folder while its files were going, so the lists carried no decision, when the folder is gone and the pass has read the branch, then the lists carry the committed record | a daemon case that removes the records first, reads the lists, then removes the folder |
| B4 the branch's head moves | Given B1, when the branch gets a commit that changes the record while the folder is gone, then the lists carry the record of the new head once the pass has read it | a daemon case that commits from another worktree |
| B5 the branch does not say | Given that the branch is gone, that no directory or more than one there names it, that another work item of the repository holds the branch name, or that git fails or is cut, then a running daemon keeps what it last held, and after a start the work item has no record. A read that failed or was cut in the pass is tried again at the next pass | rows of `apps/desktop/test/branch-record.test.ts` for each state of the branch, and one daemon case for what is kept |
| B6 a record that does not read | Given a directory that names the branch and holds no `decisions.md` as a plain file, then the work item has no decision, question or step. Given one that holds more than the daemon reads of a file, then the lists carry one unread line that says why, as for a file of a worktree | rows of the module's test file |
| B7 the folder comes back | Given B1, when a folder with the work item's directory stands at the path again, then the next pass reads the record there. Where the folder goes again, the branch is read again | a daemon case |
| B8 archived with the folder kept | Given an archived work item whose folder was kept and then removed by hand, then the lists keep the record last read until the daemon ends, and the first lists after a start carry the committed record | a daemon case |
| B9 what a read of the lists costs | Given folders gone by hand, when a pass finds a head that a pass has read the record at since the daemon started or last found the folder standing, then it asks git for no record. At another head it asks git for that work item's record once. A start asks git once for each such work item, archived or not, within the five seconds the start's reads have together | a daemon case that notes git's calls, and the module's rows on the limit |
| B10 the times | Given a decision or a question the committed record holds in the state the daemon last read, then it keeps its time. After B3 the times of the work item start again, since the read of the half-removed folder dropped them | asserted in B1's and B3's cases |
| W1 one word | Given a folder gone by hand, when a person reverses a decision, answers a question or marks a step taken, then the word is refused, no file and no commit is made, and the sentence says that nothing was written, names the folder as gone with its path, and asks for the word again once the worktree stands there on its branch | a daemon case, one row for each word |
| W2 a batch | Given a request with a work item that is not archived and whose folder is gone by hand, when a person answers the request's batch, then the answer is refused before any answer is written, with W1's sentence for that work item, also where that work item has no open question. Today it is refused as still being framed | a daemon case |
| W3 the folder goes meanwhile | Given a folder that goes while git is asked where the worktree stands, then the refusal is W1's. The refusals of a removed work item and of an archive under way come first and keep their sentences | a daemon case that holds git, and the cases that stand for the two others |
| M1 the menu of a removed work item | Given a removed work item, then its menu holds "Restore", the issue's item where it was picked from one, "Copy branch name" where it has a branch, and "Delete", in this order, with a rule above each part it has today. "Restore" is described as putting the folder back | cases of `apps/desktop/test/view-menus.test.ts`, and the built app's menu in `apps/desktop/test/archive-dialogs.test.ts` |
| M2 the other menus | Given an archived work item whose archive kept the folder, or one that is not archived, or a daemon of an earlier build that sends no `folderRemoved`, then the menu is as before | the cases that stand |

## User flow

The work changes no flow a user follows: a menu loses two entries that reach no folder, and a press that was refused is refused in other words.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **What is held of a record read from a branch**: the shape the lists take of a record read in a folder, `RecordRead` of `apps/desktop/src/daemon/daemon-record.ts`, unchanged, with the issue decided by *Scope* item 1. No field of the protocol is added, and a client cannot tell from which place a record was read. | the window, and phase 2, whose refusals answer the presses the window then offers |
| H2 | **The names of the test files**: `apps/desktop/test/branch-record.test.ts`, which `apps/desktop/test/branch-issue.test.ts` becomes, and `apps/desktop/test/daemon-branch-record.test.ts`, which holds the daemon's cases of items 1 and 2. | the `check:` lines of `## Rule changes`, and phase 2 |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 데몬은 이 파일을 작업의 워크트리에서 커밋 여부와 상관없이 읽거나, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본에서 읽고, 읽지 못한 블록은 읽지 못했다고 밝힐 뿐 그 블록의 값은 하나도 쓰지 않습니다.
  to: 데몬은 이 파일을 작업의 워크트리에서 커밋 여부와 상관없이 읽거나, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본에서 읽고, 읽지 못한 블록은 읽지 못했다고 밝힐 뿐 그 블록의 값은 하나도 쓰지 않습니다. 사람이 폴더를 직접 지운 때처럼 폴더가 없고 데몬이 읽을 보관 장소도 없으면, 데몬은 이 파일을 작업 브랜치의 head에서 읽습니다. 시작할 때 읽고, 보관하지 않은 작업은 작업을 훑다가, 데몬이 시작한 뒤로 또는 폴더가 있는 것을 마지막으로 본 뒤로 훑으면서 이 파일을 읽은 적이 없는 head를 만나면 읽습니다. 브랜치에서 답을 얻지 못했거나 저장소의 다른 작업이 같은 브랜치 이름을 쓰면, 데몬이 마지막으로 읽은 기록이 그대로 남습니다. 아무도 커밋하지 않은 내용은 브랜치에서 읽은 기록에 없습니다. 그런 작업에 사람이 남기는 말은 적을 워크트리가 없으므로 데몬이 거절합니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/record-blocks-text.test.ts
  to: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/record-blocks-text.test.ts apps/desktop/test/branch-record.test.ts apps/desktop/test/daemon-branch-record.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 그 뒤집기를 커밋한 브랜치를 읽는 settle이 없기 때문입니다.** 작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본의 기록을 GitHub이 머지한 head의 기록과 견줍니다.
  to: 그 뒤집기를 커밋한 브랜치를 읽는 settle이 없기 때문입니다.** 작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본의 기록을 GitHub이 머지한 head의 기록과 견줍니다. 폴더가 없고 데몬이 읽을 보관 장소도 없으면 데몬이 마지막으로 읽은 기록을 견주고, 브랜치를 읽으면 그 기록으로 바뀝니다. 이때는 폴더가 있는 동안 머지된 커밋을 읽어 둔 경우에만 견줍니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts apps/desktop/test/branch-issue.test.ts
  to: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts apps/desktop/test/branch-record.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The daemon reads the file in the work item's worktree, whether or not it is committed, or, where an archive removed the folder, in the copy the archive's store holds, and names a block it cannot read without taking any value from it.
  to: The daemon reads the file in the work item's worktree, whether or not it is committed, or, where an archive removed the folder, in the copy the archive's store holds, and names a block it cannot read without taking any value from it. Where the folder is gone and the daemon reads no store of an archive that removed it, as after a person removed it by hand, it reads the file at the head of the work item's branch: at its start, and, for a work item that is not archived, in its pass where it finds the branch at a head that no pass has read the file at since the daemon started or last found the folder standing. Where the branch does not say or was not read, or another work item of the repository holds the same branch name, what the daemon last read stands. What nobody committed is not in the record a branch gives. A person's word on such a work item is refused, since there is no worktree to write it in.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/record-blocks-text.test.ts
  to: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/record-blocks-text.test.ts apps/desktop/test/branch-record.test.ts apps/desktop/test/daemon-branch-record.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: **A reversal the merged commit does not hold is carried from the work item's view, since no settle reads the branch it is committed on.** Where a work item's pull request reads merged, the daemon compares the record in the worktree, or in the copy the store of an archive that removed the folder holds, with the record at the head GitHub merged.
  to: **A reversal the merged commit does not hold is carried from the work item's view, since no settle reads the branch it is committed on.** Where a work item's pull request reads merged, the daemon compares the record in the worktree, or in the copy the store of an archive that removed the folder holds, with the record at the head GitHub merged. Where the folder is gone and the daemon reads no such store, the record it compares is the one it last held, which a read of the branch replaces, and it compares only where it read the merged commit while the folder stood.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts apps/desktop/test/branch-issue.test.ts
  to: apps/desktop/test/daemon-release-milestones.test.ts apps/desktop/test/release-take-on.test.ts apps/desktop/test/milestones.test.ts apps/desktop/test/daemon-releases.test.ts apps/desktop/test/view-release.test.ts apps/desktop/test/daemon-archived-issue.test.ts apps/desktop/test/branch-record.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the read that gives the issue alone of a branch | `apps/desktop/src/daemon/branch-issue.ts#branchIssue` | `apps/desktop/src/daemon/branch-record.ts`, whose read gives the record with the issue |
| the test file of that module, by its name | `apps/desktop/test/branch-issue.test.ts` | `apps/desktop/test/branch-record.test.ts`, with each case it holds |
| the expectation that no read of a timer asks git for a file of a branch's records | `apps/desktop/test/daemon-archived-issue.test.ts`, the case of I6 of #1877 | the case holds B9 in its place: after the start, one read at the head, then none while the head stays. Its behaviour on the issue stays |
| the two entries on a removed work item's menu | `apps/desktop/src/renderer/view/menus.ts#workItemMenu` | nothing needs them: the folder is gone until the restore, which the menu offers first |

## What the daemon could do beyond the issue

- **Hold a request's other work items on what the branch says of the member whose folder is gone.** The committed record is held after this work, and the hold still reads the worktree. #1922 holds it.
- **Say of a folder gone by hand that a merged commit does not hold a reversal, after a restart too.** The read of the branch finds the directory the line needs. #1922 holds it.
- **Put the worktree of a folder gone by hand back at its path, from its branch, at one press.** The daemon knows the branch and the path. No open issue holds it, and #898 is about the restore's own listing. It is a new act, so it is not taken here.

## Amendment of 2026-12-24, by the orchestrator

It folds in what phase 1 found.

- **The first item of `## Rule changes` and its Korean twin are narrower than they were framed.** They no longer say that the daemon reads the file once at each head, since a read git failed is tried again and a branch name another work item holds is not read. They speak of a store the daemon reads, where they spoke of an archive that removed the folder.
- **An archived work item whose store this build cannot read is one whose folder is gone by hand,** by the definition above. It shows its committed record after a start, where it showed none before.
- **`apps/desktop/src/daemon/record-files.ts` is a module of the change.** It holds the one reading of a work item's files, for a directory on disk and for a commit.
- **`apps/desktop/test/daemon-record-cases.ts` is the helper of the daemon's cases of a folder that is gone.** `apps/desktop/test/daemon-archived-record.test.ts` and `apps/desktop/test/daemon-branch-record.test.ts` start from it.

Framed 2026-12-24 by framer, before the build.
