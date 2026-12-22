# Implementation Plan: a daemon case reads before what it reads has settled

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The merge waits for each of its reads to settle before it throws | A read that hangs holds the turn until its call's limit, which the daemon sets to 60 s. | chosen: the daemon then holds its turn while its own `gh` processes run, which is what a turn says. A failed merge is read again at the next look, so the wait costs a person nothing but a longer wait of a press of "Merge" into the same base, which stands behind the turn. |
| The case waits for its stand-in before its cleanup, and the merge stays | The daemon goes on ending a turn while its processes run. | rejected: it answers the symptom. #1755 asks for the wait in the merge where the reads still run. |
| The merge aborts the other reads at the first failure | An aborted process still takes time to exit, so the folder's race stays without a wait. | rejected: it needs the wait too, and gains little. |
| A limit at the hook that builds a world | Another hook of the suite meets the 10 s. | chosen: the hooks that were cut are these, and each other long hook of the suite states its own limit. |
| `hookTimeout` for every layer | A hook that hangs holds each file for the longer limit. | rejected, unless the recorded times show other hooks near 10 s; the build says which. |
| The limit's number | A number from a calm run is too small under load. | left to the build: from `OWLERY_CASE_TIMES` records of these hooks, at most `CASE_MS`, with its grounds beside it. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A merge that throws leaves no read of its own running, and each of the four cases or hooks stands on a state it can read. *Scope* items 1 to 4; S1 to S6. | In `apps/desktop`: `pnpm --filter @owlery/desktop run typecheck`, and `node scripts/test-in-electron.mjs` with `test/release-merge.test.ts`, `test/worlds.test.ts` where it stands, `test/daemon-release-settle-judgment.test.ts`, `test/daemon-pull-request.test.ts` and each file `node scripts/tests-reading.mjs <the changed paths>` prints for the changed source. `node scripts/documents-check.mjs` at the top. Each case named by an issue is run at least ten times with a delay put into its stand-in or adapter, in a scratch copy. | 6c72bd229 |

## Overlap with the release

Read on 2026-12-22: the frames of #1739, #1760 and #1786 on their branches. #1739 calls the delegated merge of `apps/desktop/src/daemon/release-merge.ts` and does not change it, and its branch changes no file this work changes. It changes `apps/desktop/test/release-settle-world.ts`, on which the cases of #1753 stand, so the one of the two that merges second runs `apps/desktop/test/daemon-release-settle-judgment.test.ts` again. #1760 fixes #1801. No order is owed: the one that merges second merges the base.

## Operational impact

The work adds no migration, no environment variable, no configuration key and no dependency.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | Which prefix the pull request's title takes: `fix:`. | The issues' titles | the titles merged into the release branch |
