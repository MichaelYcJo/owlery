# Closing memo: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1 changes paths of the suite's harness under `apps/desktop/scripts/`, so every test file runs under the changed reporter and writer; the phase ran the 14 files `node apps/desktop/scripts/tests-reading.mjs` printed for its paths, and no other | the orchestrator, at the broad gate (`node scripts/gate.mjs`), which runs every test file for a change of the harness (`docs/testing.md` *The runs of a work item*) |
| `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/pane-status-line.test.ts` and `apps/desktop/test/pane-first-start.test.ts` read phase 2's paths, as `node apps/desktop/scripts/tests-reading.mjs` printed them, and phase 2's run skipped each whole, since each runs only under its own script of `apps/desktop/package.json` (`pane:memory`, `pane:status-line`, `pane:first-start`); what each reaches stays unrun by this phase | the orchestrator, who decides whether those scripts run, as the broad gate's line of the files a run skipped whole names them (`docs/testing.md` *The runs of a work item*) |
| The switch `failingCases: true` of the daemon's entry `apps/desktop/src/daemon/main.ts`, which no case of phase 2 starts | phase 4, whose built-app file `apps/desktop/test/failing-cases-view.test.ts` starts the built app's daemon and reads the group, as `frame/plan.md` *Phases* gives it |

## Not done

nothing
