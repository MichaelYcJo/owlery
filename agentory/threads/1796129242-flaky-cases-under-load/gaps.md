# Closing memo: 1796129242-flaky-cases-under-load

## Not verified

| Item | Who must answer |
|---|---|
| closed The suites over phase 1's change: `pnpm --filter @owlery/desktop run test:app`, which owns `apps/desktop/test/daemon-restart.test.ts`, and the broad gate (`node scripts/gate.mjs`), which runs the whole suite and the typecheck. Phase 1 ran the changed file alone and the size case, under the commands `trail/phases/phase-1.md` names (contract rule 2). | run by the orchestrator's broad run at `593d7169` against `origin/release/v0.3.2` at `5e71528b`, which passed, recorded in `trail/gate.md`; the broad gate runs `test:unit` and `test:app` among the whole suite; executed |
| closed The suites over phase 2's change: `pnpm --filter @owlery/desktop run test:unit`, which owns `apps/desktop/test/worktree-setup.test.ts` and `apps/desktop/test/file-sizes.test.ts`, and the broad gate. Phase 2 ran both files alone under the launcher, as `trail/phases/phase-2.md` names (contract rule 2). | run by the orchestrator's broad run at `593d7169` against `origin/release/v0.3.2` at `5e71528b`, which passed, recorded in `trail/gate.md`; the broad gate runs `test:unit` and `test:app` among the whole suite; executed |

## Not done

- **The cases of #448 in `daemon-word-questions.test.ts` and `theme-controls.test.ts` take no bound of their own, and their causes are not found here.** Neither failure in #448 reached a bound the case held, so a bound would change nothing that failed (`trail/phases/phase-2.md` *Scope item 5, file by file*). The orchestrator moved each to an issue of its own on 2026-12-02, #627 for the question case and #626 for the theme-controls case with the probe's candidate cause, both in *hardening* (`frame/plan.md` *Judgments of the run*, `b1c22905`), and the frame folded it (`85fd5f57`): `pr.md` carries `Part of #448`.
