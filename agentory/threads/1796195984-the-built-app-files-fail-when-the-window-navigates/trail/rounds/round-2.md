# Review round 2: 1796195984-the-built-app-files-fail-when-the-window-navigates

```iadd
target: 293752ae, fixes a1627d9a..293752ae
```

## Findings

No finding. Round 1 closed no finding, so this round answers none. The fix diff changes one line of code, `RELOADS` from 10 to 60 in `apps/desktop/test/built-app-navigation.test.ts`, with its comment, and two commits of records.

## Confirmations

What holds, S1 now fails against the old sequence: the commit `293752ae` claimed the old sequence failed the case in 10 of 10 runs. This round ran it once (executed): a copy of the file with `app.reload(SHOWN, SHOWN_WHAT)` in the slow-page case replaced by an evaluate of `void (window.__builtAppLeaving = true, location.reload())` and an `app.until` at once failed after 22.9 s with `Runtime.evaluate of "Boolean(window.__builtAppLeaving === undefined && ...": {"code":-32000,"message":"Inspected target navigated or closed"}`. That is the navigation error the case guards against, and the copy is deleted. One run is a sample of the claimed 10; the count is the crafter's, read from `trail/phases/phase-1.md`.

What holds, no defect of its own: the file at HEAD passed 4 of 4 cases in 26.3 s, the slow-page case in 24.0 s, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop`. The case's timeout is the describe's 120 s (`built-app-navigation.test.ts`, the `describe` options) and the app layer's budget is 100 s a file (the reporter's line), so the file stands at about a quarter of each. A runner three times slower reaches about 72 s, under both. Each reload carries the 15 s deadline of `BuiltApp.reload`, not a total, so a slow runner fails a case only where one reload takes 15 s, which is a defect the case exists to show. The throttle is reset in `finally`, so a failure leaves no slowed page for the next case.

What matched: the comment's measured rates (6, 8 and 8 of 30; 5 of 8 runs; 10 of 10; 5 of 5) are dated and stated of a measurement, as contract rule 19 allows, and agree with the phase record's last section.

## Not judged

| What | Location | Who answers |
|---|---|---|
| S6, the ten hosted `app` jobs in a row that pass `pane-links.test.ts` and `terminal-basics.test.ts` | `gaps.md` `## Not verified`, `frame/questions.md` Q2 | the orchestrator, on the pull request once it opens |
| The broad gate at HEAD | `gaps.md` `## Not verified` | the orchestrator, contract rule 2 |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop` | 4 of 4 cases passed in 26.7 s, the slow-page case in 24.0 s |
| a copy named `test_tmp_old_sequence.test.ts` with the old sequence in place of `app.reload`, run with `-t "slow"`, then deleted | the case failed after 22.9 s with `Inspected target navigated or closed` |
