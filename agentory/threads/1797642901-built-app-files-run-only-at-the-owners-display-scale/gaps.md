# Closing memo: the built-app files run only at the owner's display scale (#1445)

## Not verified

| Item | Who must answer |
|---|---|
| closed U6: the cases of U1 and U2 in `apps/desktop/test/page-scale.test.ts` pass on the hosted runner's display of 1024 by 768, through the `app` job of a draft pull request into `main` from this branch, as `frame/plan.md` phase 1's *Verified by* cell gives it, within its bound of 45 minutes. The build's machine has no hosted runner. | Closed 2026-12-19 by the orchestrator's run: draft pull request #1596 into `main`, closed unmerged, ran `check` at `0b97cc857` (run 50432678028), whose `app` job (155610172941) ran on GitHub's hosted macOS runner and passed `test/page-scale.test.ts`, 3 tests, among 55 files passed and 7 skipped, 422 tests passed and 13 skipped, in 514 s; every check of the commit passed (`scripts/checks-wait.mjs` exit 0 at 02:48 UTC, inside the bound ending 03:17 UTC). The commit after the gate's is records alone. |

## Not done

A stop of the built app right after its start waits the whole `APP_END_MS` of `apps/desktop/test/built-app.ts`, 30 s, before it returns, with the base's code too (`trail/phases/phase-1.md`). It doubles the time of `apps/desktop/test/page-scale.test.ts`, whose cases each read one value. The phase did not take it, since its cause is not this work's change and stands outside issue #1445's scope.
