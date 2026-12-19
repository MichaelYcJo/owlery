# Closing memo: 1797684994-each-gate-runs-with-a-temporary-folder-of-its-own

## Not verified

| Item | Who must answer |
|---|---|
| closed The test files that `node apps/desktop/scripts/tests-reading.mjs` lists for phase 1's changed paths: at `7ddad6af8` it printed 341 files, the built-app files among them. Phase 1 ran the files it changed with `citations.test.ts` and `file-sizes.test.ts` alone (`trail/phases/phase-1.md`). | Answered, closed by the settle of release 0.12.0: the orchestrator's broad gate, `trail/gate.md`. Its run at `e3bffdc33` ran every test file but the 10 it names as skipped whole, and failed `daemon-role-sessions.test.ts` alone; its run at `d6770d11b` ran the typecheck and the 3 test files the change since read, that file among them, and passed. |
| closed S6's whole suite under a `TMPDIR` of the run folder's shape, `/private/tmp/owlery-gate-` followed by six characters and `/tmp`. Phase 1 ran the cases that reach a socket by its full path, in `hooks.test.ts` and `machine-dialog.test.ts`, under such a folder (`trail/phases/phase-1.md`); the broad gate runs with the session's own temporary folder. | Answered, closed by the settle of release 0.12.0: the same two runs of the broad gate, each started by the orchestrator with `TMPDIR` set to `<mktemp -d /private/tmp/owlery-gate-XXXXXX>/tmp`. The first failed only `daemon-role-sessions.test.ts:244`, whose case leaned on the temporary folder being a link (round 2's finding 1, fixed `92eb0a794`); the second passed with that file. |

## Not done

nothing
