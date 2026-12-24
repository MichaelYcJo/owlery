# Design: a pane of a deleted work item offers no resume

The tree as read at `84223f7218b81c6ed1642d82905d4782f04383a3`.

## Scope

In:

1. **An ended pane offers nothing while its work item is being deleted or its repository is being removed (#1952, S1, S2).** The offer (`apps/desktop/src/daemon/conversation-start.ts`, which `apps/desktop/src/daemon/daemon-resume.ts` calls) reads both acts beside the archive under way. The lists then carry no `resume` for the pane, and the window draws no bar over it.
2. **A removal of a repository that keeps the work items on disk holds them while it ends their sessions, so nothing starts in them (#1952's comment, S3).** Today such a removal holds nothing, and a resume or a new pane that starts meanwhile makes it fail. The hold is read where every start is refused, `apps/desktop/src/daemon/work-item-start.ts`, after the archive and the delete. `apps/desktop/src/daemon/daemon-repositories.ts` takes the hold before it ends the first session and lets it go when the removal ends, however it ends.
3. **A delete or a removal that is refused after it held its work items sends the lists after its refusal (S4).** `apps/desktop/src/daemon/daemon-work-items.ts` and `apps/desktop/src/daemon/daemon-repositories.ts` do it, as the archive does since #1788. Without it the pane would stay without its offer until some other change sent the lists.
4. **The case of the lists' fields waits for the lists that carry the verdict (#1961, S7).** In `apps/desktop/test/daemon-creation-panes.test.ts`, the wait for the second commit also asks for the verdict in the same lists. The case alone changes.

Out:

1. **An archive sent while a removal that keeps the work items is under way.** It is taken today and stays so. The two acts then end the same panes, and the archive finds its work item gone, or archives it where the removal was refused. Neither issue names it.
2. **The other cases of the suite.** #1008 sorted them, and #1961 names one case.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A pane ends in a delete | Given a work item with two panes, one of which holds a conversation that can start again. When a client deletes the work item, and that pane ends before the other. Then no list sent before the delete's answer carries a `resume` for the pane, also once git removed the folder. | A case of `resumeOffer` in `apps/desktop/test/conversation-start.test.ts`, and a case on a running daemon |
| S2 A pane ends in a removal of its repository | Given S1, and a client that removes the repository, with its work items kept on disk or deleted. Then the same holds, for each work item of the repository from the removal's start of the hold, one whose delete has not begun yet among them. An archived work item's pane still says `archived`. | A case on a running daemon for each of the two removals |
| S3 A start during a removal that keeps the work items | Given such a removal that waits for a pane to end. When a client sends a `resume`, or a `start` in the work item. Then the daemon answers with the error of H1 and starts nothing, and the removal ends with `done` once the panes ended. | Cases on a running daemon. The second half of the case "refuses a removal where a pane's process has not exited within the wait" of `apps/desktop/test/daemon-repositories-panes.test.ts` is rewritten to it |
| S4 The act is refused | Given a delete or either removal that ended the pane and is then refused, as where another pane outlives the wait. Then the client is sent the refusal, and after it lists in which the pane offers its resume, where its place still stands. A resume sent then is taken. | A case on a running daemon for each of the three acts |
| S5 The daemon ends during the act | Given a daemon that ends while it holds a work item. Then the next daemon holds nothing, and offers the pane by what stands, as after any end. | No new case: the hold stands in memory alone, as those of an archive and a delete do |
| S6 A window or a daemon of another build | Given a window of an earlier build on this daemon. Then it draws no bar, since it reads an absent `resume` as nothing offered. Given this window on an earlier daemon, it draws the offer that daemon sends, and a press meets what that daemon answers. | The standing case of `paneOffer` in `apps/desktop/test/view-pane.test.ts`, "offers nothing on a pane whose process runs" |
| S7 The read of git is slow | Given a read of the records and git that began before the verdict was written, and that lists the second commit. When the case reads the lists. Then it waits for later lists, which carry the verdict and the second commit, and passes with each read of git 700 ms slower. | The case, under the hold of `frame/grounding.md` F5, red before the change and green after it |

## User flow

The work changes no flow a user follows. A pane that a delete or a removal ends shows no "Resume" for the seconds until it leaves the window, where it showed one that was refused or that made the removal fail.

## What the daemon could do beyond the issue

- **Start again, after a refused delete or removal, the panes the act had ended.** The daemon knows which panes it ended and holds each one's conversation. It would start agents with no word from the person, and each start costs tokens.
- **Name the pane that did not end in time.** A refused delete or removal says "A session did not end in time", and the daemon knows which pane it was. It is a sentence of three refusals and their cases, and outside both issues.

The work takes neither.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The error of an act that nothing can run for, in a work item whose repository is being removed with its work items kept: `the repository of work item <id> is being removed`. It stands after the sentences of an archive and of a delete and before the one of a folder that is gone. A removal that deletes the work items keeps the delete's sentence, `work item <id> is being deleted`. | The person, in the status line, and as the reason in the sentences a chain and a held hand act already build from it |
| H2 | `SessionInfo.resume` is absent for an ended pane whose work item is being deleted, or whose repository is being removed, unless the work item is archived or being archived, which still gives `archived`. No value of `ResumeRefusal` is added. | The window, of this build or an earlier one |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 작업의 워크트리가 없어졌거나, 작업의 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않으면 데몬은 이어 가지 않고, 칸이 그중 무엇인지 밝힙니다.
  to: 작업의 워크트리가 없어졌거나, 작업의 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않으면 데몬은 이어 가지 않고, 칸이 그중 무엇인지 밝힙니다. 작업을 지우거나 그 저장소를 빼는 동안에는 그 작업에서 아무것도 시작하지 않고, 끝난 칸은 이어 가기를 내놓지 않습니다. 그 일이 거절되면 다시 내놓습니다.
- change
  file: docs/architecture.md
  section: What a session survives
  from: The daemon does not resume where the work item's worktree no longer exists, where the work item's branch no longer exists, or where the agent no longer keeps the conversation, and the pane names which.
  to: The daemon does not resume where the work item's worktree no longer exists, where the work item's branch no longer exists, or where the agent no longer keeps the conversation, and the pane names which. While a work item is being deleted or its repository is being removed, nothing starts in the work item and an ended pane offers no resume, and it offers it again where the act is refused.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 보관되는 중인 작업은 보관된 작업으로 말합니다.
  to: 보관되는 중인 작업은 보관된 작업으로 말합니다. 작업을 지우는 중이거나 그 저장소를 빼는 중이면 막대가 그려지지 않습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: the sentence says which, an archive under way read as archived, and no button stands.
  to: the sentence says which, an archive under way read as archived, and no button stands. While the work item is being deleted or its repository is being removed, no bar is drawn.

## Statements of a rewritten fact

### R1 What an ended pane offers during a delete or a removal

*Scope* item 1 changes it.

```
git grep -nE 'PaneResume|ResumeRefusal|resumeOffer|an ended pane.*offer|ended pane offers' -- apps/desktop/src apps/desktop/test docs
git grep -nE 'Absent where the pane offers nothing|read only for a work item neither archived' -- apps/desktop/src
git grep -nE 'and the pane names which|그중 무엇인지 밝힙니다|보관되는 중인 작업은' -- docs
```

The first search also prints the lines that import, call or declare the names, and titles of cases. They state nothing of the fact.

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/conversation-start.ts`, "What an ended pane offers (`SessionInfo.resume`), or null where it offers" | rewritten |
| `apps/desktop/src/daemon/conversation-start.ts`, "Whether a folder stands, read only for a work item neither archived nor being archived." | rewritten |
| `apps/desktop/src/daemon/daemon-resume.ts`, "What an ended pane offers (`SessionInfo.resume`), or null where it offers nothing" | rewritten |
| `apps/desktop/src/shared/protocol-sessions.ts`, "What a pane whose process ended offers, for a kind that declares `resumes`" | rewritten |
| `apps/desktop/src/daemon/daemon-archive.ts`, "While it is under way the lists offer no resume of the work item's ended panes" | stands: it speaks of the archive alone |
| `apps/desktop/test/conversation-start.test.ts`, "What an ended pane offers with the store, the folder, the place and the record given" | rewritten, with the lists of reads its cases assert |
| `docs/architecture.md` *What a session survives*, "The daemon does not resume where the work item's worktree no longer exists" | rewritten |
| `docs/architecture.ko.md` *세션이 견디는 것*, "작업의 워크트리가 없어졌거나, 작업의 브랜치가 없어졌거나" | rewritten |
| `docs/design.md` *Components and their states*, "What an ended pane offers" | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, "프로세스가 끝난 칸이 내놓는 것" | rewritten |

### R2 When nothing starts in a work item

*Scope* item 2 changes it.

```
git grep -nE 'being deleted' -- apps/desktop/src
git grep -nE 'delete is under way|deletes them|archives and' -- apps/desktop/src
git grep -nE 'Without `delete` it removes nothing on disk' -- apps/desktop/src
```

The second search also prints comments that say a read is answered during a delete. They stand, since the work changes no read.

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/protocol.ts`, each comment that lists "being deleted" among the refusals of an act: of `resume`, `bringIn`, the retry of the pull request stage, the merge, `runSetup`, "Open pull request", the index acts, the push and the save of a file | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Sends a work item's pending comments as one batch", which lists a delete under way among its refusals | rewritten |
| `apps/desktop/src/shared/protocol.ts`, "Deletes a work item, archived or not", which says what starts during a delete | stands: it speaks of the delete alone |
| `apps/desktop/src/shared/protocol.ts`, "Without `delete` it removes nothing on disk" | rewritten: it says that nothing starts in the work items meanwhile |
| `apps/desktop/src/daemon/work-item-start.ts`, "Why nothing starts in a work item now, or null where something can, in", with the file's head and the comment of what it reads | rewritten |
| `apps/desktop/src/daemon/daemon.ts`, "The work items a delete is under way for, by their ids, from its first read" | stands, unless the build keeps the removal's hold in the same place |
| `apps/desktop/src/daemon/chain-turn.ts`, `daemon-chain-start.ts`, `daemon-conversations.ts`, `daemon-gate.ts`, `daemon-merge-pull-request.ts`, `daemon-panes.ts`, `daemon-pull-request.ts` and `daemon-resume.ts` of the same folder, each comment that lists "being deleted" | rewritten |
| `apps/desktop/src/daemon/archive-delete.ts`, "is being deleted", with the comment "The work items a delete is under way for" where another file repeats it | stands: an archive is refused at a delete and not at a removal that keeps the work items |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The second half of the case "refuses a removal where a pane's process has not exited within the wait, and one where a session started while it waited", in which a pane starts during the removal and the removal is refused | `apps/desktop/test/daemon-repositories-panes.test.ts` | Its fact goes: the start is refused now (S3), and the rewritten half holds that and the removal's `done`. The refusal for a session the person was not told of stays held by the cases that send such a removal from the start, in the same file and in `apps/desktop/test/daemon-repositories.test.ts` |

Framed 2026-12-24 by framer, before the build.
