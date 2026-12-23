# Grounding: a redrawn list keeps the keyboard

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on a press that outlasts the lists | The new rule stands beside it, and *Scope* item 5 puts the release dialog under it |
| `docs/architecture.md` *Overall layout* | The give-back is a subject of its own, so it has a module of its own (*Scope* item 1), and a file under `apps/desktop/src` and `apps/desktop/test` keeps the count of lines `scripts/file-sizes.mjs` sets |
| `docs/testing.md` *Waits*, the rules on a press of `BuiltApp` | *Scope* item 6 changes what counts as landed, and no wait's bound |
| `docs/testing.md` *The layers* | The keyboard and the draw need the built app's window, so the cases stand in the layer `app` |
| `CLAUDE.md` *Framing and research*, the rule on a symptom and what produces it | The draws, the release dialog's answers and the harness's rule are changed, and no wait is |

## Facts

The probes ran on 2026-12-24 in the built app, over the worlds of `apps/desktop/test/draft-releases-view.test.ts` and `apps/desktop/test/menus-app.ts`, by a test file that was removed after them.

- **F1. A draw takes the keyboard, and nothing gives it back.** The keyboard was put on each control in turn, the refresh was pressed once with nothing changed, and the page was read. Every control of the sidebar and every line, draft's row and "Publish…" of the inbox had lost it to the page. `BuiltApp`'s key then failed with the words of #1538 and of #1855's F10 case, "the keyboard is on body saying …". So those two are the draw, and no longer wait answers them. (executed)
- **F2. The view and the dialogs lose it the same way.** The same run read the loss on the tabs of the view's places, a commit's row, a changed file's row and its "Open file", the hidden repositories' "Show", and "Open the draft" and "Publish…" of the release dialog. A commit that changed the open file took it from the file's text and from "Open in editor". (executed)
- **F3. These places replace their controls with no give-back, and were not run**: the pane tabs, the column's "Stop", checks and questions, the pull request's comments, the inspection sheet's finding places, the rows of Accounts and of the adoptions, the archive's boxes "Keep", the release dialog's issue boxes and "Earlier", the picked issues' "Remove", the inbox's failed tags and "Copy issue", and the status line's update notice. The field of an account's new name is also set back to the old name at each draw. (read)
- **F4. How the places that give it back do so.** The view's facts look for the button of the same `title` (#350). The view's detail looks for the approval's place by `data-role` and for a decision's press by `data-decision` (#1842). The gate's line goes by `data-answer`, the sheet's "Show the record" by `data-line`, the usage panel by `data-usage-key`, the summary by the work item, the settle by directory and decision, and the release dialog's word by `data-word`, with its selection. Each names what the control acts on, and each is code of its own. (read)
- **F5. Giving the keyboard back draws no focus ring that did not stand.** After a mouse press the ring was absent before and after the replacement, and after Tab it was present before and after. (executed)
- **F6. The Changes tab loses it too.** "Open file" of a file there lost the keyboard to the page at a commit. (executed)
- **F7. The places left out need nothing.** The Files tab's tree gives the keyboard to the row it remembers. The Files tab's head moves its fields and menus over into the new head, and "Open in editor" is not among them. The commit bar, the line comments, the stage's controls, the Machine dialog and the Settings dialog keep their elements and fill them in place. The question screen goes to the first question where the one in hand is gone. (read; the Machine dialog executed)
- **F8. The title of "New work item" is lost to no draw.** Nothing replaces the title field (read), and at each refresh the form's controls kept the keyboard (executed). A lost draw also puts the keyboard on the page, and #1855's message names the dialog.
- **F9. What kept the title from its text is a press that landed beside it and was counted as landed.** The dialog grows when the daemon's plan answers, 27 to 63 ms after it opens, and the title moves up by 8.4 px. With the form moved by 16 px between the harness's check and its press, the press landed on the form's own ground, the harness took it as landed because the form holds the title, and the typing failed with #1855's exact words. At moves of 20 px and more the same way the press landed on another element, was sent again, and reached the title. (executed) The field is 28 px high, so the measured move alone does not miss it. Which larger move the failing run had is not known.
- **F10. The release dialog loses a click to the daemon's answer.** With the answer that lists the milestones delayed by 0.6 s, a press held on "Open the draft" across it sent no click and opened nothing. The same press with no answer due opened the page. (executed) `takeRelease` draws at once, and not through `draws`. (read)
- **F11. That is the sign of #1538's hosted failure.** The log of run 50251110532, attempt 1, shows that the case waited 30 s for the draft's address after its press, and that the opener had been called with no new address. Whether an answer arrived during that press is not in the log. (read)
- **F12. The list already chooses a line where the selected one is gone**, and Enter with the keyboard on the page opens the selected one. (read)
- **F13. `apps/desktop/src/renderer/renderer.ts` is near the limit of lines** that `scripts/file-sizes.mjs` holds, so nothing of this work is placed there. (executed)

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the elements that did not change, and replace the others alone | A line's listeners hold the work item they were made with, so a kept line acts on old facts | Every drawer would need a comparison of all it draws, and a missed one shows a stale row |
| Give the keyboard back in one wrapper around the drawing of the daemon's lists | The person's own presses, and answers that draw one dialog, do not go through it | It leaves a part of the losses, and still needs each control's address |
| Find the control again by its words, its title or its position | "Publish…" stands on several rows, an age changes each minute, and a row above moves the position | Enter could publish another release than the one chosen |
| Each place keeps a selector of its own, as today | The next place drawn is written without one, as F2 and F3 show | The same fault has been repaired place by place since #350 and came back |
| Put the give-back into `apps/desktop/src/renderer/draws.ts` | That module decides when a draw runs, and many draws do not go through it | Two subjects in one module |
| Where a control is gone, give the keyboard to its neighbour | An Enter meant for one draft's "Publish…" opens the next one's | A lost key costs less than an act nobody chose |
| Move every place that keeps its own elements over to the new module | Moving a field over keeps its undo and its composition, which a new field with the same address loses | F7's places work |
| A longer wait, or the keyboard put back by the case before each key | The keyboard never comes back, so no wait ends, and a person has no harness | It answers the symptom, and #1855 and #1538 ask for the cause |
| Hold the form "New work item" still as its plan answers, in place of the harness's repair | Any other move of a field between the check and the press gives the same 30 s | F9: the measured move alone misses no press. The move is #1645's kind of fault |
| Have the harness refuse every landing on a holder | An element that takes no pointer can never be pressed (K13) | The check's own read tells the two apart |
