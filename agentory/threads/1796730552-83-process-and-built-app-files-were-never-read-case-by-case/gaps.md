# Closing memo: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the test files `node apps/desktop/scripts/tests-reading.mjs` lists for `scripts/suite-reads.mjs`, 396 files in all, of which the phase's runs took 152 and `role-bundle-app.test.ts` (`trail/phases/phase-1.md`, *Runs of the phase*). Every case that reaches the tree reads that file through `apps/desktop/test/own-repository.ts`, so the listing is the whole suite. | the orchestrator, at the broad gate (`skills/verify/orchestration.md` *The broad gate*) |
| Phase 4: the test files `node apps/desktop/scripts/tests-reading.mjs` lists for `scripts/suite-reads.mjs`, 413 files with the phase's six test files, of which the phase's runs took the 8 files the six list and the 5 files that import `scripts/suite-reads.mjs` (`trail/phases/phase-4.md`, *Runs of the phase*). Every case that reaches the tree reads that file through `apps/desktop/test/own-repository.ts`, so the listing is the whole suite. | the orchestrator, at the broad gate (`skills/verify/orchestration.md` *The broad gate*) |
| The settle applies the promise first: the row of `logic` in `docs/testing.md` *The layers* and `docs/testing.ko.md` *레이어*, which `frame/design.md` `## Rule changes` writes. Until then `apps/desktop/test/layers.test.ts`'s case of A1 holds the code it states. | the settle after the release that carries this work, and the session that settles it |

## Not done

- `apps/desktop/test/pty-guard-setup.ts` keeps each pty start its guard refused until the next case's end, so a start refused in a group's setup whose throw went uncaught fails the first case of the next group, as the guard of `logic` did before `968697ee` (`trail/phases/phase-1.md`, the first departure). The frame of this work item names only the guard of `logic`, and the guard of a pty is #1020's, so phase 1 left it. It misnames a case only in a run whose group setup the guard already stopped, such as a guard run that sorts cases. The orchestrator filed it as #1064.
- H2's operations are written in `trail/phases/phase-1.md`, `trail/phases/phase-3.md` and `trail/phases/phase-4.md` and not in `frame/design.md` `## Rule changes`, which the framer's fold after the last phase writes (`frame/plan.md` *Alternatives considered*). `trail/phases/phase-2.md` writes no operation: each line its moves meet `holds`.
