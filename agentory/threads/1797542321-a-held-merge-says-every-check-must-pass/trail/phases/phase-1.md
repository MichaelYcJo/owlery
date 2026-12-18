# Phase 1: 1797542321-a-held-merge-says-every-check-must-pass

## What this phase found

The frame held against the tree: the three sentences, the files of `frame/design.md` G5 and the comment of *Scope* item 5 stood as the frame states, and H1 to H3 are built as written. No gap of the frame was filled, no `chosen` row or handover was left unkept, and no statement of `routing.md` or of the frame was contradicted.

Taken from the two `left to the build` rows of `frame/plan.md` *Alternatives considered*: H1 and H2 are each written whole at their own line with no shared constant, since their opening clauses differ and each case pins its sentence whole. The comment on `release-close.ts#closeMergeOwed` now says that no newest run of a check listed at the head failed or still runs, a neutral or a skipped one letting the merge go, with `INSPECTION_CHECK` concluded `SUCCESS` among them, which is G2's condition. Nobody but a later editor reads either choice.

The change rewrites three sentences and the cases that pin them, and adds no unit. So no case is new, and no mutation run is owed: no seam is touched, since what the merges decide is unchanged. The five edited files compare each sentence whole; the run below shows them red against the old sentences, with the cases at HEAD.

seen red, the three source files restored from the commit before the change, the cases at HEAD:

```
agentic red --from <the commit before the change> --tests "<script running test/release-close.test.ts test/head-runs.test.ts test/pull-request-owed.test.ts> in apps/desktop" apps/desktop/src/daemon/release-close.ts apps/desktop/src/daemon/chain/pull-request.ts apps/desktop/src/daemon/head-runs.ts
agentic red: red (exit 1 with the paths as 3669b75f2 holds them, exit 0 at HEAD 302f3b2f1; 0 of 3 paths did not stand at 3669b75f2, and 0 files of HEAD's were taken out; 2.3s)
```

Suites, run in `apps/desktop` at HEAD 302f3b2f1 with `node scripts/test-in-electron.mjs`:

- `pnpm run typecheck`: exit 0.
- The five changed files (`release-close`, `daemon-release-close`, `pull-request-owed`, `head-runs`, `watch-merge`), once each and once each with `OWLERY_TEST_SLOW=1`: exit 0 each.
- The 202 files of the layers `logic`, `process`, `daemon` and `pty` that `tests-reading.mjs` printed over the changed paths, in one run: 2591 passed, 2 failed (`chain-pull-request.test.ts`, `daemon-work-items-archive-panes.test.ts`), both under the load of 8 slots another session also held; each run alone passed, exit 0.
- `pnpm run test:app`: 52 files passed, 7 skipped.
- The search of the plan's *Verified by* cell printed no line.
- `agentory/config.json` holds no `Fast checks` key, so no run of it was taken.

Not taken: the run on the real path that `frame/questions.md` Q1 leaves for the person.
