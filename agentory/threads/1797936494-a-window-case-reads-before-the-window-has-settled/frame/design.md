# Design: 1797936494-a-window-case-reads-before-the-window-has-settled

The tree as read at `0aeade92a`. The work takes #1800 and #1816.

## Scope

Three cases fail on a loaded machine. Whether the window is wrong in two of them is not known: the check's line and the chain's sentence disagreed for a moment, and a press on a sidebar line was lost. The work finds by a probe what the window does, and changes the window where a person would meet it, and the case where the case reads too early.

In scope:

1. **The check's line and the chain's sentence** (#1800). A probe names what the window draws between the two changes, and from which message of the daemon. Where one state of the daemon reaches the window in two messages, the case waits for the sentence as it waits for the line. Where the window draws one message at two moments, the window draws both at once.
2. **A press on a sidebar line** (#1816, item 2). A probe names why the release landed on another element: `apps/desktop/test/inspection-sheet-view.test.ts` presses a line, the window takes a list while the button is down, and no click reached the line. Where the window drew the sidebar while the button was down, or a drawing before the press moved the line, the window is changed so that a press a person makes is kept. Where the case pressed before the window stood still, the case waits.
3. **The daemon case that reads a branch's hotfix answer before the daemon's first read of the branch has ended** (#1816, item 1), in `apps/desktop/test/daemon-open-pull-request.test.ts`, waits for the state it reads. The build found that the work item stood in the lists, and that the branch had not been read.
4. **The case of the press names a loss of the focus** (#1816, item 2). The build found one way the window loses such a press, a `blur` more than a second before the release, and did not see it happen by itself. So where the case fails again, its message says whether the window heard a `blur` during the press, and when.

Out of scope:

- **The cases of the daemon** of #1755, #1815, #1753 and #1812, which another work item of the release holds.
- **A change of how the window looks.** No screenshot changes.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A check fails | Given a check of the inspector module that fails while its line and the chain's sentence stand in front, then the case waits for each, and the window never shows for longer than one message of the daemon a line that says failed beside a sentence that says running. | the probe's record of the messages and the drawings, and the case |
| S2. A press while the lists change | Given a press on a sidebar line and lists that arrive while the button is down, when the button is released on the same point, then the line's view opens. | the case as it stands, and a run of it under load with the drawings recorded |
| S3. A press right before the lists change | Given lists that arrive between the aim and the press, then the press opens the line the person pressed, or the case shows that no person's press can meet that order. | the probe, and a case where the window is changed |
| S4. A branch not yet read | Given a daemon that answers a new client before its first read of the work item's branch has ended, then the case waits for that read. | the case, with the daemon answering at once |
| S5. A press that loses its click | Given a press whose view does not open, then the case's message says whether the window lost the focus while the button was down. | the case's message, from a `blur` sent in a scratch copy |

## User flow

The work changes no flow a person follows.

## Data & interfaces

The work hands no form to another phase or party.

## What the daemon could do beyond the issue

The daemon holds each check's record, so it could name the cases that fail at a check's first run and pass at its second, run after run, with their counts. No part of it is built here.

## Rule changes

- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: A window that loses the focus ends it one second later, or at the release where the release comes first, so a press that a notification or another window interrupts keeps its click, and a press released outside the window holds the window's draws for up to that second.
  to: A window that loses the focus ends it ten seconds later, or at the release where the release comes first, so a press that a notification or another window interrupts keeps its click where it is released within them. A release outside the window, as the debugging port sends it, reaches the window and ends the wait at once, and where a release never reaches it, the window's draws wait for up to those ten seconds.
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: Before issue #977 a loss of the focus ended the wait at once, so a draw could replace the pressed button before its release and no click came: on 2026-12-02 a `blur` dispatched between a press and its release failed a built-app case with the message a loaded gate had given it (#626).
  to: Before issue #977 a loss of the focus ended the wait at once, so a draw could replace the pressed button before its release and no click came: on 2026-12-02 a `blur` dispatched between a press and its release failed a built-app case with the message a loaded gate had given it (#626). Before issue #1816 the wait ended one second after the loss of the focus: on 2026-12-22 a `blur` dispatched at a press held 1.2 s and 2.5 s, across an `inbox` that moved the lines, lost both clicks, and each release landed on the line a loaded gate had named (#1816). Whether that gate's window lost the focus is not known.
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 창이 포커스를 잃으면 기다림은 1초 뒤에 끝나고, 그 전에 버튼을 떼면 뗄 때 끝납니다. 그래서 알림이나 다른 창이 끼어든 누름도 클릭을 잃지 않고, 창 밖에서 뗀 누름은 창의 그리기를 1초까지 미룹니다.
  to: 창이 포커스를 잃으면 기다림은 10초 뒤에 끝나고, 그 전에 버튼을 떼면 뗄 때 끝납니다. 그래서 알림이나 다른 창이 끼어든 누름도 10초 안에 떼면 클릭을 잃지 않습니다. 디버깅 포트로 보내 보면 창 밖에서 뗀 것도 창에 전해져 기다림을 바로 끝내고, 뗀 것이 창에 끝내 전해지지 않으면 창의 그리기를 10초까지 미룹니다.
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 2026-12-02에 누름과 뗌 사이에 `blur`를 보낸 빌드한 앱 테스트는 부하가 걸린 전체 검사가 그 테스트에 냈던 메시지 그대로 실패했습니다(#626).
  to: 2026-12-02에 누름과 뗌 사이에 `blur`를 보낸 빌드한 앱 테스트는 부하가 걸린 전체 검사가 그 테스트에 냈던 메시지 그대로 실패했습니다(#626). 이슈 #1816 전에는 창이 포커스를 잃고 1초가 지나면 기다림이 끝났습니다. 2026-12-22에 줄을 옮기는 `inbox`를 사이에 두고 1.2초와 2.5초 동안 누른 채 누르는 순간 `blur`를 보냈더니 두 클릭이 모두 사라졌고, 뗀 곳은 부하가 걸린 전체 검사가 적었던 바로 그 줄이었습니다(#1816). 그 전체 검사에서 창이 포커스를 잃었는지는 알지 못합니다.

## Removes

Nothing.

Framed 2026-12-22 by the orchestrator, before the build.
