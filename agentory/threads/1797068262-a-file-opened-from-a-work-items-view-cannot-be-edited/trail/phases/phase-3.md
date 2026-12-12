# Phase 3: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

## What this phase found

The frame held for this phase. It was read with the rows of `frame/plan.md` *Judgments of the run*, whose one correction row, on *Operational impact*, this phase does not meet, and against #180's merged code and phases 1 and 2. The gaps and the choices below are the phase's. `renderer.ts` stood past the guide of `scripts/file-sizes.mjs` before the phase, at 839 lines at `ffab04d9b`, and grew by one line, the call of `file-edit.ts#forgetEdits` where the lists arrive. The edit's own code stays in `file-edit.ts` and its words in `view/file-edit.ts`, as `frame/design.md` *Scope* item 6 places them. Judged against `docs/architecture.md` *Overall layout*.

**#180's code this phase changes, and #180's cases it narrows** (`frame/plan.md` *Alternatives considered*, the last `left to the build` row):

- `work-item-view.ts#showView` let the Files tab go after it hid the tab's place. It now lets it go before, so the tab reads the line in sight of an unsaved edit it keeps while the drawing still stands in the page. A hidden drawing reads its first line as the line in sight. The mutant that defers the call past the hiding fails E15's case, below.
- `files-view.ts#dropFiles` lets an unsaved edit go no more: it hands it to `file-edit.ts#keepEdit`. `files-view.ts#begin` takes a kept edit back as the tab's file and reads that file again. `files-view.ts#openFile` asks first (`file-edit.ts#askBeforeOpening`). The head comments of both modules say so.
- `test/files-view.test.ts`, the cases of #180's S7 and S8: each title now says that the file holds no unsaved edit, and each assertion stands, since neither case opens an edit. These are the cases `frame/design.md` *Removes* names. E13's case of `test/file-edit.test.ts` holds that an unsaved text is never replaced by a read again, and E15's case holds that it is kept while another part is in front.
- `diff-editor.ts#drawEditable`: a drawing let go keeps its editor state, and `drawAgain` draws it in a new place.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:** none met this phase.

**Gaps of the frame, filled.** Each is read by the proofer, and by phase 4's builder where it says so.

- *What the window keeps of an unsaved edit while its tab is away.* The frame's row has the page hold "one text for each work item with an unsaved edit". The window keeps the editor's state of the drawing: the text, the history of undo, the selection and the marked lines. So a return undoes as before the leaving. The history stands nowhere else either, and goes with the text. Judged against `docs/architecture.md` *Memory design*.
- *When the window reads the file of a kept edit.* At each moment of #180's S7 and after a refused save, as E13 states, and also when the tab takes a kept edit back. So a change on disk while the tab was away is said at the return, and a save answered while the edit was kept leaves no wait for a read after it.
- *A save answered while its edit is kept.* The answer and the refusal each reach the kept edit (`file-edit.ts#savingAt`). Where the answer leaves no unsaved text, the kept edit goes: its text is on disk, and the tab comes back with no file open, as #180's S8 has it for a file with no unsaved edit. Where text typed during the save is still unsaved, the edit stays kept, and its head says the daemon's answer when the tab comes back.
- *A press of the file an unsaved edit holds*, in the tree or through #180's H3. It asks nothing and keeps the edit where it stands. It scrolls to no line asked and marks no new line.
- *What counts as changed on disk.* A read whose text is not the text the edit started from or last saved, compared as text, as phase 2's `editTakes` compared it. A read whose text is null, as for a file that turned binary, counts as changed. A refused read raises no notice: a worktree gone leaves the drawing as it stands (phase 2's rule). The read after a refused save goes through the tab's one read again, so it reads the open folders too.
- *The notice.* "`<path>` changed on disk since the edit began, so a save of it is refused." in `--state-waiting`, with "Discard edit and read again" as a quiet button, under the head's sentence of what holds the work item. The notice goes at the next read that finds the disk holding the text the edit started from or last saved. For an edit undone to the text it was drawn with, the notice goes at the next read that finds the disk holding that text, which then draws the head alone.
- *"Discard edit and read again".* It lets the edit go and reads the file again, and the answer draws the disk's text. Until the answer comes, the old drawing stands with no edit behind it, so a key typed there is drawn over by the answer.
- *The dialog before another file opens* (`#discard-edit-dialog` of `index.html`, laid out as the dialog that asks before a close of panes). It says "`<edited>` holds an edit that is not saved. Discard the edit and open `<asked>`?". Its buttons are "Cancel", which holds the keyboard first, and "Discard", the main button. Escape closes it as "Cancel" does. "Discard" opens the file through the tab, which takes back a kept edit and draws the asked file in its place, so the edit goes there. The dialog's own code lets nothing go.
- *How a save meets an open composition* (E14). The window moves the keyboard out of the drawing's text with `blur()`, which ended the replayed composition with its syllable in the document. It waits for `compositionend`, and reads the text one task later, after the editor's own microtask has read the composition's last change. Then it gives the keyboard back to the drawing, where nothing else has taken it. Two presses during one composition send one save. Where an input source keeps a composition open past the keyboard's leaving, the save waits until that composition ends, as `frame/questions.md` Q3 holds it. Phase 4's builder reads this rule.
- *Where the window learns that a work item is archived or deleted.* At each `inbox` the lists arrive with (`renderer.ts#takeLists`). A kept edit of a work item the lists no longer hold goes there. The `ready` of a reconnection does not run this check, so a work item deleted while the window was away from the daemon keeps its edit until the next `inbox`.
- *A window closed and shown again* (E15). No code of this phase serves it. `main.ts` hides the window at a close on macOS and keeps its page loaded, and the page lets nothing go when it hides: `renderer.ts` runs `looked` alone at `blur`, `pagehide` and a hidden `visibilitychange`. This was read, and no case runs it; `gaps.md` names it.

**What phase 4 needs from this phase.**

- E14's case presses "Save" by the page's code after `Input.imeSetComposition` of "한" on the drawing. It notes each composition event and each save sent in `window.order`, and it reads the order and the file's bytes. The replayed case of `test/korean-file-edit.test.ts` can end a composition by a save the same way.
- `test/file-edit.test.ts` adds `long.txt` of 300 lines to its repository. Its case of a save answered while the tab is away lets its held hook go by a file of its own, `release-away`, since the file `release` of an earlier case stands. Its cases still run in order on one app, and the last one moves the worktree away.
- The notice (`.file-changed` in the file's head) and the dialog (`#discard-edit-dialog`) are parts the screenshot views may show.

**Seen red and mutation claims.** Each case the phase adds stands on units it adds. Each case was shown able to fail by `agentic mutate`, run in `apps/desktop` after the commit that holds it. The batches ran from one script under the phase's scratch folder, each command as below.

Over `file-edit.ts` at `920e870d0`, 24 mutants: the tab's mark for a kept edit; the drawing taken again; the way back's control moved to the head drawn; the notice placed, shown and worded; `canSave`'s change on disk; the save after the composition; the re-check in `sendSave`; the way back drawn for the tab's edit alone; each arm of `editTakes`'s change on disk; `savingAt`; the saved kept edit let go; the read after a refused save; `discard`; `keepEdit`; `takeKept`; `forgetEdits`; both terms of `askBeforeOpening`; and the dialog's opening.

```
agentic mutate src/renderer/file-edit.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace ... (24 pairs)
agentic mutate: 24 mutants, 19 red, 5 SURVIVED, 0 with no verdict (648.1s)
```

One of the five that survived took `edit.unsaved` out of `keepEdit`, so a file with no unsaved edit was kept too. `da5b112b3` holds it: E15's case puts the Changes tab in front over a file with nothing unsaved and reads no mark on the tab "Files" and no file open on its return.

```
agentic mutate src/renderer/file-edit.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace 'edit.unsaved && edit.drawing !== null) kept.set' 'edit.drawing !== null) kept.set'
red: the cases failed against the mutation (exit 1) (29.2s)
```

The other four still survive, and no case holds them:

- The re-check in `sendSave` that the edit is still the tab's and a save can go. Only two presses during one composition, or a leaving of the tab before the composition ended, reach it.
- `if (current === edit)` before the way back's control is drawn. Only a kept edit's answer while another work item's Files tab is in front reaches it, and the case's app holds one work item.
- `if (!current.changedOnDisk)` before an unsaved edit takes a read's word on editing. It is phase 2's guard, restated, and only a file whose new bytes make it read-only reaches it.
- The loop of `forgetEdits`. Only a work item archived or deleted with an edit kept reaches it, which no case of the app does; `view-file-edit.test.ts` holds the choice, `keptGo`.

Over `diff-editor.ts` at `920e870d0`: `drawAgain`, the composition's check, the `blur`, the keyboard given back, its condition, and the task waited after `compositionend`. The one that survived took out the condition, so the keyboard goes back to the drawing even where another control took it. Only an input source that keeps a composition open past the keyboard's leaving reaches it (`frame/questions.md` Q3).

```
agentic mutate src/renderer/diff-editor.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace ... (6 pairs)
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (165.4s)
```

Over `files-view.ts` at `920e870d0`: the kept edit taken back, the read at its return, the line in sight kept, the press of the edited file, and the question before opening.

```
agentic mutate src/renderer/files-view.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace ... (5 pairs)
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (198.6s)
```

The order in `work-item-view.ts#showView`, with the tab let go after its place is hidden, at `920e870d0`:

```
agentic mutate src/renderer/work-item-view.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace 'if (placeInFront !== "files") dropFiles();' 'if (placeInFront !== "files") queueMicrotask(() => dropFiles());'
red: the cases failed against the mutation (exit 1) (57.8s)
```

Over `view/file-edit.ts` at `920e870d0`: the notice's sentence and the dialog's two texts against the built app, then `keptGo` against its logic case.

```
agentic mutate src/renderer/view/file-edit.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace ... (3 pairs)
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (53.8s)
agentic mutate src/renderer/view/file-edit.ts --timeout 600 --tests "node scripts/test-in-electron.mjs test/view-file-edit.test.ts --bail=1" --replace '!listed.some((item) => item.id === id)' 'listed.some((item) => item.id === id)'
red: the cases failed against the mutation (exit 1) (1.6s)
```

The call of `forgetEdits` in `renderer.ts#takeLists` survived, for the reason its loop above did:

```
agentic mutate src/renderer/renderer.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1" --replace '  forgetEdits(held.workItems);' ''
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (30.0s)
```

The phase also took out three guards that no case could hold and that changed nothing a person sees: the drawing turned read-only at "Discard edit and read again", which the answer's drawing replaces; the dialog's own release of the edit, which the opening of the file already makes; and the dialog's `close` handler. Judged against `skills/implement/SKILL.md` *The build holds to the request*. The CSS of `index.html` adds no behaviour a case reads, and phase 4's screenshots show it.

**Suites and runs**, all in `apps/desktop` at `da5b112b3`, executed. `node apps/desktop/scripts/tests-reading.mjs` over the phase's 10 changed paths since `ffab04d9b` printed 54 files: 48 of the layer `app`, every file of that layer, `file-edit.test.ts` and `files-view.test.ts` among them, and 6 others, `view-file-edit.test.ts` and the tree-wide `citations.test.ts` and `file-sizes.test.ts` among them:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts test/view-file-edit.test.ts
Test Files  6 passed (6)
OWLERY_BACKGROUND=1 pnpm run test:app
Test Files  1 failed | 40 passed | 7 skipped (48)
```

The file that failed is `test/machine-dialog.test.ts`, whose case of scenario 14 never showed 6 tabs, and whose page loaded anew under the case. It reads no unit this phase changed beyond the bundle every built-app file starts. It passed when run again alone, so it failed in one run of two:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts
Test Files  1 passed (1)
```

`test/file-edit.test.ts` once slowed, and the typecheck:

```
OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/file-edit.test.ts
Tests  15 passed (15)
pnpm run typecheck
exit 0
```

The plan row's cases ran on the built app with its own daemon, within `pnpm run test:app` above. E13's case writes `notes.txt` from the case's process under an unsaved edit, presses "Save", and reads the refusal, the notice, the waiting "Save", the text kept and the file's bytes. It then reads the notice go and come at Refresh, and reads "Discard edit and read again" draw the disk's text. E15's case puts the Changes tab, a pane and the inbox in front in turn, and comes back to the kept text at the line in sight each time. It reads the notice of a change made while the view was left, then the dialog's "Cancel" and "Discard". E14's case presses "Save" by the page's code while a replayed composition of "한" is open, and reads `compositionend` before the save, the file's bytes and the drawing as saved. No lint or formatter is configured in `apps/desktop`. The frame holds no keep file.
