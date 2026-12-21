# Closing memo: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs (contract rule 2) | the broad run: the orchestrator's run of `node scripts/gate.mjs` |
| `apps/desktop/test/daemon-release-number.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts` on GitHub's hosted macOS runner at this branch's head, the symptom of #1751, through a draft pull request into `main` from this branch whose `unit` jobs the orchestrator reads and runs again, as `frame/plan.md` *Phases* row 1 gives it | before the preflight: the orchestrator opens the draft, reads its `unit` jobs and closes it unmerged |
| The issue's last *Done when* item: the file passes in the `unit` jobs of release 0.15.0's pull request #1750, at the head that holds this work item's merge | a later act, phase 1: the orchestrator's read of the `unit` jobs of the run of `check` on #1750 at the head that holds this work item's merge, the jobs of `.github/workflows/check.yml` that run only on a pull request into `main` |

## Not done

nothing
