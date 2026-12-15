# Closing memo: 1797363384-merge-delegated-cleared-pull-request

## Not verified

| Item | Who must answer |
|---|---|
| Whether an account with no admin role on a repository can read `repos/{owner}/{repo}/rules/branches/<branch>`, which phase 1's read of H1 calls: the one account of the run is the admin of this repository (`frame/design.md` G17) | the person, in the run of `frame/questions.md` Q2 |
| What `gh pr view` prints as `startedAt` for a check run that waits for a runner: `checksOf` reads a missing value or the zero date as a run that has not begun, which is newer than every run that has; no head read had such a run listed, and the case holds the forms the code reads | the orchestrator, who reads the pull request of this work while its checks queue, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take such a run and close the row |

## Not done

The operations of `## Rule changes` of `frame/design.md` were not written into the policy documents in this phase, since `frame/plan.md` *Phases* assigns them to phase 2. The places that state the method of a merge were left for the same phase (`trail/phases/phase-1.md`).
