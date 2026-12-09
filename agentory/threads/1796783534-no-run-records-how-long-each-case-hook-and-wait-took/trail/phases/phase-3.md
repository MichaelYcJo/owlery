# Phase 3: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

## What this phase found

The frame was read against the tree at `28680550`. H2 holds as built. Each `unit` shard and the job `app` of `.github/workflows/check.yml` set `OWLERY_CASE_TIMES` to `${{ runner.temp }}/case-times.json` beside `OWLERY_TEST_TIMES`. A step after each, `keep the record of the cases' times`, with `if: always()` and `if-no-files-found: ignore`, keeps that file as `case-times-unit-${{ matrix.shard }}-${{ github.run_attempt }}` or `case-times-app-${{ github.run_attempt }}`.

The deal of the shards still reads the times artifacts alone. `apps/desktop/scripts/shards.mjs:115` matches `^test-times-unit-${shard}-([0-9]+)$`, which no `case-times-` name matches (read). A shard the deal gave no file exits before vitest starts, so it writes no record, and `if-no-files-found: ignore` keeps the job from failing for it (read).

The new case of `apps/desktop/test/check-workflow.test.ts` was red before `check.yml` changed: 1 failed and 6 passed (executed). `node apps/desktop/scripts/tests-reading.mjs .github/workflows/check.yml apps/desktop/test/check-workflow.test.ts` listed `check-workflow.test.ts`, `citations.test.ts`, `file-sizes.test.ts` and `tests-reading.test.ts`. Their run at `5d1e238e` passed 41 cases, and `pnpm run typecheck` exited 0 (executed).

`agentic mutate` over `check.yml`, ten mutants of one change each, each run alone under `check-workflow.test.ts`, were all red at that case's assertion (executed). For each of the two jobs, the five mutants each removed one of these: the variable, `if: always()`, the attempt in the artifact's name, the record's path, and `if-no-files-found`. No guard of the change stood outside them.

The run on the real path, a run of `check` on GitHub's runner, is the orchestrator's, by `frame/questions.md` Q1's default: the orchestrator opens the branch as a draft pull request and reads one attempt's `case-times-*` artifacts. `gaps.md` `## Not verified` holds the row.
