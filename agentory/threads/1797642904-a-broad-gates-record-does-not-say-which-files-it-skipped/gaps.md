# Closing memo: 1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped

## Not verified

| Item | Who must answer |
|---|---|
| Done when 1 of `frame/plan.md` *Phases* row 1: after this work item's first broad gate over the real suite, its `trail/gate.md` holds, right below the run's line, the line of the test files that run skipped whole, `apps/desktop/test/launch.test.ts` with `measure:launch` and `OWLERY_MEASURE_LAUNCH=1` among them. Phase 1 ran the gate over a stand-in suite alone (`trail/phases/phase-1.md`); contract rule 2 gives the broad gate to the orchestrator. | the orchestrator, by this work item's first broad gate, bounded at 45 minutes, as `frame/plan.md` *Phases* row 1's *Verified by* cell gives it and `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take the run and close this row |
| Done when 2 of `frame/plan.md` *Phases* row 1: the row of this memo that the broad gate answers cites the line of the skipped files as it stands, and says of a skipped file's reach only that it stayed unrun. | the orchestrator, at its close of the broad gate's row after that gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states; the inspector reads the row against `trail/gate.md` |
| The suite beyond the files phase 1 ran: every test file, under the broad gate. | the orchestrator, by the broad gate, as contract rule 2 gives it |

## Not done

The daemon's inspector reads every note above a run block by the paragraph of `apps/desktop/role-bundle/agents/inspector.md` that opens **A note above a run block of `trail/gate.md` is read against the diff.**, and `docs/aicd.md` *The inspection and its check*, in the paragraph that opens **The inspection's prompt names what no round read**, says that a note naming a file whose cases' code the diff changed is a `withheld` reason. Under the daemon's chain the line of the skipped files now stands among those notes and names files. Phase 1 changed neither text: `frame/design.md` *Scope* puts the daemon out of the work, and the two texts are outside the operations of `## Rule changes`. `trail/phases/phase-1.md` names the gap, for the orchestrator to decide.
