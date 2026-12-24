# Phase 1: 1798136109-a-press-on-a-finding-keeps-its-click

## What this phase found

The frame holds against the tree, but for one answer *Scope* item 1 does not list, given below. Every `chosen` row is built as stated, and `takeHeadlessSession` of `apps/desktop/src/renderer/renderer.ts` stands as it stood.

Choices taken from the `left to the build` rows:

- **Where each answer meets the hold.** Each module that takes an answer says at once whether the request is its own, and hands the whole answer to the hold, which judges it again as it runs. The first hold is `tabDraws` of `apps/desktop/src/renderer/draws.ts`, the hold of the Files tab under a new name, since it now reads the menus of both tabs.
- **What an answer puts in front goes through a hold of its own, `frontDraws`,** which keeps the order of the answers and waits for no menu. The window's plain hold can run a later draw before the ones it kept, so the earlier of two panes would come in front (`frame/grounding.md` F10). A mutant below shows it.
- **What stays at once:** the lists' own additions of a pane or a work item, the closing of the form or dialog that sent the request, and the status line's words. None of them touches the Changes tab.
- **The cases** stand in a new file, `apps/desktop/test/held-answers.test.ts`. Its page keeps an answer back as the socket's message is read, and the case hands it over during the press.
- **Further places outside the policy root:** none beside the statements of R1. The modules' own comments gained what they now do.

A gap of the frame, filled, for the proofer to read: **the answer to a press of "New inspection" or "First inspection" in the commit bar.** *Scope* item 1 lists the requests of the tab and leaves this one out. Its refusal stands under the button and moves every file below the bar, so it would take a press from a control of the tab. It goes through the same hold (`apps/desktop/src/renderer/new-inspection.ts#takeHeld`), also where the control was pressed at the work item's view's foot, since both places draw one press.

What each held answer does where the state moved on by the release, and what holds it:

| Held answer | What can have moved on | What it then does | Held by |
|---|---|---|---|
| The finding's file, its fix's list, its fix's lines, or a refusal of one (`finding-view.ts#takeHeld`) | The click opened the file in the Files tab, or another finding, source or work item is in front | Nothing: the request was let go, or is no longer the finding's | The case S1 and S2, and a mutant |
| The source's list, a file's lines, or a refusal of one (`diff-view.ts#takeHeld`) | Another source, a file off the list, a read asked again, the tab left | Nothing: the request was let go, or no place waits for it. A file's lines draw nothing either where the lists dropped the work item | The case S3 of a file's "Open file", and a mutant. The dropped work item is held by the line `if (workItem === undefined) return;`, with no case |
| The answer to "Stage" or "Unstage", or its refusal (`stage-controls.ts#takeAnswer`) | The tab left, another work item in front | The refusal is kept for its own work item, and the tab is read again only where it is in front on that work item | The line of `readAgain` that compares the tab's work item, which stood before, with no new case |
| The answer to "Commit" or "Push", or its refusal (`commit-bar.ts#answered`) | The same, or the work item left the lists and its bar with it | It is said in the bar of its own work item, which stands in the page only with that work item's tab. Where no bar is kept, nothing | The lookup of `kept` by the work item, with no new case |
| An answer of the line comments, or its refusal (`line-comments.ts#takeHeld`) | The tab left, or another work item's comments in it | Nothing: the next opening of the tab reads the comments anew | The case S3 of a file's "Open file", and a mutant |
| The answer to "New inspection", or its refusal (`new-inspection.ts#takeHeld`) | A later press of the control | Nothing: only the press that waits is answered. Another work item in front shows no refusal, since the control compares the press's work item | The comparison of the request, and `view/new-inspection.ts#newInspectionShown`, with no new case |
| A pane that started (`work-item-view.ts#takeStarted`) | The lists dropped the pane, or another work item's view is in front | A dropped pane comes nowhere. For another view in front, the pane is in front the next time its own work item's view is drawn | The case S6 and a mutant for the dropped pane. The other view is held by the comparison with `held.viewing`, which stood before |
| The view of a work item that was made (`renderer.ts`, `workItemCreated`) | The lists dropped the work item | Nothing | The case S7 and a mutant |
| An archive's plan, asked from the menu (`removal.ts#takeArchivePlan`) | A later press asked for another plan, the lists dropped the work item, another dialog open | Nothing | The case S7, for the first two, and a mutant for the first. The open dialog is held by `opened`, which stood before |
| The dialog of the records place after a registration (`form.ts#openLacking`) | The repository left the lists, or holds the place by then, or another dialog is open | Nothing | The case S7 and a mutant for the place. The open dialog is held by `opened` |
| The leaving of a view whose work item the lists dropped (`work-item-view.ts#showView`) | The click opened another view, or the lists hold the work item again | The view on screen stays | The case S8 and a mutant for the view. The same case holds the work item that is back in the lists, with a mutant |

In the claims below `<app>` is `env OWLERY_BACKGROUND=1 pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/held-answers.test.ts`. Every case was seen red against the code before the change. The case of the refused new inspection failed there only at its start, since the case before it had failed and left the page's lists without the work item; its own mutant below shows that it can fail:

```
agentic red --from e059e3d4e --timeout 0 --tests "<app>" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as e059e3d4e holds them, exit 0 at HEAD ad9a15bdb; 0 of 1 paths did not stand at e059e3d4e, and 0 files of HEAD's were taken out; 121.9s)
```

Breaks of each hold, which has the answer taken at once, and of each judgment at the release that the change adds:

```
agentic mutate apps/desktop/src/renderer/draws.ts --replace '#changes select:open, #files' '#files' --replace 'frontDraws = holdMenus(draws, () => false)' 'frontDraws = draws' --timeout 0 --tests "<app> -t S[56]"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (57.5s)
```

```
agentic mutate apps/desktop/src/renderer/finding-view.ts --replace 'tabDraws.draw(() => {' '[0].forEach(() => {' --replace 'if (letGoAsks.delete(requestId) || !waitsFor(asked)) return;' '' --timeout 0 --tests "<app> -t S1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (215.3s)
```

```
agentic mutate apps/desktop/src/renderer/diff-view.ts --replace 'tabDraws.draw(() => {' '[0].forEach(() => {' --replace 'if (letGoAsks.delete(requestId) || asked === undefined) return;' '' --timeout 0 --tests "<app> -t S[34]"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (158.2s)
```

```
agentic mutate apps/desktop/src/renderer/stage-controls.ts --replace 'tabDraws.draw(() => {' '[0].forEach(() => {' --timeout 0 --tests "<app> -t S4"
red: the cases failed against the mutation (exit 1) (142.0s)
```

```
agentic mutate apps/desktop/src/renderer/commit-bar.ts --replace 'tabDraws.draw(() => {' '[0].forEach(() => {' --timeout 0 --tests "<app> -t S4"
red: the cases failed against the mutation (exit 1) (1137.0s)
```

```
agentic mutate apps/desktop/src/renderer/line-comments.ts --replace 'tabDraws.draw(() => {' '[0].forEach(() => {' --replace 'if (shown?.workItemId !== asked.workItemId) return;' '' --timeout 0 --tests "<app> -t S[34]"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (42.1s)
```

```
agentic mutate apps/desktop/src/renderer/new-inspection.ts --replace 'tabDraws.draw(() => {' '[0].forEach(() => {' --timeout 0 --tests "<app> -t S4"
red: the cases failed against the mutation (exit 1) (20.4s)
```

```
agentic mutate apps/desktop/src/renderer/form.ts --replace 'frontDraws.draw(() => {' '[0].forEach(() => {' --replace 'if (repository !== undefined && lacksRecords(repository)) openRecords' 'openRecords' --timeout 0 --tests "<app> -t S7"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.4s)
```

```
agentic mutate apps/desktop/src/renderer/removal.ts --replace 'frontDraws.draw(() => {' '[0].forEach(() => {' --replace '      if (archivePlanAsked?.requestId !== requestId) return;' '' --timeout 0 --tests "<app> -t S7"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (43.0s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'frontDraws.draw(() => detachUnshown(message.session.id));' 'detachUnshown(message.session.id);' --replace 'frontDraws.draw(() => {' '[0].forEach(() => {' --replace 'if (held.workItems.some((known) => known.id === message.workItem.id)) openView' 'openView' --timeout 0 --tests "<app> -t S[67]"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (262.1s)
```

The two holds of `work-item-view.ts`, each named by the line before it, both halves of the leaving's judgment, and the judgment of the pane. A first run of these five left the second half alive, and the case S8 then gained the lists that hold the work item again:

```
agentic mutate apps/desktop/src/renderer/work-item-view.ts --replace $'    const gone = held.viewing;\n    frontDraws.draw(() => {' $'    const gone = held.viewing;\n    [0].forEach(() => {' --replace 'held.viewing === gone && !entries' '!entries' --replace 'if (held.viewing === gone && !entries().some((listed) => listed.workItem.id === gone)) leave();' 'if (held.viewing === gone) leave();' --replace $'  const { id, workItemId } = session;\n  frontDraws.draw(() => {' $'  const { id, workItemId } = session;\n  [0].forEach(() => {' --replace 'if (!held.sessions.some((known) => known.id === id)) return;' '' --timeout 0 --tests "<app> -t S[68]"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (90.7s)
```

One run of the case S7 of a made work item failed with the change whole, as the daemon's own next lists could arrive between the lists the case handed over and the release, and held the work item again. The case now keeps the daemon's lists back from then on.

The 60 presses of the plan's *Verified by* cell were sent once at `ad9a15bdb`, each as soon as the finding's button stood and with the answers at the daemon's own pace: none was lost. The file that sent them was taken out after the run.

Run at `ad9a15bdb`, each as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, of the 93 files `tests-reading.mjs` prints: `held-answers`, `files-view`, `diff-view`, `changes-place`, `hand-git-view`, `line-comments-view`, `new-inspection-view`, `archive-dialogs`, `records-dialog`, `work-item-form`, `pane-tabs`, `dialog-keeps-place`, `notification-click`, `workflow-edit`, `file-edit`, `unsaved-edit-kept`, `inspection-sheet-view`, `keyboard-place`, `press`, `file-sizes`, `citations` and `tests-reading`. They were chosen as the files that open the Changes tab, the Files tab, a pane, or a view or dialog that now waits. The others are the broad run's.

All passed but one run of `unsaved-edit-kept`: the app's process still stood 40 s after a quit that leaves the daemon running, and the next case then found no window to press. Two more runs of the file at the same commit passed whole. The change touches that file's code only in the name of the hold, and what kept the process is not known.

The search for the facts the change removed or changed: which answers wait for a press and an open menu (R1), and the name `fileDraws`:

```
git grep -n -i -e "in the Files tab's file and its head" -e "Files tab's file waits too" -e "one hold and" -e "the Files tab's stand in" -e "take the answer to their plan the same way" -e "자기 계획의 답을 이와 같이" -- apps docs scripts
git grep -n -i -e "fileDraws" -e "held down" -e "mouse's button" -e "button is up" -e "press is held" -e "through the hold" -e "window's hold" -e "./draws" -- apps docs scripts
```

- `apps/desktop/src/renderer/draws.ts`, the comment of `tabDraws`, holds the old sentence's end, after the words that now name the Changes tab before it.
- `docs/architecture.md` and `docs/architecture.ko.md` hold the sentence on the two dialogs, which stands, with the sentences of `## Rule changes` after it.
- `accounts.ts`, `machine.ts`, `carry.ts`, `records.ts`, `release-dialog.ts`, `repository-dialogs.ts`, `settle.ts`, `usage.ts` and `renderer.ts` under `apps/desktop/src/renderer/` speak of the lists' hold or of a dialog's own, which the change leaves as they were.
- `files-view.ts` and `workflow-edit.ts` there say when the Files tab's file waits, which holds as it did. Each now also waits where a menu of the Changes tab stands open, and the two tabs are never in front together.
- `apps/desktop/test/press.test.ts`, `apps/desktop/test/dialog-keeps-place.test.ts` and `apps/desktop/test/daemon-open-pull-request.test.ts` speak of the hold itself, of two dialogs, and of the daemon's press of its own.
