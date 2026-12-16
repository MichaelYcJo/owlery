# Closing memo: 1797457417-base-config-change-fails-records

## Not verified

| Item | Who must answer |
|---|---|
| The run on the real path of phase 1: that a `pull_request` run on GitHub takes the workflow file as GitHub's merge commit holds it, that `actions/checkout@v4` with the event's head commit as `ref:` and `fetch-depth: 0` prints `HEAD is now at` the pull request's head and no `Merge` commit, and that the check then runs with the base readable and prints no `The inspection check could not run`. The suites hold the written text and the check's answer at the head, and no run of GitHub's runner stands behind them (`frame/design.md` G12) | the orchestrator, by `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*: a draft pull request from a branch at this phase's commit into the release branch, its `records` job's log read, then the pull request closed and the branch deleted |
| Whether the plugin's own check, `templates/setup/hygiene.yml`, refuses a base change as this one did (`frame/design.md` G11). Nothing of this work touches it | the plugin's maintainer, through the follow-up draft the framer handed back |

## Not done

The second *Done when* item of #1373, the daemon's pull request stage merging the base before it opens or updates a pull request, is not built: `frame/design.md` *Scope* Out gives the grounds. The two items of *What the daemon could do beyond the issue* are the framer's follow-up drafts.
