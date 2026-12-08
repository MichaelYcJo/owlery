# Closing memo: 1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the 44 built-app files that `node apps/desktop/scripts/tests-reading.mjs` names for the paths `9e34d632` changed were not run. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/daemon-open-pull-request.ts` and `pull-request-press.ts`. Their suite is the heavy command `test:app` (`pnpm --filter @owlery/desktop run test:app`), and the spawn asked for the listed files without the broad listing. The phase ran the 107 other files the listing names, with `layers.test.ts` and `reach-guard.test.ts` (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, at the broad gate's first run, which runs every test file |
| Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. | the orchestrator, at the broad gate |
| Phase 1, `frame/design.md` `## Rule changes`: the first two operations, the `check:` lines that add `apps/desktop/test/pull-request-press.test.ts` in `docs/architecture.md` and `docs/architecture.ko.md`, are a promise that a later act applies first. The settle writes them, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

- **The `check:` lines of the press's rule in `docs/product.md` *The inspection* and of rule 7 in `docs/iadd.md`, with their `.ko.md` lines.** Each names `daemon-open-pull-request.test.ts`, whose case of a head with no cleared inspection this phase moved to `pull-request-press.test.ts`. Each part of both rules still has a case among the files their lines name. Whether the lines take the new file is a `## Rule changes` operation, which is the framer's to write (`trail/phases/phase-1.md`, *Departures from the frame, and a gap*).
