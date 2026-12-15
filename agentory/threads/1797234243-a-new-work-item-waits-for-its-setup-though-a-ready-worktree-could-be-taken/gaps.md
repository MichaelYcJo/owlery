# Closing memo: a new work item waits for its setup, though a ready worktree could be taken (#135)

## Not verified

| Item | Who must answer |
|---|---|
| The suite of `apps/desktop`, its typecheck and the repository's documents' leg over the whole tree, as the broad gate runs them | the orchestrator, in the broad gate after the review rounds |

## Not done

The screenshot run was not taken in phase 1. The phase changes `apps/desktop/src/renderer/view/machine.ts` and `apps/desktop/src/shared/protocol-machine.ts`, which the `screenshots` entry of `Check inputs` selects, but it adds only the Machine dialog's words for an ask at `ready`, and no scene of `apps/desktop/test/screenshots-app.ts` asks at `ready` (it asks at `review` and `outside`). Phase 4's *Verified by* cell runs the screenshots for the views the phase changes, the Machine dialog's place `ready` among them.

The screenshot run was not taken in phase 2 either. The phase changes `apps/desktop/src/shared/protocol.ts`, `protocol-repository.ts`, `machine.ts` and `protocol-machine.ts`, which the `screenshots` entry of `Check inputs` selects. In those files it adds the repository's `readyWorktree` and the switch `keepReady`, and changes comments. No view reads either until phase 4, whose *Verified by* cell runs the screenshots for the settings dialog it changes.

The screenshot run was not taken in phase 3 either. The phase changes `apps/desktop/src/shared/protocol-work-item.ts` and `protocol.ts`, which the `screenshots` entry of `Check inputs` selects. In those files it adds the setup's `takenReady` and changes comments, and no view reads `takenReady` until phase 4, whose *Verified by* cell runs the screenshots for the view fact that reads it.
