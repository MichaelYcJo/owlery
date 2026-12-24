# Design: cases that read before what they read has arrived

The tree as read at `5d64f8d7f654580f334b17ab70dabbb6983e4214`.

## Scope

In:

1. **The daemon lists no resume for an ended pane while an archive of its work item is under way (#1788, S1, S2).** An archive ends the work item's panes before it stores the archive, and each pane's end sends the lists. In those lists the daemon offers a resume that it would refuse if a person asked for it. The offer (`apps/desktop/src/daemon/conversation-start.ts`, which `apps/desktop/src/daemon/daemon-resume.ts` calls) reads an archive under way as it reads a stored one, and gives `archived`. Where such an archive ends refused, `apps/desktop/src/daemon/daemon-archive.ts` sends the lists after the refusal, so the resume is offered again.
2. **A read of the pull request that a chain's run made the watch drop does not set the next read's wait (the newest comment of #1008, S3, S4).** The watch in `apps/desktop/src/daemon/daemon-pull-request.ts` stores nothing of a read that ends while the work item's chain runs. It leaves the time the next read is due as it was, so the watch's turn at the end of the run reads the pull request.
3. **One helper of the suite waits for the daemon's read of git at a client's connection (#1008, #1847, S5).** `listsRead` (H1) stands in `apps/desktop/test/daemon-run.ts`. `withStoredWorkItems` and `handedOver` of that file call it in place of their two copies of the same lines.
4. **Seven cases wait for that read through the helper (S5).** `frame/grounding.md` F1 names them with what each read too early.
5. **Two cases of a gate read the stage once the client was sent it (the newest comment of #1008, S6).** Each waits for a file the gate's command writes, and then reads the stage from the lists. In `apps/desktop/test/chain-gate-closed.test.ts`, that is the case H4 of #141. In `apps/desktop/test/chain-gate.test.ts`, it is the case that runs one gate at a time across repositories, at its read of the second gate. Each also waits for lists whose newest stage is a gate at work that no longer waits for the machine.
6. **The case of a control that is gone waits until the inbox no longer lists the draft (the newest comments of #1008, S7).** In `apps/desktop/test/keyboard-place.test.ts`, K4 writes a new list of drafts, presses Refresh and counts the rows after the first draw. The daemon answers a refresh without waiting for its read of the drafts, so K4 also waits until the row of the draft it took out has left the inbox. The file's one other case that writes the drafts before it refreshes, K2, waits for the new draft's row already.
7. **Every clear of a client's messages is sorted.** `frame/grounding.md` *The clears* holds the sort that #1008 asks for. A clear it calls safe is not changed.

Out:

1. **A resume offered while a delete of the work item, or a removal of its repository, is under way.** The daemon refuses that resume at a delete. At a removal of a repository that keeps the work items it can start it, and the removal is then refused (the inspection's probe). The pane leaves the lists once the act ends. No case failed on it. The report to the orchestrator holds the text of an issue.
2. **When `ready` goes out.** The daemon waits a bounded time for its read of git, sends `ready`, and sends what the read finds after it. The window takes the later lists, so no person is left with the early ones.
3. **A read of the pull request that is dropped for another reason than a chain's run**, such as a press of "Merge" that stored the pull request meanwhile. Whoever stored it sets the next read.
4. **#1755.** Its cause is a folder's cleanup, and not a read that came early.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A pane ends in an archive | Given a work item whose pane holds a conversation that can start again. When a client archives the work item, and the pane's end is listed before the archive is stored. Then the lists sent in between give the pane `{ can: false, why: "archived" }`. | A case of `resumeOffer` in `apps/desktop/test/conversation-start.test.ts`. The two S9 cases of `apps/desktop/test/daemon-resume.test.ts`, unchanged, under the probe of `frame/grounding.md` F2, red before the change and green after it |
| S2 The archive is refused after a pane ended | Given an archive that removes the folder. When it ends a pane and is then refused, as where the folder changed since the person read the plan. Then the client is sent the refusal, and after it lists in which the pane offers its resume. | A case on a running daemon, in the file the crafter picks |
| S3 A chain's run covers the read | Given a followed pull request whose read is under way. When the work item's chain starts before the read ends, and the run ends after it. Then, where the watch still follows the pull request, its turn at the run's end reads it from GitHub again, and does not wait `prRestPollMs` or `prPollMs` from the dropped read. | A case on a running daemon that holds the stand-in for `gh`, with `prRestPollMs` and `prPollMs` longer than the case's limit. A8 of `apps/desktop/test/daemon-merge-pass.test.ts`, unchanged, under the probe of F3 |
| S4 The run stored its own pull request | Given S3, where the chain's pull request stage stored the pull request and set its next read. When the run ends. Then that time stands. | The standing cases of `apps/desktop/test/chain-pull-request.test.ts` |
| S5 The read of git ends after `ready` | Given a daemon whose first read of git ends only after `ready` was sent. When one of the seven cases reads the lists. Then it reads what that read found. | Each case run with `readyWaitMs` 0 and the read held, red before the change and green after it |
| S6 The lists come after the gate's sign | Given the gate's command has written its file. When the lists that hold the stage at work reach the client later. Then each of the two cases still reads that stage. | Both cases, the one of three rows among them, with each message handed to the client 400 ms late, red before the change and green after it |
| S7 The drafts are read late | Given K4 has written a list without the draft whose control has the keyboard. When the read of the drafts ends after the refresh was answered. Then K4 still finds the two drafts of the new list and the keyboard on the page. | K4 with the stand-in for `gh` answering the read of the drafts 1 s late, red before the change and green after it |

## User flow

The work changes no flow a user follows. A pane that an archive ends shows the archived state from its end on, where it could show a resume button for the moment before the archive was stored.

## What the daemon could do beyond the issue

- **Keep a ledger of each case's failures across runs and branches.** #485 holds it. The cases the issues report each failed once and passed on a rerun, and nothing beside the issues says that they are of one kind.
- **Read each open pull request once at a connection.** #1443 holds the second read. *Scope* item 2 does not change it.

Neither is cheap inside this scope, so the work takes neither.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `listsRead(c)`, exported by `apps/desktop/test/daemon-run.ts`. It takes a client that was sent `ready`, sends `readLists`, waits for the `done` that answers it, and gives the newest `inbox` the client holds. It clears no message. | The person or agent that writes a later case, through `docs/testing.md` *Waits* |

No message between the daemon and the window changes its form. The refusal `archived` stands in the protocol already.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR 하나는 검사가 도는 동안이나 GitHub의 head가 데몬이 올린 커밋이 아닌 동안에는 많아야 30초에 한 번, 그 밖에는 많아야 5분에 한 번 읽고, 클라이언트의 인사와 사람의 새로 고침은 PR마다 곧바로 읽습니다.
  to: PR 하나는 검사가 도는 동안이나 GitHub의 head가 데몬이 올린 커밋이 아닌 동안에는 많아야 30초에 한 번, 그 밖에는 많아야 5분에 한 번 읽고, 클라이언트의 인사와 사람의 새로 고침은 PR마다 곧바로 읽습니다. 작업의 체인이 도는 동안 끝난 읽기는 아무것도 저장하지 않고 이 간격도 새로 시작하지 않으므로, 데몬은 그 실행이 끝날 때 PR을 다시 읽습니다. 실행이 다음 읽기의 시각을 정했거나 더는 지켜보지 않는 PR이면 그때 읽지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It reads one at most once each 30 seconds while its checks run or GitHub's head is not the commit the daemon pushed, and at most once each 5 minutes otherwise, and a client's hello and the person's refresh read each one at once.
  to: It reads one at most once each 30 seconds while its checks run or GitHub's head is not the commit the daemon pushed, and at most once each 5 minutes otherwise, and a client's hello and the person's refresh read each one at once. A read that ends while the work item's chain runs stores nothing and starts no such wait, so the daemon reads the pull request again as the run ends, unless the run set the time of the next read or the pull request is no longer followed.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업의 폴더나 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않거나, 작업이 보관되었으면, 문장이 그중 무엇인지 말하고 단추는 서지 않습니다.
  to: 작업의 폴더나 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않거나, 작업이 보관되었거나 보관되는 중이면, 문장이 그중 무엇인지 말하고 단추는 서지 않습니다. 보관되는 중인 작업은 보관된 작업으로 말합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Where the work item's folder or branch is gone, the agent no longer keeps the conversation, or the work item is archived, the sentence says which, and no button stands.
  to: Where the work item's folder or branch is gone, the agent no longer keeps the conversation, or the work item is archived or being archived, the sentence says which, an archive under way read as archived, and no button stands.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: **자기가 보낸 일 뒤에 데몬의 기록이나 저장소나 git을 읽는 테스트는 데몬이 그 일에 답했다는 표시가 온 뒤에 읽고, 데몬의 타이머에 걸린 것이 사실인 테스트는 벽시계를 읽는 대신 그 타이머가 기다리는 것을 붙잡습니다.** 표시는 그 일의 `requestId`를 단 답, 그 일이 정한 상태를 담은 목록, 또는 그 일의 답 뒤에 `apps/desktop/test/daemon-run.ts#settled`가 기다리는 거절입니다.
  to: **자기가 보낸 일 뒤에 데몬의 기록이나 저장소나 git을 읽는 테스트는 데몬이 그 일에 답했다는 표시가 온 뒤에 읽고, 데몬의 타이머에 걸린 것이 사실인 테스트는 벽시계를 읽는 대신 그 타이머가 기다리는 것을 붙잡습니다.** 표시는 그 일의 `requestId`를 단 답, 그 일이 정한 상태를 담은 목록, 그 일의 답 뒤에 `apps/desktop/test/daemon-run.ts#settled`가 기다리는 거절, 또는 클라이언트가 연결될 때 데몬이 git에서 읽는 것이라면 `apps/desktop/test/daemon-run.ts#listsRead`가 주는 목록입니다. `ready`는 그 읽기를 `readyWaitMs`까지만 기다리므로, 읽기가 찾은 것보다 먼저 올 수 있습니다.
- change
  file: docs/testing.md
  section: Waits
  from: **A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come, and a case whose fact turns on a timer of the daemon holds what the timer waits on rather than reading the wall clock.** A sign is the answer that carries the act's `requestId`, the lists that carry the state the act set, or the refusal `apps/desktop/test/daemon-run.ts#settled` waits for after the act's answer.
  to: **A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come, and a case whose fact turns on a timer of the daemon holds what the timer waits on rather than reading the wall clock.** A sign is the answer that carries the act's `requestId`, the lists that carry the state the act set, the refusal `apps/desktop/test/daemon-run.ts#settled` waits for after the act's answer, or, for what the daemon reads from git as a client connects, the lists `apps/desktop/test/daemon-run.ts#listsRead` gives. `ready` waits for that read no longer than `readyWaitMs`, so it can come before what the read finds.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The `requestId` of `withStoredWorkItems`' own read of the lists | `apps/desktop/test/daemon-run.ts#STORED_READ` | `listsRead` numbers its own requests |
| The `requestId` of `handedOver`'s own read of the lists | `apps/desktop/test/daemon-run.ts#HANDED_READ` | the same |
| The comment that the daemon reads each count before it answers its first hello | `apps/desktop/test/daemon-creation-panes.test.ts` | It is wrong: `ready` can go out first (`frame/grounding.md` F1) |

Framed 2026-12-24 by framer, before the build.
