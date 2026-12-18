# Phase 2: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

## What this phase found

**The frame holds as its two correction rows correct it, with the gaps filled below.** The frame was judged against the tree at `417febd39` before the build. Each path of *Scope* item 3 stands, and phase 1's daemon answers H1 to H3 as `trail/phases/phase-1.md` *What phase 2 needs* states. The first correction row's three entries of `apps/desktop/src/renderer/renderer.ts`'s `Handlers` now take the answers through `apps/desktop/src/renderer/unsaved-edits.ts`. The window takes the refusals of the second correction row as it takes any other refusal of a hand-over.

**Choice from the `left to the build` row "Where a kept edit's file is drawn from after a load: its top, or a line".** The edit is drawn at its top with no line marked, whatever line the opening asked for. The edit keeps no line and the lists carry none, so a line would have to be one the page guessed.

**The `left to the build` row "Each further place outside the policy root that states that the page alone holds an unsaved text, or that a load loses it" found no place beyond G10's.** G10's search of the comment prints no line at `8b0ce5b1a`, since this phase rewrote the comment of `apps/desktop/src/renderer/file-edit.ts#kept`, the third row of `## Removes`. The wider search below printed 15 lines. None of them says that the page alone holds the text or that a load loses it.

```
git grep -n -F "the window alone holds" HEAD -- apps
(no line, exit 1)
git grep -n -i "unsaved" HEAD -- apps/desktop/src apps/desktop/test | grep -i -E "reload|quit|restart|lost|lose|alone|only in the page|memory"
HEAD:apps/desktop/test/unsaved-edit-kept.test.ts:248:  it("lets the edit go once a save leaves nothing unsaved, so a reload brings none back (U7)", async () => {
```

The two sentences of `docs/product.md` and `docs/product.ko.md` are phase 3's `## Rule changes`.

**Gaps of the frame filled by this phase.** The proofer and the inspector read each one here.

- *A refused read of a kept edit.* The frame says where a refused hand-over is said (U12), and says nothing of a refused read of a kept edit after a load. The tab "Files" says the daemon's sentence in the file's place, under the kept file's path, and draws no text. The edit stays at the daemon, and a later load that reads it takes it back. This follows the tab's own refusal of a file's read, `apps/desktop/src/renderer/files-view.ts#takeFilesRefusal`, which is said in the same place.
- *A refused letting go.* The frame says nothing of it. The window says it nowhere. The mark has already left the tab at the person's act (U7), and the edit the daemon still keeps comes back at the next load, as a kept edit the daemon was never asked to drop. A letting go is refused where the daemon does not know the request, no longer lists the work item, or cannot remove the edit's file (`apps/desktop/src/daemon/unsaved-edits.ts#UnsavedEditStore.drop`).
- *A daemon that does not know a hand-over* (U11). Once one hand-over is answered as unknown, the page sends neither hand-overs nor lettings go until it loads again. The frame says the page sends none again and says nothing of the lettings go. A letting go asks a daemon that kept nothing.
- *The editor's drawing.* `apps/desktop/src/renderer/diff-editor.ts`, which the frame does not name, gains two parts. `drawEditable` takes `startedFrom`: false where the kept text is drawn over a disk that no longer holds the bytes it started from, so every text of that drawing reads as unsaved, the text before any typing included. `EditableDrawing.retype` replaces the drawing's text with a kept text as one change of its history. The take-back of U1 draws the text read, then retypes the kept text, so an undo reaches the text read and lets the edit go (U7).

**Decisions settled while writing the code**, each judged against the document named:

- The window hands the whole text over after each change of an unsaved text, with one hand-over of a work item on its way at a time. The latest text waits while a hand-over is on its way, and goes when the answer comes, whether the answer keeps it or refuses it. A text equal to the one the daemon last answered kept is not sent again. Judged against `frame/design.md` U8.
- The mark of the tab "Files" comes from the lists only where the page holds no edit of the work item. It leaves at the person's act: a letting go on its way removes it before the daemon's next lists arrive. Judged against U7 and H3.
- As the tab starts after a load, where the lists mark it, the tab asks the daemon for the kept edit and shows the reading place until the answer comes. A file pressed while the answer is on its way opens the dialog of U6 first; "Discard" lets the kept edit go, and the file the person pressed then opens without waiting for that answer. Judged against U1 and U6.
- A kept edit whose file the disk still holds with the same bytes comes back with its text unsaved and its history reaching the text read. A kept edit whose file changed, went, turned binary or passed the bound comes back with the kept text, the notice of a file changed on disk and "Save" waiting, as an edit the page held through such a change does. Its read is the kept edit's own read, the bytes the kept text started from. Judged against U4 and `docs/product.md` *File explorer and editor*, under which a read never replaces an unsaved text.
- A work item held at the load draws the kept edit read-only with the sentence of the hold that stands in the head today, and takes typing once nothing holds it. Judged against U5.
- A refusal of a hand-over is said in the file's head as a refusal, in the place G11 names, and goes at the next hand-over the daemon keeps. A refusal for a daemon that does not know the request is said nowhere, and the status line keeps its notice of a daemon of another build, `apps/desktop/src/renderer/view/connection.ts#daemonNotice`, as it stands. Judged against U11, U12 and `docs/design.md` *The file being edited*.
- A read with no text carries no word on editing (`apps/desktop/src/daemon/file-reads.ts`), so `apps/desktop/src/renderer/view/unsaved-edits.ts#changedSinceKept` reads the word on editing alone. A break of its test of the text survived (below), which showed the test of the text could not fail.

**U16 rests on `apps/desktop/test/korean-file-edit.test.ts` passing with the hand-over in place.** Its replayed cases passed: 24 passed, 1 skipped. The skipped case is the typed run, which a person starts at a release with `pnpm run korean:typed` and which the phase's *Verified by* cell does not name.

**What phase 3 needs.** `apps/desktop/src/renderer/unsaved-edits.ts#handOver` sends one edit and tells the edit's head through `HandOverSaid`. It holds each work item's hand-over on its way and the text that waits for it, and it gives no way to wait for every answer. U10's hand-over before an end needs that wait, over the edits `apps/desktop/src/renderer/file-edit.ts#kept` and the tab's open edit hold. The page's knowledge that the daemon does not know a hand-over (U11) lasts until the page loads again. A close of the daemon's socket reloads the page (`apps/desktop/src/renderer/renderer.ts#connect`), so a restart of the daemon resets it.

**Each unit this phase adds was broken by `agentic mutate`, in `apps/desktop`.** The decisions without the page were broken under `test/view-unsaved-edits.test.ts` at `13d45e74a`: a kept edit compared without its read, or without its path; a daemon that does not know a hand-over given a send; a hand-over on its way given no wait; the lists' mark kept through a letting go; a changed disk read without the test of a missing text, and without the comparison of the read; and the sentence of a refusal said for a daemon that does not know the request. The break of the missing text survived, and `8b0ce5b1a` removed that test, as *Decisions* states.

```
agentic mutate src/renderer/view/unsaved-edits.ts --replace ... (8 pairs) --tests "node scripts/test-in-electron.mjs test/view-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-view
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (115.3s)
```

The window's keeping module, `src/renderer/unsaved-edits.ts`, was broken at `8b0ce5b1a` in three calls. A first call, stopped after its third verdict because each break waited about ten minutes for the machine, showed red a text that does not wait while a hand-over is on its way, a kept answer that sends no waiting text, and a letting go that sends no request (`mutant 1: red`, `mutant 2: red`, `mutant 3: red`, then `interrupted: no verdict (SIGTERM)`). The second call broke: a letting go never on its way; a kept answer taken during a letting go; a read's edit not taken as kept; a daemon that does not know a hand-over not noted; a refusal not told to its edit; hand-overs sent to a daemon that does not know them; a read's refusal not given to its taker; a refusal that does not send the waiting text; a letting go's answer taken for another request; and a letting go's refusal said. The third broke the clearing of a hand-over on its way at a refusal and at an answer, and the read of a kept edit never sent.

```
agentic mutate src/renderer/unsaved-edits.ts --replace ... (10 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-page-b
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (1770.3s)
agentic mutate src/renderer/unsaved-edits.ts --replace ... (3 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-page-c
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (741.0s)
```

The edit, `src/renderer/file-edit.ts`, was broken without: the hand-over at a change, and in the take at a read; the letting go at an undo back to the text read, at a save, at a discard, at the edit's drop, at the dialog's "Discard", and at a take-back whose text is the text read; the dialog for an edit the daemon alone keeps; the mark from the lists; the comparison of the disk at a take-back, and the retyping of the kept text; the test of a missing base at a read; the clearing of the refusal's sentence once a hand-over is kept; and the sentence of a refused hand-over. The dialog's "Discard" break waited its whole bound for the machine and had no verdict. Its second run, with a longer bound, and the refused sentence's run, are the two single breaks below.

```
agentic mutate src/renderer/file-edit.ts --replace ... (14 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-file-edit
agentic mutate: 14 mutants, 13 red, 0 SURVIVED, 1 with no verdict (3715.5s)
agentic mutate src/renderer/file-edit.ts --replace '      say(current, says, true);' '      void says;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-file-edit-b
red: the cases failed against the mutation (exit 1) (49.9s)
agentic mutate src/renderer/file-edit.ts --replace 'letGo(workItemId);' 'void 0;' --timeout 3600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-file-edit-c
red: the cases failed against the mutation (exit 1) (46.7s)
```

The tab, `src/renderer/files-view.ts`, was broken without: the read of a kept edit as the tab starts, and the test of the lists that sends it; a letting go that ends the take-back; the read of the kept file once the answer names it; the placeholder's refusal; the clearing of the take-back once drawn; the drawing of the take-back; and the reading place, both left out whole and kept through a letting go.

```
agentic mutate src/renderer/files-view.ts --replace ... (9 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-files-view
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (752.6s)
```

The editor's drawing, `src/renderer/diff-editor.ts`, was broken with a base kept where none was given, with `edited` comparing against a missing base, and with `retype` changing nothing. The second break survived: an edit taken back over a changed disk was already unsaved, so a throw from `edited` at each typed key left the head as it stood, and no case checked that the typed text reached the daemon. `1101d062b` adds that check to U4's case, which the break then fails at its line 273.

```
agentic mutate src/renderer/diff-editor.ts --replace ... (3 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-diff-editor
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (757.3s)
agentic mutate src/renderer/diff-editor.ts --replace 'edited: () => base === null || !view.state.doc.eq(base),' 'edited: () => !view.state.doc.eq(base),' --timeout 3600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-diff-editor-b
red: the cases failed against the mutation (exit 1) (44.9s)
```

**Each seam the change wires in was broken under the same file, and each break was red.** The seams were the three entries of `src/renderer/renderer.ts`'s `Handlers` and its line that hands a refusal to the keeping module, and the mark of the tab "Files" at `src/renderer/work-item-view.ts`.

```
agentic mutate src/renderer/renderer.ts --replace ... (4 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-renderer
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (222.9s)
agentic mutate src/renderer/work-item-view.ts --replace 'placeTab("files", placeInFront === "files", unsavedIn(workItem))' 'placeTab("files", placeInFront === "files", false)' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts --bail 1" --out <scratch>/mutants-view-tab
red: the cases failed against the mutation (exit 1) (28.7s)
```

`<scratch>` is the crafter's scratch folder of this phase. Each call of more than one pair printed that its cases passed against the file as it stood, and a call of one pair prints no such line. The third call over `unsaved-edits.ts` ran after U4's check was added, and its cases passed against the file as it stood (`baseline: the cases pass against the file as it is (156.2s)`).

**The cases this phase adds were seen red against the breaks above.** No case in a file of an earlier phase was changed.

**The runs of the phase's *Verified by* cell, each at `1101d062b` in `apps/desktop`, with the last lines each printed.** The listing of `node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths printed 66 files, 61 of the layer `app` and 5 of the layer `logic`. U1's case is the cell's run on the real path for the reload: the built app, the daemon it starts, a repository of real git, typed keys and the page's own reload.

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/themes.test.ts test/view-unsaved-edits.test.ts
 Test Files  5 passed (5)
      Tests  61 passed (61)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts
      Tests  13 passed (13)
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  1 failed | 53 passed | 7 skipped (61)
      Tests  410 passed | 13 skipped (423)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts
      Tests  3 passed (3)
OWLERY_BACKGROUND=1 pnpm run screenshots
      Tests  1 passed (1)
pnpm run typecheck
> tsc --noEmit
(the last line, with exit 0)
```

`pnpm run test:app` runs every file of the layer `app`, so it ran the cell's `test/unsaved-edit-kept.test.ts` (13 passed), `test/file-edit.test.ts` (18 passed), `test/files-view.test.ts` (9 passed) and `test/korean-file-edit.test.ts` (24 passed, 1 skipped) among the files the listing printed. `test/slowed-page.test.ts` failed in that run outside its cases. The error was `ENOTEMPTY, Directory not empty` where `apps/desktop/test/built-app.ts#removeUserData` removed the app's folder of user data after the case. Run alone at the same commit, the file passed, so it is a file failing in one run of two and was not chased. The seven skipped files run only under a variable of their own: the measurements (`editor-measurement`, `launch`, `memory`), the typed run (`editor-typed`), the runs of a real agent (`pane-session`, `role-session`), and `screenshots`, which `pnpm run screenshots` ran. The cell names none of the other six. The screenshot run wrote 176 shots, and the shots of the Files tab with an unsaved edit and with a held work item draw the tab's mark, the head and "Save" as before this phase.

No `Fast checks` key stands in `agentory/config.json`, so no such run was taken.
