# Closing memo: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: every test file passes in the project its layer line names, under that layer's guards. The phase ran one file of each layer, and a file named `logic` whose cases start a process fails at the guard | the orchestrator, by whole run M1 |
| Phase 1: the typecheck of the whole app with `allowJs` set in `apps/desktop/tsconfig.json`. The phase typechecked the files it changed and `vitest.config.mts` with a configuration that names them | the orchestrator, at the broad gate |
| Phase 1: `pnpm --filter @owlery/desktop run test:unit` runs the three layers before the built app and no other file | the orchestrator, by whole run M1 or phase 5's `check` |
| closed Phase 1: whether the line `the inspection of work item 1 was not read: spawn git ENOENT`, which passing cases of `chain.test.ts` and `gate.test.ts` print on their error output in M1, stood before this work | the baseline printed it 0 times and M1b 3 times. It was a daemon's read of a branch after its close, in a repository the case before had removed. `4ce7d630` makes the close wait for its reads, and at `9dec9e1a` the five chain files and `gate.test.ts` printed it 0 times (`trail/phases/phase-2.md`) |
| Phase 1: the reporter's step summary and warning annotations on GitHub's runner | the pull request's first `check` run, read by the orchestrator (*Q3*) |
| Phase 2: each of the five chain files at or under 60 s in a whole run. Alone at `ddd27b05` they took 58.3, 37.8, 34.2, 33.9 and 41.1 s, and `chain.test.ts` is 1.7 s under the budget | the orchestrator, by whole run M2 |
| Phase 2: the typecheck of the whole app. The phase typechecked the files it changed with a configuration that names them | the orchestrator, at the broad gate |
| Phase 3: each of the four daemon files at or under 60 s in a whole run. Alone at `0b4dfee3` they took 44.2, 47.6, 52.9 and 56.8 s, and `daemon-word.test.ts` is 3.2 s under the budget | the orchestrator, by whole run M2 |
| Phase 3: the typecheck of the whole app. The phase typechecked the five files it changed with a configuration that names them | the orchestrator, at the broad gate |
| Phase 4: `pr-check.test.ts` and `chain-command.test.ts` at or under the budget in a whole run. Alone at `67599736` they took 36.1 to 36.9 s and 26.1 to 26.6 s | the orchestrator, by whole run M2 |
| Phase 4: the typecheck of the whole app. The phase typechecked the four TypeScript files it changed with a configuration that names them | the orchestrator, at the broad gate |
| Phase 4: the kept answers of `chain_check.py#git` under the runner's Python 3.12 and its git. The parity probe and the cases ran here under Xcode's Python 3.9, which the suite's `PATH` gives first (`trail/phases/phase-4.md` *Where the time of the two files went*) | the pull request's first `check` run, which runs `pr-check.test.ts` under the Python 3.12 that `check.yml` sets up, read by the orchestrator |
| Phase 3: why the nine files' run at `0b4dfee3` left the folder of `daemon-work-items.test.ts` *work items* "lists after a restart the work items made before it, …" half removed, though the case passed. No run alone left one (`trail/phases/phase-3.md` *The peak of open ptys*) | the orchestrator, at whole run M2, by `ls -ldT "$TMPDIR"owlery-*` after it |

## Not done

The phase left the last bullet of `docs/architecture.md` *Measure before building* and its Korean twin as they stand. Since phase 1 they are false where they say the configuration tells a built-app file by its import of `buildApp`, and phase 6 (*Scope* item 14) moves the bullet to `docs/testing.md`. The phase also left the head comment of `.github/workflows/check.yml`, which phase 5 rewrites with the four jobs.

Phase 3 left `withWorkItems`, the groups' `withWorkItem` and their own `repository()` building their work items in each case, though `frame/design.md` *Scope* item 8 says a case that needs a work item takes a copy of one. `withWorkItems` makes its work items through the daemon, and its cases each name their own titles, which their branches and records carry, and several give the daemon a clock whose time the work item's creation stores. A world for each list of titles would be built as often as the cases build now. The traced run of `trail/phases/phase-3.md` *Where the time of `daemon.test.ts` went* puts every build of the file at about 9 percent of its git, and the four files stand under the budget without those builds' copies.

The launcher removes the folder of the run's git configuration when vitest exits, and keeps waiting for vitest at an interrupt from the terminal. A launcher killed by another signal leaves the folder under the system's temporary folder. The phase did not handle that case, because a signal sent to the launcher alone does not reach vitest, and the launcher would then remove a folder a running vitest still reads.
