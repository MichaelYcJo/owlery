# Closing memo: 1796100364-the-daemon-holds-every-subject-in-one-class

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 1, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 2, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 3, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 4, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 5, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 6, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 7, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |

## Not done

| Item | Who must answer |
|---|---|
| `apps/desktop/src/renderer/view.ts` line 1389 cites `SILENT_START_MS` as a constant of `src/daemon/daemon.ts`, and phase 3 moved it to `daemon-panes.ts`. The frame's *Overlap with the release* row for the view's part of #532 gives that file's comments to phase 9, at the head it builds on (`trail/phases/phase-3.md`). | the crafter of phase 9 |
| `apps/desktop/src/renderer/view.ts` line 297 and `apps/desktop/test/view.test.ts` line 6758 cite `Daemon#chainSet`, which phase 7 moved to `daemon-chain-start.ts#ChainStartSubject.chainSet`. The same row of *Overlap with the release* gives both files' comments to phase 9 (`trail/phases/phase-7.md`). | the crafter of phase 9 |
| `docs/architecture.md` and `docs/architecture.ko.md` each cite `Daemon#judgeRoute` in the paragraph at their line 339, and phase 7 moved the unit to `daemon-chain-start.ts#ChainStartSubject.judgeRoute`. G8 says no document under `docs/` cites a unit of the class, which did not hold at `39d33ea2`, and *Scope* item 6 covers comments alone, so the frame neither decides nor leaves this citation. Phase 7 left both documents unchanged, as the frame leaves the documents' `check:` lines to one hand after the parts of #532 merge (`trail/phases/phase-7.md`). | the orchestrator, who sends the gap of G8 to the framer |
