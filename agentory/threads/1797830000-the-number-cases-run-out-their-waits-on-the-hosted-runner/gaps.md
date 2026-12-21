# Closing memo: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs (contract rule 2) | the broad run: the orchestrator's run of `node scripts/gate.mjs` |
| `apps/desktop/test/daemon-release-number.test.ts` on GitHub's hosted macOS runner, the symptom of #1751, which the work items' pull requests into `release/next` do not run | the pull request checks, `.github/workflows/check.yml` |

## Not done

nothing
