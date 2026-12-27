# Design: a held press is not lost

The tree as read at `d642704981f874f86134c2efac3c9561833373e9`.

An *at-once message* below is one of a kind that H2 names. An *answer* is every other message the daemon sends the window, a refusal among them. A *press* is the mouse's main button held down in the window, or the key Space held down on a control that acts when Space is let go: a button, a checkbox, a radio button or the head of a part that folds.

## Scope

1. **Every answer waits in one place for the end of a press** (S1 to S8). The window takes each message of the daemon at one point, and that point has the whole handling of an answer wait while a press is held. A kind of message waits unless H2 names it, so a dialog added later, or a new kind of message, waits with nothing written for it. The place is a module of its own, `apps/desktop/src/renderer/answers.ts`: it holds the list of H2 and hands each message to its handler, and `apps/desktop/src/renderer/renderer.ts` keeps the handlers. The five dialogs of the issue, the Files tab whose `folder` answer took the lost "Back" press, and every other surface of `frame/grounding.md` *Surfaces an answer draws* come with it.
2. **An at-once message changes no part of the page during a press but the terminals** (S9 to S11, S22). The window takes what the message says at once and raises its notifications at once, as today. What it changes in the page waits, also the parts drawn past the hold today: the panes and dialogs an `inbox` closes, the sign-in's section, the entries and lines that `accounts` and `machine` change, and at `ready` the dialog that asks before the daemon ends, the one dialog that can be open before it. These draws wait for an open menu of a field too, as the answers do, so `draws` is H3.
3. **The hold of the answers is H1's, in `apps/desktop/src/renderer/draws.ts`** (S6, S12 to S16). The holds of `draws.ts` differ in one thing alone, the end at a drag. H1 is the hold of the Changes tab made the window's: it also waits while a menu of a field stands open, anywhere in the page.
4. **What reaches the page from the app's own process, or at the end of a wait of the window, waits the same way** (S17, S18): the status line, the update's dialog, the settings' dialog, the dialog that asks before the daemon ends, the choice the "New work item" form remembers, that form's wait on a base's fetch, and the refresh's wait.
5. **The holds each dialog and tab keeps for its own answers go** (R2, R3), since item 1 holds them. H3 stays beside H1, for what an at-once message changes and for what an answer puts in front, because a drag in the Changes tab ends H1 and not H3.
6. **A press by the key Space is held as one by the mouse** (S20, S21), in `apps/desktop/src/renderer/press.ts`, so every hold of the window has it. Enter needs none, since its click comes as the key goes down.

Out of scope: a draw that a person's own act asks for, which is drawn at once as today; what `ready` puts on a page that holds nothing of the daemon's yet, once at each load; a card or submenu that opens and closes as the pointer rests or leaves; and the page's load after the daemon went away.

### Cases left out

No case the issue's words cover is left out.

### What the daemon could do beyond the issue

- **The window could tell the daemon that a press was lost.** The page can see a press and a release on one control with no click after them. The daemon could keep each in its log, with the message that came between. A defect of this kind then shows on a person's machine and not only in a loaded run of the suite. Cost: one message kind, one line of the log and a listener in the page.
- **The daemon could send no answer that says what the window holds already.** A `folder` answer equal to the last one draws the view again for nothing. Cost: a comparison for each kind of read, in the window or the daemon.

Neither is part of this work.

## User scenarios & acceptance *(mandatory)*

"The five dialogs" are the route dialog, the dialog that publishes a draft release, the dialog of the shared workflows, the rename dialog and the "New work item" form.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 "Cancel" under an answer | Given each of the five dialogs waiting on an answer, when the person presses "Cancel", the answer arrives and the person lets go, then the click comes and the dialog closes. The answer draws nothing after it and opens nothing | a built-app case for each dialog, with a real press and the daemon's own answer handed over during it |
| S2 the main button under an answer | Given the same with the dialog's main button, then the button does what it does for the dialog as the person saw it, and the answer is drawn after the click where the dialog still waits on it. Where the button needs an answer that was not drawn yet, the dialog says so as it does today before that answer, and the answer then stands | built-app cases: the form's "Create", and one more dialog whose main button is pressable while it waits |
| S3 a refusal | S1 where the daemon refuses the request | built-app cases for the publish dialog, the form and one answer of the shared workflows' dialog |
| S4 the tab "Back" under the Files tab's tree | Given a work item's view with the Files tab in front and its tree just asked, when the `folder` answer arrives during a press on "Back", then the click comes and the back is in front | a built-app case |
| S5 a dialog added later | Given a kind of message that H2 does not name, when it arrives during a press, then its handler has not run before the release and has run once after it | a `logic` case over every kind the handlers' table holds. A kind without a handler does not compile |
| S6 the order | Given several answers during a press, then each is taken once, in the order they came, after the click, and before any answer that comes later. An answer whose handling throws takes no other with it, and its error reaches the page as an uncaught error does today | `logic` cases |
| S7 the lists moved on | Given an answer kept during a press and a later `inbox` that drops the work item, the pane or the repository it is about, then the answer brings nothing back and opens nothing | the S6 and S7 cases of `apps/desktop/test/held-answers.test.ts`, and a built-app case for one of the five dialogs |
| S8 the daemon's own limit | Given a request to an earlier build of the daemon, whose answer arrives during a press that outlasts the window's wait on it, then the window does not say that the daemon did not answer | a `logic` case: an answer counts as come when it arrives |
| S9 at-once messages | Given a view, a dialog that names what the daemon lists, the Accounts dialog or the Machine dialog in front, when each at-once message but `ready` arrives during a press with something changed, then nothing in the document outside a terminal changes before the release, and all of it is drawn after | a built-app case that watches the whole document during the press |
| S10 notifications | Given a press held in the window, when an `inbox` carries what calls the person, then the notification is raised at once | a built-app case, beside the watch of S9 |
| S11 terminals | Given a press held anywhere, then a pane's output goes on being written. The sign-in pane's output is written whole and in order, also where its `started` waited | built-app or `logic` cases |
| S12 an open menu | Given a menu of a field open in any dialog or tab, when an answer arrives, then the menu stays open, and the answer is taken once it closes, by a choice or without one | the S5 case of `apps/desktop/test/held-answers.test.ts`, and a built-app case for one of the five dialogs |
| S13 a drag in the Changes tab | Given a press in the Changes tab on no control and a scroll of that tab under it, then the answers are taken from then on, so the files reached show their lines. A pane, a view or a dialog that an answer puts in front still waits for the release | the S4 case of `apps/desktop/test/held-answers.test.ts` |
| S14 the button is let go outside the window | The page hears the release, so the wait ends then, and no click comes, as for every control | `apps/desktop/test/press.test.ts` holds the end at a release and at the first move without the button |
| S15 the press is cancelled | Where the system or a drag takes the pointer, the wait ends as at a release | `apps/desktop/test/press.test.ts` |
| S16 the window loses the focus | The wait ends ten seconds later, or at the release where that comes first. Where neither the release nor a loss of the focus reaches the page, the wait ends at the pointer's next move or press in it: until then the lists and answers are taken and not drawn. Nothing kept is dropped | `apps/desktop/test/press.test.ts`; a `logic` case that a new press, let go, draws what the earlier one kept |
| S17 the app's own process | Given a press on the update's notice in the status line, on a button of the update's dialog or on one of the settings' dialog, when the app tells a step of a download or answers an ask, then the click comes and the step is drawn after it | built-app cases for the notice and the update's dialog |
| S18 a wait of the window's own ends | Given a press that outlasts the form's wait on a base's fetch or the refresh's wait, then the window says so only after the release, and not at all where the answer came during the press | `logic` cases |
| S19 the connection closes | Given answers kept as the daemon goes away, then they go with the page, which loads again a second later and draws what the daemon then sends. The daemon holds the state, so nothing it did is lost | read in review: the page keeps no answer past its load |
| S20 Space on a control | Given the keyboard on a control that acts when Space is let go, when the person holds Space and an answer or a list arrives that draws the control anew, then the control does what it does, once, and the draw comes after it. The repeats of a held key start and end nothing. While both the key and the mouse's button are down, the wait lasts until both have ended | a built-app case for a dialog's "Cancel" under an answer and one for a line under an `inbox`, with the key sent down and up; `logic` cases for the repeats and for both held |
| S21 where the key's release does not come, or no click can | The wait ends as soon as the pressed control loses the keyboard: the focus moves, the dialog closes under it, or the control leaves the page, is hidden or is disabled. No click comes then. It ends at the release of Space wherever the keyboard then is, at the release of the Command key, under which macOS may send no release of another key, and ten seconds after the window lost the focus where nothing ended it before. Space typed into a field of text, a terminal or an editor, Space on a menu of a field, and Space with the Command key down start no wait | `logic` cases in `apps/desktop/test/press.test.ts`, one for each end and for each place that starts none; a built-app case that an answer is drawn while Space is held in a text field |
| S22 an open menu under the lists | Given a menu of a field open anywhere in the page, when an at-once message arrives, then its notification is raised at once, the menu stays open, and what the message changes is drawn once the menu closes, by a choice or without one. The choice is the one the person made in the menu they saw. A dialog that would open or close at that message does so then too | a built-app case with a menu of a dialog that names what the daemon lists, and an `inbox` that changes it |

## User flow

The work changes no flow a user follows: each press does what its button says, as it does today with no answer in between.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/renderer/draws.ts` exports `answerDraws`, with one function `draw(run: () => void): void`. It runs `run` at once where no press is held and no `select` of the page stands open. Otherwise it keeps `run` and runs it once in a later task, after the click. What it keeps runs in the order it was asked for and before anything asked for later. A run that throws stops no other kept run, and its error is reported to the page. The press ends as `tabDraws` ends it at the commit read: at the release, a cancel, ten seconds after the window lost the focus, or a scroll of the Changes tab under a press that began in it on no control. A press by Space ends as S21 states | phases 2, 3 and 4; the build of each later work item that draws something the daemon did not send |
| H2 | The at-once list, in `apps/desktop/src/renderer/answers.ts`, each with its reason beside it. Taken whole: `ready`, `inbox`, `accounts`, `machine`, `headless`, `headlessDropped`, `replay`, `output`, `exit`, `agent`. Taken in two parts: `started` and `workItemCreated`, of which only the joining of the new session or work item to the window's lists is at once, because a later `inbox` may drop it again; the rest waits as an answer does. Each part of the page these change, outside a terminal, is drawn through H3 | phases 2 and 4; the build of each later work item that adds a kind of message; the reviewer of one that adds a kind to the list |
| H3 | `draws` of `apps/desktop/src/renderer/draws.ts` has the one function and the properties of H1, but that no scroll ends its press. It takes the place of `frontDraws`, whose order H1's properties give it. A module that is given it is given that one function | phase 4; the build of each later work item that draws what an at-once message changes, or puts something in front |

## Rule changes

| Rule | Document |
|---|---|
| The window takes every message of the daemon after the end of a press, and once no menu of a field stands open, but the kinds one module names, which it takes at once and draws after the press; so a new dialog or a new kind waits unless that module names it | `docs/architecture.md` and `docs/architecture.ko.md`, *Screen framework: Electron* and *화면 프레임워크: Electron*, in the paragraph on a press that outlasts the lists, in place of its list of the dialogs and tabs that wait |
| A refusal waits for the end of a press as every answer does, also one the status line says | the same paragraph of both files, in place of the sentence that such a refusal is said at once |
| What the app's own process tells or answers, and a wait of the window that ends, are drawn after the press through the same hold, and each such place calls it | the same paragraph of both files |
| Space held on a control that acts at its release is a press as the mouse's button is, and it ends where the control loses the keyboard; Space typed into text is none | the same paragraph of both files, in its sentences on what a press is and what ends it |
| What the lists change is drawn only once no menu of a field stands open, as an answer is | the same paragraph of both files, in its sentences on what waits for the release |

## Statements of a rewritten fact

### R1 Which answers wait for the end of a press

Changed by *Scope* 1 to 4 and by `## Rule changes`.

```
git grep -n -E 'once the button is released|버튼을 뗀 뒤에야' -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "The dialog "Open a release" also takes the daemon's answers it waits for only once the button is released", with the sentences on the other dialogs, on the Changes tab and on a refusal that is not held | rewritten |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, the same sentences | rewritten |

### R2 Each dialog and tab holds its own answers

Changed by *Scope* 3 and 5.

```
git grep -n -E 'tabDraws|hold = draws|(initRecords|initRelease|initSettle|initCarry|initRepositoryDialogs)\(draws' -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/draws.ts`, the declaration of `tabDraws` and its comment | removed, `apps/desktop/src/renderer/draws.ts#tabDraws` |
| `apps/desktop/src/renderer/commit-bar.ts`, `diff-view.ts`, `files-view.ts`, `finding-view.ts`, `line-comments.ts`, `new-inspection.ts` and `stage-controls.ts` of the same folder, the import of `tabDraws` and each call | rewritten: the answer is taken where it arrives |
| `apps/desktop/src/renderer/workflow-edit.ts`, the import of `tabDraws` and each call | rewritten: the answer is taken where it arrives, and the draw a pause in the typing asks for goes through H1 |
| `apps/desktop/src/renderer/carry.ts`, `records.ts`, `release-dialog.ts`, `repository-dialogs.ts` and `settle.ts` of the same folder, the `init` function that takes the hold | rewritten: it takes no hold. The end of the release dialog's ask at a closed connection, which no message brings, goes through H1 |
| `apps/desktop/src/renderer/renderer.ts`, the five calls that hand the hold | rewritten |

### R3 The comments that say who holds an answer

Changed by *Scope* 1 and 5.

```
git grep -l -E '\(\./(draws|press)\)|the window.s hold|through the hold|press held in the window|press of the mouse in|held press has ended|press (of the mouse )?is held' -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/commit-bar.ts`, `diff-view.ts`, `files-view.ts`, `finding-view.ts`, `line-comments.ts`, `new-inspection.ts`, `stage-controls.ts`, `workflow-edit.ts`, `carry.ts`, `records.ts`, `release-dialog.ts`, `repository-dialogs.ts`, `settle.ts`, `removal.ts` and `restore.ts` of the same folder, each comment that says an answer is taken once no press is held, with the call of `draws` in the last two | rewritten: none says or does it for its own answers |
| `apps/desktop/src/renderer/draws.ts`, the head of the file | rewritten |
| `apps/desktop/src/renderer/renderer.ts`, the comment on the answers of the dialog "Open a release" and those on `inbox`, `accounts`, `started` and `workItemCreated` | rewritten where the handler changes; the rest stands, since a list's draw still goes through `draws` |
| `apps/desktop/src/renderer/press.ts` | stands under this fact: it names no answer. R4 rewrites what it says of a press |
| `apps/desktop/src/renderer/accounts.ts`, `column.ts`, `machine.ts` and `usage.ts` of the same folder | stands: each speaks of a draw an at-once message asks for |
| `apps/desktop/src/renderer/form.ts` and `work-item-view.ts` of the same folder | stands: each speaks of what an answer puts in front, and names no hold but by its module |

### R4 What a press is

Changed by *Scope* 6.

```
git grep -n -E "mouse's (main )?button|마우스의 주 버튼|press of the mouse" -- apps/desktop/src docs/architecture.md docs/architecture.ko.md
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, "While the person holds the mouse's main button down in the window", with "A press of another button alone holds nothing" | rewritten |
| `docs/architecture.ko.md` *화면 프레임워크: Electron*, the same sentences | rewritten |
| `apps/desktop/src/renderer/press.ts`, the head of the file, the comment of `holdDraws` and that of `holdMenus` | rewritten |
| `apps/desktop/src/renderer/draws.ts`, the head of the file, and `apps/desktop/src/renderer/renderer.ts`, "daemon message's draw waits while the mouse's main button is held is ./press" | rewritten |
| `apps/desktop/src/renderer/files-view.ts`, `new-inspection.ts`, `release-dialog.ts` and `workflow-edit.ts` of the same folder | rewritten under R3 |
| `apps/desktop/src/renderer/links.ts`, "A key, and a press of the mouse anywhere but on the card" | stands: it speaks of what takes a link's card away |

### R5 The hold on what an answer puts in front

Changed by H3.

```
git grep -n 'frontDraws' -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/draws.ts`, the declaration and its comments | removed, `apps/desktop/src/renderer/draws.ts#frontDraws` |
| `apps/desktop/src/renderer/form.ts`, `removal.ts`, `renderer.ts` and `work-item-view.ts` of the same folder, the import and each call | rewritten: each calls `draws` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the hold on what an answer puts in front | `apps/desktop/src/renderer/draws.ts#frontDraws` | H3 |
| the tabs' own hold | `apps/desktop/src/renderer/draws.ts#tabDraws` | H1 |
| the hold each of five dialog modules is given and keeps | `apps/desktop/src/renderer/records.ts#hold`, `apps/desktop/src/renderer/settle.ts#hold`, `apps/desktop/src/renderer/carry.ts#hold`, `apps/desktop/src/renderer/release-dialog.ts#hold`, `apps/desktop/src/renderer/repository-dialogs.ts#hold` | the one place of *Scope* 1 |

Framed 2026-12-27 by framer, before the build.
