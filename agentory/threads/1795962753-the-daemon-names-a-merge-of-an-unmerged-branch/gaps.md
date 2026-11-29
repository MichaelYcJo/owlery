# Closing memo: the daemon names a merge of an unmerged branch

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's built-app batch, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names, since the built app is built from the daemon and the bundle. Its spawn left it to the broad gate | the orchestrator, at the broad gate |
| The test files of the first three layers that import a module phase 1 changed (`daemon.ts`, `chain.ts`, `chain-command.ts`, `worktrees.ts`, `shared/protocol.ts`) or one of the helpers `daemon-run.ts`, `chain-run.ts` and `chain-command-run.ts`, other than the five phase 1 ran: the list `grep -lE` over `apps/desktop/test/*.ts` prints for those imports | the orchestrator, at the broad gate |
| The whole suite, the typecheck and the broad gate `node scripts/gate.mjs` | the orchestrator, after the rounds settle |
| `worktrees.ts#takenWork` as built, run against this repository's two real cases of `frame/design.md` G6 (`aec7986a` against `84985880`, and `5e5a6e46` against `cad8c3c3^`). The framer's probe ran the same reading before the build, and the cases of scenarios 1 to 4 run it in temporary repositories | a measurement: the proofer of round 1, by a probe of the two commits |

## Not done

Nothing.
