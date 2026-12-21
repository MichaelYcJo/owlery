# Closing memo: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

## Not verified

| Item | Who must answer |
|---|---|
| The test files that read phase 1's change and that phase 1 did not run: `node apps/desktop/scripts/tests-reading.mjs scripts/suite-reads.mjs` printed 647 files at `3a9d9af3b`, the whole suite, since `apps/desktop/test/own-repository.ts` imports that module, and `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/run-app.ts` printed 93; phase 1 ran 19 of them and one built-app file (`trail/phases/phase-1.md`) | the broad run: the broad run, which runs every test file at this work item's first gate |
| The test files that read phase 2's change and that phase 2 did not run: `node apps/desktop/scripts/tests-reading.mjs` printed 239 files for its changed paths at `9a4f21c0e`, and phase 2 ran 14 of them (`trail/phases/phase-2.md`) | the broad run |

## Not done

Phase 1 did not run every test file `node apps/desktop/scripts/tests-reading.mjs` printed for its paths, which the plan's *Verified by* cell asks. For `scripts/suite-reads.mjs` the listing printed the whole suite, and a run of the whole suite is the broad gate, which contract rule 2 of the plugin's agent contract leaves to the orchestrator. Phase 1 adds two places to `PATH_READERS` there and changes no other line, so it ran the files that read those places through `ownPath`, `apps/desktop/test/repository-gate.test.ts` and `apps/desktop/test/tests-reading.test.ts`. For `apps/desktop/test/run-app.ts` phase 1 changes a comment alone, so it ran `apps/desktop/test/run-app.test.ts`, `apps/desktop/test/built-app.test.ts` and one built-app file. The row of `## Not verified` on phase 1's change holds the rest for the broad run.

Phase 1 broke no call of `handed: process.env.TMPDIR` in `apps/desktop/scripts/test-in-electron.mjs#main` with `agentic mutate`. A break that hands the folder no value makes the launcher that runs the mutant's cases, itself handed a folder, make its own folder by a path relative to `apps/desktop`, inside the worktree. The case of S2 in `apps/desktop/test/suite-folder-runs.test.ts` reads the folder a handed run makes, and holds the call.

Phase 2, the plan's last phase, ran the two test files it changed and the files that read its changed modules most closely, and left the rest of the 239 files `node apps/desktop/scripts/tests-reading.mjs` printed for its paths to the broad run, whose `Broad gate` command runs their suite (the plugin's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, the *Phase boundary* row). The row of `## Not verified` on phase 2's change holds them.

No case of the desktop suite holds the entry's hand of the process's signals to the runner, `apps/desktop/src/daemon/chain-main.ts` passing `signalTarget` into the command's context, as none holds its hand of `signalEnds` to `gate` (#615). Each case of the runner calls the command in its own process with a target of its own, and a case that runs the entry has to build the chain command, which only a file of the layer `app` does, while `frame/design.md` *Scope* item 5 puts the runner's cases in the two files the heavy commands paragraph's check line names. Phase 2 broke that hand under its run on the real path, which failed on the break (`trail/phases/phase-2.md`), and wrote no case of the layer `app` for it.
