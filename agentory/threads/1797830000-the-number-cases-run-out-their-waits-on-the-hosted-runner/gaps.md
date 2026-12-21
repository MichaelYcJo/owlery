# Closing memo: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs (contract rule 2) | the broad run: the orchestrator's run of `node scripts/gate.mjs` |
| `apps/desktop/test/daemon-release-number.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts` on GitHub's hosted macOS runner, the symptom of #1751, which the work items' pull requests into `release/next` do not run | a later act, phase 1: the orchestrator's read of the `unit` jobs of the run of `check` on release 0.15.0's pull request #1750 at the head that holds this work item's merge, the jobs of `.github/workflows/check.yml` that run only on a pull request into `main` |

## Not done

nothing
