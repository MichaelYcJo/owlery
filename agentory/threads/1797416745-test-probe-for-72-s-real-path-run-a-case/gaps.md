# Closing memo: 1797416745-test-probe-for-72-s-real-path-run-a-case

## Not verified

| Item | Who must answer |
|---|---|
| closed that `check` fails on the work item's pull request into `release/v0.9.0` on GitHub's runner, at the step `the documents' leg` of the job `changes`, with the line that names `GITHUB_ACTIONS` and its value | the job `changes` of `check` on the pull request at `e1da281ac67a79a20351c360119046cd59804844`, run 49780201536 as the prompt of the fix pass of batch 1 gave it: the step `the documents' leg` ran `node scripts/documents-check.mjs`, printed the line that names `GITHUB_ACTIONS` as `"true"`, and the run ended with exit code 1 |
| That `check` succeeds on the work item's pull request into `release/v0.9.0` once the head holds `74199ea874452a7900b4c12c90c7e397b78f3284`, which takes the documents' leg's refusal out. The fix pass ran the leg at the repository's top with `GITHUB_ACTIONS=true` (exit 0) and the leg's cases with the same variable (`executed`), and reached no host but the loopback. | the person, who reads `check` on the head Owlery pushes once a new inspection clears |
| The suite and the repository-wide lint over the whole tree, and that the owner's Mac runs them without `GITHUB_ACTIONS` defined (`frame/design.md` *Grounding* G4), so the probe case and the documents' leg pass there | the broad gate, which Owlery runs |

## Not done

- The build did not change the other test files that run `scripts/gate.mjs` with their run's own environment, `apps/desktop/test/repository-gate.test.ts` among them. At `74199ea874452a7900b4c12c90c7e397b78f3284` the leg holds no refusal, so they meet none under `GITHUB_ACTIONS`, and no change of them is owed.
- The fix pass of batch 1 keeps the probe case of `apps/desktop/test/github-runner-probe.test.ts`, which `frame/design.md` *Removes* left to it. Grounds: the issue asks for that case, the failed check of batch 1 is the documents' leg's and not the case's, and no job of `check` runs a test file on a pull request into a release branch (`frame/design.md` *Grounding* G1), so the case fails no check of this pull request. It fails the suite wherever `GITHUB_ACTIONS` is defined, the job `unit` on a pull request into `main` among them, and the issue has the pull request closed without merging.
