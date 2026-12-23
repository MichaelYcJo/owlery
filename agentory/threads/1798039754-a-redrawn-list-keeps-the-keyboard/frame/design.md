# Design: a redrawn list keeps the keyboard

The tree as read at `e5d831c616bc0995701ce116ac643ab709e3f53c`.

Words used below. A **draw** is code of the window that puts new elements in place of the ones that stand. The **keyboard** is on the element the page sends keys to; it is on the **page** where no control has it. A **control** is an element a person can put the keyboard on. A **place** is the part of the window one draw fills.

## Scope

1. **One module of its own gives the keyboard back after a draw**, `apps/desktop/src/renderer/keyboard.ts`, by H1. Each draw of items 2 to 4 goes through it.
2. **The lists**: the sidebar with its status line's update notice (`apps/desktop/src/renderer/sidebar.ts`), the lines of the inbox, the history and the archived screen (`apps/desktop/src/renderer/list.ts`) with the inbox's rows of drafts, failed tags and failing cases (`apps/desktop/src/renderer/drafts.ts`, `apps/desktop/src/renderer/failing-cases.ts`), and the summary (`apps/desktop/src/renderer/summary.ts`). K1 to K5.
3. **The work item's view**: its facts, its detail, its pane tabs and its place tabs (`apps/desktop/src/renderer/work-item-view.ts`, `apps/desktop/src/renderer/tabs.ts`), its column (`apps/desktop/src/renderer/column.ts`), the pull request's comments (`apps/desktop/src/renderer/pull-request-comments.ts`), the inspection sheet (`apps/desktop/src/renderer/sheet.ts`), and the head and the text of the Files tab's file (`apps/desktop/src/renderer/files-view.ts`). K6 to K8.
4. **The dialogs and the usage panel**: Accounts, "Open a release", the settle, the adoptions, the hidden repositories, the picked issues of the form "New work item" and the usage panel (`accounts.ts`, `release-dialog.ts`, `settle.ts`, `adoptions.ts`, `repository-dialogs.ts`, `issue-field.ts` and `usage.ts` of `apps/desktop/src/renderer/`). K9 and K10. The archive's folders need no change: their list is emptied before a new plan comes, so no draw replaces a row with the same row.
5. **The dialog "Open a release" draws the daemon's answers through the window's hold on its draws** (`apps/desktop/src/renderer/draws.ts`), so an answer takes no press from its button. This is a lost click and no lost keyboard. K11.
6. **The suite's harness sends a press again where it landed beside its field**, `apps/desktop/test/built-app-presses.ts`. This is what kept the title of "New work item" from its text, and no draw did. K12 and K13.
7. **The rules** of `## Rule changes`.

### Out

- **The Changes tab**: its files, its bar and its line comments. Its draws lose the keyboard too (`frame/grounding.md` F6), and #962, #1301, #952 and #958 hold them, the first with a change of when that tab draws at all.
- **A Space or an Enter held down while a draw comes.** The key goes up on another element than it went down on, so no click may come. #248 keeps it; this work delivers the first item of #248's *Done when*.
- **A draw that already leaves the element standing or has a rule of its own for where the keyboard goes**: the Files tab's tree, its commit bar, the line comments' field, the stage's controls, the question screen, the Machine dialog and the Settings dialog. `frame/grounding.md` F7 says how each does it.
- **The form "New work item" moving when its plan answers.** It is no draw of the title. #1645 holds the same fault of the repository settings dialog, and the hand-back holds the text to add there.
- **Which of the harness's presses the hosted run of #1538 lost.** The run is over. K11 repairs the one way a probe showed to give its message.

## User scenarios & acceptance *(mandatory)*

"A draw" in K1 to K10 is one the daemon's message or a refresh causes while the person does nothing, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| K1 a row of the sidebar | Given the keyboard on a work item's row, on a repository's head, on its "+" or "…" button, or on the row of the hidden repositories, when the sidebar is drawn, then the keyboard is on the same control of the new sidebar, and F10 opens that work item's menu | a built-app case that has the lists drawn between the focus and the key |
| K2 a row of the inbox | Given the keyboard on a work item's line, a draft's row, its "Publish…", a failed tag's row or "Copy issue", when the inbox is drawn, then it is on the same control, and Enter does what that control does for the same work item, draft, tag or case, also where rows were added or taken away above it | a built-app case with an Enter after a draw, and one with a row added above |
| K3 a line that is gone | Given the keyboard on a line of the inbox, the history or the archived screen, when a draw leaves that work item out, then the keyboard is on the line the list selects in its place, and on the page where the list is empty | a built-app case that takes the work item off the list |
| K4 any other control that is gone | Given the keyboard on a control whose subject the draw leaves out, or which stands disabled or hidden after it, then no other control takes the keyboard, and Enter and Space act on no control. In the inbox and the history, those screens' own Enter opens the selected line, as it does wherever the keyboard is on the page. The summary's main control, the settle's "Close" and the usage panel take it as they do today | a built-app case with a draft's "Publish…" whose draft was published |
| K5 the keyboard elsewhere | Given the keyboard on a field, a pane or a control outside the place drawn, when the place is drawn, then the keyboard, its selection and what the person types stay where they are | a case on the search field with the inbox drawn |
| K6 the view | Given the keyboard on a control of the view's facts, detail, tabs, column, comments or inspection sheet, when the view is drawn, then it is on the same control. The buttons #350 and #1842 repaired keep what they have. "Stop" and "Show output" are named by the run they act on, so a new run's is another control. The fields that answer a parked work item's questions have no address: they are drawn empty once the questions change, and a key meant for the old answer would act on the new one | built-app cases on "Open file" of a changed file and on a place's tab; the cases of #350 and #1842 that stand |
| K7 the head of an open file | Given the keyboard on "Open in editor" in the Files tab, when a commit changes that file with nothing unsaved, then the keyboard is on that button | a built-app case with a commit |
| K8 the text of an open file | Given the keyboard in the text of a file that can be edited, when a commit changes that file with nothing unsaved, then the keyboard is in the new text, with the cursor on the line of the same number, or on the last line where the file is now shorter | the same case |
| K9 a dialog's row | Given the keyboard on a button, a box or a field of a row in a dialog of *Scope* item 4, when the dialog is drawn, by the daemon's message or by the person's own press of that control, then it is on the same control, by K4 where that is gone. "Continue", which reads the plan of a release that stopped, and "Continue with this setup", which runs it, are two controls, so a repeated Enter runs no setup nobody read | built-app cases on the hidden repositories' "Show" and a release's "Publish…" |
| K10 a field being typed in | Given a new name typed in part in the Accounts dialog, or a word in the release dialog, when a message draws the dialog, then the field holds what the person typed, with the keyboard and the selection | a built-app case for the account's name; the release dialog's case that stands |
| K11 a press while the release dialog waits for an answer | Given the main button held on a control of "Open a release", when the daemon's answer arrives and the button is released, then the control does what it does, and the answer is taken and drawn after it. The whole answer waits and not its drawing alone, a refusal among them, so no press acts on a plan or an issue the person had not seen. The refusal of a request the dialog keeps no wait on, such as the answer to who merges, is said by the status line at once and draws nothing in the dialog | a built-app case that holds a press across a late answer |
| K12 a press beside its field | Given a harness's check that read the field at the point, when the press lands on an element that only holds the field, such as the form's own ground, then no listener of the page hears that press and it is sent again until it lands on the field | a case of `apps/desktop/test/built-app-presses.test.ts` that moves the field between the check and the press |
| K13 a press on an element that takes no pointer | Given a harness's check that itself read an element holding the one named, when the press lands on the very element the check read, then it counts as landed. A press on another holder is sent again | the case that stands there |
| K14 what a person sees | Given a control the mouse put the keyboard on, when it is drawn again, then no focus ring appears that did not stand before, and nothing scrolls | read by the K1 or K2 case; `frame/grounding.md` F5 |

No case waits longer than it does today.

## User flow

The work changes no flow a user follows: each control does what it did, and still has the keyboard after a draw.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **`keepKeyboard(place: HTMLElement, draw: () => void, gone?: () => HTMLElement \| null): void`**, exported by `apps/desktop/src/renderer/keyboard.ts`. It runs `draw` once, always. Where the keyboard was on an element inside `place` that carries the attribute **`data-keyboard`**, or inside one that does, and the draw left the keyboard on the page, it gives the keyboard, with no scroll, to the element of `place` whose `data-keyboard` has the same value. A text field gets its selection back. Where no such element takes the keyboard, it goes to what `gone` returns, and to nothing where `gone` is absent or returns null. Where the draw itself put the keyboard on a control, or the old element still stands and can take the keyboard, it does nothing. A control the draw disabled or hid counts as gone. | phases 3 and 4 |
| H2 | **The value of `data-keyboard`** names what the control does and, where it acts on one of several things, which one, by what the daemon, git or GitHub names that by: a work item's or a repository's id, a tag, a path, a commit, a decision's directory and number, the name of a check or of a test's case. It holds nothing else the window shows, such as a position in a list, an age or the label of a button. Two controls of a place hold the same one at a draw only where their presses do the same thing, as for a place that one finding names twice. A control with no value gets no keyboard back. | phases 3 and 4, and whoever adds a control to a place drawn again |
| H3 | **The built-app cases of K1 to K10 stand in `apps/desktop/test/keyboard-place.test.ts`**, K11's in `apps/desktop/test/draft-releases-view.test.ts`, and some of K6 and K9 in the files whose worlds hold their place, which `trail/phases/phase-3.md` and `phase-4.md` name, and some of K6, K9 and K11 in `decisions-and-questions.test.ts`, `gate-line-view.test.ts`, `work-item-form.test.ts` and `release-dialog.test.ts`. The first two stand so since the check lines of `## Rule changes` name both. | phases 3 and 4, and the settle |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 버튼을 떼면 클릭이 눌렀던 요소에 간 뒤에 그 부분마다 한 번씩 그립니다.
  to: 버튼을 떼면 클릭이 눌렀던 요소에 간 뒤에 그 부분마다 한 번씩 그립니다. "Open a release" 대화상자는 자기가 기다리는 데몬의 답도 버튼을 뗀 뒤에야 받습니다. 그래서 그 안에서 누른 것은 사람이 누를 때 본 내용에 작용하고, 그사이 온 답은 클릭 뒤에 그려집니다(#1538). 릴리즈를 누가 머지할지 고른 답처럼 대화상자가 기다리지 않는 요청이 거절된 것은 미루지 않습니다. 그 거절은 상태 줄이 바로 알리고, 대화상자는 그 때문에 다시 그리는 것이 없습니다.
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts
  to: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts apps/desktop/test/draft-releases-view.test.ts
- add
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  to: **키보드는 목록이나 작업 화면이나 대화상자의 줄을 다시 그려도 제자리에 있습니다. 그리기가 키보드가 있던 버튼이나 줄을 새것으로 바꾸면, 새로 그린 같은 버튼이나 줄이 키보드를 받습니다.** 그리기는 있던 요소를 새 요소로 바꾸고, Chromium은 키를 받던 요소가 사라지면 그 뒤의 키를 페이지에 보냅니다. 그래서 사이드바의 저장소들과 상태 줄, 작업함과 기록과 보관 화면의 줄들, 요약 화면을 그리는 일은 `apps/desktop/src/renderer/keyboard.ts`를 거칩니다. 작업 화면에서 사실들과 상세, 탭들, 데몬의 체인 목록, PR의 체크와 다른 사람이 쓴 글, 검수 시트, Files 탭에 연 파일의 머리를 그리는 일도 그렇습니다. 계정 대화상자, "Open a release" 대화상자, settle의 대화상자, 공유 워크플로 대화상자, 숨긴 저장소 목록의 줄과, "New work item" 양식에서 고른 이슈와 사용량 패널의 계정을 그리는 일도 이 모듈을 거칩니다. 이 그리기가 새것으로 바꾸는 버튼과 줄은 저마다 주소를 답니다. 주소는 그것이 하는 일을 적고, 여럿 가운데 하나에 작용하면 그것이 어느 것인지도 적습니다. 대상은 id나 태그나 경로나 체크의 이름처럼 데몬과 git과 GitHub이 부르는 것으로 적으며, 위치나 지난 시간이나 버튼에 적힌 글자처럼 화면에 보이는 다른 것으로는 적지 않습니다. 한 번에 그리는 부분 안에서 두 버튼이 같은 주소를 갖는 것은 누르면 같은 일을 할 때뿐입니다. 그래서 줄이 움직여도 거기서 누른 Enter는 사람이 고른 작업이나 초안이나 실패한 테스트나 파일에 작용합니다. 키보드를 돌려줄 때는 아무것도 스크롤하지 않고, 어떤 줄도 선택하지 않고, 없던 테두리를 보이지 않고, 그사이 키보드를 받은 다른 요소에서 빼앗지 않습니다. 그 버튼이 사라졌으면 다른 버튼이 키보드를 받지 않습니다. 받으면 다음 Enter가 사람이 고르지 않은 것을 누르기 때문이며, 그 뒤의 키는 키보드가 어느 버튼에도 없을 때 하는 일을 합니다. 목록의 줄만은 다릅니다. 목록이 그 자리에서 대신 고른 줄이 키보드를 받는데, Enter가 이미 그 줄을 열기 때문입니다. 요약 화면에서는 주 버튼이, settle의 대화상자에서는 "Close"가, 사용량 패널에서는 패널 자신이 받으므로 Escape가 여전히 패널을 닫습니다. 사람이 글자를 치고 있는 입력란은 계정의 새 이름처럼 친 글과 선택을 그대로 둡니다. Files 탭에 연 파일의 글에 키보드가 있을 때, 저장하지 않은 편집이 없고 커밋이 그 파일을 바꾸면 새 글이 키보드를 받고, 커서는 같은 번호의 줄에, 글이 더 짧아졌으면 마지막 줄에 섭니다. Changes 탭은 아직 이 모듈을 거치지 않습니다(#962, #1301). 멈춘 작업의 질문에 답하는 입력란도 거치지 않습니다. 그 입력란은 질문이 바뀔 때만 새로 그려지고 그때 비어 있으므로, 앞의 답에 치려던 키가 새 답에 작용할 수 있기 때문입니다. 2026-12-24에 사이드바의 줄과 작업함의 줄에 키보드를 두고 목록을 한 번 그려 보았더니 매번 키보드가 페이지로 갔고, 부하 아래에서 Enter와 F10을 잃은 테스트들이 적은 것과 같았습니다(#1538, #1855).
    check: apps/desktop/test/keyboard-place.test.ts
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: It then draws each of them once, after the click has reached the element that was pressed.
  to: It then draws each of them once, after the click has reached the element that was pressed. The dialog "Open a release" also takes the daemon's answers it waits for only once the button is released, so a press in it acts on what the person saw under it, and an answer that came meanwhile is drawn after the click (#1538). The refusal of a request the dialog keeps no wait on, such as the answer to who merges a release, is not held: the status line says it at once, and the dialog draws nothing for it.
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts
  to: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts apps/desktop/test/draft-releases-view.test.ts
- add
  file: docs/architecture.md
  section: Screen framework: Electron
  to: **The keyboard outlasts a draw of the lists, of a work item's view and of a dialog's rows: where a draw replaces the control that has the keyboard, the same control of the new drawing takes it.** A draw puts new elements in place of the old ones, and Chromium sends the keys to the page once the element that had them is gone. So the draws of the sidebar's repositories, of its status line, of the lines of the inbox, the history and the archived screen, and of the summary go through `apps/desktop/src/renderer/keyboard.ts`, and so do those of a work item's view: its facts, its detail, its tabs, the list of the daemon's chain, its pull request's checks and what others wrote on it, the inspection sheet, and the head of the file open in the Files tab. The rows of the Accounts dialog, of "Open a release", of the settle's dialog, of the dialog of shared workflows and of the hidden repositories go through it too, with the issues picked in the form "New work item" and the accounts of the usage panel. Each control a draw replaces there carries an address, which names what it does and, where it acts on one of several things, which one, by what the daemon, git or GitHub names that by, such as an id, a tag, a path or the name of a check, and by nothing else the window shows, such as its position, an age or the label of a button. Two controls of one drawn part share an address only where their presses do the same thing. An Enter on it then acts on the work item, the draft, the failing case or the file the person chose, also where rows moved. The give-back scrolls nothing, selects no line, shows no ring that did not stand, and takes the keyboard from no element that has it by then. Where the control is gone, no other control takes the keyboard, since the next Enter would press something the person did not choose, and the keys then do what they do with the keyboard on no control. A list's line is the exception: the line the list selects in its place takes it, as Enter opens that one already. On the summary the main control takes it, in the settle's dialog "Close", and in the usage panel the panel itself, so Escape still closes it. A field a person types in keeps its text and its selection, as an account's new name does. Where the text of the file open in the Files tab has the keyboard and a commit changes that file with nothing unsaved, the new text takes it, with the cursor on the line of the same number, or on the last line of a shorter text. The Changes tab does not go through that module yet (#962, #1301). The fields that answer a parked work item's questions do not either: they are drawn anew only where the questions changed, and stand empty then, so a key meant for an old answer would act on a new one. On 2026-12-24 a probe drew the lists once with the keyboard on a row of the sidebar and of the inbox, and it stood on the page each time, as the cases that lost their Enter and their F10 under load had said (#1538, #1855).
    check: apps/desktop/test/keyboard-place.test.ts
- change
  file: docs/testing.ko.md
  section: 기다림
  from: **`BuiltApp`이 요소의 한 점을 누를 때는 한가운데를 누를 때처럼 기다리되 그 점에서 요소를 읽고, `pointerdown`이 다른 요소에 떨어진 누르기는 창의 캡처 단계 아래에 있는 페이지의 어떤 리스너에도 닿지 않고 클릭도 일으키지 않은 채, 요소가 다시 설 때 다시 보냅니다.** 상자에서 읽은 점을 그 자리에 무엇이 있는지 보지 않고 누르면 레이아웃이 움직였을 때 다른 곳에 떨어졌고(#560, #663), 2026-12-06에 호스팅 러너는 하네스가 버튼을 확인한 뒤 누르기 전에 그 자리를 다시 그려, 누르기가 버튼 자리에 새로 그린 문단에 떨어졌습니다(#970).
  to: **`BuiltApp`이 요소의 한 점을 누를 때는 한가운데를 누를 때처럼 기다리되 그 점에서 요소를 읽고, `pointerdown`이 다른 요소에 떨어진 누르기는 창의 캡처 단계 아래에 있는 페이지의 어떤 리스너에도 닿지 않고 클릭도 일으키지 않은 채, 요소가 다시 설 때 다시 보냅니다.** 상자에서 읽은 점을 그 자리에 무엇이 있는지 보지 않고 누르면 레이아웃이 움직였을 때 다른 곳에 떨어졌고(#560, #663), 2026-12-06에 호스팅 러너는 하네스가 버튼을 확인한 뒤 누르기 전에 그 자리를 다시 그려, 누르기가 버튼 자리에 새로 그린 문단에 떨어졌습니다(#970). 겨냥한 요소를 담고 있을 뿐인 요소도 여기서는 다른 요소입니다. 다만 겨냥한 요소가 포인터를 받지 않을 때처럼, 확인할 때 그 점에서 읽은 요소가 바로 그 담고 있는 요소였다면 제대로 떨어진 것으로 봅니다. #1855 전에는 입력란을 겨냥한 누르기가 그 둘레의 폼에 떨어져도 제대로 떨어진 것으로 세어, 입력란이 키보드를 받지 못하고 뒤이어 칠 글자가 보내지지 않았습니다.
- change
  file: docs/testing.md
  section: Waits
  from: **A press of `BuiltApp` at a point of its element waits as a press at its middle waits, with the element read at that point, and a press whose `pointerdown` lands on another element reaches no listener of the page under the window's capture phase, raises no click, and is sent again once its element stands.** A press read from a box and sent with no check of what stood there landed elsewhere when the layout moved (#560, #663), and on 2026-12-06 the hosted runner drew a place again between the harness's check of a button and its press, so the press landed on the paragraph drawn in the button's place (#970).
  to: **A press of `BuiltApp` at a point of its element waits as a press at its middle waits, with the element read at that point, and a press whose `pointerdown` lands on another element reaches no listener of the page under the window's capture phase, raises no click, and is sent again once its element stands.** A press read from a box and sent with no check of what stood there landed elsewhere when the layout moved (#560, #663), and on 2026-12-06 the hosted runner drew a place again between the harness's check of a button and its press, so the press landed on the paragraph drawn in the button's place (#970). An element that only holds the one aimed at is another element here too, unless it is the one the check itself read at the point, as where the element aimed at takes no pointer. Until #1855 a press meant for a field and landing on the form around it counted as landed, so the field did not take the keyboard and the text typed after it was not sent.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the give-back by a button's title (#350), and those by a place's role and by a decision (#1842), around the draws of the facts and the detail | `apps/desktop/src/renderer/work-item-view.ts#showView` | H1. `carryPress` stays, since the return from the carry's dialog uses it |
| the give-back by the gate's answer | `apps/desktop/src/renderer/column.ts#showChainList` | H1 |
| the give-back to "Show the record" at a draw | `apps/desktop/src/renderer/sheet.ts` | H1 |
| the give-back to a line, and to the main control | `apps/desktop/src/renderer/summary.ts#redrawSummary` | H1, the main control as its `gone` |
| the give-back to a block's button, and the attribute `data-usage-key` | `apps/desktop/src/renderer/usage.ts#drawPanel` | H1, the panel as its `gone` |
| the give-back to a row's press, and to "Close" | `apps/desktop/src/renderer/settle.ts#showParts` | H1, "Close" as its `gone` |
| the give-back to a word's field with its selection, and the attribute `data-word` | `apps/desktop/src/renderer/release-dialog.ts#showRelease` | H1. The one other reader, `apps/desktop/test/screenshots-release.ts`, reads the field's id |

Every other attribute a case or a screenshot reads, such as `data-answer` and `data-decision`, stays.

## What the daemon could do beyond the issue

- **Send a list only where something in it changed.** A refresh that read nothing new still has the window draw everything (`frame/grounding.md` F1). It would spare draws and would not repair this: a real change still takes the keyboard. #492 and #962 are the nearest open issues, each on one part of the window. Not taken.
- **Say which work item left a list and where it went**, so that the window could say "archived" or "merged" where the keyboard's line was. No open issue found holds it. Not taken, since it adds words to the window; it is an idea and no defect.

Framed 2026-12-24 by framer, before the build.
