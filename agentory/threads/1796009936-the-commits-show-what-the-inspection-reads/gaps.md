# Closing memo: 1796009936-the-commits-show-what-the-inspection-reads

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` alone, in `apps/desktop`, which the *Verified by* cell owes. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`, #496), so the two cases the phase changed, the review route's, whose title opens "draws, for a work item whose committed routing takes no inspection", and the direct route's, whose title opens "draws no approval section in the view or in the preview of a work item created on the direct route", ran neither red nor green | the orchestrator, alone on the machine with the display on |
| Phase 1: contract rule 15's red for those two cases, shown by running the file with `apps/desktop/src` as it stood at `0fb4bbaa` | the orchestrator, in the same run, or the proofer's round |
| Phase 1: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at the phase's end, which the *Verified by* cell owes since the phase changed what the built app is built from, for the same reason | the orchestrator, alone on the machine with the display on |
| Phase 1: the whole suite, the typecheck over the repository and the broad gate at the phase's head | the orchestrator, at the broad gate |
| Phase 2: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` alone, in `apps/desktop`, which the *Verified by* cell owes. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`, #496), so the two cases the phase changed, the cleared case's marks and the lapsed case's marks on the view's commits, ran neither red nor green, and no mutation ran over `shared.ts#commitTail` or the rules of `.tail` and `.commit-mark` in `index.html` | the orchestrator, alone on the machine with the display on |
| Phase 2: contract rule 15's red for those two cases, shown by running the file with `apps/desktop/src` as it stood at `8bd494d2` | the orchestrator, in the same run, or the proofer's round |
| Phase 2: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at the phase's end, which the *Verified by* cell owes since the phase changed what the built app is built from, for the same reason | the orchestrator, alone on the machine with the display on |
| Phase 2: the test files that read `src/daemon/daemon.ts` or `src/daemon/worktrees.ts` through `test/chain-run.ts` or `test/daemon-run.ts` and that `trail/phases/phase-2.md` does not name as run, as `git grep -l -e chain-run -e daemon-run -- apps/desktop/test` lists them | the orchestrator, at the broad gate |
| Phase 2: the whole suite, the typecheck over the repository and the broad gate at the phase's head | the orchestrator, at the broad gate |
| Phase 3: `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` in `apps/desktop`, which the *Verified by* cell gives the orchestrator. The waits the phase changed and added ran neither red nor green: the inbox's wait on the direct line's place, the waits of the views `reviewed`, `direct` and `judged-direct` on `view-inspection-head`, and the wait of the new view `commits` on the lapsed work item's marks. No mutation ran over them | the orchestrator, alone on the machine with the display on (#496) |
| Phase 3: contract rule 15's red for those waits. A wait that does not hold stops the run at its bound and names its view, so a run that passes shows each one green. A red needs each wait run against `apps/desktop/src` as it stood at `0fb4bbaa`, before phase 1, for the waits on the foot's head and the inbox's place, and at `8bd494d2` for the view `commits`, before phase 2's marks | the orchestrator, in the same run, or the proofer's round |
| Phase 3: each shot of the views `trail/phases/phase-3.md` names, opened and read against `docs/design.md` rows *The inspection's place* and *A row of a list of records*, and committed under this work item's directory (*Scope* item 17) | the orchestrator, who commits the shots, and the proofer's round, which reads them |
| Phase 3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at the work item's head, which the orchestrator's spawn of phase 3 names. Phase 3 changed no file the built app is built from | the orchestrator, alone on the machine with the display on |
| Phase 3: the whole suite, the typecheck over the repository and the broad gate at the phase's head | the orchestrator, at the broad gate |
| Round 1's fix pass: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` alone, in `apps/desktop`, which phase 3's *Verified by* cell owes for the changed view `commits`, and the screenshot run whose wait that view now holds: the inbox's preview of the lapsed work item, with its commits' marks. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`, #496), so neither ran | the orchestrator, alone on the machine with the display on |
| Round 1's fix pass: the whole suite, the typecheck over the repository and the broad gate at the pass's head | the orchestrator, at the broad gate |

## Not done

nothing
