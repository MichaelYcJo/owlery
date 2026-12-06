# Closing memo: 1796539903-new-inspection-view-hunk-case-gives-the-commit-10-s

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1: the hosted runner's `app` job at the head that carries this phase, where the case failed at `new-inspection-view.test.ts:194:41` in the first attempt of #968's run 47618538998 of `check`, whose `app` job 145984217410 failed; the run's third attempt passed, as `gh run view 47618538998 --attempt 1` and `gh run view 47618538998` print. The crafter ran the file on this machine at normal speed, with the daemon's commit held 12 s by a hook and with the renderer slowed, and `test:app` once, as `trail/phases/phase-1.md` states; no machine of this build is the hosted runner. | The hosted runner's `app` job at `230d5309` passed: run 47621376844 of `check.yml` on #971, with `unit (1)` to `unit (3)` and `check` passing beside it. |
| closed Phase 1: the whole desktop suite and the broad gate over the phase's head. The crafter ran `apps/desktop/test/new-inspection-view.test.ts`, the files that read it (`apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts`), copies of it in a scratch clone, `test:app` once and the typecheck. | The broad gate at `230d5309`, against `origin/release/v0.5.0`, passed with the suite at exit 0 (`trail/gate.md`). |

## Not done

Phase 1: two waits of the file keep the default bound of `BuiltApp#until`, 15 s: the wait for a screen in front after the app starts, and the wait for the first work item's view after its line is pressed. Neither follows an act the daemon makes in a worktree's turn: the first waits for the app's start, which `BuiltApp.start` has already waited for, and the second for what the window draws from the lists it holds. The class this phase fixes is a read of what the daemon does in a worktree's turn on a short bound, and a press before its element is drawn, so these waits stand outside it. The reader is the inspector.

Phase 1: the two writes of the commit bar's message field by `app.evaluate` read the field without a wait of their own. The tab's bar appends the commit bar in the same drawing as its chooser, which the case waits for before the first write (`apps/desktop/src/renderer/diff-view.ts#bar`), and the window keeps one commit bar for each work item (`apps/desktop/src/renderer/commit-bar.ts#commitBar`), so the second write finds the same field. The reader is the inspector.

Phase 1: `apps/desktop/test/pane-links.test.ts`'s case of the card under a link failed once in the phase's run of `test:app` at `ed3b332a` and passed alone at the same commit, as `trail/phases/phase-1.md` states. The phase changed no path that file reads, so it was not chased here. Whether it needs an issue of its own is the orchestrator's to decide.
