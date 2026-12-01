# Closing memo: 1796129242-flaky-cases-under-load

## Not verified

| Item | Who must answer |
|---|---|
| The suites over phase 1's change: `pnpm --filter @owlery/desktop run test:app`, which owns `apps/desktop/test/daemon-restart.test.ts`, and the broad gate (`node scripts/gate.mjs`), which runs the whole suite and the typecheck. Phase 1 ran the changed file alone and the size case, under the commands `trail/phases/phase-1.md` names (contract rule 2). | the orchestrator, at the broad gate after the review rounds settle |
| The suites over phase 2's change: `pnpm --filter @owlery/desktop run test:unit`, which owns `apps/desktop/test/worktree-setup.test.ts` and `apps/desktop/test/file-sizes.test.ts`, and the broad gate. Phase 2 ran both files alone under the launcher, as `trail/phases/phase-2.md` names (contract rule 2). | the orchestrator, at the broad gate after the review rounds settle |

## Not done

- **The cases of #448 in `daemon-word-questions.test.ts` and `theme-controls.test.ts` take no bound of their own.** *Scope* item 5 gives each a bound set from what it waits for. Neither failure in #448 reached a bound the case held, so a bound would change nothing that failed. `trail/phases/phase-2.md` *Scope item 5, file by file* gives the grounds and the probe of the second case. Whether each case's cause is to be found in this work item or in an issue of its own is the orchestrator's to send to the framer.
