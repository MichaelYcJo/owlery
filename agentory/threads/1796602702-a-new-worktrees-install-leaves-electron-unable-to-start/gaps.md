# Closing memo: a new worktree's install leaves Electron unable to start (#619)

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the 314 of the 318 files that `node apps/desktop/scripts/tests-reading.mjs package.json apps/desktop/package.json` prints which this phase did not run. That list is the suite whole | The orchestrator, at the broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| Phase 1, S1: an install whose download goes over the network. The runs of this phase installed from the machine's download cache, so they show the `postinstall`'s wiring and not the time or the failure modes of a real download, such as the 10-minute timeout `check.yml`'s install steps take from #977 | The orchestrator, from the install step of the pull request's `check` run, which downloads on a hosted runner, read with `gh run view` (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |

## Not done

Nothing.
