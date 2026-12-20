# Closing memo: 1797777195-the-pull-request-check-reads-a-runs-on-base-lines

Scope confirmed: the run block of `pr-check/lib/fields.py` and of `apps/desktop/src/daemon/record-blocks.ts` takes `grew:`, `on-base:` and `on-base-by-hand:`, the parity fixtures of `apps/desktop/test/record-blocks.test.ts` hold them, and `docs/aicd.md` and `docs/aicd.ko.md` name them.

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole desktop suite past the 13 files the session ran (`test/pr-check*.test.ts`, `test/record-blocks*.test.ts`, `test/inspection-records*.test.ts`, 160 passed): `node apps/desktop/scripts/tests-reading.mjs` names 376 test files that read the changed paths | recorded in `trail/gate.md`: answered by the broad gate's run at `836b323d2` against `c1e9fbace`, which ran the typecheck and every test file and passed once `apps/desktop/test/daemon-work-items-archive-panes.test.ts` and `apps/desktop/test/ready-worktree.test.ts` ran again. The skipped files each name their script on the run's line. |
| closed `#1685`'s `inspection` check passing once it runs again after this merges, since it fetches `pr-check/` from `release/next` | recorded in `frame/plan.md`: the judgment of 2026-12-21 hands the rerun to the orchestrator after the merge |
