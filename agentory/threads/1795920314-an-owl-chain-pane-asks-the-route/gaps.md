# Closing memo: 1795920314-an-owl-chain-pane-asks-the-route

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the unit suite (`pnpm --filter @owlery/desktop run test`), the built-app suite (`pnpm --filter @owlery/desktop run test:app`) and the broad gate (`node scripts/gate.mjs`), with the typecheck of the whole project, at the phase's commit `abd187f4`. These include every test file that imports `shared/protocol.ts`, `renderer/view.ts` or `daemon/chain.ts` and that phase 1's *Verified by* cell does not name | the orchestrator, at the broad gate |

## Not done

Phase 1 leaves the refusals of `daemon.ts#createWorkItem`, at lines 3142 to 3147 of `abd187f4`, quoting "Open the pull request" as literal words. The words are those of `shared/protocol.ts#DESTINATION_LABELS`. `frame/design.md` *Scope* item 1 names `view.ts` and `chain.ts` as the readers of the constant, and #50 changes `daemon.ts` in the same release. Reading the constant there is a change to four sentences a person reads, and the framer or the orchestrator decides whether this work takes it.
