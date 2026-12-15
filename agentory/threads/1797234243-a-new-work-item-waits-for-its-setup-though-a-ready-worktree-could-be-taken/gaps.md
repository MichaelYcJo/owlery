# Closing memo: a new work item waits for its setup, though a ready worktree could be taken (#135)

## Not verified

| Item | Who must answer |
|---|---|
| Phase 2 applies this promise first, since its keeper is the first caller of the ready setup in the daemon: the rows *Low priority* and *A setup that does not end* of `frame/design.md` through the daemon the app bundles into `dist/`. Phase 1's run on the real path started the daemon in the test's own process (`apps/desktop/test/daemon-run.ts#daemon`), with its turn socket wired as `apps/desktop/src/daemon/main.ts` wires it, because no code of phase 1 starts a ready setup in the built app. | phase 2's crafter, in phase 2's run on the real path through the built daemon |
| The suite of `apps/desktop`, its typecheck and the repository's documents' leg over the whole tree, as the broad gate runs them | the orchestrator, in the broad gate after the review rounds |

## Not done

The screenshot run was not taken in phase 1. The phase changes `apps/desktop/src/renderer/view/machine.ts` and `apps/desktop/src/shared/protocol-machine.ts`, which the `screenshots` entry of `Check inputs` selects, but it adds only the Machine dialog's words for an ask at `ready`, and no scene of `apps/desktop/test/screenshots-app.ts` asks at `ready` (it asks at `review` and `outside`). Phase 4's *Verified by* cell runs the screenshots for the views the phase changes, the Machine dialog's place `ready` among them.
