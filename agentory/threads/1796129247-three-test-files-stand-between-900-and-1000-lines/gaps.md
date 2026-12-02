# Closing memo: three test files that no split of #532 touched stand between 900 and 1,000 lines (#572)

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1, the second promise (S7): in a whole run, neither `apps/desktop/test/chain-judgments.test.ts` nor `apps/desktop/test/chain-judgments-route.test.ts` stands past the `pty` layer's budget. Phase 1 read each file's time alone, under load (`trail/phases/phase-1.md`), and a time alone meets no budget (`docs/testing.md` *The budget*) | executed `agentic gate --base origin/release/v0.3.2 --record` at `6ebd3a8d` against `5caba7c8`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`); its layer report names `chain-pull-request.test.ts` (92.7 s) and `chain-start.test.ts` (71.3 s) past the `pty` budget of 60 s, the two files Q1 leaves to #630, and neither judgments file: `chain-judgments.test.ts` took 59.3 s and `chain-judgments-route.test.ts` 18.7 s — the orchestrator |
| closed Phase 1: the whole suite, the repository-wide checks and the typecheck of the broad gate over the tree after phase 1. The phase ran the typecheck once and the files its *Verified by* cell names | executed `agentic gate --base origin/release/v0.3.2 --record` at `6ebd3a8d` against `5caba7c8`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed Phase 2: `pnpm --filter @owlery/desktop run screenshots`, the heavy command the *Verified by* cell owes. It exits 1, twice, with "the window never showed the blue tab's menu" at line 358 of `apps/desktop/test/screenshots.test.ts`, and fails the same way at the phase's base `0890878b`. The phase changed only import lines of `apps/desktop/test/screenshots-app.ts`, and committed no shot | read: the run stops at the same step at the base `0890878b` and at the head, which is open issue #560 and no part of this work; the work commits no shot, and its one change under the paths the `screenshots` entry of `Check inputs` selects is an import line of `apps/desktop/test/screenshots-app.ts`, held by the broad gate's typecheck, executed `agentic gate --base origin/release/v0.3.2 --record` at `6ebd3a8d` against `5caba7c8`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed Phase 2: the whole suite, the repository-wide checks and the typecheck of the broad gate over the tree after phase 2. The phase ran the typecheck once, the files the listing names for the three modules, and the case-name listing of the whole suite | executed `agentic gate --base origin/release/v0.3.2 --record` at `6ebd3a8d` against `5caba7c8`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |

## Not done

nothing
