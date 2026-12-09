# Closing memo: 1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the 44 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed were not run. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/daemon-chain-stage.ts`, `stage-outcome.ts` and `chain/store.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), which phase 1's *Verified by* cell gives to the broad gate. The phase ran the 136 other files the listing names (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, by the broad gate, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. | the orchestrator, by the broad gate, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 1, `frame/design.md` `## Rule changes`: the two `check:` lines that add `apps/desktop/test/stage-outcome.test.ts` are a promise that a later act applies first. The settle writes them into `docs/architecture.md` and `docs/architecture.ko.md`, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |
| Phase 2: the 44 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed were not run. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/daemon-gate.ts`, `gate-stage.ts`, `daemon-machine.ts`, `keep-awake.ts` and `machine-turns.ts`. Phase 2's *Verified by* cell gives them to the broad gate, as phase 1's does. The phase ran the 188 other files the listing names (`trail/phases/phase-2.md`, *Runs of the phase*). | the orchestrator, by the broad gate, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Phase 2, `frame/design.md` `## Rule changes`: the two `check:` lines that add `apps/desktop/test/gate-stage.test.ts` are a promise that a later act applies first. The settle writes them into `docs/architecture.md` and `docs/architecture.ko.md`, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

- **Places of phase 1 that no case pins, for #1074 under #1058.** `gh issue view 1074`, read on 2026-12-09 during phase 2, lists them under "#1058, phase 1".
  - `runStage`'s listing of its stage under the bound (`daemon-chain-stage.ts`, the call of `chain/store.ts#withNewestStage`) can be taken out with no failure over `chain-handover.test.ts`, `chain-start.test.ts` and `chain-pane.test.ts` (executed, M3 of `trail/phases/phase-1.md`). The case "keeps the newest stages of a" reads the list only after the gate's and the pull request's listing have bounded it again. By reading, the place was unpinned at the base too.
  - The role `runStage` hands as the author of the steps an answer leaves can be handed as `crafter` with no failure over the same files (executed, M10). No daemon case gives another role an answer that leaves a step (read).
  - E4 of `frame/design.md` G8, the failed stage's commit of its own landing before the stage's failure is thrown, stays a race. It was red in both runs of this phase, at the line G8 names.
  The phase adds no daemon case for them: none is a wiring fact of a case the phase moved or cut, and each was unpinned at the base.
- **Places of phase 2 that no case pins, at the base `db99bfac` and at the phase's commit `a361a454` alike, for #1074 under #1058** (executed; `trail/phases/phase-2.md`, *Unpinned places*). The orchestrator adds them to #1074, since the crafter posts nothing. The phase's scratch file `for-1074.md` holds each with its lines.
  - The gate's waiting stage and its running stage listed with no bound (mutants 4 and 12).
  - The trim of the failure of a waited gate whose second read of its head refused it (mutant 14).
  - The load timer started for a daemon given no reading of the load (M5).
  - G8's W1 and W2 survive at the phase's commit as at the base. W4 is red only at the world's `beforeAll`, at no case's line.
  The phase brings back no daemon case: no mutant that survives at the commit was killed at the base.
