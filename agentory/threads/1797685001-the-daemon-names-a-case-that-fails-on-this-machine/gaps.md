# Closing memo: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1 changes paths of the suite's harness under `apps/desktop/scripts/`, so every test file runs under the changed reporter and writer; the phase ran the 14 files `node apps/desktop/scripts/tests-reading.mjs` printed for its paths, and no other | Answered, closed by the settle of release 0.12.0: this work item's `trail/gate.md` records the broad gate at `b864dffa3` against `25eceeefd`, which ran the typecheck and every test file under the changed reporter and writer and passed. Its run at `dc0071c75` after the merge of the base failed `draft-releases-view.test.ts` and `file-edit.test.ts`, and both passed when the gate ran them again. |
| closed `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/pane-status-line.test.ts` and `apps/desktop/test/pane-first-start.test.ts` read phase 2's paths, as `node apps/desktop/scripts/tests-reading.mjs` printed them, and phase 2's run skipped each whole, since each runs only under its own script of `apps/desktop/package.json` (`pane:memory`, `pane:status-line`, `pane:first-start`); what each reaches stays unrun by this phase | A measurement nobody has taken, closed by the settle of release 0.12.0: re-homed to #409, open in `owner: by hand`, whose comment of 2026-12-20 adds the runs of `pane:memory`, `pane:status-line` and `pane:first-start` over #1637's change. #1096, also open in `owner: by hand`, holds the run of `pane:status-line` on a real login. |

## Not done

The press "Hide" of each row of "Failing on this machine", with S10 and H3, was within reach and not taken: the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-19 cuts them into #1621, in `backlog: ideas`, so that this pull request holds the feature without the hide's store.
