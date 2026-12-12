# Phase 4: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

## What this phase found

The frame held for this phase. It was read with the correction row of `frame/plan.md` *Judgments of the run*, on *Operational impact*, which this phase does not meet, and against phase 3's record and #1082's harness. The choices and gaps below are the phase's. No version moves, since *Operational impact* names none. No file of `apps/desktop/src` changed, so no unit adds behaviour there; the units of this phase are test code, and the mutants below run over them and over the units of phases 2 and 3 that the new case reads.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- *Where the screenshot views of the edit stand.* In `apps/desktop/test/screenshots-edit.ts`, a module `screenshots-views.ts` takes the two views from (`editViews`, given the view `files` as a function, so the two modules import each other in no cycle). `screenshots-views.ts` grew by 5 lines. Read by: the proofer.
- *Where the typed run keeps the events it recorded, and whether the replayed case replays them or the fixture's.* The replayed case replays the fixture's steps, which the pane's typed run records. The editor's typed run writes the events it noted to a file in a folder it makes and names the file in its output, as `editors:typed` does, and records nothing in the fixture: the fixture's events are the pane's textarea's, and the editor's are another element's. Read by: the person who takes the run.

**Gaps of the frame, filled.** Each is read by the proofer.

- *What the file of the replayed case is.* `korean.txt`, which the case writes into the work item's worktree. Git holds no copy of it, so a save writes it, commits nothing and asks for no message, and the case needs no branch, no hook and no chain. A work item made through the form on a shell pane is held by nothing. The bytes read are those of the file on disk: `\n` and the line that reads `OTHER` of `editor-korean.ts`, with the item typed into the empty first line, and the last line's ending a save keeps.
- *How an item is typed and saved.* The case gives the file a fresh first line on disk, has the tab read it again, waits for the head drawn again by that read (a read's answer drawn over a composition would lose it), presses the first line, replays the item's steps and acts of `editor-korean.ts#koreanItems`, and saves: by ⌘S where the item's act is the save shortcut, and otherwise by "Save" pressed by the page's code. For an ending that leaves the syllable composing and sends nothing after it, that press is the save asked while a syllable composes. The `leave` act moves the keyboard to "New work item", as #1082's replay does. The `pointer` act presses after the end of the line that reads `OTHER` in the window's own drawing.
- *The item for a save asked while a syllable composes* (`korean-file-edit.ts#SAVING`). It stands after #1082's endings, with the first line's syllable left composing and no act after it, so the save that follows every item meets it. In the replay the syllable stands in the document before the save, so the bytes read cannot tell the save's wait for `compositionend` from a read at once (the mutant below survives); the case of phase 3, which notes the order of the events, holds that wait. What this item adds is the bytes on disk, for the fixture's own first line.
- *The typed run's own steps are run by the suite.* Four items of the typed run (a line, the save shortcut, the keyboard leaving, and "Save" pressed while the syllable composes) run through `typedItem`, with a replay in the person's place, so the bar, the notes of events, the wait for the act that ends an item, the pause before a save and the read of the file are run once by the suite. What a person's input source sends is not run. `korean-file-edit.ts#typedItem` types an item once more where the file reads otherwise, as the pane's run does.
- *`korean:typed` is two commands.* `korean-input.test.ts` and `korean-file-edit.test.ts` each run under `OWLERY_KOREAN_TYPED=1`, chained with `&&` in `apps/desktop/package.json`, since one run of two files at once would start two apps a person must type into together. A pane's failed line ends the command before the editor's run starts. Judged against `frame/plan.md` *Alternatives considered*, the rows of `korean:typed`.
- *`editor-korean.ts#NOTE`* is now `noteIn(host)` applied to the candidates' element, and the host is read at each event, since the window draws its editor again. The candidates' replay and typed run read the same expression as before; `editor-korean.test.ts` ran in the phase's set.
- *The screenshots.* `file-edit` types into the finished work item's Korean file at the end of its first line, so the shot shows the unsaved mark on the head and the tab, the message field and "Save". `file-held` opens `.gitignore`, a tracked file, of the work item whose agent is at work (`AT_WORK` of `screenshots-scene.ts`, which names the title the scene already gave it), so the shot shows the file read-only with "A session of the work item is working.". The latter work item's line stands under the sidebar's foot, so the view scrolls it into sight first. The leave of `file-edit` undoes the typed text until the tab's mark is gone. The shots committed are these two views in each appearance of each theme, 12 files under the work item's `screenshots/`. The shot of `file-edit` shows no place of the way back, which stands only once a save lapsed the inspection.

**What this phase leaves.** `agentory/config.json` *Check inputs* names the screenshot run's test modules one by one under `screenshots`, and `apps/desktop/test/screenshots-edit.ts` is not among them, so a later change of that module alone would not start the screenshot run. The phase does not write that file.

**Seen red and mutation claims.** Each case the phase adds was shown able to fail by `agentic mutate`, run in `apps/desktop` after the commit that holds it, `84a79e50c`.

Over `diff-editor.ts`, with the replayed case as the command: the text a save sends cut to the text the drawing started from went red. Of two mutants of `afterComposition`, the removal of the keyboard's `blur` went red at the save that never came, and the read at once, with no wait for the composition, survived:

```
agentic mutate src/renderer/diff-editor.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts --bail=1" --replace "return { text: whole(doc), settle" "return { text: whole(base), settle"
red: the cases failed against the mutation (exit 1) (14.8s)
agentic mutate src/renderer/diff-editor.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts --bail=1" --replace "      if (!view.compositionStarted) {
        then();" "      if (true) {
        then();" --replace "      content.blur();
    }," "    },"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (62.9s)
```

Over `korean-file-edit.ts`, with both new files as the command: the file's last line ending, `savesItself`, the saving item's acts, and the save after an item:

```
agentic mutate test/korean-file-edit.ts --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts test/korean-file-edit-run.test.ts --bail=1" --replace ... (4 pairs)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (48.4s)
```

Not mutated: the pause before a save in `typedItem` and the `leave` check there, which only an input source that composes after the last key's press reaches, and the retry of `typedItem`, which only a file that read otherwise reaches. The screenshots' views add no behaviour a case reads, and the run of the command shows them.

**Suites and runs**, all in `apps/desktop`, executed, at `84a79e50c` for the cases and at `2431bb8dc` for the command's views and `screenshot-command.test.ts`. `node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths under `apps/desktop/test` and the changelog printed 9 files. Over `apps/desktop/package.json`, which the phase changed for the one script, it prints every test file, a set that is the broad gate's:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts test/korean-input.test.ts test/screenshots.test.ts test/citations.test.ts test/editor-korean.test.ts test/editor-measurement.test.ts test/editor-typed.test.ts test/file-sizes.test.ts test/korean-file-edit-run.test.ts test/screenshot-command.test.ts test/files-view.test.ts test/file-edit.test.ts
Test Files  9 passed | 3 skipped (12)
OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts
Tests  24 passed | 1 skipped (25)
pnpm run typecheck
exit 0
```

The three skipped files run only under their variables: `screenshots.test.ts`, `editor-measurement.test.ts` and `editor-typed.test.ts`.

The screenshot command, each theme alone under `OWLERY_BACKGROUND=1 OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=<theme> OWLERY_SCREENSHOT_DIR=<a folder of the run's scratch>` and `pnpm --filter @owlery/desktop run screenshots`. Each run passed at its first start, at the adoptions views among the rest, so no theme was run again. Each run captures the first theme beside its own:

```
night-watch: 134 screenshots, Tests 1 passed (1)
register: 268 screenshots, Tests 1 passed (1)
desk: 268 screenshots, Tests 1 passed (1)
```

The first start of night-watch failed at the view `file-held`: the line of the work item at work stood under the sidebar's foot ("the click of #repositories button[data-work-item="22"] was not sent in 30 s"). The view scrolls the line into sight since, and the run passed. The two views were read in the night-watch dark appearance: the first shows the Korean file with the typed sentence, the mark on the head and the tab, the empty field and "Save"; the second shows `.gitignore` with the sentence and no caret.

The run on the real path for the replay is the case of `test/korean-file-edit.test.ts`: it starts the built app with its own daemon, makes a work item through the form, opens `korean.txt` in the Files tab, replays each line of the fixture and each ending, saves, and reads the file's bytes on disk. The typed run of H5 is a person's (`frame/questions.md` Q3); `gaps.md` names it. No lint or formatter is configured in `apps/desktop`. The frame holds no keep file.
