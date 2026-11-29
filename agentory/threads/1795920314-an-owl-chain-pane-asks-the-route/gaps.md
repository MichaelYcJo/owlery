# Closing memo: 1795920314-an-owl-chain-pane-asks-the-route

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the unit suite (`pnpm --filter @owlery/desktop run test`), the built-app suite (`pnpm --filter @owlery/desktop run test:app`) and the broad gate (`node scripts/gate.mjs`), with the typecheck of the whole project, at the phase's commit `abd187f4`. These include every test file that imports `shared/protocol.ts`, `renderer/view.ts` or `daemon/chain.ts` and that phase 1's *Verified by* cell does not name | the orchestrator, at the broad gate |
| Phase 2: the unit suite, the built-app suite and the broad gate at `54e10534`, with the typecheck of the whole project. These include every test file that imports `daemon.ts`, `chain-command.ts`, `turn-socket.ts`, `repositories.ts`, `hooks.ts`, `pane-chain.ts`, `chain.ts` or `inspection-state.ts` and that neither phase 2's *Verified by* cell nor `trail/phases/phase-2.md` item 11 names | the orchestrator, at the broad gate |
| Phase 2: `main.ts` passes `Daemon#routeAsked` and `#routeKept` to `TurnServer.listen`, which no case runs, since no case starts `main.ts`. Only a pane of the built app that runs `route` on a daemon `main.ts` started reaches it | the orchestrator, in the built app, with `frame/questions.md` Q3 |
| Phase 3: the unit suite, the built-app suite and the broad gate at `a22df1c2`, with the typecheck of the whole project. These include `role-bundle.test.ts`, whose two cases of the built app's stop failed twice at `a22df1c2` on a process left after `app.stop()` (`trail/phases/phase-3.md` item 8), and which passed whole at `2a78f7b8` | the orchestrator, at the broad gate |

## Not done

Phase 2 took the four refusals of `daemon.ts#mergeBase` that phase 1 left quoting "Open the pull request" by hand, as `frame/plan.md` *Judgments of the run* row 2 asks (`trail/phases/phase-2.md` item 8).

Phase 3 leaves the docstring of `view.ts#routeFields` quoting "Open the pull request" and "Stop at the branch" in prose, at lines 3564, 3565 and 3571 of `a22df1c2`. It describes what the form offers, no case and no search reads it, and #222 changes `view.ts`, so the merge that brings #222 here is the place to reword it if the orchestrator wants it gone.
