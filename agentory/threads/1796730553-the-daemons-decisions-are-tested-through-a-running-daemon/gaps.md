# Closing memo: 1796730553-the-daemons-decisions-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1: the 44 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed were not run. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/route-change.ts`, `daemon-route.ts` and `repositories.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and the spawn asked for the listed files without the broad listing. The phase ran the 111 other files the listing names (`trail/phases/phase-1.md`, *Runs of the phase*). | `agentic gate --base origin/release/v0.6.0 --record` at `80dab3b0` against `174d592f` by the orchestrator, its first run, which runs every test file: `BROAD GATE PASSED`, suite exit 0 (`trail/gate.md`), the 44 built-app files among them |
| closed Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. | `agentic gate --base origin/release/v0.6.0 --record` at `80dab3b0` against `174d592f` by the orchestrator, its first run, which runs every test file: `BROAD GATE PASSED`, suite exit 0 (`trail/gate.md`) |
| Phase 1, `frame/design.md` `## Rule changes`: the six `check:` lines that add `apps/desktop/test/route-change.test.ts` are a promise that a later act applies first: the settle writes them into `docs/architecture.md`, `docs/iadd.md` and `docs/product.md` with their `.ko.md` editions, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

- **The launcher's slots for a run whose words hold an option with no `=`.** A run of one `logic` file given `--bail 1` waited about three minutes for the machine at each mutant, because `apps/desktop/scripts/suite-turn.mjs#slotsAsked` reads such words as unread and counts every file (`trail/phases/phase-1.md`, *The launcher read `--bail 1` as a run of every file*). The script is outside this work item's scope, so the phase ran its mutants with `--bail=1` and changed nothing of it. An issue is the orchestrator's to file.
