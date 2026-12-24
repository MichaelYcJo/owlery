# Design: a dialog's buttons stay under the press

The tree as read at `84223f7218b81c6ed1642d82905d4782f04383a3`.

## Scope

In:

1. The repository's settings (`settings-dialog`) and the dialog of the records place (`records-dialog`) each keep one height from their first frame to their close, and each button of the foot keeps the box the first frame gave it, so the buttons stand still and "Cancel", "Save" and "Not now" take a press from the first frame (H1, S1 to S6). The records dialog's main button stays off until a plan can be committed, as now. It is a rule of `apps/desktop/src/renderer/index.html`.
2. Both dialogs take the answer to their plan, or its refusal, through the window's hold on its draws (`apps/desktop/src/renderer/press.ts`), as the dialogs of a settle and of a release do (S7). The dialogs' modules stay `apps/desktop/src/renderer/repository-dialogs.ts` and `apps/desktop/src/renderer/records.ts`.
3. The dialog of the records place says that it reads until its first plan is drawn (S8), through `apps/desktop/src/renderer/view/records.ts`.
4. The view `settings` of the screenshot run waits for the drawn plan (S9), in `apps/desktop/test/screenshots-ready.ts`. The first case file the hosted runner failed, `apps/desktop/test/settle-dialog.test.ts`, waits for the drawn plan before it presses "Not now" (S10).
5. The rules of `## Rule changes`, in both editions.

Out, the other dialogs of the page that open before an answer, or that ask for one as they open. Each stands in the middle of the window at the height of what it holds, so its buttons move when it grows. "Rows" says whether the answer's draw also replaces a button or a menu's entries, and "held" whether that draw waits for the end of a press.

| Dialog | Asks as it opens for | Size changes | Rows | Held |
|---|---|---|---|---|
| "New work item" (`work-item-dialog`) | the plan, and the choice the main process keeps | yes: 16.9 px, measured on the issue | the entries of its menus | no |
| Rename (`rename-dialog`) | the plan of the branch's name | yes, by the sentence under the box | no | no |
| Route (`route-dialog`) | the plan | yes: every field is hidden until it | the entries of its menus | no |
| Delete (`delete-dialog`) | the loss | yes | no | no |
| Remove (`remove-dialog`) | the loss of a work item whose folder an archive removed; the others once a box is ticked | yes, where losses are named | no | no |
| Restore (`restore-dialog`) | the plan | yes | no | no |
| Settle (`settle-dialog`) | the plan | yes | the rows' presses | yes |
| Carry (`carry-dialog`) | the draft | only where the draft is blocked or refused: it keeps the fields' room from its first frame | no | yes |
| Publish a draft (`publish-draft-dialog`) | the note | yes | no | no |
| Shared workflows (`adoptions-dialog`) | the copies and the mark | yes | the entries' presses | no |
| Open a release (`release-dialog`) | the milestones | yes | the rows' presses | yes, since #1538 |
| Conversations (`conversations-dialog`) | the list | yes | the list's rows | no |
| Machine (`machine-dialog`) | the caps and the heavy runs that ended | yes, by "What ran" | the rows | only at the daemon's lists |
| The update (`update-dialog`), from the menu | the look for a release | yes, and the foot gains a button | no | no |

The archive dialog opens on its plan and asks again only after a refusal. The app's own Settings opens once the main process answered. The other dialogs of the page ask nothing as they open. The table's dialogs are out because the issue's *Done when* names the two of item 1, and because each needs a height of its own, or room it keeps as the carry's does, with a look at its shots: one pull request for all would be a redesign of the window's dialogs. A height for "New work item" would also stand over a form whose fields come and go with the person's own choices.

Out as well: what a dialog's own growth moves inside it. A field under a line the plan draws still moves within the dialog; a press that has begun is kept by item 2.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The settings keep their place | Given a repository that keeps no worktree ready and has a setup file, or has none, when its settings open and the plan is then drawn, then the dialog's box and the boxes of "Cancel" and "Save" are the ones of its first frame. | A built-app case that reads the boxes in the same turn of the page as the opening press, before any answer can arrive, and again once the plan is drawn |
| S2 The records dialog keeps its place | Given a repository with no records place, one that holds every part, and one whose check is older than the app, when the dialog opens and its plan is then drawn, then the dialog's box and the box of "Not now" are the ones of its first frame. That holds where the plan turns its word into "Close", where the main button's words become "Move and commit", and where the plan has nothing to commit: the main button is then neither drawn, nor reached by the keyboard, nor named to a screen reader, and its room stays empty. | The same reading in the built app, for the setup, the move of the check and the repository that holds every part |
| S3 A person leaves at once | Given either dialog open and its plan unanswered, when the person presses "Cancel" or "Not now", or Escape, then the dialog closes, nothing is written, and the answer that comes later draws nothing. | A built-app case that presses while the plan is unanswered |
| S4 A longer plan | Given a plan longer than the dialog, then the rest scrolls behind the foot, and at the end of the scroll the last line stands above the buttons, as the row "A dialog" of `docs/design.md` states. | `apps/desktop/test/dialog-foot.test.ts`, which holds every dialog of the page |
| S5 A shorter plan, or a daemon of an earlier build that sends no row of the settings | The foot stays at the dialog's lower edge, and the room is left above it. | The case of S2 on the repository that holds every part |
| S6 A window lower than the height | The dialog is as tall as the window lets a dialog be, from its first frame on, and the foot stands in it. | `apps/desktop/test/dialog-foot.test.ts` |
| S7 An answer during a press | Given the mouse's main button held down in either dialog, when the plan or its refusal arrives, then nothing of the dialog changes until the release; the click reaches what was pressed and acts on what the person saw, and the answer is drawn after it. Where the click closed the dialog, or another opening asked anew, the answer draws nothing. | A built-app case with a held press (`apps/desktop/test/built-app-held-press.ts`) on each dialog |
| S8 The first frame of the records dialog | Until its first plan is drawn, the dialog says "Reading the records place…" in `--ink-muted` under its first sentence. The plan or its refusal takes the sentence away. A plan asked again while one is shown brings it back nowhere. | A case of `apps/desktop/test/view-records.test.ts` |
| S9 The settings' shot | The view `settings` is taken only once the plan is drawn, by a sign no first frame shows: a base the plan listed stands in "New work items start from". | The screenshot run |
| S10 The failed case | `apps/desktop/test/settle-dialog.test.ts` presses "Not now" once a file of the plan stands in the dialog. | The file's own run |

## User flow

The work changes no flow a user follows: the same dialogs open, are read and are left by the same steps, so no `user-flow.md` is owed.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The heights, in the page's points: 920 for the repository's settings and 680 for the dialog of the records place, each held to the greatest height the window gives a dialog. The content does not change them. The foot stands at the dialog's lower edge whatever the content's length. In the records dialog's foot, the first button is as wide as "Not now" and the main one as "Set up and commit", whatever each says, and the main one keeps that room where it is not drawn. | The person, and the reviewer who reads the shots against `docs/design.md` |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: and at the end of the scroll the dialog's last line stands above them.
  to: and at the end of the scroll the dialog's last line stands above them. The repository's settings and the dialog of the records place open before the daemon answers their plan, so each keeps one height from its first frame to its close, 920px for the settings and 680px for the records place, or the greatest the window gives a dialog where that is less: a longer content scrolls behind the foot, a shorter one leaves its room above it, and each button keeps the place and the width of the first frame, and the one that leaves the dialog takes a press there from then on. Where the records place has nothing to commit, its main button is not drawn and its room stays empty. Until its first plan is drawn, the dialog of the records place says "Reading the records place…" in `--ink-muted` under its first sentence.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 스크롤의 끝에서는 대화 상자의 마지막 줄이 단추 위에 섭니다.
  to: 스크롤의 끝에서는 대화 상자의 마지막 줄이 단추 위에 섭니다. 저장소 설정과 기록 자리의 대화 상자는 데몬이 계획을 답하기 전에 열리므로, 처음 그린 때부터 닫힐 때까지 한 높이를 지킵니다. 설정은 920px, 기록 자리는 680px이고, 창이 대화 상자에 주는 가장 큰 높이가 그보다 작으면 그 높이입니다. 내용이 더 길면 발 뒤로 스크롤되고, 더 짧으면 발 위에 여백이 남으며, 단추는 저마다 처음 그린 자리와 너비를 지키고, 대화 상자를 닫는 단추는 처음부터 거기서 누름을 받습니다. 기록 자리에 커밋할 것이 없으면 주 단추는 그리지 않고 그 자리를 비워 둡니다. 기록 자리의 대화 상자는 첫 계획을 그릴 때까지 첫 문장 아래에 "Reading the records place…"를 `--ink-muted`로 둡니다.
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: so a press in it acts on what the person saw under it, and an answer that came meanwhile is drawn after the click (#1538).
  to: so a press in it acts on what the person saw under it, and an answer that came meanwhile is drawn after the click (#1538). The repository's settings and the dialog of the records place take the answer to their plan the same way (#1645).
- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: 그래서 그 안에서 누른 것은 사람이 누를 때 본 내용에 작용하고, 그사이 온 답은 클릭 뒤에 그려집니다(#1538).
  to: 그래서 그 안에서 누른 것은 사람이 누를 때 본 내용에 작용하고, 그사이 온 답은 클릭 뒤에 그려집니다(#1538). 저장소 설정과 기록 자리의 대화상자도 자기 계획의 답을 이와 같이 받습니다(#1645).

## Statements of a rewritten fact

### R1 The two dialogs grow when their plan is drawn, which moves their buttons

*Scope* item 1 changes the fact.

```
git grep -n -i -e 'grows when' -e 'moves "Not now"' -e 'moves Save and Cancel' -- apps docs scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/test/menu-dialogs.test.ts`, the comment "The dialog opens before the daemon's plan and grows when the plan is drawn" | rewritten; the case still waits for the plan's files, which it reads |
| `apps/desktop/test/menu-dialogs.test.ts`, the comment of the helper that opens the settings, "sentence and so moves Save and Cancel down" | rewritten; the helper's wait stays where its callers read the row |

### R2 Which dialogs take the daemon's answers only once a press ended

*Scope* item 2 changes the fact.

```
git grep -n -F -e "takes the daemon's answers it waits for" -e "데몬의 답도 버튼을 뗀 뒤에야" -e "Every draw a daemon's answer asks for goes" -- apps docs scripts
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "The dialog "Open a release" also takes the daemon's answers" | rewritten, by the third item of `## Rule changes` |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, "대화상자는 자기가 기다리는 데몬의 답도" | rewritten, by the fourth item of `## Rule changes` |
| `apps/desktop/src/renderer/settle.ts`, "Every draw a daemon's answer asks for goes through the window's hold" | stands, since it speaks of its own dialog |
| `apps/desktop/src/renderer/carry.ts`, "Every draw a daemon's answer asks for goes through the window's hold" | stands, since it speaks of its own dialog |

## Removes

- nothing
  why: the work adds a height, a hold and a sentence, and takes out no unit, no case and no rule.

## What the daemon could do beyond the issue

- The daemon reads each repository's records place on its own round. It could keep the plan of the records place ready with that read, so the dialog opens on its plan. It costs a plan's reads of git for each repository nobody opened, and a text of three files held in memory.
- The settings' plan answers its bases and its setup command together, though the command is one file and the bases are git's. The daemon could answer the command first. It costs one message of the protocol.
- The daemon could log how long each plan took, which would say how long a person looks at a first frame. It costs a line for each plan.

None is taken: with the buttons still, the wait costs the person nothing they press.

Framed 2026-12-24 by framer, before the build.
