# Design: the window says what is so now

The tree as read at `de02328f058b092c94161974fbdc39cfe678dc14`.

An *answer* below is a message the daemon sends to one request of the window, a refusal among them. A *press* is the mouse's main button held down in the window, or from *Scope* 8 on the key Space held down on a control that acts when Space is let go. The *work column* of a work item's view is the one with its head, its tabs and its panes. The *right column* is the one with the approval line, the decisions and the pull request.

## Scope

The seven issues are four causes and one layout. #2196 and #2117 are one cause, #2193 and #2203 are one cause, and #2192, #2116 and #2216 are one each (`frame/grounding.md` *Facts*).

1. **An answer acts on the opening that asked, and on no other** (S1 to S6). It holds for the "New work item" form with its folder dialog, for the Accounts dialog, and for the five answers of #2116's last item.
2. **After a failed start the page looks for the background process by itself** (S7 to S13), in a module of its own, `apps/desktop/src/renderer/connect.ts`, which takes over the page's connection to the daemon from `apps/desktop/src/renderer/renderer.ts`. The main process answers the look from a module of its own, `apps/desktop/src/main/daemon-look.ts`, through H1.
3. **What the window read of a work item's committed records is read again where the branch's head moves** (S14 to S19). It holds for the inspection sheet and for a finding in the Changes tab, each only while it is in front. The daemon sends each branch's head in its lists already, so no message is added and no read runs on a timer.
4. **The Machine dialog reads the figures of the heavy commands again as a command ends** (S20). It is the third view of the cause of item 3, and the last one the search of `frame/grounding.md` *Facts* found.
5. **Each part of a work item's view and of the list screens can be reached at every width of the page** (S21 to S27, S36). From 593 CSS pixels on it is laid out for the width, and below that it scrolls sideways with the scroll bar in sight. The place of the control that S22 names is `apps/desktop/src/renderer/view-columns.ts`.
6. **What the window takes at once changes no part of the page during a press or under an open menu of a field, but the terminals** (S28 to S30), `ready` among them.
7. **What the app's own process tells, the end of a wait of the window, and the end of a pause in the typing are drawn after a press** (S31 to S33). The page's load after its connection closed waits the same way (S37).
8. **Space held on a control is held as the mouse's button is** (S34, S35), in `apps/desktop/src/renderer/press.ts`, so each hold of the window has it. Enter needs none, since its click comes as the key goes down.
9. **The dialogs' and tabs' own holds go**, since the one place where the window takes an answer holds them (R5, R6).

Out, with why:

- **A daemon the page starts by itself after a failed start.** #2192 asks for a look that starts none.
- **The part of a finding that shows the file as its round read it.** A round names one commit for good, so that half cannot get old.
- **A draw that a person's own act asks for.** It is drawn at once, as today.
- **A sign for characters a page draws as nothing**, in the Changes and Files tabs. It is #2075's.

### Cases left out

No case the issues' words cover, or their harm can come in, is left out.

### What the daemon could do beyond the issue

- **It could name a finding's state in its lists.** A person would then see on any screen that a finding was closed since they looked. Cost: the daemon reads each work item's records at each new head, where the window now asks for the one in front.
- **It could keep what a person typed into the form.** A form closed by accident, or by a restart of the app, would come back with its text. Cost: one message, one file and a rule for when the text goes.
- **It could log a press that lost its click.** The page can see a press and a release on one control with no click after them, and the daemon could keep each with the message that came between. Cost: one message, one line of the log and a listener in the page.

None is part of this work.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a late creation and the next form | Given a creation under way whose form the person closed and opened again, when it is answered, then the form stays open with what was typed, no view comes in front, and the status line names the work item and says that it was made. What a late fetch of its base has to say follows in the same line | a built-app case with a creation held in git, as `apps/desktop/test/work-item-form.test.ts` holds one |
| S2 a late refusal and the next form | S1 where the daemon refuses the creation, then the status line names the work item and says why it was not made. The form shows no refusal, and its "Create" stays as it was | a built-app case |
| S3 one creation at a time, and two | Given the opening that asked still stands, when its creation is answered, then the form closes and the view comes in front, as today. Where the person closed the form and opened no other, the view comes in front too, as today. Given two creations of two openings under way, then each answer says or does what its own opening asks, in the order the answers come | the cases of `apps/desktop/test/work-item-form.test.ts` and `apps/desktop/test/held-answers.test.ts` that stand; at the base: `git show de02328f0:apps/desktop/src/renderer/renderer.ts`, "The view comes in front once no press is held, where the lists still hold the work item then." A `logic` or built-app case for two creations |
| S4 the folder dialog | Given the system's folder dialog opened by "Browse…" of one opening of the form, or by the Accounts dialog, when the person chooses after that opening closed, then the choice changes no later opening and adds no account | a built-app case for each, with the answer of the folder dialog held back |
| S5 an account's request | Given the field that renames one account open with a typed name, when the request of another account or another request of the same one is answered or refused, then the field stands with its text. It closes at the answer to its own request alone. The question whether to remove an account does the same | a built-app case that types a name while "Check sign-in" of another account is answered, red at the base; a case for the question |
| S6 a refusal and a dialog that closes | Given a settle, a carry, a change of a pane's account or a pane's name sent, and its dialog closed, when the refusal arrives before or after the dialog's `close` event, then the status line says it, once. A carry that was made is said the same way | a `logic` or built-app case for each of the five handlers with the answer handed over between the close and its event |
| S7 a slow start | Given the page was told that the background process does not answer, when the process answers, then within 5 seconds the page is connected, the sentence is gone and the lists stand, with no act of the person | a built-app case that holds the process at its start and lets it go, beside those of `apps/desktop/test/held-daemon-app.test.ts` |
| S8 the look stops and starts nothing | Given S7 for as long as the process is held, then the app sends no signal to it, starts no process, and the daemon answers one `hello` of the page, once it is free | the case of S7 counts the processes of the run folder and the daemon's `hello`s; a `logic` case of `apps/desktop/src/main/daemon-look.ts` |
| S9 the sentence until then | Given S7 before the process answers, then the status line keeps the sentence of the failed start, and the page is not loaded again | the case of S7 |
| S10 a complete quit that did not come | Given a page refused with "Owlery is quitting.", when that quit ends without quitting, then within 5 seconds the page says what the quit was answered with, and connects where a daemon answers | a built-app case, or a `logic` case of the main process's module with one of the page's |
| S11 a process that ended meanwhile | Given a sentence that names a process, when that process ends and none takes its place, then the page says that the process ended and that Owlery starts a new one once the person quits and opens it again. The page starts none | a `logic` case |
| S12 another process, or none of Owlery's, at the address | Given the address named in the run folder refuses, closes or is no daemon's, then the look goes on and says nothing new. Where a daemon of another build answers, the page connects and says so, as at a load; at the base: `git show de02328f0:apps/desktop/src/renderer/renderer.ts`, "held.daemonNotice = daemonNotice(answer.otherBuild)" | `logic` cases |
| S13 a page that has its daemon | Given a page that connected, when the connection closes, then the page loads again a second later, as today where no press is held (S37), and looks only where that load's start fails; at the base: `git show de02328f0:apps/desktop/src/renderer/renderer.ts`, "setTimeout(() => window.location.reload(), 1000)" | the cases of `apps/desktop/test/daemon-restart.test.ts` that stand |
| S14 the sheet at a commit of a record | Given the inspection sheet in front, when a commit changes a review's record and adds no round, then the sheet shows the finding's new close once the lists carry the new head. The sheet stands as it was drawn until the answer, and the person's place in it stays | a built-app case, red at the base |
| S15 a finding fixed while it is read | Given a finding in the Changes tab that is open, when a commit closes it as fixed, then the tab says so and shows the fix beside the file, and the file's half keeps its scroll and its selection. The same holds for a finding rejected, deferred or opened again | a built-app case, red at the base |
| S16 a finding pressed on an older sheet | Given a sheet that stands while its records are read again, when the person presses a finding whose close the newer records change, then the tab opens it at once and then shows the newer close | a built-app case or a `logic` case of the view's functions |
| S17 a finding the records no longer hold | S15 where the newer records hold no finding of that round and number at that file, then the fix's half says that the records at the commit it names no longer hold it, and the file's half stays | a `logic` case |
| S18 "Refresh" on a finding | Given a finding in the tab, when the person presses "Refresh", then its state is read again with its file. A refusal of the state leaves the state that was read, and says why it was not read again | a built-app or `logic` case |
| S19 no head in the lists | Given a daemon of an earlier build that sends no head, then the newest commit and the counts of the records stand in its place, so a round, a verdict or a commit has the records read again. One answer brings one read, so no answer asks for itself again | a `logic` case over the key |
| S20 a heavy command that ends | Given the Machine dialog open, when a heavy command of the machine ends, then the dialog shows its figures with that run among them | a built-app or `logic` case |
| S21 the page of today | Given a page 1,230 CSS pixels wide or wider, then the view has both columns at the widths it has today | `apps/desktop/test/pane-tabs.test.ts` at the least width; the shots of the screenshot run |
| S22 the right column gives way first | Given a page from 1,079 to 1,229 CSS pixels wide, then both columns stand, the work column 486 pixels wide and the right column taking what is left | a built-app case at 1,095, which is the third step of "Zoom In" on a window of 1,440 points |
| S23 one column at a time | Given a page from 593 to 1,078 CSS pixels wide, then one column of the view stands, and above it a control with two buttons, "Work" and "Details", says which. A press of a button brings its column in front. Each part of either column can be read and pressed inside the page, or scrolls in its own column, up and down alone but for a pane, a diff or a file | a built-app case at 720, as the issue asks, and at 694 and 593, which reads the box of each control of both columns |
| S24 which column is in front | A view opens on "Details" where its work item waits for the person's answers, or holds a decision that is costly to undo and that the person has not read, and on "Work" otherwise. A press in "Details" that puts a tab, a file or a pane in front brings "Work" | a built-app case for each |
| S25 what is not in front | Given one column at a time, then a decision behind "Work" is not taken as read, a pane behind "Details" keeps its size and goes on writing, and widening the page past 1,078 pixels brings both columns back with what was in front of each | a built-app case |
| S26 the head's buttons | Given S23, then each button of the view's head and each tab of a place stands in sight, on further lines where one line does not hold them | the case of S23 |
| S27 the list screens | Given a page narrower than 994 CSS pixels, then the list of the inbox, the history and the archived screen stands above the preview, each scrolling on its own, and neither passes the page's edge. From 994 on they stand side by side as today | a built-app case at 720 |
| S36 a page narrower than 593 pixels | Given such a page, then the column in front keeps the 337 pixels it has at 593 and scrolls sideways in its own box, whose scroll bar stands in sight at rest. The control "Work" and "Details" stays in sight while it scrolls, and the sidebar stays as it is. The list and the preview of a list screen do the same. Below 494 pixels, where such a box would have less than 238, the page itself keeps 494 and scrolls sideways the same way. So each control can be brought into sight and pressed | a built-app case at 494, for both columns of a view and for the inbox, which reads that the bar is drawn and presses the control nearest the right edge of each; the same at 300 for the page's own scroll |
| S28 what is taken at once | Given a view, a dialog that names what the daemon lists, the Accounts dialog or the Machine dialog in front, when `ready`, `inbox`, `accounts`, `machine` or a session's message arrives during a press with something changed, then nothing of the page outside a terminal changes before the release, and all of it is drawn after. The notifications are raised at once | a built-app case that watches the whole document during the press |
| S29 an open menu | Given a menu of a field open anywhere in the page, when a list or an answer arrives, then the menu stays open, and the change is drawn once it closes, by a choice or without one | a built-app case with a menu of a dialog that names what the daemon lists, and an `inbox` that changes it |
| S30 a pane or a work item dropped under a press | Given a press on a dialog that asks about a pane, when an `inbox` drops the pane, then the click comes, what it sends is refused by the daemon or changes nothing, and the dialog then closes | a built-app case |
| S31 the app's own process | Given a press on the update's notice, on a button of the update's dialog or on one of the settings' dialog, when the app tells a step of a download or answers an ask, then the click comes and the step is drawn after it. The answer to a person's word to end the daemon waits the same way | built-app cases for the notice and the update's dialog |
| S32 a wait that ends | Given a press that outlasts the form's wait on a base's fetch, the refresh's wait or the wait on an earlier build's answer, then the window says that nothing answered only after the release, and not at all where the answer came during the press | `logic` cases |
| S33 a pause in the typing | Given a person who types in the form's folder or its "Issue" field, in the rename dialog, in the dialog of the records place or in the dialog "Open a release", when they press a button within the pause and the pause ends, then the click comes, and what the pause draws comes after it | a built-app case for the form's "Issue" field, whose rows are replaced; a case that finds each pause by the search of `frame/grounding.md` *Facts* |
| S37 the load after the connection closed | Given a press held, or a menu of a field open, when the second after S13's close ends, then the page loads only after the click or the menu's close, in the task that follows. "Cancel", a tab or a choice does what it does. A click that asks the daemon for something reaches nobody, as today: the status line still says "Reconnecting to the daemon…", the page loads right after, and it shows the state the daemon holds, in which the act is not done, so the person presses again. A press whose release never reaches the page holds the load no longer than any draw: it ends at the pointer's next move with no button down, at a cancel, or ten seconds after the window lost the focus, and one of Space ends as S35 says | a built-app case that closes the connection during a press on a dialog's "Cancel" and reads the dialog's close before the load; `logic` cases for a press with no release and for an open menu |
| S34 Space on a control | Given the keyboard on a control that acts when Space is let go, when the person holds Space and an answer or a list arrives that draws the control anew, then the control does what it does, once, and the draw comes after it. The repeats of a held key start and end nothing. While both Space and the mouse's button are down, the wait lasts until both have ended | a built-app case for a dialog's "Cancel" under an answer and one for a line under an `inbox`; `logic` cases for the repeats and for both held |
| S35 where the release of Space does not come, or no click can | The wait ends as soon as the control loses the keyboard, and no click comes then. It ends at the release of Space wherever the keyboard then is, at the release of the Command key, under which macOS may send no release of another key, and ten seconds after the window lost the focus. Space typed into a field of text, a terminal or an editor, Space on a menu of a field, and Space with the Command key down start no wait | `logic` cases in `apps/desktop/test/press.test.ts`; a built-app case that an answer is drawn while Space is held in a text field |

## User flow

The work changes three flows a person follows, and owes `user-flow.md`. A person who makes two work items in a row goes on writing the second one while the first is made. A person who opened Owlery beside a background process that did not answer stays at the window, which connects by itself. A person who reads Owlery at 200 % goes between "Work" and "Details" of one work item.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `window.owlery.daemonAgain()` of `apps/desktop/src/preload/preload.ts`, over the channel `owlery:daemon-again` of `apps/desktop/src/shared/ipc.ts`, answers a promise of a `DaemonConnection`, a `DaemonFailure` or null, both types as that file has them. A `DaemonConnection` comes where the run folder's `daemon.json` names an address and a process that exists, and neither a complete quit nor a restart is under way. It says nothing of whether that process answers: the page finds that out by opening its one connection. A `DaemonFailure` comes where something new is so: the sentence of a complete quit that ended without quitting, or that the process the last sentence named has ended. Null comes where nothing is new. The ask reads that file, whether the process exists and, where the process the last sentence named has ended, the id in `daemon.lock`, without asking for its lock, sends the daemon nothing, stops nothing and starts nothing, and is never rejected | the page's connection of phase 2; the build of each later work item that asks for the daemon after a load |
| H2 | `draws` of `apps/desktop/src/renderer/draws.ts` has one function `draw(run: () => void): void`. It runs `run` at once where no press is held and no menu of a field stands open in the page. Otherwise it keeps `run`, once however often it is asked for, and runs what it kept in a task after the click or after the menu closed, in the order it was asked for and before anything asked for later. No scroll ends its press. It takes the place of `frontDraws`. Phase 5 builds it | phases 6 and 8; the build of each later work item that draws what an at-once message changes, or puts something in front |

## Rule changes

The first row is phase 2's of `frame/plan.md` *Phases*. The others come with later phases' pull requests, and no policy document holds them before that: the row on an answer with phase 1; the rows on committed records and on a finding in the Changes tab with phase 3; the two rows on widths with phase 4; the row on what comes after a press with phases 5 and 6; the row on Space with phase 7.

| Rule | Document |
|---|---|
| After a failed start the page looks for the daemon and connects once it answers. The look stops nothing, starts nothing and sends one `hello`, and a page refused during a complete quit is told how that quit ended | `docs/architecture.md`, *Overall layout*, and `docs/architecture.ko.md`, *전체 구성*, beside the paragraph on who stops the daemon |
| An answer closes, fills or clears only what the opening that asked shows. Where that opening is gone, the status line says a refusal by name, and a work item that was made over a form opened since; with no form open the view of a made work item comes in front | `docs/architecture.md`, *Screen framework: Electron*, and `docs/architecture.ko.md`, *화면 프레임워크: Electron*, after the paragraph on a press |
| A view that shows a work item's committed records reads them again where the lists name another head of its branch, and only while it is in front | `docs/architecture.md`, *Screen framework: Electron*, and `docs/architecture.ko.md`, *화면 프레임워크: Electron* |
| What the window takes at once, what the app's own process tells, the end of a wait or of a pause in the typing, and the page's load after its connection closed come after a press and once no menu of a field stands open | `docs/architecture.md`, *Screen framework: Electron*, and `docs/architecture.ko.md`, *화면 프레임워크: Electron*, in the paragraph on a press, in place of its sentences on what is still drawn under one |
| Space held on a control that acts at its release is a press, and ends where the control loses the keyboard | `docs/architecture.md`, *Screen framework: Electron*, and `docs/architecture.ko.md`, *화면 프레임워크: Electron*, in the same paragraph, in place of the words that a key held down holds nothing |
| Below 1,230 CSS pixels the right column of a view gives way first, to 337 pixels. Below 1,079 the view shows one column at a time under "Work" and "Details". Below 593, which is the least window at the step of "Zoom In" nearest 200 %, the column in front keeps its 337 pixels and scrolls sideways with its scroll bar in sight, and below 494 the page itself does | `docs/design.md`, *The layout's measures*, and `docs/design.ko.md`, *배치의 치수*, in place of the sentence that names #1216 |
| Below 994 CSS pixels a list screen has its list above its preview, and below 593 each scrolls sideways as a view's column does | `docs/design.md`, *The layout's measures*, and `docs/design.ko.md`, *배치의 치수*, in the same paragraph |
| A finding in the Changes tab follows the records' newer state, and says where they no longer hold it | `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, *부분과 그 상태*, the row "The Changes tab" |

## Statements of a rewritten fact

R1 is phase 2's. R2 to R10 come with the phases that `frame/plan.md` *Phases* names them under.

### R1 the page asks for the daemon once at each load

Changed by *Scope* 2.

```
git grep -n -E "stays until the person starts the app again|the main process for the daemon at every load|The window's request for the daemon" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/renderer.ts`, "No daemon to reach: the status line says why, and stays until the person starts the app again." | removed, `apps/desktop/src/renderer/renderer.ts#connect` |
| `apps/desktop/src/main/daemon-control.ts`, "the main process for the daemon at every load, and a person asks it from" | `rewritten`: it names the look beside it |
| `apps/desktop/src/main/daemon-control.ts`, "The window's request for the daemon. It rejects with" | `stands`: that request is the load's still |

### R2 the inspection sheet is read again at its counts

Changed by *Scope* 3.

```
git grep -n -E "backKey|records' counts and" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/inspection.ts`, "What the back was asked at: the work item's inspection, its records' counts and" | `rewritten` |
| `apps/desktop/src/renderer/sheet.ts`, "the key it was asked at" | `stands`: it names a key and not what the key holds |

### R3 a finding in the Changes tab shows what the press read

Changed by *Scope* 3.

```
git grep -n -E "a finding not fixed says so in the|finding's file over the fix's diff|What a press of a finding's place opens|선택 칸, 그리고 지적의 파일" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/finding-view.ts`, "fix's place. What it says is ./view/diff, and the lines are drawn by", with the sentences before it | `rewritten`: it says that the state is read again |
| `apps/desktop/src/renderer/view/diff.ts`, "What a press of a finding's place opens: the file, the lines it names" and "What a press of a finding's place opens, read from the records the sheet holds" | `stands`: a press still opens what the sheet holds |
| `apps/desktop/src/renderer/index.html`, "The finding's file over the fix's diff, each half scrolling on its own." | `stands` |
| `docs/design.md` *Components and their states*, the row "The Changes tab", "A finding's place pressed on the sheet shows, in place of the files" | `rewritten`: it gains the newer state |
| `docs/design.ko.md`, the same row, "시트에서 지적의 자리를 누르면 파일들 대신" | `rewritten` |

### R4 which changes are still drawn under a press

Changed by *Scope* 6 and 7.

```
git grep -n -E "#2116|waits for no open menu|and for no open menu|열린 메뉴를 기다리|go through none either|It has no menu to wait for" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "Some changes are still drawn under a press (#2116).", with the sentences up to "A draw of the lists waits for no open menu." | `rewritten` |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, "누르고 있는 동안에도 그려지는 것이 아직 있습니다(#2116).", with the same sentences | `rewritten` |
| `apps/desktop/src/renderer/answers.ts`, "Drawn at once, also under a press, are a terminal's output, the panes and the dialogs about a pane" | `rewritten` |
| `apps/desktop/src/renderer/draws.ts`, "waits for the end of a press in `draws`, and for no open menu", with the rest of the file's head | `rewritten` |
| `apps/desktop/src/renderer/draws.ts`, "It has no menu to wait for, and unlike `draws` it runs what it kept before" | removed, `apps/desktop/src/renderer/draws.ts#frontDraws` |

### R5 what an answer puts in front has a hold of its own, and so have the tabs

Changed by H2 and *Scope* 9.

```
git grep -n -E "frontDraws|tabDraws" -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/draws.ts`, "export const frontDraws = holdMenus(draws, () => false);" | removed, `apps/desktop/src/renderer/draws.ts#frontDraws` |
| `apps/desktop/src/renderer/draws.ts`, "export const tabDraws = holdMenus(answerPress," | removed, `apps/desktop/src/renderer/draws.ts#tabDraws` |
| `apps/desktop/src/renderer/form.ts`, `removal.ts`, `renderer.ts` and `work-item-view.ts` of the same folder, the import of `frontDraws` and each call | `rewritten`: each calls `draws` |
| `apps/desktop/src/renderer/commit-bar.ts`, `diff-view.ts`, `files-view.ts`, `finding-view.ts`, `line-comments.ts`, `new-inspection.ts` and `stage-controls.ts` of the same folder, the import of `tabDraws` and each call | `rewritten`: the answer is taken where it arrives |
| `apps/desktop/src/renderer/workflow-edit.ts`, the import of `tabDraws` and each call | `rewritten`: the answer is taken where it arrives, and the draw a pause in the typing asks for goes through `answerDraws` |

### R6 each dialog says that it holds its own answers

Changed by *Scope* 9.

```
git grep -l -E "with the window's hold|goes through the window's hold|through the window's hold \(\./press\)|once no press is held|once a press (held|of the mouse)|once a held press has ended|waits for is \(\./draws\)|open \(\./draws\)" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/answer-row.ts`, `carry.ts`, `records.ts`, `release-dialog.ts`, `repository-dialogs.ts` and `settle.ts` of the same folder, each comment that says the dialog holds its own answer, with the hold it is given | `rewritten`: none says or does it for its own answers |
| `apps/desktop/src/renderer/commit-bar.ts`, `diff-view.ts`, `files-view.ts`, `finding-view.ts`, `line-comments.ts`, `new-inspection.ts`, `stage-controls.ts`, `removal.ts`, `restore.ts` and `workflow-edit.ts` of the same folder, the same | `rewritten` |
| `apps/desktop/src/renderer/column.ts`, `form.ts`, `renderer.ts` and `work-item-view.ts` of the same folder, each comment that speaks of a draw an at-once message asks for, or of what an answer puts in front | `stands`: H2 holds both |

### R7 a key held down is no press

Changed by *Scope* 8.

```
git grep -n -E "mouse's (main )?button|press of the mouse|마우스의 주 버튼|neither does a key held down" -- apps/desktop/src docs/architecture.md docs/architecture.ko.md
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "While the person holds the mouse's main button down in the window", with "A press of another button alone holds nothing, and neither does a key held down." | `rewritten` |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, the same sentences | `rewritten` |
| `apps/desktop/src/renderer/press.ts`, `draws.ts`, `renderer.ts`, `files-view.ts`, `new-inspection.ts`, `release-dialog.ts`, `settle.ts` and `workflow-edit.ts` of the same folder, each comment that names the mouse's button as the one thing held | `rewritten` |
| `apps/desktop/src/renderer/links.ts`, "A key, and a press of the mouse anywhere but on the card" | `stands`: it speaks of what takes a link's card away |

### R8 the columns of a view keep their widths

Changed by *Scope* 5.

```
git grep -n -E "#1216|facts-width|keep their widths|자기 너비를 지키므로|Where large text leaves the middle less room" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/design.md` *The layout's measures*, "The sidebar and the right column keep their widths there, so such a window leaves a work item's view little room, which #1216 holds open." | `rewritten` |
| `docs/design.ko.md`, "그때도 사이드바와 오른쪽 단은 자기 너비를 지키므로" | `rewritten` |
| `docs/design.md` *The layout's measures*, the row "`--facts-width`", and `docs/design.ko.md`, the same row | `stands`: it is the width from 1,230 pixels on |
| `docs/design.md` *Components and their states*, the row "The approval line", "a view's right column, `--facts-width`, is wide enough for four places that each hold on one row", and `docs/design.ko.md`, the same row | `rewritten`: it says what the places do in a narrower column |
| `apps/desktop/src/renderer/index.html`, "#work-item-view { display: grid; grid-template-columns: minmax(0, 1fr) var(--facts-width)" | `rewritten` |
| `apps/desktop/src/renderer/index.html`, "Where large text leaves the middle less room than its tabs and its sheet take, they are cut at its edge" | `rewritten` |
| `docs/roadmap.md` and `docs/roadmap.ko.md`, the row "0.7.0", which names #1214 to #1216 as left open | `stands`: a row says what its release left |

### R9 the form keeps the request of the last creation

Changed by *Scope* 1.

```
git grep -n -E "formRequest|createdSays|createdBase|The request the \"New work item\" form is waiting on" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/form.ts`, "The request the \"New work item\" form is waiting on.", with each use | removed, `apps/desktop/src/renderer/form.ts#formRequest` |
| `apps/desktop/src/renderer/form.ts`, "The key of the base the person pressed Create with, and what the status line says, once the creation is answered", with each use | removed, `apps/desktop/src/renderer/form.ts#createdSays` |
| `apps/desktop/src/renderer/renderer.ts`, "tell(message.requestId === formRequest ? createdSays : \"\")", with the import | `rewritten` |

### R10 any answer closes an account's field

Changed by *Scope* 1.

```
git grep -n -E "closes a row's rename field|closes no field of this one" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/accounts.ts`, "Takes the daemon's answer to a request of the Accounts dialog: `done` closes a row's rename field and its question of a removal" | `rewritten` |
| `apps/desktop/src/renderer/renderer.ts`, "What a person typed in the dialog stays: a change another client made closes no field of this one." | `stands` |

## Removes

The first row is phase 2's of `frame/plan.md` *Phases*. Each other row comes with a later phase's pull request, and its units stand in the tree until then: the two rows of the form with phase 1, `frontDraws` with phase 5, `tabDraws` and the six dialogs' holds with phase 8.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the root's connection to the daemon | `apps/desktop/src/renderer/connection.ts#connect`, where release 0.24.0 had moved it from `apps/desktop/src/renderer/renderer.ts` | `apps/desktop/src/renderer/connect.ts` |
| the form's one request of its last creation | `apps/desktop/src/renderer/form.ts#formRequest` | each creation keeps its own |
| the form's one base and one sentence of its last creation | `apps/desktop/src/renderer/form.ts#createdBase`, `apps/desktop/src/renderer/form.ts#createdSays` | the same |
| the hold on what an answer puts in front | `apps/desktop/src/renderer/draws.ts#frontDraws` | H2 |
| the tabs' own hold | `apps/desktop/src/renderer/draws.ts#tabDraws` | `answerDraws` of the same file, through which each answer comes already |
| the hold each of six dialog modules is given and keeps | `apps/desktop/src/renderer/answer-row.ts#hold`, `apps/desktop/src/renderer/carry.ts#hold`, `apps/desktop/src/renderer/records.ts#hold`, `apps/desktop/src/renderer/release-dialog.ts#hold`, `apps/desktop/src/renderer/repository-dialogs.ts#hold`, `apps/desktop/src/renderer/settle.ts#hold` | the same. Where the build finds a draw that no answer brings and that has to wait, as the release dialog's at a closed connection, that draw goes through `draws`, and a comment beside it says why |

Framed 2027-01-01 by framer, before the build.
