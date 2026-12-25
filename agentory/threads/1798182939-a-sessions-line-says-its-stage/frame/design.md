# Design: a session's line names its stage and keeps the prompt behind a press

The tree as read at `4a369364f`.

Words used below. The **list** is the list "The daemon's chain" at the foot of a work item's view. A **session's line** is the line the list draws for one headless session of the work item. A session's **name** is the words the window already gives it in its dialogs, such as "Proofer, round 1".

## Scope

1. **A session's line says the session's name in place of its prompt** (A1 to A3). The words are the ones that `apps/desktop/src/renderer/view/removal.ts` gives the Machine dialog and the dialogs that name running sessions. The line's facts stand in `apps/desktop/src/renderer/view/facts.ts`.
2. **The line opens the whole prompt at a press, and closes it at the next** (A4, A5), in `apps/desktop/src/renderer/column.ts` and the style of the list in `apps/desktop/src/renderer/index.html`. The form is the one the inspection sheet has for a record's text.
3. **The view `disk-held` of the screenshot run holds the line** (A6), in `apps/desktop/test/screenshots-held.ts`. #1258 adds that view.
4. **The row *The lines of the daemon's chain* of the design document says the new line**, in both editions.

Out, with why:

- **Every other place that names a session.** The Machine dialog, the dialogs before a removal, an archive, a delete, an update and the daemon's end, and the release's sessions among them already say the name and never the prompt (`frame/grounding.md` F2).
- **A session's answer and its error output.** They stay whole under the line, as the design document has them. The issue is about the prompt.
- **The gate's line.** Its command still wraps.
- **The daemon and the protocol.** The window holds everything the line needs (F3).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 a stage's session | Given a session that a stage of the work item's chain runs or ran, when the list is drawn, then its line says the stage in the words of the Machine dialog, as in "Proofer, round 1", and no text of the prompt | a case of `apps/desktop/test/view-facts.test.ts` |
| A2 a session with a role that no stage of the chain names | Given such a session, as one an earlier chain of the work item ran, then its line says its role and stage, as in "Proofer, round". Once the lists name its stage, the line says the stage | a case of the same file |
| A3 a session with a person's own words | Given a session with no role, then its line says its prompt on one line, cut with an ellipsis where it does not fit | a case of the same file for the words, and a built-app case with a prompt of several lines for the one line |
| A4 the whole prompt | Given any session's line, whatever its state, then it ends with "Show prompt", after "Stop" where that stands. A press shows the whole prompt under the line, above the answer, with its line breaks kept, and the person can select it. The button then reads "Hide prompt", and its press takes the text away. The list keeps its greatest height and scrolls | a built-app case |
| A5 while the list changes | Given a prompt that is shown and the keyboard on its button, when the session's answer grows or its state changes, then the prompt stays shown and the keyboard stays on the button. A prompt opened for one session is never the reason another session's prompt is shown, also where a new daemon gives the same id again | a built-app case for the first, and a case for the id |
| A6 the shot | Given the view `disk-held`, then its waiting session's line says "Proofer, round 1", and the line takes one line of text | the view waits for those words before its capture |

## User flow

No flow of steps changes, so no `user-flow.md` is owed. A person reads a shorter line, and one button beside it shows the text that stood there.

## Data & interfaces

The work hands nothing over: one phase builds it, and no other program reads the line.

## Rule changes

- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 또는 데몬이 보여 주는 단계의 프롬프트가 옵니다. 검사 명령이나 세션이 도는 동안에는 "Stop"이, 데몬이 검사의 출력을 간직한 곳에는 "Show output"이 함께 놓입니다.
  to: 또는 세션의 이름이 "Proofer, round 1"처럼 옵니다. 역할이 없는 세션은 그 프롬프트가 이름을 대신하고, 한 줄에 들어가지 않으면 말줄임표로 잘립니다. 검사 명령이나 세션이 도는 동안에는 "Stop"이, 데몬이 검사의 출력을 간직한 곳에는 "Show output"이, 세션의 줄에는 "Show prompt"가 함께 놓입니다. "Show prompt"를 누르면 줄 아래에 프롬프트 전체가 검사의 출력과 같은 모양으로 나오고, 단추는 그것을 다시 거두는 "Hide prompt"가 됩니다.
- change
  file: docs/design.md
  section: Components and their states
  from: or the stage's prompt as the daemon shows it, with "Stop" while the gate's command or the session runs and "Show output" where the daemon kept what the gate printed.
  to: or the session's name, as in "Proofer, round 1", with "Stop" while the gate's command or the session runs, "Show output" where the daemon kept what the gate printed, and "Show prompt" on a session's line. A session with no role has its prompt for a name, cut with an ellipsis where it does not fit on one line. A press of "Show prompt" shows the whole prompt under the line, in the form of the gate's output, and the button then reads "Hide prompt" and takes it away.
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 버튼을 떼면 클릭이 눌렀던 요소에 간 뒤에 그 부분마다 한 번씩 그립니다.
  to: 버튼을 떼면 클릭이 눌렀던 요소에 간 뒤에 그 부분마다 한 번씩 그립니다. 세션 하나를 알리는 메시지도 바로 받고, 그 메시지가 데몬 체인의 줄들과 사용량 패널에서 바꾼 것은 버튼을 뗀 뒤에 그립니다(#2004).
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: check: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts apps/desktop/test/draft-releases-view.test.ts apps/desktop/test/held-answers.test.ts
  to: check: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts apps/desktop/test/draft-releases-view.test.ts apps/desktop/test/held-answers.test.ts apps/desktop/test/gate-line-view.test.ts
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: It then draws each of them once, after the click has reached the element that was pressed.
  to: It then draws each of them once, after the click has reached the element that was pressed. The message of one session is taken at once too, and what it changes in the lines of the daemon's chain and in the usage panel is drawn after the release (#2004).
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: check: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts apps/desktop/test/draft-releases-view.test.ts apps/desktop/test/held-answers.test.ts
  to: check: apps/desktop/test/press.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/usage-panel.test.ts apps/desktop/test/draft-releases-view.test.ts apps/desktop/test/held-answers.test.ts apps/desktop/test/gate-line-view.test.ts

## Statements of a rewritten fact

### R1 What a session's line in the list says

*Scope* items 1 and 4 change it.

```
git grep -n -F "stage's prompt as the daemon shows it"
git grep -n -F "데몬이 보여 주는 단계의 프롬프트"
git grep -n -F "outside the daemon's chain's own list"
git grep -n -F "says each session's prompt"
git grep -n "headlessLines(" -- apps/desktop/test
git grep -n "view-chain" -- apps docs
```

| Statement | The build |
|---|---|
| `docs/design.md`, *Components and their states*, "or the stage's prompt as the daemon shows it" | rewritten |
| `docs/design.ko.md`, *부분과 그 상태*, "또는 데몬이 보여 주는 단계의 프롬프트가 옵니다" | rewritten |
| `apps/desktop/src/renderer/view/removal.ts`, "The words that name a headless session of `workItem` where the window lists it outside the daemon's chain's own list" | rewritten: the list says the name too |
| `apps/desktop/test/view-facts.test.ts`, "says each session's prompt, its state and its answer", with the other expectations of the file that hold a line whole | rewritten |
| `apps/desktop/src/renderer/index.html`, the rule of `#view-chain .prompt`, which wraps the gate's command and a prompt alike | rewritten for a session's line, and stands for the gate's |
| `apps/desktop/test/view-line.test.ts`, the two cases that read lines | stands: they compare lines with each other, or read the mark, the words and the text |
| `apps/desktop/test/gate-line-view.test.ts`, "#view-chain li:not(.gate) button" | stands: "Stop" stays the first button of a session's line |

## Removes

- nothing
  why: The prompt stays on the line, behind a press. No unit, no case and no rule goes.

## What the daemon could do beyond the issue

- **Say on the line how long the session has waited or worked.** The daemon sends both times already, so it costs a few words in the window. The approval line and the pane's bar say a stage's age today, so it is not taken here.
- **Name the repository on the Machine dialog's row of a waiting session that has no work item.** Its title is empty there, for a release's session. #1258 has the daemon send what such a session was begun for, so it costs one line in the window once #1258 is in. It is another surface than the issue's, so it is not taken here.

Framed 2026-12-25 by framer, before the build.
