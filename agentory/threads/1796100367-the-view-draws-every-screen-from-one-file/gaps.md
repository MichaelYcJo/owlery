# Closing memo: 1796100367-the-view-draws-every-screen-from-one-file

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate, `node scripts/gate.mjs`: the whole suite, the lint and the typecheck over the work item's tree | the orchestrator, once, after the review rounds settle (`skills/verify/orchestration.md` *The broad gate*) |
| The views the screenshot command draws from the view `tabs` on, at the base `48832636`. Both runs of `shots` before phase 1 stopped at `tabs` with "the window never showed the blue tab's menu" (`trail/phases/phase-1.md`), so phases 10 and 13 hold no shot of the base to compare those views with | the orchestrator, who files the failure, which stands at the base, as an issue, and where it is fixed before phase 10, has the base's shots made again from a checkout of the merge base, as `frame/plan.md` *Alternatives considered* gives for shots that are lost |

## Not done

Phases 1 and 2 moved cases out of `apps/desktop/test/view.test.ts` and wrote no `check:` line of `docs/`. The lines that name `view.test.ts` for a rule whose cases now stand in `view-line.test.ts`, `view-decisions.test.ts`, `view-words.test.ts`, `view-approval-line.test.ts`, `view-inspection.test.ts` or `view-facts.test.ts` name a file that still stands but no longer holds those cases. Row 7 of `frame/plan.md` *Phases* writes every such line at phase 7, as *Scope* item 8 of `frame/design.md` states.
