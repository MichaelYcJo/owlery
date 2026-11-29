# Closing memo: 1795946109-a-base-merge-keeps-the-inspection

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the whole suite, the typecheck over the repository and the broad gate at the phase's head | the orchestrator, at the broad gate |
| Phase 1: the built-app files that read the inspection's state, `approval-line.test.ts`, `daemon-restart.test.ts`, `decisions-and-questions.test.ts`, `inspection-sheet-view.test.ts`, `role-bundle.test.ts` and `screenshots.test.ts`, which run under `test:app`, a command the spawn of phase 1 withheld | the orchestrator, at the broad gate |
| Phase 1: the check's answer in CI, where `.github/workflows/owlery-inspection.yml` checks out the pull request's head merged into the base's tip: the gate arm then refuses at each move of the base after the newest gate run, as `trail/phases/phase-1.md` says. No run on GitHub read the fixed check, since the workflow clones it at `v0.2.2` | the orchestrator, at the first pull request whose workflow clones the release that carries this fix |
| Phase 2: the whole suite, the typecheck over the repository and the broad gate at the phase's head, the first run of the changed `scripts/gate.mjs` on this branch's own records among them | the orchestrator, at the broad gate |
| Phase 2: what the gate's fallback costs where a person wrote a `routing.md` or a `trail/gate.md` in another spelling than the one the template and the daemon write: the gate then decides from the nearest base, as before this work, so a merge of code after a run can run no suite where the branch's own change is documents alone | the proofer, at review |
| Fix pass 1 of round 1: the whole suite, the typecheck over the repository and the broad gate at the pass's head | the orchestrator, at the broad gate |
| Fix pass 1 of round 1: the check's answer under `Review` `straight to the PR` where a commit of the branch's own takes the work's change back at a path the base never moved. A case of `inspection-state.test.ts` holds the daemon's answer, and the merge case of `pr-check.test.ts` holds the check's guard for that path through a merge; no case runs the check on that route's history | closed: round 2 answered it, P7 and P8 lapse in both readers (`trail/rounds/round-2.md`) |

## Not done

nothing
