# Phase 1: 1798062724-a-returned-folder-gives-the-file-back

## What this phase found

**The first build of *Scope* item 3 was replaced.** The commit `7ec20fa11` gave the Files tab a key of its own with `handHeld` in it. A file with nothing unsaved then gave way to the refusal as soon as the lists said that the folder was gone, and lost its scroll, its selection and its undo. The orchestrator decided on 2026-12-24 that only what was refused is read again, as #1301 has it for the Changes tab, and the frame, amended that day, states it. The commit `259b4bffb` builds it and takes the key and its case out. The drawing and the sentence of the refusal stay as the first build made them: the head can still move while the folder is gone, and the file is then read and refused as before.

**The choices the plan left to the build.**

- The composition is ended by taking the keyboard from the text and giving it back once the text has turned read-only, and only where one was open. The text's element carries `tabindex="0"` whether it takes typing or not.
- The cases of K1 to K6 stand in `apps/desktop/test/file-edit.test.ts`: one for K1, K2 and K3, one for K4, one for K5, one for K6 with T1 and one for T4. The case E10 there holds T1 over an unsaved text, and S16 of `apps/desktop/test/workflow-edit.test.ts` for the loaders' reading. The first holds more lines than the guide of `scripts/file-sizes.mjs` and fewer than its limit, and still holds one subject, the edit of a file in the Files tab.
- The loaders' reading of a workflow file is asked for again by the same rule as the tree and the file, since T1 names it. Before, its refusal went with the read of the whole tab.
- Over an unsaved text, a refused read of the file shows no refusal, and is noted all the same, so the file is read again once the folder is back and the head says where the disk changed meanwhile.
- Comments beyond *Scope* item 5 that stated an old fact, or came to state too little: the heads of `apps/desktop/src/renderer/diff-editor.ts`, `apps/desktop/src/renderer/files-view.ts` and `apps/desktop/src/renderer/workflow-edit.ts`, `apps/desktop/src/renderer/diff-editor.ts#TextDrawing.focusLine` and `apps/desktop/src/renderer/files-view.ts#drawFile`.

**A choice the frame names nowhere.** The sentence of a refusal can hold the keyboard only where the text it replaced had it. It is no stop of Tab, and a press on it gives it the keyboard as any element with `tabindex="-1"` takes one, so the text drawn next has the keyboard then too. `apps/desktop/src/renderer/index.html` takes the ring from it, since the browser drew one.

The cases of K1 to K6 and S16 were seen red against the sources before the change. The case of K1 failed on the keyboard being on the page, and S16 on the key it sends with no press. The cases of K4, K5 and K6 failed there on what the case before had left, and each was then made to start from its own text:

```
agentic red --from 875029910 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/file-edit.test.ts test/workflow-edit.test.ts -t '1910|S16\)'" apps/desktop/src/renderer/diff-editor.ts apps/desktop/src/renderer/files-view.ts apps/desktop/src/renderer/view/files.ts apps/desktop/src/renderer/index.html
agentic red: red (exit 1 with the paths as 875029910 holds them, exit 0 at HEAD 7ec20fa11; 0 of 4 paths did not stand at 875029910, and 0 files of HEAD's were taken out; 61.7s)
```

The breaks of the keyboard ran at `635a22f83`, before the first build's key was replaced; none of the lines they break changed since. `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/file-edit.test.ts test/view-files.test.ts -t 1910`, and `<scratch>` the phase's scratch folder. In the drawing, the break of `tabindex` failed K1's case, the break of the composition's end failed K4's on its missing `compositionend`, and the break of the cursor's line in a held text failed K5's:

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace ', EditorView.contentAttributes.of({ tabindex: "0" })];' '];' --replace 'if (on || !composing || document.activeElement' 'if (on || composing || document.activeElement' --replace 'if (view.contentDOM.tabIndex < 0) return;' 'if (!view.state.facet(EditorView.editable)) return;' --tests "<run>" --out <scratch>/m-editor
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (144.1s)
```

In the tab, the give-back that does not ask where the keyboard is, the sentence that takes no keyboard and the line that is not kept each failed K6's case at its own assertion:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace 'refusalHasKeyboard(current) ? file.cursor : null' 'file.cursor' --replace 'refused.focus({ preventScroll: true });' '' --replace '    file.cursor = cursor;' '' --tests "<run>" --out <scratch>/m-files
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (80.3s)
```

The tree's stuck refusal, which the frame had read and not run, stands without this work: at `635a22f83`, with `handHeld` taken out of the first build's key, K6's case waited 30 s for the tree and the file and failed with "the window never showed the tree listed and the file taking typing with no press".

The rule that replaced the key was broken at `011af585f`, with `<edits>` for `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/file-edit.test.ts -t 1910`. In the tab, K6's case failed with the tree's part taken out and with the file's part taken out. T4's case failed where the file was read again though its last read was not refused. E10's failed where the refusal over an unsaved text was not noted:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace '  readRefusedFoldersAgain();' '' --replace 'if (file !== null && file.refused && file.handHeld' 'if (false && file !== null && file.handHeld' --replace 'if (file !== null && file.refused && file.handHeld' 'if (file !== null && file.handHeld' --replace 'request: null, refused: true };' 'request: null };' --tests "<edits>" --out <scratch>/n-files
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (374.7s)
```

In the tree, T4's case failed where a folder that was read is read again, and K6's where a refused one is not:

```
agentic mutate apps/desktop/src/renderer/file-tree.ts --replace 'if (held.refusal !== null && held.request' 'if (held.request' --replace '&& held.handHeld !== now) askFolder' '&& false) askFolder' --tests "<edits>" --out <scratch>/n-tree
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (175.6s)
```

In the loaders' reading, S16 failed at `259b4bffb` with the second ask taken out and with the refusal not noted:

```
agentic mutate apps/desktop/src/renderer/workflow-edit.ts --replace '  askRefusedAgain(current);<newline>  fileDraws' '  fileDraws' --replace '  if (refused && asked !== null) current.refused' '  if (false && asked !== null) current.refused' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/workflow-edit.test.ts -t 'S16\)'" --out <scratch>/n-wf
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (80.0s)
```

T2 is held by no case: a refusal that arrives after the list of the return meets the same comparison at the draw it asks for, and for the reading at its own answer. The proofer reads it.

Without the rule that takes the ring from the sentence, K6's case read the outline `auto`:

```
agentic mutate apps/desktop/src/renderer/index.html --replace '#files .file-refused:focus { outline: none; }' '' --tests "<run>" --out <scratch>/m-html
red: the cases failed against the mutation (exit 1) (41.0s)
```

T3's assertion holds what `changesKey` leaves out, so it was seen red with the reason put into that key:

```
agentic mutate apps/desktop/src/renderer/view/diff.ts --replace 'head: workItem.commits?.[0]?.hash ?? null, changes' 'held: workItem.handHeld, head: workItem.commits?.[0]?.hash ?? null, changes' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/view-diff.test.ts"
red: the cases failed against the mutation (exit 1) (2.6s)
```
