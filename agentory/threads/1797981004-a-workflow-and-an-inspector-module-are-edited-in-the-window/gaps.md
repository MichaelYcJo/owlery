# Closing memo: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite with every built-app file, the repository-wide lint and the typecheck of the gate, among them the files that read the change of phases 1, 3 and 4 and that none of those phases ran | the broad run: the orchestrator's broad gate; each phase ran the files that import a changed module, which `trail/phases/phase-1.md`, `trail/phases/phase-3.md` and `trail/phases/phase-4.md` state |
| closed The screenshot command's whole run with the view workflow-edit in its order, and the view's shots, of which phase 2 brought the view alone to the front and took none | ran `pnpm --filter @owlery/desktop run screenshots` at `debdc4869`: exit 0, 1 case passed, and the run wrote 196 files, night-watch-dark-workflow-edit.png and night-watch-light-workflow-edit.png among them, the view in its order; each shows the refused model's sentence, the marked line, the menus and what a save changes, and stands in screenshots/ |
| closed The hold of an answer's draw while the system's own menu of a choice stands open on macOS (`select:open` in `apps/desktop/src/renderer/draws.ts`); the built-app case holds it for Chromium's in-page form of the menu alone | ran `node scripts/test-in-electron.mjs test/test_tmp_menu.test.ts` at `067f6247a`: in a clone at that commit, by a probe file kept out of the tree, with the built app's window in front: a pointer's press through the debugging port opened the menu of the inspector module, which macOS drew as a window of its own at layer 101. A commit of the branch added a module meanwhile, and 1.5 s after the read that followed the menu still stood, with the options it opened with. The keys Down and Return, sent to the app's process, chose the second module, the text held it, and the menu then offered the new module |

## Not done

nothing
