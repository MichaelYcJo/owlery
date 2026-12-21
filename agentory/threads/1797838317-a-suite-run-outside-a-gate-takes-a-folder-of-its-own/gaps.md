# Closing memo: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

## Not verified

| Item | Who must answer |
|---|---|
| The test files that read phase 1's change and that phase 1 did not run: `node apps/desktop/scripts/tests-reading.mjs scripts/suite-reads.mjs` printed 647 files at `3a9d9af3b`, the whole suite, since `apps/desktop/test/own-repository.ts` imports that module, and `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/run-app.ts` printed 93; phase 1 ran 19 of them and one built-app file (`trail/phases/phase-1.md`) | the broad run: the broad run, which runs every test file at this work item's first gate |

## Not done

Phase 1 did not run every test file `node apps/desktop/scripts/tests-reading.mjs` printed for its paths, which the plan's *Verified by* cell asks. For `scripts/suite-reads.mjs` the listing printed the whole suite, and a run of the whole suite is the broad gate, which contract rule 2 of the plugin's agent contract leaves to the orchestrator. Phase 1 adds two places to `PATH_READERS` there and changes no other line, so it ran the files that read those places through `ownPath`, `apps/desktop/test/repository-gate.test.ts` and `apps/desktop/test/tests-reading.test.ts`. For `apps/desktop/test/run-app.ts` phase 1 changes a comment alone, so it ran `apps/desktop/test/run-app.test.ts`, `apps/desktop/test/built-app.test.ts` and one built-app file. The row above holds the rest for the broad run.

Phase 1 broke no call of `handed: process.env.TMPDIR` in `apps/desktop/scripts/test-in-electron.mjs#main` with `agentic mutate`. A break that hands the folder no value makes the launcher that runs the mutant's cases, itself handed a folder, make its own folder by a path relative to `apps/desktop`, inside the worktree. The case of S2 in `apps/desktop/test/suite-folder-runs.test.ts` reads the folder a handed run makes, and holds the call.
