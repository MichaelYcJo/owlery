# Design: the New work item form decides for the person what Create does (#539)

## Grounding

The tree as read at `e424f383`, the work item's routing commit on the release branch as it was cut at `e57c5483`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "The issues of the "New work item" form" | It draws "Open" offering "Nothing: Owlery builds it", "chosen at each pick that leaves one issue picked". *Scope* item 2 replaces that choice with the question or the remembered choice; `## Rule changes` states the new sentence. |
| `docs/design.md` *Components and their states*, the row "The Settings dialog" | The app's one dialog of the person's own choices, with "Open files in" first and the stages' rows under it. *Scope* item 4 puts the remembered choice there, between the two. |
| `docs/design.md` *Components and their states*, the row "A dialog" | A choice that is on or off stands as a box and then its words, on one line. The checkbox of S1 takes that form. |
| `docs/design.md` *The voice of the window's words* | A whole sentence that names the thing; a button is the act it does. The words `## Rule changes` gives follow it. |
| `docs/design.md` *What every theme shares*, "The choice is kept." | The precedent of a choice the app keeps in a file of its user data folder, stated with its form. H1 follows it. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work commits a shot of each view it changed, in Night watch's dark and light appearances and in each other theme that draws the changed part differently, and the pull request that adds a view adds it to the list in both editions. *Scope* item 6 stands on it. |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* | It says a pick of one issue chooses "Nothing: Owlery builds it". `## Rule changes` rewrites that sentence. |
| `docs/testing.md` *The runs of a work item* | Which runs a phase takes, which each *Verified by* cell names. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule on heavy checks | The screenshot run is owed: the work changes paths under `apps/desktop/src/renderer/` and `docs/design.md`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. |
| `CLAUDE.md` *Framing and research* | A flow is thought through against the tools a person uses every day (the paragraph after the facts below), and the part *What the daemon could do beyond the issue*. |

Facts the scope, the decisions and the phases stand on:

- **The issue.** `executed` on 2026-12-02: `gh issue view 539 --json body,comments,title` printed the body this frame is drawn from and no comment. Its *Asked* is the owner's answer of 2026-12-01, and it leaves to the frame whether the choice is kept per repository or for all repositories.
- **Today a pick of one issue chooses the hand-over.** `read`: `apps/desktop/src/renderer/form.ts` draws "Open" with the kinds of pane and, where `apps/desktop/src/renderer/view/form.ts` says the form offers it, the option "Nothing: Owlery builds it" last, and chooses that option at each change of the pick that leaves one issue picked, a removal by "Remove" among them. A change of route keeps "Open"'s value where it is still offered, and gives way to the kind of pane the form prefers where it is not. The form offers the hand-over with one issue picked on every route but direct, and with "Register the repository only" checked it counts no issue.
- **The kinds of pane are the daemon's.** `read`: `apps/desktop/src/daemon/pane-kinds.ts` offers `shell` ("Shell") and `claude` ("Claude Code"), in that order, and the window draws "Open" from the kinds the daemon sent.
- **The app keeps the person's own choices in files of its user data folder, through the main process.** `read`: `apps/desktop/src/main/editor.ts` keeps the editor in `editor.json`, `apps/desktop/src/main/appearance.ts` keeps the theme in `appearance.json`, each written whole through `apps/desktop/src/daemon/whole-file.ts`, and an unreadable file reads as no choice. The window reaches them through channels of `apps/desktop/src/shared/ipc.ts` that `apps/desktop/src/preload/preload.ts` exposes. The stages' models are the daemon's state, because the daemon runs the stages; the editor is the client's own (`apps/desktop/src/renderer/app-settings.ts`, its head comment).
- **The daemon reads no such choice.** `read`: the form sends `handOver: true` with a creation it hands over (`apps/desktop/src/renderer/form.ts`), and the daemon decides nothing of the kind on its own.
- **The Settings dialog opens over no other dialog.** `read`: `apps/desktop/src/renderer/app-settings.ts` returns from an opening where a dialog or a menu is open, so the form and the Settings dialog are never open together.
- **The app holds no single-instance lock.** `executed`: `git grep -n requestSingleInstanceLock apps/desktop/src` printed nothing. Two processes of the app on one user data folder are not ruled out, which the row of `plan.md` *Alternatives considered* on when the file is read weighs.
- **Each built-app file starts on a user data folder of its own, made empty.** `read`: `apps/desktop/test/built-app.ts` makes it with `mkdtempSync` at each start. So in every built-app case and in the screenshot scene no choice is remembered unless the case keeps one, and the form asks.
- **The places that state or pin the choice made at a pick.** `executed` at `e424f383`: `git grep -n -i "Q1 of #55\|#55, Q1\|chosen at each pick\|handed over unless\|chooses \"Nothing\|which chooses \"Nothing\|chooses it where it is offered\|a pick of one issue does\|which Open hands over" -- . ':!agentory/threads'` printed `apps/desktop/src/renderer/form.ts` (three comments), `apps/desktop/test/screenshots-views.ts` (the view `hand-over`), `apps/desktop/test/screenshots.test.ts` (its head comment), `apps/desktop/test/work-item-form.test.ts` (two cases), `docs/design.md` (the row of the form's issues) and `docs/product.md`. `git grep -ln "Owlery builds it"` printed besides them `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/view/form.ts`, the three `apps/desktop/test/chain-handover*.test.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/view-issue-field.test.ts` and both Korean editions. The chain-handover files and `view-issue-field.test.ts` state what a hand-over sends and what the form offers for a count of issues, which hold as they stand, and so does `apps/desktop/src/renderer/view/form.ts`, which names the option and its words. Each other place is named by *Scope* item 7, `## Removes` or `## Rule changes`. The search is a sample (contract rule 12); `plan.md` leaves further places by a row.
- **The places that list what the main process keeps.** `executed`: `git grep -n -i "main process keeps\|editor a person chose\|user data folder" -- docs apps/desktop/src` printed the head comments of `apps/desktop/src/daemon/whole-file.ts`, `apps/desktop/src/main/main.ts`, `apps/desktop/src/main/editor.ts`, `apps/desktop/src/main/appearance.ts`, `apps/desktop/src/renderer/app-settings.ts`, `apps/desktop/src/renderer/theme.ts` and `apps/desktop/src/renderer/view/pane.ts`; `read`: the head comment of `apps/desktop/src/shared/ipc.ts` lists the main process's acts, the editor among them. `whole-file.ts`, `main.ts` and `ipc.ts` list what the main process keeps, and *Scope* item 7 names them; the others speak of their own file alone.
- **The screenshot run's views of the form and of the Settings dialog.** `read`: `apps/desktop/test/screenshots.ts` lists the views, `hand-over` (the form with one issue picked and "Nothing: Owlery builds it" chosen) and `app-settings` (the Settings dialog) among them; `apps/desktop/test/screenshots-views.ts` brings each to the front and waits for it.
- **The checks of the tree the phases meet.** `executed` on 2026-12-02, `wc -l`: `apps/desktop/src/renderer/index.html` 1385, which `scripts/file-sizes.mjs` names among the files allowed past the limit; `apps/desktop/test/work-item-form.test.ts` 795; `apps/desktop/src/renderer/renderer.ts` 736; `apps/desktop/src/renderer/form.ts` 479; `apps/desktop/test/screenshots-views.ts` 461; `apps/desktop/src/renderer/view/form.ts` 306; `apps/desktop/src/renderer/app-settings.ts` 206. `read`: `scripts/file-sizes.mjs` holds the guide of 800 lines and the limit of 1000 over `apps/desktop/src` and `apps/desktop/test`, which `apps/desktop/test/file-sizes.test.ts` holds; `scripts/documents-check.mjs` holds each `docs/*.md` and its `.ko.md` twin to the same count of lines opening with `#` and with `|`, which `## Rule changes` keeps, since it changes the text inside rows and adds no line; `apps/desktop/scripts/citations.mjs` refuses a comment's `path#unit` whose file does not declare the unit.
- **The repository holds no index of the policy root and no `agentory/follow-up.md`.** `executed`: `ls` of both printed no such file. Each `file:` of `## Rule changes` is a document `ls docs/` printed.

How the tools a person uses every day show a remembered choice and let it be undone, `read` from their settings as they ship, no code opened, and nobody's finding beyond the framer's reading: JetBrains IDEs ask at "Open project" whether it opens in this window or a new one, with "Remember, don't ask again"; their Settings, under *System Settings*, then hold "Open project in" with the two answers and "Ask", so the remembered answer and the way back to asking stand in one field. VS Code keeps such answers as settings, such as `git.confirmSync` and `explorer.confirmDelete`, that its Settings show and reset. GitHub Desktop's Settings, under *Prompts*, list each prompt a person turned off, to turn it on again. iTerm2's "Remember my choice" on quitting is undone among its settings' confirmations. Each keeps the answer for the whole app rather than for each folder, shows it in Settings as one field whose values are the answers and "ask", and asks at the act. S1 to S6 follow that shape.

## Scope

In:

1. **The choice is kept for every repository, by the app.** One remembered choice stands for every repository: the option of "Open" the person chose, the hand-over or a kind of pane. The main process keeps it in a file of the app's user data folder, H1, in a module of its own, `apps/desktop/src/main/create-choice.ts`. The plan's *Alternatives considered* gives why for every repository, why the option and not two values, and why not the daemon's state.
2. **The form asks where no choice is remembered**: S1 and S2. The question is "Open" itself, with the checkbox "Remember my choice, and don't ask again" under it, and Create creates nothing until "Open" holds a choice.
3. **The form uses a remembered choice without asking, and shows which it used**: S3 and S4; and it keeps a choice where the checkbox is checked at Create: S5. What the form decides of the remembered choice, given what "Open" offers, stands in a module of its own that reads nothing, `apps/desktop/src/renderer/view/create-choice.ts`, beside the form's shell.
4. **The Settings dialog shows the remembered choice, changes it and forgets it**: S6. What the field offers and stands on, and what a Save keeps, stand in the module of item 3.
5. **The cases of failure, of other processes and of older builds**: S7 to S10.
6. **The screenshots**: S11. The work commits the shots of the form asking, of the form using a remembered choice, and of the Settings dialog; the screenshot run's list of views changes as `## Rule changes` states for `docs/design.md` *A pull request that changes the window carries its screenshots*.
7. **The other places that state what changes are rewritten in place**: each place *Grounding* names under "The places that state or pin the choice made at a pick" that is code or a test, as `## Removes` gives it; and the head comments of `apps/desktop/src/daemon/whole-file.ts`, `apps/desktop/src/main/main.ts` and `apps/desktop/src/shared/ipc.ts`, which list what the main process keeps, gain H1's file.

Out:

- **A choice for two issues or more.** They are always handed over, as today: the issue asks only of one issue, and "Open" is hidden for them.
- **A choice per repository.** The issue leaves it to the frame; the plan's *Alternatives considered* drops it with its failure, and *What the daemon could do beyond the issue* names what would bring it back.
- **The route and "When it is done".** The remembered choice is what "Open" holds; the route's fields keep their own opening values.
- **`docs/` itself.** The work's subject is the code, so the settle writes `## Rule changes` into the policy documents (`skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*).
- **The daemon and the protocol.** The daemon gains nothing: the creation it receives is the one the form sends today.

## User scenarios & acceptance *(mandatory)*

"The question" below is S1's state of the form. "Open offers the hand-over" means what it means today: one issue picked, "Register the repository only" not checked, and a route other than direct, or no route field. The words in quotes are those `## Rule changes` gives.

| # | Scenario | Given / When / Then | Verifiable how |
|---|---|---|---|
| S1 | The form asks | Given no choice is remembered, when a change of the pick leaves one issue picked and "Open" offers the hand-over (a pick by Return, a pick by ⌘Return that leaves one, or "Remove" that leaves one), then "Open" stands on its first option "Choose what Create does", before the kinds of pane and "Nothing: Owlery builds it", and that option cannot be chosen back once another is; under "Open" stands the question's sentence, and under that the checkbox "Remember my choice, and don't ask again", not checked. "Name" and "Branch" stand, as they do under a kind of pane. | A logic case of the module of *Scope* item 3; the built-app case of the form; the shot of S11 that asks. |
| S2 | Create before a choice | Given the question, when Create is pressed, the form says "Choose in "Open" what Create does." in its refusal line and creates nothing. Once the person chooses in "Open", the form is as it is today for that option: the hand-over's sentence under "Open" with "Name" and "Branch" hidden, or neither for a kind of pane; the checkbox still stands. | The built-app case of the form. |
| S3 | A remembered hand-over | Given the hand-over is remembered, when a change of the pick leaves one issue picked and "Open" offers the hand-over, then "Open" stands on "Nothing: Owlery builds it" with its sentence and, after it, "Your remembered choice. Settings changes it."; "Name" and "Branch" are hidden, no checkbox stands, and Create hands the issue over without asking. | A logic case; the built-app case; the shot of S11 that uses the choice; the run on the real path. |
| S4 | A remembered kind of pane | Given a kind of pane is remembered and the daemon offers it, when such a pick happens, "Open" stands on that kind, "Your remembered choice. Settings changes it." stands under it, "Name" and "Branch" stand, no checkbox stands, and Create opens that pane without asking. A choice the person then makes in "Open" holds for this creation alone: the sentence goes, and the remembered choice stays. | A logic case; the run on the real path. |
| S5 | The choice is remembered | Given the question, when the person chooses an option in "Open", checks the box and presses Create, the app keeps that option (H1) before the creation is sent, and keeps it whatever the daemon answers the creation. Without the box checked it keeps nothing, and the next such pick asks again. | A logic case of the main process's module; the built-app case: an opening of the form after the creation does not ask. |
| S6 | Settings shows, changes and forgets it | The Settings dialog holds the field "Open, with one issue picked" after "Open files in" and its sentence and before the stages' rows, offering "Ask each time" first, then the kinds of pane the daemon offers by their labels, then "Nothing: Owlery builds it", with its sentence under it. It stands on the remembered choice, or on "Ask each time" where none is read (S7). Save keeps the field's choice only where the person changed it; "Ask each time" saved forgets the choice, and the next such pick asks. A choice the app could not keep is said in the dialog's refusal line, and the dialog stays open, as it does for an editor that is not kept. | A logic case of the module of *Scope* item 3; the built-app case; the shot of the Settings dialog; the run on the real path. |
| S7 | What reads as no choice | The form asks (S1), and Settings stands on "Ask each time", where H1's file is absent, is not JSON, holds no `create`, holds a `create` that is `null` or not a string, or names a kind of pane the daemon does not offer. Nothing is written at such a read. | A logic case for each, of the main process's module and of the module of *Scope* item 3. |
| S8 | Where the question does not stand | No question, no checkbox and no remembered sentence stand: with no issue or two or more picked; with "Register the repository only" checked; under the direct route, where "Open" stands on the kind of pane the form prefers, as today. A change of route asks nothing and applies no remembered choice: "Open" keeps its value where it is still offered, as today, and a route under which the hand-over is not offered ends the question. | Logic cases of the module of *Scope* item 3. |
| S9 | A keep that fails | Where the app cannot write H1's file at Create, the creation is still sent, the window's status line says the choice could not be kept, and the next such pick asks. | A logic case of the main process's module for the write's answer; the shell's call is read at review. |
| S10 | Older builds and other processes | An app of an earlier build reads no H1 file and chooses the hand-over at a pick, as today; a later start of this build reads the file again. The file is read at each opening of the form and of the Settings dialog, so a choice another process of the app kept on the same user data folder is the one the next opening uses. A file a later build writes with a value this build does not know reads as no choice (S7). | Logic cases of the main process's module; the rest is read at review. |
| S11 | The screenshots | The run takes, in Night watch's dark and light appearances and in each other theme that draws the changed parts differently: the form with one issue picked and the question (S1); the form with one issue picked and the remembered hand-over used (S3), which takes the place of today's view with "Nothing: Owlery builds it" chosen by the pick; and the Settings dialog with the new field. The work commits those shots in its folder `screenshots/`. | The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, and the files committed. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The remembered choice is the file `create-choice.json` in the app's user data folder, beside `editor.json`, written whole through `apps/desktop/src/daemon/whole-file.ts` and readable by the user alone. It holds one JSON object whose key `create` is `"hand-over"`, for "Nothing: Owlery builds it", or the name of a kind of pane as the daemon sends it among its kinds of pane (`"shell"` and `"claude"` at the commit read). Every other content reads as no choice, as S7 lists. A forgotten choice is a file absent, or one whose `create` is `null`; both read as no choice. | The main process of this build and of later builds; phase 2's Settings dialog, through the channels phase 1 adds; the built-app case and the screenshot scene where they keep a choice by writing the file. An app of an earlier build reads no such file. |

## What the daemon could do beyond the issue

The daemon sees each creation of the form, each hand-over's chain and its cost, and each pane a person drove on an issue. None of the following is inside this issue's scope; each is a candidate for an issue of its own.

- **Offer to remember after a habit.** Where a person chose the same option for one issue several creations in a row without the box, the daemon could have the form offer the box already checked, or say so once. It holds the creations already.
- **A remembered choice per repository, drawn from what the daemon saw.** Where a repository's hand-overs keep parking with questions or failing their gate, and the person's panes there do not, the daemon could propose a choice for that repository as an override of H1's; that brings back the alternative `plan.md` drops, on evidence.
- **Hand-overs that start outside the window.** A hand-over from a notification, a label on GitHub or a command line would need the choice where the daemon reads it; moving H1 into the daemon's state then changes its reader and not its form.
- **Undo for one work item.** A work item handed over by a remembered choice could offer, in its view before its frame ends, to stop the chain and open a pane on its worktree, so a remembered choice that was wrong for one issue costs one press.

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: On every route but "Direct, no records", which takes no issue, "Open" then offers "Nothing: Owlery builds it" after the kinds of pane, chosen at each pick that leaves one issue picked, and while it is chosen the sentence "Owlery designs, builds and reviews the work while you are away, and asks its questions once." stands under "Open" in `--ink-muted` at `--size-second`.
  to: On every route but "Direct, no records", which takes no issue, "Open" then offers "Nothing: Owlery builds it" after the kinds of pane, and while it is chosen the sentence "Owlery designs, builds and reviews the work while you are away, and asks its questions once." stands under "Open" in `--ink-muted` at `--size-second`. At each pick that leaves one issue picked, where "Open" offers that option, it stands on the choice the Settings dialog's "Open, with one issue picked" holds, and "Your remembered choice. Settings changes it." stands under it in the same ink and size, after the hand-over's sentence where that is the choice. Where that field holds "Ask each time", "Open" asks: it stands on a first option "Choose what Create does", which cannot be chosen back once another is, the sentence "Choose whether Owlery builds the issue while you are away, or a pane opens for you to work on it." stands under it, and under that stands the choice "Remember my choice, and don't ask again", a box and then its words, not checked. Create pressed while "Open" asks creates nothing and says "Choose in "Open" what Create does.". A Create with the box checked keeps the choice "Open" holds as the field's, so the next pick asks nothing; a choice the person makes in "Open" while it shows a remembered choice holds for that creation alone. A change of route asks nothing and applies no remembered choice.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 이슈를 받지 않는 "Direct, no records"가 아닌 경로에서는 "Open"이 터미널 칸의 종류들 뒤에 "Nothing: Owlery builds it"을 내놓고, 이슈 하나만 남기는 고르기마다 그것을 고릅니다. 그것을 고른 동안에는 "Open" 아래에 "Owlery designs, builds and reviews the work while you are away, and asks its questions once."라는 문장이 `--ink-muted`, `--size-second`로 섭니다.
  to: 이슈를 받지 않는 "Direct, no records"가 아닌 경로에서는 "Open"이 터미널 칸의 종류들 뒤에 "Nothing: Owlery builds it"을 내놓고, 그것을 고른 동안에는 "Open" 아래에 "Owlery designs, builds and reviews the work while you are away, and asks its questions once."라는 문장이 `--ink-muted`, `--size-second`로 섭니다. 이슈 하나만 남기는 고르기마다, "Open"이 그것을 내놓는 곳에서 "Open"은 Settings 대화 상자의 "Open, with one issue picked"가 지닌 선택에 놓이고, 그 아래에 "Your remembered choice. Settings changes it."가 같은 잉크와 크기로 섭니다. 그 선택이 맡기기이면 맡기기의 문장 뒤에 섭니다. 그 칸이 "Ask each time"이면 "Open"이 묻습니다. "Open"은 첫 선택지 "Choose what Create does"에 놓이고, 다른 것을 고른 뒤에는 그것을 다시 고를 수 없습니다. 그 아래에 "Choose whether Owlery builds the issue while you are away, or a pane opens for you to work on it."라는 문장이 서고, 그 아래에 "Remember my choice, and don't ask again"이 상자와 그 문구로, 체크되지 않은 채 섭니다. "Open"이 묻는 동안 Create를 누르면 아무것도 만들지 않고 "Choose in "Open" what Create does."라고 말합니다. 상자를 체크하고 Create를 누르면 "Open"이 지닌 선택을 그 칸의 선택으로 간직하므로, 다음 고르기는 묻지 않습니다. 간직한 선택을 보이는 동안 "Open"에서 다른 것을 고르면 그 만들기에만 쓰입니다. 경로를 바꾸면 묻지 않고, 간직한 선택도 쓰지 않습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: Under the field stands the sentence "A ⌘ click on a file a pane printed opens it here, at the line the pane named. ⇧ ⌘ click shows it in Finder." in `--ink-muted`. Under the sentence stands a row for each stage,
  to: Under the field stands the sentence "A ⌘ click on a file a pane printed opens it here, at the line the pane named. ⇧ ⌘ click shows it in Finder." in `--ink-muted`. Under the sentence stands the field "Open, with one issue picked", a menu of "Ask each time", then the kinds of pane by their labels, then "Nothing: Owlery builds it", standing on the choice kept, and on "Ask each time" where none is kept or the kept one is no option of the menu. Under it stands the sentence "What Create does in the "New work item" form with one issue picked. "Ask each time" forgets a remembered choice." in `--ink-muted`. The choice is kept in `create-choice.json` in the app's user data folder, whose `create` is `"hand-over"` or the name of a kind of pane; any other content is read as no choice. Under the sentence stands a row for each stage,
- change
  file: docs/design.md
  section: Components and their states
  from: "Save" is the main button: it keeps the editor and sends the daemon each stage whose menu was changed or whose "Use the default" was pressed,
  to: "Save" is the main button: it keeps the editor, keeps the choice of "Open, with one issue picked" where the person changed it, and sends the daemon each stage whose menu was changed or whose "Use the default" was pressed,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 입력 칸 아래에 "A ⌘ click on a file a pane printed opens it here, at the line the pane named. ⇧ ⌘ click shows it in Finder." 문장이 `--ink-muted`로 놓입니다. 그 문장 아래에는 데몬의 단계 순서대로 단계마다 행이 하나씩 놓입니다.
  to: 입력 칸 아래에 "A ⌘ click on a file a pane printed opens it here, at the line the pane named. ⇧ ⌘ click shows it in Finder." 문장이 `--ink-muted`로 놓입니다. 그 문장 아래에는 입력 칸 "Open, with one issue picked"가 놓입니다. "Ask each time", 터미널 칸의 종류들의 이름, "Nothing: Owlery builds it"을 차례로 내놓는 메뉴이고, 간직한 선택에 놓이며, 간직한 선택이 없거나 메뉴에 없는 것이면 "Ask each time"에 놓입니다. 그 아래에 "What Create does in the "New work item" form with one issue picked. "Ask each time" forgets a remembered choice." 문장이 `--ink-muted`로 놓입니다. 선택은 앱의 사용자 데이터 폴더에 있는 `create-choice.json`에 간직되고, 그 `create`는 `"hand-over"`이거나 터미널 칸의 한 종류의 이름입니다. 다른 내용은 선택이 없는 것으로 읽습니다. 그 문장 아래에는 데몬의 단계 순서대로 단계마다 행이 하나씩 놓입니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Save"는 편집기를 저장하고, 메뉴를 바꾸었거나 "Use the default"를 누른 단계마다 데몬에 보내며,
  to: "Save"는 편집기를 저장하고, "Open, with one issue picked"를 사람이 바꾸었으면 그 선택을 간직하고, 메뉴를 바꾸었거나 "Use the default"를 누른 단계마다 데몬에 보내며,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the "New work item" form with one issue picked and "Nothing: Owlery builds it" chosen in "Open",
  to: the "New work item" form with one issue picked, asking what Create does, the "New work item" form with one issue picked and the remembered "Nothing: Owlery builds it" chosen in "Open",
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 이슈 하나를 고르고 "Open"에서 "Nothing: Owlery builds it"을 고른 "New work item" 양식,
  to: 이슈 하나를 고르고 Create가 할 일을 묻는 "New work item" 양식, 이슈 하나를 고르고 "Open"이 간직한 "Nothing: Owlery builds it"에 놓인 "New work item" 양식,
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A pick of one issue fills the name with its title and chooses "Nothing: Owlery builds it" in "Open", which hands the issue over as the next paragraph says; another choice of "Open" makes the work item with that pane.
  to: A pick of one issue fills the name with its title, and "Open" asks whether Create hands the issue over, "Nothing: Owlery builds it", as the next paragraph says, or makes the work item with a pane, with a box "Remember my choice, and don't ask again". A remembered choice is used without asking, and the form says it is the remembered one; the Settings dialog shows it, for every repository, and changes or forgets it.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 이슈 하나를 고르면 이름 칸에 그 제목이 들어가고, "Open"에서 "Nothing: Owlery builds it"이 골라져 다음 문단이 말하는 대로 그 이슈를 맡깁니다. "Open"에서 다른 것을 고르면 그 칸과 함께 작업을 만듭니다.
  to: 이슈 하나를 고르면 이름 칸에 그 제목이 들어가고, "Open"이 만들기가 다음 문단이 말하는 대로 그 이슈를 맡길지("Nothing: Owlery builds it"), 터미널 칸과 함께 작업을 만들지를 "Remember my choice, and don't ask again" 상자와 함께 묻습니다. 간직한 선택은 묻지 않고 쓰이며, 양식은 그것이 간직한 선택이라고 말합니다. Settings 대화 상자가 그 선택을 모든 저장소에 대해 보여 주고, 바꾸거나 잊게 합니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The choice of the hand-over at each change of the pick that leaves one issue picked, #55's default (its `frame/questions.md` Q1, settled with its release) | `apps/desktop/src/renderer/form.ts`, the choice made in "Open" at a pick | The remembered choice or the question decides what "Open" stands on (S1, S3, S4), by the module of *Scope* item 3. |
| The comments that state that choice | `apps/desktop/src/renderer/form.ts`, the comment on the "Issue" field, the one in its handling of a pick, and the one on the drawing of "Open"; `apps/desktop/src/renderer/index.html`, the comment over "Name", "Branch" and "Open" where it says when they are hidden; `apps/desktop/test/screenshots.test.ts`, its head comment on the view of the form with one issue picked; `apps/desktop/test/screenshots-views.ts`, the comment of the view `hand-over` | Rewritten in place to say what stands now (*Scope* item 7). |
| The pins that a pick of one issue chooses the hand-over | `apps/desktop/test/work-item-form.test.ts`, the case that picks one issue by Return and the case of "Nothing: Owlery builds it" under the route; `apps/desktop/test/screenshots-views.ts`, the wait of the view `hand-over` | The cases pin S1 to S5 in their place: a built-app file starts with no choice remembered, so the pick asks, and each case chooses in "Open" or keeps a choice first. |
| The view `hand-over` as it stands, the form with "Nothing: Owlery builds it" chosen by the pick | `apps/desktop/test/screenshots.ts`, its list of views; `apps/desktop/test/screenshots-views.ts` | The views of S11 take its place; `## Rule changes` rewrites its item of the list. |

This work adds a mechanism a person sees, a remembered choice and its checkbox, and takes out in return #55's fixed default, which chose for every person.

Framed 2026-12-02 by framer, before the build.
