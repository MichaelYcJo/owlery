# Closing memo: 1797381850-macos-suite-on-the-release-pull-request

## Not verified

| Item | Who must answer |
|---|---|
| closed Rows A1 and A2 of `frame/design.md` on GitHub's runner: the run's jobs and the result of `check` on a draft into the release branch and on a draft into `main`, which the orchestrator applies first before the inspection | The orchestrator read both on 2026-12-16 at `8ac397650` (executed). Into `release/v0.9.0` (#1339, run 49692073086): `changes` and `check` succeeded on Ubuntu, and `unit`, `app` and `slowdowns` concluded `skipped` with no runner, so no macOS job was asked for (A1). Into `main` (#1340, run 49692072911): `changes` dealt the shards, `unit (1)`, `unit (2)`, `unit (3)` and `app` ran on hosted runners and succeeded, `slowdowns` ran after them, and `check` succeeded with "The change runs the suite into main, and every shard of unit and the job app succeeded." (A2). The draft into `main` was closed unmerged. |
| Row A5: a pull request into the release branch opened before this work merged runs no macOS job at its first event after the merge | The orchestrator, at the first event of another pull request into the release branch after this work merges, a later act |
| Row A6: the paragraph that opens "A job that fails in the hosted run of the release's pull request into `main` holds the release" | The release's pull request after this work merges, which the orchestrator takes; before the merge, the round reads the rule in the tree |
| The 516 test files that read `scripts/suite-reads.mjs`, which is the whole suite | The orchestrator's broad gate (contract rule 2) |

## Not done

`agentic mutate`: the phase adds no code unit, and each case was shown red by a break of the workflow instead (`trail/phases/phase-1.md` *Seen red*).
