# Closing memo: 1796100367-the-view-draws-every-screen-from-one-file

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate, `node scripts/gate.mjs`: the whole suite, the lint and the typecheck over the work item's tree | the orchestrator, once, after the review rounds settle (`skills/verify/orchestration.md` *The broad gate*) |
| The views the screenshot command draws from the view `tabs` on, at the base `48832636`. Both runs of `shots` before phase 1 stopped at `tabs` with "the window never showed the blue tab's menu" (`trail/phases/phase-1.md`), so phases 10 and 13 hold no shot of the base to compare those views with | the orchestrator, who files the failure, which stands at the base, as an issue, and where it is fixed before phase 10, has the base's shots made again from a checkout of the merge base, as `frame/plan.md` *Alternatives considered* gives for shots that are lost |

## Not done

Phases 1 and 2 moved cases out of `apps/desktop/test/view.test.ts` and wrote no `check:` line of `docs/`. The lines that name `view.test.ts` for a rule whose cases now stand in `view-line.test.ts`, `view-decisions.test.ts`, `view-words.test.ts`, `view-approval-line.test.ts`, `view-inspection.test.ts` or `view-facts.test.ts` name a file that still stands but no longer holds those cases. Row 7 of `frame/plan.md` *Phases* writes every such line at phase 7, as *Scope* item 8 of `frame/design.md` states.

Phase 2's builder did not read the file `agentic range ... --from a3ff9090` wrote to its last line. The file held 7,715 lines and 629,188 bytes, more than the builder's context held, since the command widened the one changed line of `apps/desktop/src/renderer/index.html` to the whole page and printed each moved unit on both sides. The builder read the records' part of it whole, and in place of the rest read each line of the code's diff `a3ff9090..3754edf1` that does not stand verbatim on its other side, `export ` aside: 221 lines of imports, head comments and citations. Each moved unit was compared with its base by a script, as `trail/phases/phase-2.md` says. What stands unread by the builder is the body of each moved unit and the unchanged lines of the page around its one changed line.
