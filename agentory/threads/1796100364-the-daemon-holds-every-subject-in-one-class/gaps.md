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
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 8, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |
| The whole suite, the repository-wide typecheck and the documents' leg over the tree after phase 9, which S1 rests on beside the phase's own runs | the orchestrator, at the broad gate after the review rounds settle (`node scripts/gate.mjs`) |

## Not done

| Item | Who must answer |
|---|---|
| closed `apps/desktop/src/renderer/view.ts` line 1389 cites `SILENT_START_MS` as a constant of `src/daemon/daemon.ts`, and phase 3 moved it to `daemon-panes.ts`. The frame's *Overlap with the release* row for the view's part of #532 gives that file's comments to phase 9, at the head it builds on (`trail/phases/phase-3.md`). | re-pointed to `src/daemon/daemon-panes.ts` by phase 9, at `250be3a1` (`trail/phases/phase-9.md`) |
| closed `apps/desktop/src/renderer/view.ts` line 297 and `apps/desktop/test/view.test.ts` line 6758 cite `Daemon#chainSet`, which phase 7 moved to `daemon-chain-start.ts#ChainStartSubject.chainSet`. The same row of *Overlap with the release* gives both files' comments to phase 9 (`trail/phases/phase-7.md`). | re-pointed to `daemon-chain-start.ts#ChainStartSubject.chainSet` by phase 9, at `250be3a1` (`trail/phases/phase-9.md`) |
| `docs/architecture.md` and `docs/architecture.ko.md` each cite `Daemon#judgeRoute` in the paragraph at their line 339, and phase 7 moved the unit to `daemon-chain-start.ts#ChainStartSubject.judgeRoute`. The framer's fold `db1dafdd` decides this citation: G8 now names it, *Scope* item 6 has a document's citation of a moved unit re-pointed by an operation of `frame/design.md` `## Rule changes` and no phase change a file under `docs/`, `frame/plan.md` rows A19 to A21 give the grounds, and `## Rule changes` holds one `change` operation for each edition. No phase of this work edits either document, so both still cite `Daemon#judgeRoute` on the branch (`trail/phases/phase-7.md`, `trail/phases/phase-8.md`). | the settle after the release, which writes the two operations; phase 9 reads each `to` against the tree, as its *Verified by* cell in `frame/plan.md` states; phase 9 read each `from` in its edition and each `to` against `250be3a1`, where `ChainStartSubject.judgeRoute` stands (`trail/phases/phase-9.md`) |
