# Closing memo: a new worktree's install leaves Electron unable to start (#619)

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the 314 of the 318 files that `node apps/desktop/scripts/tests-reading.mjs package.json apps/desktop/package.json` prints which this phase did not run. That list is the suite whole | The orchestrator, at the broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 1, S1: an install whose download goes over the network. The runs of this phase installed from the machine's download cache, so they show the `postinstall`'s wiring and not the time or the failure modes of a real download, such as the 10-minute timeout `check.yml`'s install steps take from #977 | The orchestrator, from the install step of the pull request's `check` run, which downloads on a hosted runner, read with `gh run view` (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 2: the files of the suite that the 128 `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths do not hold, and `test/diff-view.test.ts`'s case "reads its source again when the branch's head moves and at a press of Refresh, and keeps the person's scroll", which failed in the 128-file run (`expected 5517.5 to be 5493.5`) and passed alone, 7 cases. That file failed in one run of two | The orchestrator, at the broad gate, which reads the file's record as a file that failed in one run of two (`docs/testing.md` *The runs of a work item*) |
| Phase 2, S6: `suite-environment.test.ts`'s cases "is what this run's git reads" and "is what this run's stand-ins link to" with `path.txt` aside. They read the environment the launcher gives vitest, and the run with `path.txt` aside started vitest directly, so they fail there with `path.txt` in place too. The launcher-start cases of both files passed with `path.txt` aside | The orchestrator, who may run the broad gate on a checkout whose Electron holds no `path.txt` and under `ELECTRON_OVERRIDE_DIST_PATH`; no run through the launcher itself can start there, since the launcher refuses |

## Not done

- **A case that pins the check before the machine's turn (phase 2).** The three launcher cases of `installed-electron.test.ts` run with no turn, so a check moved after the turn and the temporary folder would pass them. A case would need a port that the turn's holder listens on, as `suite-turn.test.ts` makes. The order is the frame's H1 ("before it takes the machine's turn") and the real runs of S4 to S7 show no turn waited, but no case holds it. Left because the check's place is the first act of `main()` and the three sentences are what a reader of H1 acts on.
- **The module was written before its cases (phase 2).** The module `installed-electron.mjs` stood before `installed-electron.test.ts`, against test-first. The cases were shown red by `agentic mutate` afterwards, as `trail/phases/phase-2.md` states.
