# Closing memo: a role session runs a repository's tests that need a terminal

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `OWLERY_BACKGROUND=1 pnpm run test:app` at the phase's end, which `frame/plan.md` names in phase 1's *Verified by* cell, and with it the built-app files that start a daemon: `approval-line.test.ts`, `decisions-and-questions.test.ts`, `screenshots.test.ts`, `inspection-sheet-view.test.ts`, `machine-dialog.test.ts` and `daemon-restart.test.ts`. The spawn kept the built-app layer's whole run for the orchestrator, and the phase ran `role:refusal:crafter` and `role:refusal` alone | the orchestrator |
| Phase 1: the broad gate at the build's last commit: the whole suite, the repository's typecheck and the documents' leg. The phase ran its set file by file at `38dadef5`, and typechecked only the files it changed and what they import, with a `tsconfig.json` in its scratch folder. Of the files that start a daemon, the layer `pty`'s `accounts.test.ts` and `daemon-word.test.ts`, which name no crafter, did not run | the orchestrator |
| Phase 1: `pnpm run role:refusal:inspector` on the real CLI. The inspector's launch gains the socket grant and its prompt gains the two sentences on a socket, as the proofer's do, and the phase ran the proofer's script alone | the orchestrator |
| Phase 2: `OWLERY_BACKGROUND=1 pnpm run test:app` at the phase's end, which `frame/plan.md` names in phase 2's *Verified by* cell, since the build copies the role bundle into `dist/bundle`. The spawn kept the built-app layer's whole run for the orchestrator, and the phase ran `role-bundle.test.ts` whole and alone at `d6dc8dc6`, its built-app describes among them | the orchestrator |
| Phase 2: the broad gate at `d6dc8dc6`, the build's last commit, for what phase 2 changed. The phase ran `role-bundle.test.ts`, `claude-adapter.test.ts`, `chain-command.test.ts` and `workflow.test.ts`, and typechecked `role-bundle.test.ts` and what it imports alone (`trail/phases/phase-2.md` *The set the phase ran*) | the orchestrator |

## Not done

- **A `/bin/ps` that cannot be spawned stops the broad gate.** `heavy-runs.ts#watchMemory` calls `execFile("/bin/ps", …)` with no guard around the call, and a spawn that the system refuses throws there rather than reaching the callback, which would drop it (`trail/phases/phase-1.md` *Q1 of `frame/questions.md`, answered by the work*). A `try` around the call would keep the gate running with no memory reading. The phase did not take it, since `frame/design.md` *Scope*, *Out*, makes a cause found by Q1 an issue of its own, and the hand-back names it for the orchestrator to file.
