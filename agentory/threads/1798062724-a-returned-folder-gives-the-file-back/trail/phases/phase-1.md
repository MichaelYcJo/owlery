# Phase 1: 1798062724-a-returned-folder-gives-the-file-back

## What this phase found

**A departure from the frame: the text of the rule on a held file.** `frame/design.md` `## Rule changes` had `docs/product.md` say of a folder that is gone that "the same holds", which is that the file turns read-only in place. That holds only of a file with an unsaved text. With *Scope* item 3 the tab reads again as soon as the lists say that the folder is gone, the read is refused, and a file with nothing unsaved gives its place to the sentence of the refusal. Both editions now say the two apart. Judged against *Scope* items 2 and 3, which the code keeps.

**What `frame/grounding.md` F6 leaves out, for the proofer.** Before this work a file with nothing unsaved could keep its text in sight, read-only, through an absence of its folder, where neither the head nor the changes nor a pane moved. It now shows the refusal through such an absence, and the text comes back at the read after the return, with the cursor at its line's start and not at its column (K6). This follows from the `chosen` row that gives the Files tab a key of its own.

**The choices the plan left to the build.**

- The composition is ended by taking the keyboard from the text and giving it back once the text has turned read-only, and only where one was open. The text's element carries `tabindex="0"` whether it takes typing or not.
- The cases of K1 to K6 stand in `apps/desktop/test/file-edit.test.ts`: one for K1, K2 and K3, one for K4, one for K5, and one for K6 with T1. It holds more lines than the guide of `scripts/file-sizes.mjs` and fewer than its limit, and still holds one subject, the edit of a file in the Files tab.
- Comments beyond *Scope* item 5 that stated an old fact, or came to state too little: the heads of `apps/desktop/src/renderer/diff-editor.ts`, `apps/desktop/src/renderer/files-view.ts` and `apps/desktop/src/renderer/view/files.ts`, `apps/desktop/src/renderer/diff-editor.ts#TextDrawing.focusLine` and `apps/desktop/src/renderer/files-view.ts#drawFile`.

**A choice the frame names nowhere.** The sentence of a refusal can hold the keyboard only where the text it replaced had it. It is no stop of Tab, and a press on it gives it the keyboard as any element with `tabindex="-1"` takes one, so the text drawn next has the keyboard then too. `apps/desktop/src/renderer/index.html` takes the ring from it, since the browser drew one.

The cases of K1 to K6 and S16 were seen red against the sources before the change. The case of K1 failed on the keyboard being on the page, and S16 on the key it sends with no press. The cases of K4, K5 and K6 failed there on what the case before had left, and each was then made to start from its own text:

```
agentic red --from 875029910 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/file-edit.test.ts test/workflow-edit.test.ts -t '1910|S16\)'" apps/desktop/src/renderer/diff-editor.ts apps/desktop/src/renderer/files-view.ts apps/desktop/src/renderer/view/files.ts apps/desktop/src/renderer/index.html
agentic red: red (exit 1 with the paths as 875029910 holds them, exit 0 at HEAD 7ec20fa11; 0 of 4 paths did not stand at 875029910, and 0 files of HEAD's were taken out; 61.7s)
```

The breaks ran at `635a22f83`. `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/file-edit.test.ts test/view-files.test.ts -t 1910`, and `<scratch>` the phase's scratch folder. In the drawing, the break of `tabindex` failed K1's case, the break of the composition's end failed K4's on its missing `compositionend`, and the break of the cursor's line in a held text failed K5's:

```
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace ', EditorView.contentAttributes.of({ tabindex: "0" })];' '];' --replace 'if (on || !composing || document.activeElement' 'if (on || composing || document.activeElement' --replace 'if (view.contentDOM.tabIndex < 0) return;' 'if (!view.state.facet(EditorView.editable)) return;' --tests "<run>" --out <scratch>/m-editor
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (144.1s)
```

In the tab, the give-back that does not ask where the keyboard is, the sentence that takes no keyboard and the line that is not kept each failed K6's case at its own assertion:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace 'refusalHasKeyboard(current) ? file.cursor : null' 'file.cursor' --replace 'refused.focus({ preventScroll: true });' '' --replace '    file.cursor = cursor;' '' --tests "<run>" --out <scratch>/m-files
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (80.3s)
```

The tree's stuck refusal, which the frame had read and not run, stands without the reason in the key: K6's case then waited 30 s for the tree and the file and failed with "the window never showed the tree listed and the file taking typing with no press". T4's case failed too:

```
agentic mutate apps/desktop/src/renderer/view/files.ts --replace 'workItem.handHeld ?? null]' 'null]' --tests "<run>" --out <scratch>/m-key
red: the cases failed against the mutation (exit 1) (69.8s)
```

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
