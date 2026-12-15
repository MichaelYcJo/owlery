# Closing memo: 1797363384-merge-delegated-cleared-pull-request

## Not verified

| Item | Who must answer |
|---|---|
| Whether an account with no admin role on a repository can read `repos/{owner}/{repo}/rules/branches/<branch>`, which phase 1's read of H1 calls: the one account of the run is the admin of this repository (`frame/design.md` G17) | the person, in the run of `frame/questions.md` Q2 |
| That a daemon of this build merges a delegated, cleared pull request on GitHub: with `--squash` into a release branch whose rules allow a squash alone (A1), once every run of the head ended and passed (A5) and the head holds the branch's tip (A7), one pull request into a branch at a time with the work item made first first (A9), and a press of "Merge" in its turn (A10). The daemon cases of `apps/desktop/test/watch-merge.test.ts` hold each with a stand-in `gh`; a merge leaves the machine, so no party of the run takes it before the pull request opens | the person, in the run of `frame/questions.md` Q2, whose default is the first delegated release under a daemon of the release that carries this work |
| What `gh pr view` prints as `startedAt` for a check run that waits for a runner: `checksOf`, and `inspectedIn` for the check `inspection`, read a missing value or the zero date as a run that has not begun, which is newer than every run that has; no head read had such a run listed, and the cases hold the forms the code reads | the orchestrator, who reads the pull request of this work while its checks queue, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take such a run and close the row |
| That a failed run of a check of a workflow that runs for `push` and for `pull_request` on one head reads `failed` beside a later passing run for the other event, and raises its failed-check event, on GitHub: this repository's workflows run for `pull_request` alone, so the run of fix pass 1 on the real path read #1326's head, whose check suites `gh api graphql` printed with the event `pull_request` alone. The cases of `apps/desktop/test/pull-request-checks.test.ts` and `apps/desktop/test/pull-request.test.ts` hold it with a stand-in answer; the run needs a push to a repository whose workflow runs for both events, which leaves the machine | the orchestrator, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take such a run and close the row, or put the push to the person as a row of `frame/questions.md` |

## Not done

nothing
