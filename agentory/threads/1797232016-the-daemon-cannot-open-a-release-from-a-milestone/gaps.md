# Closing memo: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

## Not verified

| Item | Who must answer |
|---|---|
| `apps/desktop/test/korean-input.test.ts` > "stays in the background: no Dock icon, and no focus of the system's" fails at `e1ca77111` and at `0319eeb34` on a machine running macOS 27.3, where `lsappinfo info -only ApplicationType` prints a form the case does not read (`trail/phases/phase-1.md`). The built app's absence from the Dock is not shown by any run of this work item. | the orchestrator, who files the case's issue and reads the file in the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |

## Not done

- Phase 1 does not wire `ReleaseStore` into the daemon, and does not add the H3 messages to `apps/desktop/src/shared/protocol.ts`. `frame/plan.md` *Phases* row 2 delivers both, and a message added before its handler fails the typecheck (`trail/phases/phase-1.md`).
- Phase 1 leaves the comments that say a merge is granted "in the form or in the view" as they stand. `frame/design.md` *Scope* item 11 gives them to the phase that makes the dialog grant the merge, phase 4.
