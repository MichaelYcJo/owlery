# Phase 1: 1797542345-a-merge-press-case-counts-a-watch-read

## What this phase found

The frame holds as built. H1 changed three options of `pressing` in `apps/desktop/test/merge-pull-request-cases.ts`: `prPollMs`, `prRestPollMs` and `listsWaitMs` take `CASE_MS` in place of the literal 60 s, and the doc comment states the bond to the case limit. No case, no file under `apps/desktop/src` and no stand-in changed.

- Choice from a `left to the build` row: `CASE_MS` is imported from `./waits`, the module every other helper of the suite takes its bounds from. The module that holds it, `scripts/state-bound.mjs`, gives the same constant. The comment's wording is mine, within H1.
- Runs (executed). Plain: `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts test/citations.test.ts test/file-sizes.test.ts` printed `Tests  48 passed (48)`. Slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts` printed `Tests  24 passed (24)`.
- No new case and no mutation run: the phase adds no behaviour, since `CASE_MS` is 60 s at the base and every value the helper holds is unchanged (frame *Alternatives considered*, the row of "A new case that pins H1"). A3 is read in `pressing`: the three options take `CASE_MS`, and no 60 s literal stands there.
- The `Fast checks` key is absent from `agentory/config.json`, so no command of it ran.
- The issue's second *Done when* item, a wide run under load, and A4 are the orchestrator's (frame *Phases*, *Verified by*).
