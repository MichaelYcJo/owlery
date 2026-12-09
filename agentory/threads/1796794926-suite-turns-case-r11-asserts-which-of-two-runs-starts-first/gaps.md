# Closing memo: 1796794926-suite-turns-case-r11-asserts-which-of-two-runs-starts-first

## Not verified

| Item | Who must answer |
|---|---|
| closed The broad gate over the work item's head passes R11 and the rest of the suite. Phase 1 ran `test/suite-turn.test.ts` alone. | `agentic gate --base origin/release/v0.6.0 --record` by the orchestrator at `9654abea` ran the typecheck and every test file, since this diff holds a test file of the harness's turn; `suite-turn.test.ts` passed its 21 cases, R11 among them, in 19230 ms, and the run's one failure was `daemon-work-items-archive-panes.test.ts`, which this diff does not read and which passed on the gate's rerun, filed as #1155 (`trail/gate.md`; the kept output reads `Test Files  1 failed | 431 passed | 7 skipped (439)`). The seven files the gate skips whole by design (`role-session`, `screenshots`, `pane-session`, `launch`, `memory`, `pane-memory`, `pane-first-start`) do not read `suite-turn.test.ts` and stay unrun |
| closed The pull request's hosted `check` runs pass R11 in consecutive runs, the issue's second *Done when* item. | Two whole runs passed R11 in a row: the broad gate at `9654abea` on 12 cores and draft #1153's hosted run 48242095365 at `f830d6a8` on 3 cores, each named in the rows above; the pull request's run once it is ready is the third, which the orchestrator writes on #1062 |
| closed R11 on the hosted runner's three cores, where `WHOLE` is 2. Phase 1 ran R11 on 12 cores, where `WHOLE` is 8. | Draft #1153's run 48242095365 of `check` at `f830d6a8`, on GitHub's 3-core macOS runner, passed every job; its `unit` shard that holds `suite-turn.test.ts` printed `✓  process  test/suite-turn.test.ts (21 tests) 15207ms`, R11 among them, where `WHOLE` is 2 (executed by the runner, read by the orchestrator from the job's log) |

## Not done

No mutant of the launcher (`apps/desktop/scripts/suite-turn.mjs`) was run against R11. The frame keeps the launcher as it is, and R11's order claim was shown by six mutants of the case's own lines (`trail/phases/phase-1.md`). A launcher that let the later run take a slot before the second run held its slots is read by R11's first claim and by R11 of `suite-turn-slots.test.ts`, which neither this phase nor a mutant of it exercised.
