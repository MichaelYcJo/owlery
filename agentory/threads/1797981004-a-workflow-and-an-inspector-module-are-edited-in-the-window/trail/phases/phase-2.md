# Phase 2: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

## What this phase found

**Departures from the frame.**

- *The span a choice writes over, and the write over a span as one edit* (`frame/design.md` *Scope*, items 4 and 5) are not built. S18 alone uses them, and it is phase 3's. Built here, they would be exports that no file imports, which `docs/testing.md` *The layers* calls unreached, and code nothing runs where the cut of Q1 is taken. Phase 3 adds them. `apps/desktop/src/renderer/view/json-places.ts#heldBy` already gives where each name and each value starts, and `valueEnd` where a value ends.
- *The cases of `apps/desktop/test/screenshots.test.ts` that start no app* (`frame/plan.md` *Phases*) do not stand in that file. They stand in `apps/desktop/test/screenshot-command.test.ts`, which now holds the view's name among the run's files, and a case that the scene's workflow file names a model the loaders refuse. The `check:` lines of the documents name `screenshots.test.ts`, as the frame writes them and as the other rules on the screenshots do.

**Gaps of the frame filled**, for the orchestrator to write into the frame and the round to read:

- *What the head says while a newer text waits for its reading.* The sentence of the text before stays, since it lists the values a person is choosing among as they type the fix. It stands in `--ink-muted` with `aria-busy`, and `--state-failed` is used only for a refusal of the very text the drawing holds. The mark stays on its line and moves with it, and goes where the line's whole text goes. No sentence of `docs/design.md` states this. The row of the reading would hold: "While a changed text waits for its reading, the sentence of the text before it stays in `--ink-muted`, and the mark stays on its line."
- *What the head says before the first answer*: "Reading the workflow." or "Reading the inspector module.", in `--ink-muted`, so the line's place is taken as the file is drawn.
- *When a reading is asked while the person types*: 250 ms after the last change (`apps/desktop/src/renderer/view/workflow-edit.ts#DRAFT_PAUSE_MS`), chosen and not measured, with one ask of a file on its way at a time. A daemon that answers slowly then holds one reading of the window and not one for each pause.
- *An answer that comes while a syllable composes.* The sentence is said at once, and the mark waits for the composition's end, so nothing changes in the drawing under an open composition. The mark is let go where the text changed until then, since that text gets a reading of its own.
- *A sentence that takes more lines than the one before.* The loaders' sentence took three lines of the head at the scene's window size. While the keyboard is in the drawing, the editor's scroll moves by what the head grew or shrank, so the line being typed keeps its place on the screen. A text too short to scroll moves with the head.
- *An ask the daemon refuses*, as for a worktree that is gone, is said in the head as the reason no reading was made (S16), and not in the status line.
- *A workflow file that went from the disk under an unsaved edit.* H2 sets `draft` only where the read holds a text. While the page stands, it goes on asking for the reading of the edit, since an earlier read named the file. After a load of the page the read names none, so the kept text is drawn with no reading.

**Choices taken from rows of `frame/plan.md` *Alternatives considered* that leave them to the build:**

- Row 10: the head comments of `files-view.ts`, `file-edit.ts` and `diff-editor.ts`, under `apps/desktop/src/renderer/`, say what the change adds, and so do those of the screenshot run's files and the comment of its list of views.
- Row 11: the reading stands last in the head, under what holds the file, what a save said and the way back.
- Row 12: `renderer.ts` needed no cut. It holds 947 lines.

**What the next phase needs:**

- `workflow-edit.ts#hostReading` is given the file's head, and appends one element. The menus and the sentence of the work items go beside it. `workflow-edit.ts#putWords` keeps the editor's lines in place only for a change of the sentence, so a row of menus that comes or goes while the person types needs the same.
- The daemon's answer is held whole with its text in `Reading.read`, for the file the tab last drew, so `choices` of H5 is reachable there.
- The scene's refused workflow file stands in the worktree of the work item `ALONE`, whose view `inspection-alone` therefore lists one file more.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` printed 85 test files for the changed paths, and the phase ran all of them in one run of the launcher. 71 passed, 12 were skipped by the variable each waits for, and two failed. `screenshot-command.test.ts` held the count of files before the view was added, and passes since. A case of `draft-releases-view.test.ts` lost the keyboard to the page in that run and passed in a run of its file with one other. The files changed after that run, `workflow-edit.test.ts`, `view-json-places.test.ts` and `screenshot-command.test.ts`, passed again at 14b724872, the first also twice under `OWLERY_TEST_SLOW=1`.

**The run on the real path** is the first case of `apps/desktop/test/workflow-edit.test.ts`: the built app on a temporary repository with its own daemon and real git. Keys sent through the debugging port type a refused model, the head holds the sentence the daemon gives another client for the same text, the key's line alone is marked, the disk and the branch's head stand as they were, and the fix clears both.

**The view `workflow-edit`** was brought to the front in both appearances by the screenshot file cut for one run to that view and `inspection-alone`, with no picture taken. The whole run was not taken, and is a row of `gaps.md`.

In the blocks below `<scratch>` is the builder's scratch folder. Each new case was seen red against a break of the unit it holds. `apps/desktop/src/renderer/view/json-places.ts`:

```
agentic mutate apps/desktop/src/renderer/view/json-places.ts --replace 'text[end] === "\\" ? 2 : 1' '1' --replace 'if (depth === 0) return place + 1;' 'if (depth === 0) return place;' --replace 'each.name.length >= found.name.length' 'each.name.length > found.name.length' --replace 'if (next === null) break;' 'if (next === null) return null;' --replace 'key.startsWith(`${name}.`)' 'key.startsWith(name)' --replace 'JSON.parse(text.slice(place, end)) as string' 'text.slice(place + 1, end - 1)' --replace '(?:0|[1-9]\d*)' '\d+' --replace 'rest = rest === next.name ? null : rest.slice(next.name.length + 1);' 'rest = null;' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-json-places.test.ts --bail=1" --out <scratch>/j1
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (8.0s)
```

The survivor, a name taken where the key only opens with its letters, gained an assertion in the case of S3 and is red since:

```
agentic mutate apps/desktop/src/renderer/view/json-places.ts --replace 'key.startsWith(`${name}.`)' 'key.startsWith(name)' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-json-places.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (2.6s)
```

`apps/desktop/src/renderer/view/workflow-edit.ts`:

```
agentic mutate apps/desktop/src/renderer/view/workflow-edit.ts --replace 'asked.requestId === requestId && asked.text === text' 'asked.requestId === requestId' --replace 'asked.requestId === requestId && asked.text === text' 'asked.text === text' --replace 'refusal.unknown === true ? null : refusal.message' 'refusal.message' --replace 'refused: current && read.answer.refusal !== null' 'refused: read.answer.refusal !== null' --replace 'waits: !current' 'waits: false' --replace 'if (refusal.file !== path) return lineOfKey(text, "inspector");' '' --replace 'if (refusal === null || refusal.file === null) return null;' 'if (refusal === null) return null;' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-workflow-edit.test.ts --bail=1" --out <scratch>/w1
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (7.0s)
```

The page, `apps/desktop/src/renderer/workflow-edit.ts`: the scroll, the mark, the refusal's class and the answer kept through the tab's return:

```
agentic mutate apps/desktop/src/renderer/workflow-edit.ts --replace 'if (typing !== null) typing.scrollTop += typing.getBoundingClientRect().top - top;' '' --replace 'drawing.markLine(read === null ? null : refusedLine(current.path, read.text, read.answer.refusal));' '' --replace 'answersText(asked, requestId, drawing?.text() ?? asked.text)' 'true' --replace $'  if (current.again) ask(current);\n' '' --replace $'  current.element.classList.toggle("refused", refused);\n' '' --replace $'  drawSays(reading);\n  drawMark(reading);\n  ask(reading);' '  ask(reading);' --replace $'  reading.drawing = drawing;\n  head.append' $'  reading.read = null;\n  reading.drawing = drawing;\n  head.append' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/p1
agentic mutate: 7 mutants, 4 red, 3 SURVIVED, 0 with no verdict (91.1s)
```

The three survivors, an answer for an older text taken, the ask that waits dropped, and a drawing hosted with nothing said or marked, are red since the cases of S11 and S12 in `workflow-edit.test.ts` hold them, with an ask sent beside the one on its way as a fourth:

```
agentic mutate apps/desktop/src/renderer/workflow-edit.ts --replace 'answersText(asked, requestId, drawing?.text() ?? asked.text)' 'true' --replace $'  if (current.again) ask(current);\n' '' --replace $'  drawSays(reading);\n  drawMark(reading);\n  ask(reading);' '  ask(reading);' --replace '  current.again = current.asked !== null;' '  current.again = false;' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/p2
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (75.6s)
```

The mark of a line in either drawing of a text, `apps/desktop/src/renderer/diff-editor.ts`:

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace 'if (!view.compositionStarted) return put();' 'return put();' --replace 'return transaction.docChanged ? markedAfter(value, transaction.changes) : value;' 'return value;' --replace 'const from = changes.mapPos(marked.from, 1);' 'const from = changes.mapPos(marked.from, -1);' --replace 'linesMarked(state, marked)), markedLine]' 'linesMarked(state, marked))]' --replace $'        markedLine,\n        history(),' '        history(),' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/d1
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (38.8s)
```

The seams of the reading and the Files tab, `files-view.ts#takeWorktreeFile`, `files-view.ts#drawFile`, `files-view.ts#drawHeadAgain` and `files-view.ts#takeFilesRefusal`:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace $'  else readDraftAgain();\n' '' --replace ', ...(draft === undefined ? {} : { draft })' '' --replace $'back, () => readAgain(workItemId));\n    hostDraft(workItem, file, head);' 'back, () => readAgain(workItemId));' --replace $'  drawn.replaceWith(head);\n  hostDraft(workItem, file, head);' '  drawn.replaceWith(head);' --replace $'  if (takeReadingRefusal(requestId, refusal)) return true;\n' '' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/f1
agentic mutate: 5 mutants, 3 red, 2 SURVIVED, 0 with no verdict (142.1s)
```

The two survivors are red since the case of S13 and S14 commits under an unsaved text, and since the case of S16 was written:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace $'  else readDraftAgain();\n' '' --replace $'  if (takeReadingRefusal(requestId, refusal)) return true;\n' '' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/f2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (97.2s)
```

The seams of the edit, `file-edit.ts#changed`, and of the window's table of answers in `renderer.ts`:

```
agentic mutate apps/desktop/src/renderer/file-edit.ts --replace $'  draftChanged();\n' '' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/e1
red: the cases failed against the mutation (exit 1) (43.7s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'workflowDraft: takeWorkflowDraft,' 'workflowDraft() {},' --timeout 600 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/r1
red: the cases failed against the mutation (exit 1) (44.7s)
```

The two cases of `screenshot-command.test.ts`:

```
agentic mutate apps/desktop/test/screenshots-scene.ts --replace 'REFUSED_MODEL = "claude-opus"' 'REFUSED_MODEL = "opus"' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts --bail=1" --out <scratch>/s1
red: the cases failed against the mutation (exit 1) (2.4s)
```

```
agentic mutate apps/desktop/test/screenshots.ts --replace '"file-held", "workflow-edit"' '"file-held"' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts --bail=1" --out <scratch>/s2
red: the cases failed against the mutation (exit 1) (2.2s)
```
