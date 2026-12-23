# Phase 3: 1798039754-a-redrawn-list-keeps-the-keyboard

## What this phase found

**A control that acts at a focus stands in no place of this phase.** The view's places were read for a listener of `focus`, `focusin` or `blur`: `work-item-view.ts`, `tabs.ts`, `column.ts`, `pull-request-comments.ts`, `sheet.ts`, `files-view.ts` and what `shared.ts` builds for them, all of `apps/desktop/src/renderer/`. None holds one. The two that do stand near them are the panes of the stage, which no draw of the view replaces, and the line comments of the Changes tab, which the frame leaves out.

**The question fields of a parked work item get no address (departure from K6).** `apps/desktop/src/renderer/column.ts#showQuestions` draws them again only where the set of questions changed, and the new fields are empty. A person still typing the old answer would go on in an emptied field, and their Enter would send the rest of a word or the question's default. So the keyboard goes to the page there, as today, and the rule in `docs/architecture.md` does not name them. Judged against K4's grounds in `frame/plan.md` *Alternatives considered*: no control takes a key a person meant for another.

**A stage or a check that began anew is another control.** "Stop" and "Show output" of the gate's line are named by the start of the run they act on. Until now the keyboard stayed on "Stop" when the next run of the check took the line, so an Enter could stop a run the person had not looked at. A failed check whose rerun has another address on GitHub counts as gone for the same reason.

**The text of an open file takes the keyboard only where it can be edited (gap of K8).** A text the window shows for reading alone holds no cursor and never had the keyboard, so K8 has nothing to give back there. The cursor's line is read from the old drawing by whether its text is the page's active element. The editor's own answer, `EditorView#hasFocus`, is false while another app is in front, and a commit made in a terminal comes exactly then.

**Controls that change in place needed no wrap**: "Merge", "Open the pull request", "Retry pull request", the way back and the usage hold's rows are hidden, shown and turned off as the same element. An element the draw leaves standing keeps the keyboard without the module.

**Two assertions stand outside `apps/desktop/test/keyboard-place.test.ts` (departure from H3).** The check's "Show output" is held in `apps/desktop/test/gate-line-view.test.ts`, and the pull request's checks and comments in `apps/desktop/test/pull-request-comments-view.test.ts`, whose worlds hold a check that printed and a pull request with reviews. The rule's check line names `keyboard-place.test.ts` alone, which holds the other places.

**H2's "unique in its place" gave way in one place.** A finding of the inspection sheet can name one place twice, and both buttons open the same line. They hold one address, and the keyboard goes to the first. The comment at the head of `apps/desktop/src/renderer/keyboard.ts` says so.

**Choices of the rows left to the build.** `work-item-view.ts#showView` wraps its facts, its detail, its pane tabs and its place tabs each alone, since the pane tabs are also drawn alone. `pull-request-comments.ts#showPullRequestComments` wraps the whole part, since its buttons are drawn after its rows. `files-view.ts#keepingKeyboard` stays around the wrap: it moves the same head elements back and keeps their scroll, which the module does not do.

**What phase 4 builds on:** a wrap takes one list, so two lists that can hold one address are wrapped apart.

The cases were seen red against the window as phase 2 left it. The first to fail was K6's, with the keyboard on the page after the first draw of the facts:

```
agentic red --from 77fd3e10e --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/keyboard-place.test.ts --bail 1'" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as 77fd3e10e holds them, exit 0 at HEAD 38436c2cd; 0 of 1 paths did not stand at 77fd3e10e, and 0 files of HEAD's were taken out; 73.8s)
```

The seams between the module and each place, and the parts of the repair of an open file's text, each taken out. `$T` stands for the `--tests` command of the run above, and each path stands under `apps/desktop/src/renderer/`:

```
agentic mutate work-item-view.ts --replace "keepKeyboard(viewFactList, () => viewFactList.replaceChildren(...facts));" "viewFactList.replaceChildren(...facts);" --replace "keepKeyboard(viewDetail, () => viewDetail.replaceChildren(...parts));" "viewDetail.replaceChildren(...parts);" --replace "keepKeyboard(tabs, () =>" "((_: HTMLElement, run: () => void) => run())(tabs, () =>" --replace "keepKeyboard(placeTabs, () =>" "((_: HTMLElement, run: () => void) => run())(placeTabs, () =>" --tests "$T"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (241.0s)
```

```
agentic mutate files-view.ts --replace "keepKeyboard(files, draw);" "draw();" --replace "if (cursor !== null) drawing.focusLine(cursor);" "" --replace "(drawing?.cursorLine() ?? null)" "null" --tests "$T"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (64.0s)
```

```
agentic mutate diff-editor.ts --replace "view.dispatch({ selection: { anchor: lineAt(line).from } });" "" --tests "$T"
red: the cases failed against the mutation (exit 1) (42.9s)
```

```
agentic mutate sheet.ts --replace "keepKeyboard(back, () => back.replaceChildren(...parts));" "back.replaceChildren(...parts);" --replace 'button.dataset.keyboard = `record ${stageKey(line)}`;' "" --replace '`finding ${String(round)} ${String(line.number)} ${place}`' '""' --tests "$T"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (65.4s)
```

The one that survived gave every place of the sheet one empty address, and the case holds the first of them, so it could not fail. With an address that changes at each draw it does:

```
agentic mutate sheet.ts --replace '`finding ${String(round)} ${String(line.number)} ${place}`' '`finding ${String(Math.random())}`' --tests "$T"
red: the cases failed against the mutation (exit 1) (439.7s)
```

The chain's list, the pull request's checks and its comments, each run ending at the case's own assertion of the keyboard. `$G` runs `test/gate-line-view.test.ts` and `$C` runs `test/pull-request-comments-view.test.ts` the same way:

```
agentic mutate column.ts --replace "keepKeyboard(chainListElement, () => chainListElement.replaceChildren(...items));" "chainListElement.replaceChildren(...items);" --tests "$G"
red: the cases failed against the mutation (exit 1) (41.9s)
```

```
agentic mutate column.ts --replace "keepKeyboard(pullRequestList, () =>" "((_: HTMLElement, run: () => void) => run())(pullRequestList, () =>" --tests "$C"
red: the cases failed against the mutation (exit 1) (65.5s)
```

```
agentic mutate pull-request-comments.ts --replace "keepKeyboard(element, () => drawPart(workItem, facts));" "drawPart(workItem, facts);" --tests "$C"
red: the cases failed against the mutation (exit 1) (50.2s)
```

A first run of the second of these failed before any case ran, as the app did not start under the machine's load, and is not counted.

The narrow files of the places this phase changed ran at the same code and passed, 92 cases and then 80: `keyboard-place`, `gate-line-view`, `pull-request-comments-view`, `approval-line`, `late-reversal-carry`, `workflow-edit`, `files-view`, `file-edit`, `inspection-sheet-view`, `pane-tabs`, `unsaved-edit-kept`, `decisions-and-questions`, `view-check-output`, `citations`, `file-sizes`, `merge-pull-request-view` and `line-comments-view` of `apps/desktop/test/`. Every built-app file reads the window's code, so the rest of what `apps/desktop/scripts/tests-reading.mjs` prints runs once at the end of phase 4, as the orchestrator asked.
