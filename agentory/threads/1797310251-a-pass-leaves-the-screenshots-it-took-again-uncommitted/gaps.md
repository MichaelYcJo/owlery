# Closing memo: a pass's record commit takes the screenshots it took again

## Scope confirmation

The change adds the work item's `screenshots/` folder to what `stage-commit.ts#commitRecords` takes where a stage gives `corrected`, with a case for each of the three passes. The session drew the frame after the build (`frame/design.md`, `frame/plan.md` with one phase), which states what the build holds.

## Not verified

| Item | Who must answer |
|---|---|
| closed The pull request body of a real work item links the shot a pass took again (the issue's second done-when, which needs a real screenshot run of a pass in a real chain) | the orchestrator, at `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*. Answered on 2026-12-15 by reading, with no run of a real chain: the body's link of a shot was not what failed, since `apps/desktop/test/shot-links.test.ts` holds that the body links each file of `screenshots/` at the head commit and refuses a file taken again after its link was written, and `shot-links-stage.test.ts` holds the pull request stage's body doing so; what failed was the shot's commit, which the three pass cases now hold. A shot a pass commits is at the head, so the body the stage writes after it links that shot. |
| The broad gate, the repository-wide lint and the file-size check | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |

## Not done

No phase record was written: the frame was drawn after the build, and its one phase carries the build's commits in its Status cell. No version move was written, and `frame/plan.md` *Operational impact* names none.
