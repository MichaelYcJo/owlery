# Closing memo: a new work item waits for its setup, though a ready worktree could be taken (#135)

## Not verified

| Item | Who must answer |
|---|---|
| The suite of `apps/desktop`, its typecheck and the repository's documents' leg over the whole tree, as the broad gate runs them | the orchestrator, in the broad gate after the review rounds |
| Phase 4, the row *Older builds* of `frame/design.md`: that a daemon of an earlier build leaves a ready worktree a later build made where it stands, locked. Phase 4's run reached the window's half through a stand-in of an earlier daemon, and ran the two git commands `README.md` gives on a worktree locked by hand. No daemon of an earlier build ran beside a ready worktree (`trail/phases/phase-4.md`). | the orchestrator, who takes the run or reads the earlier build's start for it, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |

## Not done

The screenshot run was not taken in phase 1. The phase changes `apps/desktop/src/renderer/view/machine.ts` and `apps/desktop/src/shared/protocol-machine.ts`, which the `screenshots` entry of `Check inputs` selects, but it adds only the Machine dialog's words for an ask at `ready`, and no scene of `apps/desktop/test/screenshots-app.ts` asks at `ready` (it asks at `review` and `outside`). Phase 4's *Verified by* cell runs the screenshots for the views the phase changes, the Machine dialog's place `ready` among them.

The screenshot run was not taken in phase 2 either. The phase changes `apps/desktop/src/shared/protocol.ts`, `protocol-repository.ts`, `machine.ts` and `protocol-machine.ts`, which the `screenshots` entry of `Check inputs` selects. In those files it adds the repository's `readyWorktree` and the switch `keepReady`, and changes comments. No view reads either until phase 4, whose *Verified by* cell runs the screenshots for the settings dialog it changes.

The screenshot run was not taken in phase 3 either. The phase changes `apps/desktop/src/shared/protocol-work-item.ts` and `protocol.ts`, which the `screenshots` entry of `Check inputs` selects. In those files it adds the setup's `takenReady` and changes comments, and no view reads `takenReady` until phase 4, whose *Verified by* cell runs the screenshots for the view fact that reads it.

Phase 4 committed the shots of Night watch alone. The parts it changes, the settings' row, the Machine dialog's row of a ready setup and the preview's setup sentence, stand in forms every theme shares, and `docs/design.md` *A pull request that changes the window carries its screenshots* asks for another theme's shot only where that theme draws the changed part differently. A run with Register, which takes Night watch first as every run does, failed at the case's bound of 300 s after 278 of its 280 files, with Night watch alone at 151 s (`trail/phases/phase-4.md`). So no run of Desk was taken, and the Register shots of that failed run were opened and not committed.

Phase 4 took no slowed run of `apps/desktop/test/screenshots.test.ts`, whose views it changed. `docs/testing.md` *The runs of a work item* has a phase run each changed file of the layer `app` slowed once. That case ran 151 s at full speed in this phase, and 230 s slowed alone on 2026-12-07 with fewer views, against its bound of 300 s, so a slowed run would measure the bound and not the views.

The Machine dialog titles a ready worktree's setup by the last part of its folder, `.owlery-ready-` and a suffix, as it titles every heavy command no work item runs, and `docs/design.md` *Components and their states* states that title. Phase 4 left it. A title of the repository's name would read better to a person, but it changes that row of `docs/design.md` and what `apps/desktop/src/renderer/view/machine.ts#heavyQueue` reads, which no row of the frame asks for. The orchestrator decides whether it takes an issue.
