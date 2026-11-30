# Closing memo: 1796009936-the-commits-show-what-the-inspection-reads

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` alone, in `apps/desktop`, which the *Verified by* cell owes. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`, #496), so the two cases the phase changed, the review route's at `:224` and the direct route's at `:264`, ran neither red nor green | the orchestrator, alone on the machine with the display on |
| Phase 1: contract rule 15's red for those two cases, shown by running the file with `apps/desktop/src` as it stood at `0fb4bbaa` | the orchestrator, in the same run, or the proofer's round |
| Phase 1: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at the phase's end, which the *Verified by* cell owes since the phase changed what the built app is built from, for the same reason | the orchestrator, alone on the machine with the display on |
| Phase 1: the whole suite, the typecheck over the repository and the broad gate at the phase's head | the orchestrator, at the broad gate |
| Phase 2: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts` alone, in `apps/desktop`, which the *Verified by* cell owes. The Mac's lid was closed (`ioreg` read `AppleClamshellState` `Yes`, #496), so the two cases the phase changed, the cleared case's marks and the lapsed case's marks on the view's commits, ran neither red nor green, and no mutation ran over `shared.ts#commitTail` or the rules of `.tail` and `.commit-mark` in `index.html` | the orchestrator, alone on the machine with the display on |
| Phase 2: contract rule 15's red for those two cases, shown by running the file with `apps/desktop/src` as it stood at `8bd494d2` | the orchestrator, in the same run, or the proofer's round |
| Phase 2: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at the phase's end, which the *Verified by* cell owes since the phase changed what the built app is built from, for the same reason | the orchestrator, alone on the machine with the display on |
| Phase 2: the test files that read `src/daemon/daemon.ts` or `src/daemon/worktrees.ts` through `test/chain-run.ts` or `test/daemon-run.ts` and that `trail/phases/phase-2.md` does not name as run, as `git grep -l -e chain-run -e daemon-run -- apps/desktop/test` lists them | the orchestrator, at the broad gate |
| Phase 2: the whole suite, the typecheck over the repository and the broad gate at the phase's head | the orchestrator, at the broad gate |

## Not done

nothing
