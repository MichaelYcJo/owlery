# Closing memo: what sets the suite's wall time, and the gate and the load after the cases moved (#1030)

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1, A2 on GitHub: the reporter adds the account of what set a hosted job's wall time to the step summary, as a table under the layer table. The cases of `test-times.test.ts` read the summary the reporter writes to a file, and no run of phase 1 ran on GitHub's runner. Phase 3's runs of `check` on the draft pull request apply the promise first. | the orchestrator, in phase 3's runs of `check` on the draft pull request (H13), as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1, A4 and A5 on whole runs: a whole run under `OWLERY_TEST_ALONE=1` takes every slot, and runs of `test:unit` and `test:app` under `OWLERY_TEST_AT_ONCE` run at the counts they name and record both. Phase 1 ran two files through the launcher under each variable (`trail/phases/phase-1.md`, *Runs on the real path*), and no whole run. | the orchestrator, in H5's measured runs after phase 1, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1, A13: every test file still runs as it ran under the changed harness, `vitest.config.mts` and the scripts `layers.mjs`, `suite-turn.mjs`, `test-in-electron.mjs`, `test-times.mjs` and `wall-time.mjs`, where neither variable is set. Phase 1 ran the 21 files the listing names for its paths, and `scripts/gate-course.mjs` runs every file at a gate after a change under `apps/desktop/scripts/`. | the orchestrator's broad gate, its first run, which runs every test file |

## Not done

- **The case R11 of `apps/desktop/test/suite-turn.test.ts` was not chased.** "holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and starts after it (R11)" failed in one of the phase's three runs that held it, and passed in the other two. The case asserts that run `c` starts after run `b` has marked its start, while both runs free the turn before their launchers start vitest, so the order of the two stand-ins' marks is a race. This phase's change adds no step between those points, and the case is unchanged since before the phase (`trail/phases/phase-1.md`, *Runs of the phase*). The fix of the case is no part of this work item's scope.
