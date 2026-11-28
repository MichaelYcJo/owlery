# Closing memo: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: every test file passes in the project its layer line names, under that layer's guards. The phase ran one file of each layer, and a file named `logic` whose cases start a process fails at the guard | the orchestrator, by whole run M1 |
| Phase 1: the typecheck of the whole app with `allowJs` set in `apps/desktop/tsconfig.json`. The phase typechecked the files it changed and `vitest.config.mts` with a configuration that names them | the orchestrator, at the broad gate |
| Phase 1: `pnpm --filter @owlery/desktop run test:unit` runs the three layers before the built app and no other file | the orchestrator, by whole run M1 or phase 5's `check` |
| closed Phase 1: whether the line `the inspection of work item 1 was not read: spawn git ENOENT`, which passing cases of `chain.test.ts` and `gate.test.ts` print on their error output in M1, stood before this work | the baseline printed it 0 times and M1b 3 times. It was a daemon's read of a branch after its close, in a repository the case before had removed. `4ce7d630` makes the close wait for its reads, and at `9dec9e1a` the five chain files and `gate.test.ts` printed it 0 times (`trail/phases/phase-2.md`) |
| Phase 1: the reporter's step summary and warning annotations on GitHub's runner | the pull request's first `check` run, read by the orchestrator (*Q3*) |
| Phase 2: each of the five chain files at or under 60 s in a whole run. Alone at `9dec9e1a` they took 57.6, 37.7, 33.7, 38.2 and 42.8 s, and `chain.test.ts` is 2.4 s under the budget | the orchestrator, by whole run M2 |
| Phase 2: the typecheck of the whole app. The phase typechecked the files it changed with a configuration that names them | the orchestrator, at the broad gate |

## Not done

The phase left the last bullet of `docs/architecture.md` *Measure before building* and its Korean twin as they stand. Since phase 1 they are false where they say the configuration tells a built-app file by its import of `buildApp`, and phase 6 (*Scope* item 14) moves the bullet to `docs/testing.md`. The phase also left the head comment of `.github/workflows/check.yml`, which phase 5 rewrites with the four jobs.

Phase 2 moved the cases of `chain-pull-request.test.ts` to the stage worlds `cleared` and `gated`, and left `chain-inspection.test.ts` and the three cases of `chain-gate.test.ts` on the built world, each still running round 1 before its stage (`trail/phases/phase-2.md` *Q5*). Each of those two files took under 40 s alone, within the 60 s budget. A case moved to a stage world rewrites its list of stages and the number of each session it names, since the inspector becomes the case's first session, and it saves about 0.5 s, the time the build of the world `gated` took past the built one's. The phase spent its rewrites where a file stood nearest its budget. `frame/design.md` *Scope* item 7 asks for every case, so the orchestrator decides whether a later phase or a follow-up moves them.

Phase 2 left two cases of `chain-pull-request.test.ts` as six runs of the stage from the cleared world: the answers of `gh` the stage does not read, and the lists it does not take. Their readers stand inside the stage, between the push and the next call of `gh`, and a call of them would still start the stand-in for `gh`, a shell script, so it would save only the stage's reads of git. `frame/design.md` *The chain's and the daemon's files* asks for a call for each such input.

The launcher removes the folder of the run's git configuration when vitest exits, and keeps waiting for vitest at an interrupt from the terminal. A launcher killed by another signal leaves the folder under the system's temporary folder. The phase did not handle that case, because a signal sent to the launcher alone does not reach vitest, and the launcher would then remove a folder a running vitest still reads.
