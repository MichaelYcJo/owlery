# Design: cases that read before what they read has arrived

The tree as read at `e838d36e1`.

## Scope

The product keeps a pane's last output at an archive and at an exit, and #1155 is its case reading too early. The runs that show it are in `frame/grounding.md` *Facts*. So the work changes test files and one rule of `docs/testing.md` *Waits* in both editions, and no file under `apps/desktop/src`.

In:

1. **The archive's case of #1155.** The first case of `apps/desktop/test/daemon-work-items-archive-panes.test.ts` asks for its first archive only once the daemon has sent a client the line the pane prints (S1).
2. **The other case with the same cause.** In `apps/desktop/test/daemon-panes-sessions.test.ts`, the case that keeps a session alive when its client leaves waits a fixed 500 ms for the pane to print `second`, and then reads the replay once. The line is printed after the first client's socket has closed, and the second client connects once the case has read that the line was printed (S2).
3. **A case that holds what #1155 asked of the product.** `apps/desktop/test/pty.test.ts` gains a case in which a process has printed, nothing has read its output yet, and the kill comes (S3).

Out:

- **#1277.** What it asks holds at the commit read. Pull request #1599 made both stand-in editors write their note whole by a rename, and the other waits on a file's existence were read for the race (`frame/grounding.md` *Facts*). The pull request closes it with that evidence and no change.
- **#1757.** What ended the child is named, and pull request #1776 removed it (`frame/grounding.md` *Facts*). The chain ended no child it should have left. So this work changes nothing for it. The issue stays open for its third *Done when* item, the count of hosted `unit` jobs, which the orchestrator keeps on the issue (`docs/roadmap.md` *Releases and the tracker*), and the pull request names the issue with no closing keyword.
- **#1479.** It is cut into a work item of its own, except the one wait of *Scope* item 2, and its issue stays open. `frame/plan.md` *Alternatives considered* gives the reason.
- **Output a pane's background process prints more than 200 ms after the pane's own process has ended.** node-pty closes the terminal by then. No issue asks for it, and no case reads it.

## What the daemon could do beyond the issue

Neither idea is in scope, since the work changes no product file. The orchestrator files them or adds them to an open issue.

- **The exit line of a pane that a signal ended could name the signal.** An archive ends the pane by a hangup, and its kept output then reads `[process exited with code 0]`, as a clean exit's does. The daemon already receives the signal at the pane's end. #1155's failures showed that line where a killed process stood behind it.
- **The daemon could count, for each test file, the gates in which it failed in the whole run and passed when run alone.** It keeps every gate's record, and #1155 gathered about eleven such sightings by hand, in comments, over two weeks. A file at its third sighting could be named to the person or to the orchestrator.

## User scenarios & acceptance *(mandatory)*

The person here is whoever reads a run of the suite: the owner, an agent or the broad gate.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1: a pane that prints late before an archive | Given the pane's process prints its line a second or more after its start, when the archive's case runs, then it waits for the line, archives after it, and passes; the replay after the restore still has to hold the line | the case of *Scope* item 1, run once with a delay of 1 s put before its `echo` and once as it is committed |
| S2: a pane that prints late while no client is connected | Given the pane prints `second` later than 500 ms after the first client left, when the case runs, then it waits for that print, and the replay the second client gets holds `first` and `second` | the case of *Scope* item 2, run once with a delay of 1 s put before its second `echo` and once as it is committed |
| S3: output nobody has read at the kill | Given a process has printed and the daemon's side has not read it, when the process is killed, then the output arrives before the exit is reported | the new case of *Scope* item 3 |
| S4: a pane that never prints | Given the line never comes, when either case of S1 and S2 runs, then it fails at the bound of `apps/desktop/test/waits.ts`, at the wait for the line and not at the replay | the wait each case takes, read in review |
| S5: a product that loses a pane's output at an archive | Given a daemon that drops the kept output at an archive, when the case of S1 runs, then it fails at its read of the replay | that read stays as it is, after the restore |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: it changes three test files and two documents, and no other program, person or phase reads a format it writes.

## Rule changes

- change
  file: docs/testing.md
  section: Waits
  from: A wait that a signal's handler runs, such as the harness's stop of the built app before its process exits, blocks in a loop of its own, since the handler gets no turn of the event loop, which the module's waits take between their reads.
  to: A wait that a signal's handler runs, such as the harness's stop of the built app before its process exits, blocks in a loop of its own, since the handler gets no turn of the event loop, which the module's waits take between their reads. A case whose fact needs its own thread to give the event loop no turn, such as output nobody has read at a kill, holds the thread in a wait of its own, bounded by `STATE_MS`, under a comment that says why the wait cannot go through `waits.ts`.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 프로세스가 끝나기 전에 하네스가 빌드한 앱을 멈추는 것처럼 시그널 핸들러가 하는 기다림은, 모듈의 기다림이 읽는 사이마다 받는 이벤트 루프의 차례를 핸들러가 받지 못하므로, 제 루프 안에서 스레드를 막고 기다립니다.
  to: 프로세스가 끝나기 전에 하네스가 빌드한 앱을 멈추는 것처럼 시그널 핸들러가 하는 기다림은, 모듈의 기다림이 읽는 사이마다 받는 이벤트 루프의 차례를 핸들러가 받지 못하므로, 제 루프 안에서 스레드를 막고 기다립니다. 죽이는 순간까지 아무도 읽지 않은 출력처럼, 테스트의 스레드가 이벤트 루프에 차례를 주지 않아야 사실이 서는 테스트는 `STATE_MS`를 한도로 하는 제 기다림으로 스레드를 붙잡고, 그 기다림이 `waits.ts`를 거칠 수 없는 까닭을 주석에 적습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The fixed wait of 500 ms for a line the pane prints, with its comment | `apps/desktop/test/daemon-panes-sessions.test.ts`, the case that keeps a session alive when its client leaves | The case's wait for the print replaces it. The behaviour the case holds, a replay of what a client missed, stays asserted in the same case |

Framed 2026-12-23 by framer, before the build.
