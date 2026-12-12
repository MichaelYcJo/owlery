# Phase 2: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

## What this phase found

The frame held for this phase, read with the correction row of `frame/plan.md` *Judgments of the run* on *Scope* item 1 and the row on the merge at `cb0c10d0`. Neither changes a handover this phase builds to. The phase is built to H3 and H5 as stated, and the window reads H1 and H2 as phase 1 left them.

**Choice the frame names nowhere: where the one value of the place in front stands.** *Scope* item 3 asks for one value and does not say where it stands. It stands in `apps/desktop/src/renderer/screens.ts` as `placeInFront`, set by `putInFront`, of the type `Place` (`"back" | "changes" | "files"`, or null where the panes stand on the stage). `screens.ts` already holds what every part of the view reads of the view on screen, the pane in front among it, and each of `sheet.ts`, `diff-view.ts`, `tabs.ts`, `work-item-view.ts` and `files-view.ts` imports it with no cycle. No other person, program or later phase reads where the value stands, so the choice is the builder's (`skills/implement/SKILL.md` *The frame is judged before it is built to*). The census of *Verified by* printed nothing at `a90adc9eb`:

```
git grep --no-color --no-line-number -w -e changesFront -e setChangesFront -e backFront -e setBackFront -- apps/desktop docs ':!agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view'
(no output, exit 1)
```

**Decisions taken while writing the code, each judged against `docs/architecture.md` *Overall layout* and the frame's *Scope* item 4:**

- `tabs.ts` draws the three place tabs through one function, `placeTab(place, active)`, in place of `backTab` and `changesTab`. A third copy of the same function would have been added otherwise. The tab's class is still the place's name, so `.tab.back`, `.tab.changes` and `.tab.files` select them as before.
- `diff-editor.ts#drawText` returns a `TextDrawing`, a `Drawing` that also reads the line at the top of what its editor shows (`lineInSight`) and scrolls a line to that top (`scrollLineToTop`). S7 keeps the file's line in sight across a read again, and S3 opens the person's editor at the line in sight. The Files tab's editor fills its half and scrolls its own lines, which those two methods read. A line cut at the top with less than half of it in sight gives way to the line after it. H5 still holds: the tab draws through `drawText` alone, and no second module imports CodeMirror.
- `finding-view.ts#editorButton` takes the line as a number or as a function read at the press, so "Open in editor" of the Files tab reads the line in sight when it is pressed.
- The bar's sentence names the commit the top folder's answer marks against (H1's `from`), in the words the Changes tab's bar uses for the branch. Where `from` is null it says that nothing is marked and why (S2).
- A refusal of the top folder stands in place of the whole tree, and a refusal of a folder below it stands under that folder. Where the daemon's `error` carries `unknown: true`, the tab says that a restart of the daemon brings the Files tab's reads (S9), and otherwise it shows the daemon's own sentence (S10).
- The words of a file too large name no number. The bound is the daemon's `DIFF_FILE_BYTES`, which *Scope* item 1 states nowhere else, so the window does not state it.
- The tree draws every row of each open folder. A folder of 20,000 entries is drawn whole (Q1 below).

**Gaps of the frame filled, each read by the round and by #1083's framer:**

- S1 names Return and → as opening a folder. On a folder already open, → moves the keyboard to its first entry, and Return does nothing. ← on an open folder closes it, and on any other entry below the top moves to the folder that holds it.
- A folder closed lets go of every folder under it. The window holds only the folders open, as `docs/architecture.md` *Memory design* asks, so a folder opened again shows its subfolders closed.
- Where no file is open, the file's half of the tab is empty.
- A press of an ignored folder or of a repository does nothing and asks nothing. A press of a link opens it as a file, and the head names the path the link holds (S6).

**Constraint found: the strip of tabs is narrower than its tabs at the app's window size, and the Files tab adds one tab to it.** At 1,440 by 900 the strip held 216 px, and the inspection sheet's, the Changes and the Files tabs took 225 px before any pane's tab. Where a place's tab is in front, the strip scrolls that tab into sight, and a pane's tab can stand past its edge. The strip draws no scroll bar, so a person scrolls it with the trackpad. Before this phase the sheet's tab, the Changes tab and one pane's tab already passed the strip's width, which `test/inspection-sheet-view.test.ts` asserts. This phase did not change the pane bar's layout, which the frame does not scope. The cases of `test/approval-line.test.ts`, `test/diff-view.test.ts`, `test/inspection-sheet-view.test.ts` and `test/files-view.test.ts` that press a tab now scroll it into sight first, as a person scrolls the strip. Without that scroll, their presses landed on "Side by side" or on the sidebar.

**H3's line and since are not yet reached by any caller.** The tree calls `openFile` with no line and no side. Phase 3's openers pass both, and its case of `test/files-view.test.ts` reads the marked line and the sentence of a file that differs (`gaps.md` *Not verified*).

**Q1, measured.** A probe in the built app, `test/test_tmp_q1_files.test.ts`, run once on 2026-12-12 and then removed, timed a press of a folder of 20,000 tracked files, one in seven changed in the worktree. It timed from the press to the frame after its 20,000 rows stood in the page. The probe ran on the working tree that `716f125b8` then committed with no change to the code it read. The machine's one-minute load was 4.75 before the run and 4.62 after it:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_q1_files.test.ts
Q1 0 399.2999999523163 longest task 194 20003 2858
Q1 1 386.59999990463257 longest task 186 20003 2858
Q1 2 357 longest task 156 20003 2858
```

The three presses took 399, 387 and 357 ms, with 20,003 rows and 2,858 marks drawn. The page's longest task was 156 to 194 ms. `apps/desktop/measurements/diff-view.md` read 365 to 385 ms for the Changes tab, so the Files tab's press reads within about 4 % of that range. The row's default, **Bound stands**, is what the reading supports. `frame/questions.md`'s Status cell is not this builder's to write, so the hand-back names it.

**Cases changed for the new tab.** `test/themes.test.ts` reads the editor's rules under the selector `:is(#changes, #files)`, which the page now shares between the two tabs. `test/diff-view.test.ts`, `test/inspection-sheet-view.test.ts` and `test/pane-tabs.test.ts` list the Files tab among a view's tabs. They were seen red against the code before the phase, each failing line naming the Files tab or the shared selector:

```
agentic red --from 7c37ded01 --tests "pnpm --filter @owlery/desktop exec env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/themes.test.ts test/pane-tabs.test.ts test/diff-view.test.ts test/inspection-sheet-view.test.ts" apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as 7c37ded01 holds them, exit 0 at HEAD a90adc9eb; 0 of 1 paths did not stand at 7c37ded01, and 3 files of HEAD's were taken out; 23.0s): a file HEAD holds under the paths did not stand at 7c37ded01, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The failing lines read `the page's style holds 0 rules for :is(#changes, #files) .cm-line.diff-marked`, and an expected `"Files"` entry, or a fourth `false` or a sixth `34`, that the old tabs lacked. No case loads the three files that did not stand.

**Mutation runs.** The units the phase adds are `view/files.ts`, `file-tree.ts`, `files-view.ts`, `drawText`'s two methods, the Files tab's lines of `work-item-view.ts`, and the refusal's line of `renderer.ts`. `screens.ts`'s value replaces two flags and adds no behaviour, and the existing cases of the sheet and the Changes tab hold it at its new name. The first batch over `view/files.ts`, at `716f125b8`:

```
agentic mutate apps/desktop/src/renderer/view/files.ts --replace ... (22 pairs) --tests "node scripts/test-in-electron.mjs test/view-files.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 22 mutants, 20 red, 2 SURVIVED, 0 with no verdict (17.9s)
```

One survivor was the guard of `folderOf` for a path with no slash, which the tree reaches only below the top. The function was removed, and ← reads the folder from the path where its depth is above 0. The other survivor was the check that → on an open folder enters an entry of that folder, for which no case held an open folder with no entries. A case now holds one. At `4bf8c5c8c`:

```
agentic mutate apps/desktop/src/renderer/view/files.ts --replace 'inside.depth > row.depth ?' 'true ?' --replace 'path: path.slice(0, path.lastIndexOf("/"))' 'path: path' --tests "node scripts/test-in-electron.mjs test/view-files.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.7s)
```

The window's units, against the built app's file, at `4bf8c5c8c`:

```
agentic mutate apps/desktop/src/renderer/file-tree.ts --replace ... (7 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts --bail=1" --cwd apps/desktop --timeout 400
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (115.9s)
agentic mutate apps/desktop/src/renderer/files-view.ts --replace ... (7 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts --bail=1" --cwd apps/desktop --timeout 400
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (126.0s)
agentic mutate apps/desktop/src/renderer/diff-editor.ts --replace 'block.bottom - height < block.height / 2 &&' 'false &&' --replace 'y: "start", yMargin: 0' 'y: "center"' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts --bail=1" --cwd apps/desktop --timeout 400
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (75.3s)
agentic mutate apps/desktop/src/renderer/work-item-view.ts --replace ... (2 pairs) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts --bail=1" --cwd apps/desktop --timeout 400
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (43.0s)
agentic mutate apps/desktop/src/renderer/renderer.ts --replace '    if (takeFilesRefusal(message.requestId, message)) return;' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts --bail=1" --cwd apps/desktop --timeout 400
red: the cases failed against the mutation (exit 1) (40.9s)
```

The third mutant of the `files-view.ts` batch removed a line that an `else` followed, and failed in 0.9 s, at the build and not at a case. It was run again in a form that builds, and the case of S7 failed on the line kept in sight:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --replace 'if (file.keep !== null) drawing.scrollLineToTop(file.keep);' 'if (file.keep !== null) {}' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts --bail=1" --cwd apps/desktop --timeout 400
red: the cases failed against the mutation (exit 1) (40.8s)
```

**Suites and runs.** In `apps/desktop`, the two files the plan's row names, then each file `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's 19 changed paths, run from the repository's top. The 53 files are 47 of the layer `app`, 5 of `logic` and 1 of `process`. The first run of the 53, at `4bf8c5c8c`, failed in 5 files: the cases that listed a view's tabs without the Files tab, the theme case that read the editor's rules under their old selector, a property the tree's rows read that the page did not define, and presses of a tab past the strip's edge. `a90adc9eb` changed those cases and the page's rule. The runs at `a90adc9eb`, the second listing the same 53 files for the phase's paths:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts
Tests  6 passed (6)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <the 53 files that command printed, with the apps/desktop/ prefix removed>)
Test Files  46 passed | 7 skipped (53)
```

`test/view-files.test.ts` and `test/files-view.test.ts` ran among the 53. The run marked seven files skipped, whose skip this phase did not read: `editor-measurement`, `editor-typed`, `launch`, `memory`, `pane-session`, `screenshots` and `role-session`. `pnpm run typecheck` ended 0 at `a90adc9eb`. No lint is configured in `apps/desktop`. No keep file stands in the frame, and the phase changed no line of one.

`apps/desktop/src/renderer/renderer.ts` stands at 836 lines, past the guide of 800 and under the limit of 1,000 (`scripts/file-sizes.mjs`). The phase added to it the two answers' entries of the handler table, one line of the refusal and one import. The tab's code stands in `files-view.ts`, `file-tree.ts` and `view/files.ts`.
