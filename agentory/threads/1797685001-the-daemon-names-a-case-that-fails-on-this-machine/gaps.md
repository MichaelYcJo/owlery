# Closing memo: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1 changes paths of the suite's harness under `apps/desktop/scripts/`, so every test file runs under the changed reporter and writer; the phase ran the 14 files `node apps/desktop/scripts/tests-reading.mjs` printed for its paths, and no other | the orchestrator, at the broad gate (`node scripts/gate.mjs`), which runs every test file for a change of the harness (`docs/testing.md` *The runs of a work item*) |

## Not done

nothing
