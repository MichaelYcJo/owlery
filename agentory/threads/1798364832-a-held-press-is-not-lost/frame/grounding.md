# Grounding: a held press is not lost

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Screen framework: Electron*, the paragraph "A press in the window outlasts the lists the daemon sends" | The lists are taken at once with their notifications and drawn after the press; a draw the person's own act asks for is drawn at once; a loss of the focus ends the wait after ten seconds. The work keeps all three and replaces the paragraph's list of the dialogs that wait |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject has a file of its own, and no file under `apps/desktop/src` or `apps/desktop/test` passes the limit. `apps/desktop/src/renderer/renderer.ts` stands past the guide and near the limit at the commit read, so the list and the intake go to a new file |
| `docs/testing.md` *The layers* and its rule on presses | A press in a built-app case is sent through the suite's own held press, and a fact a `logic` case can hold is held there |

## Facts

- **What produces the lost click is a change of the page under a held press, and the release that lands elsewhere is one form of it.** `executed`: `env -u ELECTRON_RUN_AS_NODE <Electron> test_tmp_press2.cjs`, a page of one dialog with one button in the Electron the app is built with (Chromium 156), a mouse press and release sent through the debugging port, and one change between them. The button's click came where nothing changed. It came, too, where a button of plain words had the same words set again. It came in none of these: the button replaced by an equal one, the button moved 60 px, the element its words stand in replaced, the same button taken out and put back, the button disabled, its dialog closed. So a draw that puts an equal button in the same place loses the click too, and a dialog whose size stays the same is no protection.
- **The producer stands in the repository and is wider than the five dialogs.** `apps/desktop/src/renderer/renderer.ts` takes every message of the daemon at one function, `onMessage`, and hands it at once to the one handler of its kind. Whether a draw waits is each handler's own business, so each new dialog has to remember it. That choice is what the frame changes.
- **The list of kinds is whole by its type.** The handlers' table of `apps/desktop/src/renderer/renderer.ts` is typed over every kind of `ServerMessage`, so a kind with no handler does not compile, and the surfaces below are read from that table, one kind after the other. The window's own words for a request nobody answered go through the same function.
- **The "Back" press lost on 2026-12-27 has the same cause.** Two runs of the suite failed with the same words, that the press and the release reached the tab "Back", the window lost no focus and no click came: the case of #1971's S5 in `apps/desktop/test/held-answers.test.ts`, and case K6 of `apps/desktop/test/keyboard-place.test.ts`. In both the Files tab was in front with its tree just asked. `apps/desktop/src/renderer/files-view.ts` takes the `folder` answer past the hold and has the whole view drawn, the tabs replaced among it. The S8 case of `apps/desktop/test/held-answers.test.ts` uses that very answer to have the view drawn under a press. Read from the two logs and the code, and not run again: nobody has seen the `folder` answer arrive inside that one press.
- **A request's wait ends as its answer arrives**, in `apps/desktop/src/renderer/shared.ts` and `apps/desktop/src/renderer/view/connection.ts`, apart from the handling. An answer that is kept is therefore not said to be missing.
- **Each of the five dialogs drops an answer it no longer waits on**, by the request's id and by whether the dialog is open: `apps/desktop/src/renderer/work-item-dialogs.ts`, `publish-draft.ts`, `adoptions.ts` and `form.ts` of the same folder. An answer kept through a press is to them an answer that arrived just after the click.
- **`started` and `workItemCreated` add to the lists before the `inbox` that carries what they add**, and a later `inbox` can take it off again. The S6 and S7 cases of `apps/desktop/test/held-answers.test.ts` hold it. Were the whole handling kept, the kept answer would put back what a later `inbox` had dropped.
- **The sign-in pane asks for no replay**, in `apps/desktop/src/renderer/sign-in-pane.ts`: output that comes before its `started` is taken is dropped, so it has to stay behind a kept `started`.
- **An `inbox` changes the page past the hold today** in `apps/desktop/src/renderer/renderer.ts` and `apps/desktop/src/renderer/stage.ts`: it closes the dialogs that ask about a pane that went, takes that pane's terminal off the stage and draws the sign-in's section.
- **The hold runs what it kept in one loop**, in `apps/desktop/src/renderer/press.ts`, so one draw that throws takes the later ones with it. Today each message is an event of its own, and an error in one takes no other. H1 keeps that.
- **The status line's draw makes the update's notice anew each time**, in `apps/desktop/src/renderer/sidebar.ts`, and each word said in the line draws it.
- The hold hears a release outside the window: `docs/architecture.md` *Screen framework: Electron* states it as sent through the debugging port.
- **Space on a control loses its click the same way, and the loss of the keyboard always tells it.** `executed` in the same Electron, with keys sent through the debugging port: `env -u ELECTRON_RUN_AS_NODE <Electron> test_tmp_key2.cjs`, `test_tmp_key.cjs` and `test_tmp_enter.cjs`. On a button, a checkbox, a radio button and the head of a part that folds, the click comes at the release of Space, before a task that the release schedules. Repeats of the key change nothing. Where the focus moved, the dialog closed, or the button was removed, hidden or disabled while Space was down, the page heard `focusout` from the button at once, the release then landed elsewhere, and no click came. A button replaced by an equal one that took the focus got none either. In a text field and a text area Space clicks nothing. On a button and on the head of a part that folds, Enter clicks as the key goes down.
- **What a window that loses the focus does to a held Space was not shown**: the probe's window heard no `blur`. That macOS sends no release of a key let go while Command is down was not run either. Both are `unverified`, and S21 ends the wait in either case; its `logic` cases answer for the hold, whatever the system sends.
- No probe ran a press on a real menu of a field. That `select:open` finds an open one in a dialog as it does in the two tabs is `unverified`; the case of S12 answers it.

### Surfaces an answer draws

Read from the handlers' table, one kind after the other, and from each use of the app's own process (`window.owlery`) and each timer in `apps/desktop/src/renderer`.

| Surface | Drawn by | At the commit read |
|---|---|---|
| Route, rename, publish-draft and shared-workflows dialogs, "New work item" form with its "Issue" field | their plans, lists, reads and refusals, and `done` | at once |
| Every dialog that waits on `done` or a refusal: account, route, reversal, name, icon, group, caps, sessions, removal and the rest | `done`, `error` | at once |
| Files tab: the tree, an unsaved edit taken back, a save's answer | `folder`, `unsavedEdit`, `worktreeFileSaved` | at once, with the whole view and its tabs |
| Files tab: a file's text; the Changes tab and its bar, comments, staging and findings; a workflow file's choices | their own kinds | held, each by its module |
| A view's back: records, ledger, a record's text | `backRecords`, `ledger`, `recordFile` | at once |
| A view's pull request section: open, merge, retry, stop, comments, a check's output, a gate's output | their own kinds, `done`, `error` | at once |
| A view's questions, and the question screen | `done`, `error` | at once |
| "Open a release", settle, carry, records place, repository settings, removal, delete, archive, restore | their own kinds | held, each by its module; a refusal they keep no wait on is said at once |
| Accounts dialog and its sign-in | `addEnded`, `done`, `error`, `started`; the section at an `inbox` | at once; its rows are held at `accounts` |
| Settings dialog: stages, budgets | `stageModels`, `budgets`, `done`, `error` | at once |
| Machine dialog | `heavyRuns`; `machine`, `inbox` | at once; held |
| Conversations dialog, usage panel's refresh, a pane's account and name | `conversations`, `done`, `error` | at once |
| Status line with the update's notice, "Keep awake", the refresh button | `done`, `error`, `keepAwake`, `agentNotice`, and each word said in the line | at once |
| Sidebar, the screen in front, the daemon's chain, the usage panel | `inbox`, `accounts`, `machine`, `headless` | held |
| A pane or a view put in front, the archive dialog's opening | `started`, `workItemCreated`, `archivePlan` | held |
| Update's dialog | what the app's own process tells or answers | at once |
| Settings dialog's opening and save, a refused end of the daemon, a folder not moved to the Trash, a copy made, a choice not kept, the form's remembered choice | the app's own process | at once |
| The form's base, the refresh | the end of a wait of the window | at once |
| A terminal | `output`, `replay` | at once, and stays so |
| Nothing | `exit`, `agent`, `headlessDropped` but for the chain's list, which is held | |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the hold with each handler, and wrap the five dialogs' answers in it | The next dialog forgets it, as five did after #1645 and four after #1971. The Files tab's tree, the back and the Accounts dialog go on losing presses | It mends the symptom, and the issue's second item asks for the one place |
| Give the dialogs a fixed height | The probe lost the click to an equal button put in the place of the pressed one | It answers one form of the loss |
| Hold at each `take` function, with a check that each one calls the hold | The check reads source text for a call, and a draw that takes another way passes it | A default needs no check |
| Hold every message, the lists among them | A notification waits for a person who holds a press or whose release was lost, and the lists pile up | The policy raises notifications at once |
| Draw a dialog so that it changes no element that stands | Every draw of the window would have to be written so, and one that moves a button still loses the click | It is a rewrite of the window for part of the cases |
| Keep the dialogs' own holds beside the one place | Two places say what waits, and they drift | The issue asks for one |
| Hold the key through its release alone, as the mouse's button | A dialog closes under the key or the focus moves, no click can come, and the page waits for a release that may land in another window | The loss of the keyboard says it at once |
| Hold at any key that goes down | A person who types would hold every draw | Only Space on a control clicks at its release |
| Leave the menus of dialogs out of the hold | An answer kept for a press, or one that comes a moment later, closes the menu a person chooses in | The two tabs had this loss, and the same clause covers every menu |
