# Closing memo: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1 changes paths of the suite's harness under `apps/desktop/scripts/`, so every test file runs under the changed reporter and writer; the phase ran the 14 files `node apps/desktop/scripts/tests-reading.mjs` printed for its paths, and no other | the orchestrator, at the broad gate (`node scripts/gate.mjs`), which runs every test file for a change of the harness (`docs/testing.md` *The runs of a work item*) |
| `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/pane-status-line.test.ts` and `apps/desktop/test/pane-first-start.test.ts` read phase 2's paths, as `node apps/desktop/scripts/tests-reading.mjs` printed them, and phase 2's run skipped each whole, since each runs only under its own script of `apps/desktop/package.json` (`pane:memory`, `pane:status-line`, `pane:first-start`); what each reaches stays unrun by this phase | closed: the orchestrator does not run those scripts for this work. The broad gate's run at `b864dffa3` names the three files on its line of the test files it skipped whole (`trail/gate.md`), each with its script, and what each reaches stays unrun, as `docs/testing.md` *The runs of a work item* says such a row reads. |

## Not done

The press "Hide" of each row of "Failing on this machine", with S10 and H3, was within reach and not taken: the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-19 cuts them into #1621, in `backlog: ideas`, so that this pull request holds the feature without the hide's store.
