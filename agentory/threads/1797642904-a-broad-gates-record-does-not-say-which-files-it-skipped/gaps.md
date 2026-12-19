# Closing memo: 1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped

## Not verified

| Item | Who must answer |
|---|---|
| Done when 1 of `frame/plan.md` *Phases* row 1: after this work item's first broad gate over the real suite, its `trail/gate.md` holds, right below the run's line, the line of the test files that run skipped whole, `apps/desktop/test/launch.test.ts` with `measure:launch` and `OWLERY_MEASURE_LAUNCH=1` among them. Phase 1 ran the gate over a stand-in suite alone (`trail/phases/phase-1.md`); contract rule 2 gives the broad gate to the orchestrator. | the orchestrator, by this work item's first broad gate, bounded at 45 minutes, as `frame/plan.md` *Phases* row 1's *Verified by* cell gives it and `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take the run and close this row |
| Done when 2 of `frame/plan.md` *Phases* row 1: the row of this memo that the broad gate answers cites the line of the skipped files as it stands, and says of a skipped file's reach only that it stayed unrun. | the orchestrator, at its close of the broad gate's row after that gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states; the inspector reads the row against `trail/gate.md` |
| The suite beyond the files phase 1 ran: every test file, under the broad gate. | the orchestrator, by the broad gate, as contract rule 2 gives it |

## Not done

Closed on 2026-12-19: the orchestrator wrote the two operations on `docs/aicd.md` and `docs/aicd.ko.md` into `frame/design.md` `## Rule changes`; `apps/desktop/role-bundle/agents/inspector.md` stands outside the policy root `docs/`, so no operation names it, and `4ac6ae051` holds its change. Was: The operations on `docs/aicd.md`, `docs/aicd.ko.md` and `apps/desktop/role-bundle/agents/inspector.md` that the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* adds to the design's `## Rule changes` were not written into `frame/design.md` by the build. The build wrote the texts themselves in `4ac6ae051`. The crafter writes no line of the design, so the orchestrator writes the operations (`trail/phases/phase-1.md`).
