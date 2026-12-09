# Closing memo: 1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1, A1, A2 and A5 on the hosted runner: that five consecutive `app` jobs of `check.yml` on the work item's draft pull request into the release branch pass `apps/desktop/test/slowed-page.test.ts` under the load of a whole `app` job, and that each job's `case-times-app-*` record holds the slowed cases' readings, under the words `trail/phases/phase-1.md` *Choices the build took* gives. The phase's runs passed on the owner's Mac, where the order read 6.11 to 6.28. The run needs GitHub's macOS runner, which the build's machine lacks. | Draft #1161's run 48263925065 of `check` at `a0e23f50`, on GitHub's 3-core macOS runner, took its `app` job nine times (executed by the runner, read by the orchestrator from each attempt's log and `case-times-app-<attempt>` artifact). `slowed-page.test.ts` passed its 3 cases in each of the eight attempts that ran to their end: attempts 1 to 4 and 6 to 9, the last four consecutive after attempt 5. Attempt 5 was never taken by a runner: its check run carries "The job was not acquired by Runner of type hosted even after multiple attempts", it lists no step and keeps no log, so it ran no case. Attempt 9's job failed `pane-links.test.ts`, which this change does not read (#879). The order's recorded share read 2.69 to 8.85 across the sixteen slowed cases of the eight records, each above 1. So every attempt that took a runner ran the file and passed it, eight in a row, and seven of them in a row, attempts 1 to 4 and 6 to 8, passed their whole `app` job |
| Phase 1, A6's second arm: that a slowed case whose loop's evaluation throws leaves the page's throttle at `runRate()`. No run made an evaluation throw. m4 of `trail/phases/phase-1.md` shows the put-back after loops that ended. | the proofer, by reading the `finally` of `loops` in `apps/desktop/test/slowed-page.test.ts`, as `frame/design.md` A6 gives it |
| The whole suite, the lint and the typecheck across the repository at the work item's head. The phase ran `apps/desktop/test/slowed-page.test.ts` slowed and at full speed, the two `logic` files the listing names, and `pnpm run typecheck` in `apps/desktop`. | the orchestrator, by the broad gate (contract rule 2) |

## Not done

nothing
