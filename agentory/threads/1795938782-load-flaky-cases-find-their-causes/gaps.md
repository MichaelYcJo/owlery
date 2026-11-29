# Closing memo: 1795938782-load-flaky-cases-find-their-causes

## Not verified

| Item | Who must answer |
|---|---|
| The typecheck (`pnpm --filter @owlery/desktop run typecheck`) of the files phases 1 to 4 change: no phase ran it, since only its project-wide form exists | the orchestrator's broad gate |
| The suites `pnpm --filter @owlery/desktop run test:unit` and `test:app` over the files phases 1 to 4 change: each phase ran its files one command at a time, and no suite | the orchestrator's broad gate |
| Whether the daemon's stop line holds in ten runner runs in a row, as #441 asks | the pull request's `check`, read by the orchestrator (`frame/questions.md` Q2) |

## Not done

nothing
