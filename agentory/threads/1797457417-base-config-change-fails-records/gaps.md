# Closing memo: 1797457417-base-config-change-fails-records

## Not verified

| Item | Who must answer |
|---|---|
| closed The run on the real path of phase 1: that a `pull_request` run on GitHub takes the workflow file as GitHub's merge commit holds it, that `actions/checkout@v4` with the event's head commit as `ref:` and `fetch-depth: 0` prints `HEAD is now at` the pull request's head and no `Merge` commit, and that the check then runs with the base readable and prints no `The inspection check could not run`. The suites hold the written text and the check's answer at the head, and no run of GitHub's runner stands behind them (`frame/design.md` G12) | The orchestrator pushed `03a65f85c` (this phase's closing commit) as `owlery/probe-1373-head-checkout` and opened draft pull request #1394 into `release/v0.10.0` on 2026-12-17. The `pull_request` run 49923875322 of `owlery-inspection.yml` concluded `success`; its `records` job's log, read with `gh run view 49923875322 --log`, shows `actions/checkout@v4` given `ref: 03a65f85cf356a3a34b92e953fbd6d910c49b7f7` and printing `HEAD is now at 03a65f85 chore: close phase 1 of #1373, ...`, the head and no merge commit, and no line `The inspection check could not run`. #1394 was closed and its branch deleted. The run shows the checkout at one pull request's head, whose base had not moved since the branch was cut; a base that moves after the gate record is held by the S1 case of `pr-check-gate.test.ts`, not by this run. |
| closed Whether the plugin's own check, `templates/setup/hygiene.yml`, refuses a base change as this one did (`frame/design.md` G11). Nothing of this work touches it | Re-homed to MichaelYcJo/AgenticSeal#2013, whose *Done when* asks the plugin's maintainer to read whether `chain_check.py`'s gate arm reads a base change through HEAD under `hygiene.yml`'s checkout, filed by the orchestrator on 2026-12-17 |

## Not done

The second *Done when* item of #1373, the daemon's pull request stage merging the base before it opens or updates a pull request, is not built: `frame/design.md` *Scope* Out gives the grounds. The two items of *What the daemon could do beyond the issue* are the framer's follow-up drafts.
