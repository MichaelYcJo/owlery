# Design: a press on a finding keeps its click

The tree as read at `c81c330f179f13a181eb3ef2b2f0c7459efea620`.

## Scope

In:

1. The Changes tab takes each answer of the daemon that one of its requests waits for only once a press held in the window has ended and no menu of the tab stands open, in the order the answers came (S1 to S5). Its requests are the source's list, a file's lines, a finding's file and its fix, the line comments, the staging controls' acts, and the commit bar's commit, push, "New inspection" and "First inspection". A refusal counts as an answer. It is the hold the file of the Files tab has today, in `apps/desktop/src/renderer/draws.ts`, which from now on reads the menus of both tabs. A press on no control of the tab, under which the tab scrolls, is a drag and no click, and ends this wait, so the files it reaches show their lines.
2. What an answer of the daemon puts in front of the person waits for the end of a press (S6 to S8): the pane that started, the view of the work item that was made, the archive dialog, and the dialog of the records place after a registration. So does the leaving of a view whose work item the daemon's lists no longer hold.
3. The rule in both editions of `docs/architecture.md` (`## Rule changes`).

Out:

- **The four dialogs a `headless` message draws** (#1924). Pull request #1925 passes their draws through the same hold, in `takeHeadlessSession` of `apps/desktop/src/renderer/renderer.ts`. This work leaves that function as it stands, and neither work changes what the other builds on.
- **An answer that draws another part of the window's page in place**, such as a section of the view's right column, the inspection sheet or a dialog of its own. No such draw touches the Changes tab, so none takes a press on a finding. Each needs its own look at what the answer's lateness changes, and one pull request for all would be a large one.
- **The page loading anew after the connection to the daemon closed.** The page itself goes, and the daemon sent nothing.

## User scenarios & acceptance *(mandatory)*

"During the press" is between the press of the mouse's main button and its release, both on the button. The finding's button is "Open file" on the finding's sentence in the Changes tab.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a finding's answers | Given the finding's button is pressed before the daemon answered, when the finding's file, the fix's list and the fix's diff arrive during the press, one alone or all of them, then the release opens the file in the Files tab at the finding's lines | a case in the built app for each of the three answers and for all of them, red on the tree as read |
| S2 a refusal | The same where the daemon refuses one of the three | a case in the built app |
| S3 an answer drawn late | Given an answer came during a press whose click leaves the tab as it stands, then the tab draws the answer after the release. Where the click left the finding, as S1's does, the answer draws nothing and is said nowhere | a case in the built app |
| S4 the tab's other controls | Given a control the tab draws, such as a hunk's staging control or the count of the line comments, is pressed, when an answer that draws it anew arrives during the press, then the release does what the control says. Two answers that came during one press leave the tab as the later one says | a case in the built app |
| S5 the chooser | Given the menu of the tab's source stands open, when an answer arrives, then the menu stays open and the answer is drawn once it closed | a case in the built app |
| S6 a pane that starts | Given the finding's button is pressed, when the answer to an earlier press on the same work item starts a pane during the press, then the click reaches the button, and the pane then comes in front, as it does where the answer comes after the click | a case in the built app |
| S7 a work item that is made, and a dialog an answer opens | The same for the view of a work item that was made, the archive dialog, and the dialog of the records place after a registration | a case for each |
| S8 a work item that leaves the lists | Given the lists drop the view's work item during the press and another answer then has the view drawn, then the view stays until the release | a case |
| S9 no press and no menu | Then every answer is drawn at once, as today | the cases that stand |

## User flow

The work changes no flow a user follows: the same presses open the same places, and none is lost.

## What the daemon could do beyond the issue

- **Answer a finding's file, its fix's list and its fix's diff in one message.** The window would draw the finding once in place of up to four times. It costs a kind of message, and the window keeps the three reads for a daemon of an earlier build. It holds no press by itself, since one answer can still arrive during one.
- **Read a finding's file before the person presses its place.** The daemon could send it with the sheet, so the finding opens whole. It costs a read of git and a text in memory for each finding nobody opens.

Neither is taken.

## Data & interfaces

The work has no handover: it is one phase, no message of the protocol changes, and no other program reads the hold.

## Rule changes

- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: The repository's settings and the dialog of the records place take the answer to their plan the same way (#1645).
  to: The repository's settings and the dialog of the records place take the answer to their plan the same way (#1645). The Changes tab takes each answer it waits for the same way, and only once no menu of the tab stands open. Where the person presses in that tab on no button or field and the tab then scrolls, as at a drag of its scroll bar or of a selection, that tab's wait ends at once, so the files the person reaches show their lines. A work item's view, a pane in it or a dialog that an answer puts in front comes there only after the release (#1971).
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 저장소 설정과 기록 자리의 대화상자도 자기 계획의 답을 이와 같이 받습니다(#1645).
  to: 저장소 설정과 기록 자리의 대화상자도 자기 계획의 답을 이와 같이 받습니다(#1645). Changes 탭도 자기가 기다리는 답을 모두 이와 같이 받고, 탭의 메뉴가 열려 있으면 그 메뉴가 닫힐 때까지도 기다립니다. 이 탭에서 버튼이나 입력란이 아닌 곳을 누른 채 스크롤 막대나 글의 선택을 끌어 탭이 스크롤되면 이 탭의 기다림은 바로 끝나고, 사람이 이른 파일은 줄을 보여 줍니다. 데몬의 답이 앞에 세우는 작업 화면과 그 안의 pane과 대화상자도 버튼을 뗀 뒤에야 앞에 옵니다(#1971).

## Statements of a rewritten fact

### R1 Which answers of the daemon wait for a press and an open menu

*Scope* items 1 and 2 change the fact.

```
git grep -n -i -e "in the Files tab's file and its head" -e "Files tab's file waits too" -e "one hold and" -e "the Files tab's stand in" -e "take the answer to their plan the same way" -e "자기 계획의 답을 이와 같이" -- apps docs scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/draws.ts`, the comment at its top, "daemon's answers change of the Files tab's file waits too while a menu in" | rewritten |
| `apps/desktop/src/renderer/draws.ts`, the comment of the second hold, "The hold on a draw that an answer of the daemon, or a pause in the typing" | rewritten |
| `apps/desktop/src/renderer/press.ts`, the comment at its top, "The window's one hold and the Files tab's stand in ./draws" | rewritten |
| `docs/architecture.md` *Screen framework: Electron*, "The repository's settings and the dialog of the records place" | rewritten, by the first item of `## Rule changes` |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, "저장소 설정과 기록 자리의 대화상자도" | rewritten, by the second item of `## Rule changes` |

## Removes

- nothing
  why: the work passes draws that ran at once through a hold that stands, and takes out no unit, no case and no rule.

Framed 2026-12-25 by framer, before the build.
