# Closing memo: 1796737157-the-daemons-decisions-on-a-work-items-creation-and-its-repository-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `node apps/desktop/scripts/tests-reading.mjs` names 44 built-app files for the paths the phase changed, and none of them ran. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/creation-checks.ts` and `daemon-creation.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and phase 1's *Verified by* cell gives their run to the orchestrator's broad gate. The phase ran the 107 other listed files (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, at the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1: the whole suite and the typecheck across the repository at the work item's head. | the orchestrator, at the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 2: `node apps/desktop/scripts/tests-reading.mjs` names 44 built-app files for the paths the phase changed, and none of them ran. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/repository-settings.ts`, `merge-into-base.ts` and `daemon-repositories.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and phase 2's *Verified by* cell gives their run to the orchestrator's broad gate, as phase 1's does. The phase ran the 108 other listed files (`trail/phases/phase-2.md`, *Runs of the phase*). | the orchestrator, at the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1, `frame/design.md` `## Rule changes`: the `check:` lines that add `apps/desktop/test/creation-checks.test.ts` are a promise that a later act applies first. The settle writes them into `docs/product.md` and its `.ko.md` edition, and no run of this phase reaches them. Phase 2's operations that add `apps/desktop/test/repository-settings.test.ts` and `apps/desktop/test/merge-into-base.test.ts` to `docs/product.md`, `docs/architecture.md` and `docs/iadd.md`, with their `.ko.md` editions, are the same promise, which no run of phase 2 reaches either. | the settle after the release that carries this work item, by the settling session |

## Not done

nothing
