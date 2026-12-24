# Design: the Changes tab keeps the person's place

The tree as read at `86f40ff06`.

One draw stands behind the five symptoms. Each time the Changes tab reads its list again, it empties itself, says "Reading the changes.", and builds a new element for every file. With the old elements go the person's place, keyboard and selection. The first change is that a read again keeps the elements that stand. After it, #952 needs no repair of its own, since no keyboard has to be carried across a read that takes nothing away. #1000 keeps a small one, since a file already drawn is not put back to its held height: the height of a file that was not drawn yet (item 10). #961 becomes smaller: it needs a rule for what still changes above the person. #958 has another cause, the editor's own drawing of its lines, and is repaired apart.

## Scope

In:

1. **A read again of the source in front keeps what stands** (`apps/desktop/src/renderer/diff-view.ts`), for a read that a move of the work item, "Refresh" or an answered act asks for (A1 to A5). The files that stand stay until the new list is answered. The new list then takes files out, puts files in, and draws a file's head again where what the head says changed. The lines of each file drawn at that moment are asked for again, and drawn again where they differ. The bar's elements that take the keyboard stay in the page.
2. **Where the person stands in the list is a subject of its own**, in `apps/desktop/src/renderer/changes-place.ts`: what is at the top of the view before a draw, and the scroll that puts it back there after the draw (A6 to A8, and from phase 2 A9). The draw of a file's lines is one of those draws, and the editor measures it at once (`HunksDrawing.measure` of `apps/desktop/src/renderer/diff-editor.ts`), since the browser does not hold the file under the bar in sight. A pressed file is put under the bar by a second function of the module, `standAt` (A14).
3. **The staging controls over a read again** (`apps/desktop/src/renderer/stage-controls.ts`): where the keyboard goes is read at the draw that takes the control away, and not at the ask, so no place is carried from one read to the next (A10, A11). A control's mark of an act on its way goes once a read of its file asked after the act's answer was answered, since the control may now outlive the answer, and a second press of a double click would send the act again (A12).
4. **A list that was refused is read again where the daemon's reason that holds the work item changed since the ask** (`WorkItem.handHeld`), so a folder that came back is read with no press (A13). `changesKey` in `apps/desktop/src/renderer/view/diff.ts` stays as it is.
5. **A press's place survives a read again that comes before its list is drawn** (A14).
6. **The line at the top of the view, and the line whose comment control has the keyboard, are found again in a file that is drawn again** (`apps/desktop/src/renderer/diff-editor.ts`, with item 2's module) (A9, A15).
7. **A scroll does not take the keyboard from the comment gutter for good** (#958) (`apps/desktop/src/renderer/drawn-keyboard.ts`, `apps/desktop/src/renderer/diff-editor.ts`, and `apps/desktop/src/renderer/diff-view.ts` for a file whose drawing was let go) (A16 to A18). The same keeper holds the keyboard of a hunk's staging control, over a scroll and in a file so long that its new drawing does not draw that hunk yet (A19).
8. **A read of a work item's branch that began earlier writes nothing over one that began later** (`apps/desktop/src/daemon/daemon-reads.ts`) (B1, B2). This is the empty reading #962 asks about (`frame/grounding.md` F8 to F10).
9. **The comments and cases that state the old draw**: the head comments of `apps/desktop/src/renderer/diff-view.ts` and `apps/desktop/src/renderer/stage-controls.ts`, the comment on `readBranchNow` in `apps/desktop/src/daemon/daemon-reads.ts`, and the cases that wait for a new bar in `apps/desktop/test/diff-view.test.ts` and `apps/desktop/test/line-comments-view.test.ts`, or for a control's mark to go at "Refresh" in `apps/desktop/test/hand-git-view.test.ts`.
10. **The held height of a file that is not drawn** (#1000) (`apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/diff-view.ts`): the room of its counted rows takes the editor's padding too, and the height a drawing left stands until the counts change (A20).

Out:

- Another source, another work item, a press of a changed file, of a commit or of a comment's place, and the return from a finding's file: each is a new opening and draws its list from nothing, as today.
- The tab leaving the front. It lets everything go so the window holds no drawing nobody sees (`docs/architecture.md` *Memory design*), and its place goes with it.
- The place of a list that a refusal replaced. The files are gone from the page, and the list drawn after the refusal opens at its top.
- The exact height of a file with lines of context or several hunks that was never drawn (#1000): `frame/plan.md` *Alternatives considered*, and Q1.
- A selection of text inside a file whose diff changed. Its lines are new ones.
- The dialogs that a role session's streamed text draws again, which a comment of #962 names. They stand outside this tab.
- The edited file and the file tree, which #1910 repairs.

## User scenarios & acceptance *(mandatory)*

"Read again" means a read of the source in front that no opening asked for. "Unchanged" means that the daemon gives the same body of the file as the one drawn. "The top of the view" is the edge under the bar.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 an unchanged file | Given the keyboard on a line's comment control of an unchanged file and a selection in its text, when a commit of another file moves the head, then the same control has the keyboard, the selection stands, and the file's elements are the ones that stood | a built-app case |
| A2 while the read is on its way | Given a list that stands, when a read again waits for its answer, then the files stand and take presses, and "Reading the changes." is not said | a built-app case that holds the page's list read |
| A3 a changed file | Given two drawn files, when a commit changes one of them, then that file shows the new lines and the other keeps its elements | a built-app case |
| A4 text being written | Given text in the commit message or in an open line comment of an unchanged file, when the head moves, then the field that stood still has the keyboard, the caret and the text, and did not leave the page | a built-app case that marks the field and reads that it never lost the keyboard |
| A5 a second read, a late answer, a refusal | When a second read starts before the first is answered, the first answer draws nothing. When a read again is refused, the refusal stands in place of the files, as today. When a file's lines are refused, the refusal stands in that file's place | the case of A2, with two reads held; the case that says the refusal of a folder that is gone |
| A6 a file added above | Given a file at the top of the view with files above it, when a commit adds a file above it, then the first file has the same distance to the top of the view as before | a built-app case |
| A7 a file above removed, or the file itself gone | When a file above leaves the list, A6 holds. When the file at the top of the view leaves it, the file after it stands at the top, or the last file where none is after it | a built-app case |
| A8 at the list's top | Given a tab that is not scrolled, when a file is added above the first, then the tab stays unscrolled and shows the new file | a built-app case |
| A9 the file being read changed | Given a line at the top of the view, when a commit adds lines above it in the same file, then that line is at the top again once the file's new drawing stands. Where the new diff no longer holds the line, the line nearest its place stands there | a built-app case that reads the line once the editor has measured the new drawing |
| A10 a staged file or hunk leaves | Given the keyboard on a staging control, when its act is answered and the list is read again, then the keyboard goes where `docs/design.md` says today: the control now at its place, the file after or before, or the commit message | the cases of `apps/desktop/test/hand-git-view.test.ts` |
| A11 a second read after a staging answer (#952) | Given A10, when another read starts while the read after the answer is on its way, then the keyboard ends where A10 says | a built-app case that holds the first read's answer |
| A12 a refused act | Given a staging control whose act the daemon refused on an unchanged file, then the control can be pressed again and keeps the keyboard | a built-app case |
| A13 the folder comes back | Given a head that moved while the folder was gone, so the tab says the refusal, when the daemon's lists no longer give that reason, then the list is drawn with no press. A hold that starts or ends over files that stand sends no read | a built-app case that moves the folder away and back, and counts the reads |
| A14 a press, then a read | Given a press of a changed file whose list is not drawn yet, when the head moves, then the list that is drawn stands at that file. The same holds for the place of a comment on the pull request | a built-app case that holds the list's read |
| A15 the gutter in a changed file | Given the keyboard on a line's comment control, when a commit changes the file and the new diff still holds the line, then that line's control has the keyboard. Where it does not hold it, the keyboard stays on the page | a built-app case |
| A16 a long scroll and back (#958) | Given the keyboard on a line's comment control, when a scroll takes the line out of the drawn lines and brings it back, then its control has the keyboard. The same holds where the whole file went out of the screen and its drawing was let go | a built-app case for each |
| A17 the person left | Given A16's line out of the page, when the person presses the pointer anywhere in the window or gives another element the keyboard, and the line comes back, then the gutter takes no keyboard | a built-app case |
| A18 a press on the page | Given the keyboard on a drawn control, when the person presses a part of the page that takes no keyboard, then the keyboard stays on the page through a later drawing of the lines, as today | the case of #65 in `apps/desktop/test/line-comments-view.test.ts` |
| A19 a hunk's staging control | Given the keyboard on a hunk's staging control, when a scroll takes its row out of the drawn lines and brings it back, then the control has the keyboard. When its act is answered in a file of many hunks, then the control of the hunk now at its place has it | a built-app case |
| A20 the held height (#1000) | Given an added file of fewer than 2,000 lines that the tab draws and that holds no comment, and that was never drawn, when it is first drawn, then its body keeps its height. Given a file let go off the screen, when its counts change, then it is held by the new counts, and otherwise at the height it was drawn at | a built-app case |
| B1 two reads cross | Given a slow read of a branch that began before a commit, and a read that began after it and ended first, when the slow one ends, then the daemon still holds the newer reading and tells no client the older one | a `process` case that orders the two reads |
| B2 the branch is gone | Given a held reading, when the latest read finds no branch, then the reading goes, as today | the same file |

## User flow

The work changes no flow a user follows: every control does what it did, at the place where the person left it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/renderer/changes-place.ts` exports `keepPlace`, which runs a given draw of the list and leaves the person where they stood. Everything in the tab that changes the height of what stands above the view in a list that stands goes through it | phase 2, which adds the line to it |

No message between the window and the daemon changes, and nothing stored does.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: Changes 탭은 아직 이 모듈을 거치지 않습니다(#962, #1301). 멈춘 작업의 질문에 답하는 입력란도 거치지 않습니다.
  to: Changes 탭은 diff가 바뀌지 않은 파일의 요소를 그대로 두고, 파일을 다시 그릴 때는 자기 규칙으로 키보드를 돌려줍니다. 줄의 코멘트 버튼은 그 줄을 따라가고, 스테이징 버튼은 그 파일의 버튼들 사이에서 있던 자리를 따라갑니다(#962, #1301). 멈춘 작업의 질문에 답하는 입력란은 이 모듈을 거치지 않습니다.
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: The Changes tab does not go through that module yet (#962, #1301). The fields that answer a parked work item's questions do not either:
  to: The Changes tab keeps the elements of a file whose diff did not change, and gives the keyboard back by rules of its own where it draws a file again: a line's comment control goes by its line, and a staging control by its place among the file's controls (#962, #1301). The fields that answer a parked work item's questions do not go through that module:
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 목록이 답하기 전까지 그 자리는 `--ink-muted`로 "Reading the changes."라고 말하고, 데몬의 거절은 `--state-failed`로 그 자리에 서며 그 아래에는 아무것도 서지 않습니다.
  to: 보기의 첫 목록이 답하기 전까지 그 자리는 `--ink-muted`로 "Reading the changes."라고 말합니다. 커밋 뒤처럼 같은 보기를 다시 읽는 동안에는 파일들이 그대로 서 있고, diff가 바뀌지 않은 파일은 그려진 채로 남으며, 스크롤한 사람은 읽던 곳에 그대로 있습니다. 데몬의 거절은 `--state-failed`로 파일들의 자리에 서며 그 아래에는 아무것도 서지 않고, 작업을 붙들던 이유가 바뀌면 목록을 다시 읽습니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 편집기가 줄을 다시 그리는 동안에도 열이 멈추는 자리의 줄이 그려지는 줄 안에 있는 한 키보드는 열에 남고, 그 줄을 밖으로 내보내는 스크롤은 키보드를 페이지에 둡니다(#958).
  to: 편집기가 줄을 다시 그리는 동안에도, diff가 스크롤되는 동안에도 키보드는 열에 남습니다. 스크롤이 열이 멈추는 자리의 줄을 그려지는 줄 밖으로 내보내면, 그사이 사람이 포인터를 누르거나 키보드를 옮기지 않은 한 그 줄이 다시 그려질 때 그 버튼이 키보드를 도로 받습니다(#958).
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 자기 일이 가는 동안에만 흐려집니다. 데몬이 거절하면 그 말이 탭의 막대에서 원천의 문장 아래에 `--state-failed`로 서고, 그 작업의 다음 일을 누르거나 그 답이 올 때까지 남습니다. | 단추와 같습니다. | 단추와 같습니다. | — | 고리. Tab이 파일과 그 hunk의 차례로 단추마다 닿습니다. 탭이 목록을 다시 읽은 뒤에는 키보드가 있던 단추의 자리에 선 단추가 키보드를 받고, 그 파일이 빠졌으면 다음이나 앞 파일의 단추가, 남은 파일이 없으면 커밋 막대의 칸이 받습니다. | 자기 일이 가는 동안.
  to: 자기 일이 가는 동안, 그리고 답이 온 뒤에는 탭이 그 파일을 다시 읽을 때까지만 흐려집니다. 그래서 더블 클릭의 두 번째 누름이 같은 일을 다시 보내지 않습니다. 데몬이 거절하면 그 말이 탭의 막대에서 원천의 문장 아래에 `--state-failed`로 서고, 그 작업의 다음 일을 누르거나 그 답이 올 때까지 남습니다. | 단추와 같습니다. | 단추와 같습니다. | — | 고리. Tab이 파일과 그 hunk의 차례로 단추마다 닿습니다. 탭이 목록을 다시 읽은 뒤에는 키보드가 있던 단추의 자리에 선 단추가 키보드를 받고, 그 파일이 빠졌으면 다음이나 앞 파일의 단추가, 남은 파일이 없으면 커밋 막대의 칸이 받습니다. 스크롤이 그려지는 줄 밖으로 내보낸 hunk의 단추는 줄의 코멘트 버튼처럼 키보드를 도로 받습니다. | 자기 일이 가는 동안, 그리고 답이 온 뒤 그 파일을 다시 읽을 때까지.
- change
  file: docs/design.md
  section: Components and their states
  from: Until the list answers the place says "Reading the changes." in `--ink-muted`, and a refusal of the daemon stands in its place in `--state-failed`, with nothing under it.
  to: Until a source's first list answers the place says "Reading the changes." in `--ink-muted`. While the source is read again, as after a commit, the files stay, a file whose diff did not change keeps its drawing, and a person who scrolled stays at what they were reading. A refusal of the daemon stands in the place of the files in `--state-failed`, with nothing under it, and the list is read again once what held the work item changed.
- change
  file: docs/design.md
  section: Components and their states
  from: The keyboard stays on the column while the editor draws its lines again, as long as the line of the column's stop stays among the lines it draws; a scroll that takes that line out leaves the keyboard on the page (#958).
  to: The keyboard stays on the column while the editor draws its lines again and while the diff scrolls: where a scroll takes the line of the column's stop out of the drawn lines, its control takes the keyboard back once the line is drawn again, unless the person pressed the pointer or moved the keyboard meanwhile (#958).
- change
  file: docs/design.md
  section: Components and their states
  from: It is greyed only while its own act is on its way. A refusal of the daemon stands in the tab's bar in `--state-failed`, under the source's sentence, until the next act of the work item is pressed or answered. | As a button. | As a button. | — | The ring. Tab reaches each control in the order of the files and their hunks. After the tab reads its list again, the control at the place of the one that held the keyboard holds it, or the control of the file after or before where the file left, or the commit bar's field where no file is left. | While its act is on its way.
  to: It is greyed only while its own act is on its way and, after the answer, until the tab has read its file again, so the second press of a double click does not send the act again. A refusal of the daemon stands in the tab's bar in `--state-failed`, under the source's sentence, until the next act of the work item is pressed or answered. | As a button. | As a button. | — | The ring. Tab reaches each control in the order of the files and their hunks. After the tab reads its list again, the control at the place of the one that held the keyboard holds it, or the control of the file after or before where the file left, or the commit bar's field where no file is left. A hunk's control that a scroll takes out of the drawn lines takes the keyboard back as a line's comment control does. | While its act is on its way and, after the answer, until its file is read again.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the scroll kept in pixels from the ask to the draw | `apps/desktop/src/renderer/diff-view.ts#askList` | *Scope* item 2 |
| the place of the staging control kept from the ask to the draw | `apps/desktop/src/renderer/diff-view.ts#askList` | *Scope* item 3, which reads it at the draw |
| the case's reads that the scroll in pixels is the same after a read again | `apps/desktop/test/diff-view.test.ts`, the case "reads its source again when the branch's head moves and at a press of Refresh, and keeps the person's scroll" | The case stays and reads the first file in sight and its distance to the top of the view (A6). Its counts of the reads stay |
| the wait for a control with no mark after "Refresh" while its act is on its way | `apps/desktop/test/hand-git-view.test.ts`, the case "reads the index once the daemon has answered a stage" | An unchanged file's control now keeps its mark. The case opens its source anew through the chooser, since a head that says something new keeps its buttons, and still holds that the read of the index waits for the answer |

## What the daemon could do beyond the issue

- **Name each file's content in the list.** Git's list already prints the two blob names of a file, and the daemon drops them. With them the window would ask again only for the files that changed. Not taken: a read again asks for the few files near the screen, as today, and nobody measured that cost as felt. No open issue holds it.
- **Count the rows of each file's diff**, so the window holds the exact height of a file with lines of context or several hunks before it draws it. Not taken, for the cost in Q1.
- **Mark the files that changed since the person last looked.** #913 holds it.

Amended 2026-12-24 by the orchestrator: *Scope* items 2, 3 and 7 with the row "Stage hunk" taken from *Out*, A19, H1, the four last changes of `## Rule changes`, and the second case of `## Removes`, each by what the build found (`trail/phases/`); and by round 1 (`trail/rounds/round-1.md`) the opening paragraph, *Scope* items 3 and 10, the *Out* item on #1000, A20 and the second item of *What the daemon could do beyond the issue*, and by round 2 (`trail/rounds/round-2.md`) A20.

Framed 2026-12-24 by framer, before the build.
