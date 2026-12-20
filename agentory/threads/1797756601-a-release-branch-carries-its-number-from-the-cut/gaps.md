# Closing memo: 1797756601-a-release-branch-carries-its-number-from-the-cut

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole desktop suite, the repository-wide lint and the typecheck over the tree after the last phase, beyond the files `node apps/desktop/scripts/tests-reading.mjs` listed for phase 1's paths, which listed none for phase 2's | recorded in `trail/gate.md`: answered by the broad gate. Its first run, at `5539a425a`, ran the typecheck and every test file and failed only in `apps/desktop/test/theme-controls.test.ts`, which failed at the base too (the block of `c617cc6eb` names it `on-base-by-hand`) until #1684 fixed it. The runs at `a3b6415e8` and `b0df81b0e` then ran the typecheck and the test files the change since each one's last run reads, and passed, the latter once `apps/desktop/test/release-merge.test.ts` ran again. The skipped files each name their script on the run's line. |
| closed *Done when* item 1, that a release closes from the integration branch: the close of the release that carries this work applies it first, its settle's pull request merging into `release/next` and its pull request into `main` opening from that branch | recorded in #1122's comment of 2026-12-21 (issuecomment-7889782858): a measurement nobody has taken, re-homed to the open issue #1122, whose *Done when* item 1 rests on it; release 0.14.0's close takes it. |
| closed *Done when* item 2, its first part: the first pull request that merges into `release/next` after the tag of the release that carries this work applies first the move of the version to the marker `<X>.<Y>.<Z+1>-next` | recorded in #1122's comment of 2026-12-21 (issuecomment-7889782858): a measurement nobody has taken, re-homed to the open issue #1122, whose *Done when* item 2 rests on it; the first pull request into `release/next` after `v0.14.0` takes it. |
| closed *Done when* item 2, its second part: the cut of the release after the one that carries this work applies first the number taken at the cut, from what merged into `release/next` since the last tag | recorded in #1122's comment of 2026-12-21 (issuecomment-7889782858): a measurement nobody has taken, re-homed to the open issue #1122, whose *Done when* item 2 rests on it; release 0.15.0's cut takes it. |

## Not done

nothing
