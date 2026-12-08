# Closing memo: 1796766772-the-daemons-decisions-on-the-reads-and-records-the-lists-carry-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: `node apps/desktop/scripts/tests-reading.mjs` names 44 built-app files for the paths the phase changed, and none of them ran. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/daemon-record.ts`, `decision-handed.ts` and `records-sent.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and phase 1's *Verified by* cell gives them to the broad gate. The phase ran the 108 other files the listing names (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, at the broad gate it runs once the build and the review rounds have ended (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. | the orchestrator, at the broad gate (contract rule 2) |
| Phase 1, `frame/design.md` `## Rule changes`: a later act, the settle, applies this promise first. The `check:` lines that add `apps/desktop/test/decision-handed.test.ts` and `apps/desktop/test/records-sent.test.ts` to `docs/product.md` *What we promise* and *Foundation*, and to `docs/architecture.md` *Code runs the order, the orchestrator judges*, each with its `.ko.md` edition, are written by the settle, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |
| Phase 2: `node apps/desktop/scripts/tests-reading.mjs` names 44 built-app files for the paths the phase changed, and none of them ran. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/daemon-reads.ts`, `daemon-diffs.ts`, `records-sent.ts` and `diff-request.ts`. Their suite is the heavy command `test:app`, and phase 2's *Verified by* cell gives them to the broad gate, as phase 1's does. The phase ran the 108 other files the listing names (`trail/phases/phase-2.md`, *Runs of the phase*). | the orchestrator, at the broad gate it runs once the build and the review rounds have ended (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 2, `frame/design.md` `## Rule changes`: a later act, the settle, applies this promise first. The `check:` lines that add `apps/desktop/test/records-sent.test.ts` to `docs/architecture.md` *State lives in three places*, and `apps/desktop/test/diff-request.test.ts` to `docs/product.md` *File explorer and editor*, each with its `.ko.md` edition, are written by the settle, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

nothing
