# Closing memo: 1797684994-each-gate-runs-with-a-temporary-folder-of-its-own

## Not verified

| Item | Who must answer |
|---|---|
| The test files that `node apps/desktop/scripts/tests-reading.mjs` lists for phase 1's changed paths: at `7ddad6af8` it printed 341 files, the built-app files among them. Phase 1 ran the files it changed with `citations.test.ts` and `file-sizes.test.ts` alone (`trail/phases/phase-1.md`). | the orchestrator's first broad gate, `node scripts/gate.mjs`, which runs every test file (`docs/testing.md` *The runs of a work item*) |
| S6's whole suite under a `TMPDIR` of the run folder's shape, `/private/tmp/owlery-gate-` followed by six characters and `/tmp`. Phase 1 ran the cases that reach a socket by its full path, in `hooks.test.ts` and `machine-dialog.test.ts`, under such a folder (`trail/phases/phase-1.md`); the broad gate runs with the session's own temporary folder. | the orchestrator, which takes the run as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states, by running its broad gate with `TMPDIR` set to the folder `tmp` of such a folder |

## Not done

nothing
