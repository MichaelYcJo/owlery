# Grounding: a session's line names its stage and keeps the prompt behind a press

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "The lines of the daemon's chain" | It has the line draw the prompt, so the work changes the row (*Scope* item 4). |
| the same section, the row "The Machine dialog" | "No session is named by its prompt." It gives the words for a stage, for a role and for a session with no role. The line takes the first two. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The work item commits the shot of the view it changes, in both appearances of Night watch. |
| `docs/architecture.md` *Overall layout* | Files stand under a limit of lines. `apps/desktop/src/renderer/view/facts.ts` has 534 and `apps/desktop/src/renderer/column.ts` 497 (executed: `wc -l`), under the guide of 800. |

## Facts

| # | Fact | Where |
|---|---|---|
| F1 | **What produces the symptom stands in this repository.** The line's facts take the session's prompt whole, the column draws it whole, and the style wraps it. The issue asks to change exactly this. | `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/renderer/column.ts`, `apps/desktop/src/renderer/index.html` |
| F2 | The line is the one place in the window that draws a session's prompt (executed: `git grep -n -w "prompt" -- apps/desktop/src/main apps/desktop/src/renderer`). Each other place that names a session takes its name from one unit: the Machine dialog's list, and the dialogs that list what runs before a removal, an archive, a delete, an update and the daemon's end, a release's sessions among them. | `apps/desktop/src/renderer/view/removal.ts`, `apps/desktop/src/renderer/view/machine.ts` |
| F3 | The window can tell the sessions apart. A stage of the chain names its session by id. Each session carries its role, which is null only where a person asked for it, and only a daemon before release 0.0.5 started such a session. | `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/shared/protocol-sessions.ts` |
| F4 | No message of a client starts a session with a person's own words. The daemon's method for a role session outside a chain is called by cases alone (executed: `git grep -n "startRoleSession" -- apps`). | `apps/desktop/src/daemon/daemon-role-sessions.ts` |
| F5 | The field `begunFor` of #1258 stands only on a session with no work item, which no view's list draws. The line does not need it. | the branch of #1258, read 2026-12-25 |
| F6 | The window has a form for a long text behind a press that also closes it: "Show the record" and "Hide the record" on the inspection sheet, whose text is whole, wrapped, in the fixed-width face and selectable. In the list itself, "Show output" shows the gate's output in the same face under its line. | `apps/desktop/src/renderer/sheet.ts`, `apps/desktop/src/renderer/column.ts` |
| F7 | The list is drawn again only where its key changes, and it takes at most 40% of the column and scrolls past that. | `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/renderer/index.html` |
| F8 | A session's id counts from the daemon's start, so a new daemon gives an id again. | `apps/desktop/src/shared/protocol-chain.ts` |
| F9 | `apps/desktop/src/renderer/view/removal.ts` imports nothing that imports the line's module, so the line's module can read the name there. | the imports of the modules under `apps/desktop/src/renderer/view/` |
| F10 | On #1258's branch the view `disk-held` shows a work item whose review round waits, and its shot shows the fault. | the branch of #1258, read 2026-12-25, and its shot `night-watch-light-disk-held.png` |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the prompt on the line and cut it on one line | Every line opens with the same words of a stage's prompt, and the work item's directory follows. | It ends the height and still does not say the stage in the window's words. |
| Show the prompt as a tooltip | A prompt of a review round is longer than a tooltip shows, and the keyboard does not reach it. | "Show the record" is the window's form for such a text. |
| A dialog for the prompt | The person leaves the column to read a text that belongs to one line. | A second form beside the one the list has. |
| A lower limit on the list's height | The line still shows the prompt, in a smaller box. | It answers the height alone and leaves what fills it. |
| The daemon sends the session's name | An older daemon sends none, so the window needs its own words too. | The window holds what it needs (F3). |
