# Closing memo: 1797416745-test-probe-for-72-s-real-path-run-a-case

## Not verified

| Item | Who must answer |
|---|---|
| That `check` fails on the work item's pull request into `release/v0.9.0` on GitHub's runner, at the step `the documents' leg` of the job `changes`, with the line that names `GITHUB_ACTIONS` and its value. The build reached no host but the loopback, so it read the workflow (`read`) and ran the leg with `GITHUB_ACTIONS=true` on its own machine (`executed`, exit 1). | the person, who reads `check` on the pull request in #72's run (`frame/plan.md` *Phases* row 1, *Verified by*) |
| The suite and the repository-wide lint over the whole tree, and that the owner's Mac runs them without `GITHUB_ACTIONS` defined (`frame/design.md` *Grounding* G4), so the probe case and the documents' leg pass there | the broad gate, which Owlery runs |

## Not done

- The build does not change the other test files that run `scripts/gate.mjs` with their run's own environment, `apps/desktop/test/repository-gate.test.ts` among them. Under `GITHUB_ACTIONS` they would meet the leg's refusal. No runner runs the suite on a pull request into a release branch (`frame/design.md` *Grounding* G1). The refusal is a probe that the fix pass of #72's run takes out.
