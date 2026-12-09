# Closing memo: 1796794926-suite-turns-case-r11-asserts-which-of-two-runs-starts-first

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate over the work item's head passes R11 and the rest of the suite. Phase 1 ran `test/suite-turn.test.ts` alone. | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| The pull request's hosted `check` runs pass R11 in consecutive runs, the issue's second *Done when* item. | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| R11 on the hosted runner's three cores, where `WHOLE` is 2. Phase 1 ran R11 on 12 cores, where `WHOLE` is 8. | the orchestrator, from the hosted `check` runs above |

## Not done

No mutant of the launcher (`apps/desktop/scripts/suite-turn.mjs`) was run against R11. The frame keeps the launcher as it is, and R11's order claim was shown by six mutants of the case's own lines (`trail/phases/phase-1.md`). A launcher that let the later run take a slot before the second run held its slots is read by R11's first claim and by R11 of `suite-turn-slots.test.ts`, which neither this phase nor a mutant of it exercised.
