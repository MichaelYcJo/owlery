# Closing memo: a pass's record commit takes the screenshots it took again

## Scope confirmation

The change adds the work item's `screenshots/` folder to what `stage-commit.ts#commitRecords` takes where a stage gives `corrected`, with a case for each of the three passes, and no phase or design choice stands in it.

## Not verified

| Item | Who must answer |
|---|---|
| The pull request body of a real work item links the shot a pass took again (the issue's second done-when, which needs a real screenshot run of a pass in a real chain) | the orchestrator, at `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| The broad gate, the repository-wide lint and the file-size check | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |

## Not done

No frame was drawn (`Planning: none`), so no phase record, no `frame/plan.md` Status cell and no version move were written; the work item names no operational impact.
