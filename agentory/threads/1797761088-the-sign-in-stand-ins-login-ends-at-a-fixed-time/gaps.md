# Closing memo: 1797761088-the-sign-in-stand-ins-login-ends-at-a-fixed-time

Scope confirmed: the fixed login end of `apps/desktop/test/fixtures/claude-auth-stand-in/claude` and each case that reads its value move to `2099-12-31T09:30:00.000Z`, and nothing else changes.

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole desktop suite, the repository-wide lint and the typecheck over the tree, beyond the files the session ran: those `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths, the files that build the stand-in from `test/accounts-cases.ts`, `test/claude-adapter.test.ts`, and the built-app files `test/theme-controls.test.ts` and `test/usage-panel.test.ts`, which join the fixture's path by hand | recorded in `trail/gate.md`: answered by the broad gate's run at `90ffd3180` against `5db719b3c`, which ran the typecheck and every test file for the change and passed. The skipped files each name their script on the run's line. |

## Not done

**`apps/desktop/test/claude-accounts-calls.test.ts:73` keeps `2026-12-20T09:30:00.000Z`.** It is a literal the case hands to the parser of the CLI's answer and compares with what the parser returns; it reads neither the stand-in nor the clock.
