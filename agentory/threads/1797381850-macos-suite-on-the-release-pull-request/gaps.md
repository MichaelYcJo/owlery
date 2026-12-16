# Closing memo: 1797381850-macos-suite-on-the-release-pull-request

## Not verified

| Item | Who must answer |
|---|---|
| closed Rows A1 and A2 of `frame/design.md` on GitHub's runner: the run's jobs and the result of `check` on a draft into the release branch and on a draft into `main`, which the orchestrator applies first before the inspection | The orchestrator read both on 2026-12-16 at `8ac397650` (executed). Into `release/v0.9.0` (#1339, run 49692073086): `changes` and `check` succeeded on Ubuntu, and `unit`, `app` and `slowdowns` concluded `skipped` with no runner, so no macOS job was asked for (A1). Into `main` (#1340, run 49692072911): `changes` dealt the shards, `unit (1)`, `unit (2)`, `unit (3)` and `app` ran on hosted runners and succeeded, `slowdowns` ran after them, and `check` succeeded with "The change runs the suite into main, and every shard of unit and the job app succeeded." (A2). The draft into `main` was closed unmerged. |
| closed Row A5: a pull request into the release branch opened before this work merged runs no macOS job at its first event after the merge | answered by run 49698231826 of `check` on pull request #1337, opened at 01:00 UTC on 2026-12-16 before this work merged at 02:03 UTC: its first event after the merge, at 02:04 UTC, ran `changes` and `check` and skipped the macOS jobs `unit` and `app` |
| closed Row A6: the paragraph that opens "A job that fails in the hosted run of the release's pull request into `main` holds the release" | a measurement no record asks for: the paragraph stands in `docs/testing.md` *`check` on GitHub*, which review read, and the release's pull request into `main` applies it whether or not a row waits; no open issue, failed run or design rests on that first application, which would decide nothing the rule does not already say |
| closed The 516 test files that read `scripts/suite-reads.mjs`, which is the whole suite | answered by the broad gate's passing run at `8ac397650` in `trail/gate.md`, which ran the typecheck and every test file, and by the jobs of `check` on pull request #1339, which passed before its merge |

## Not done

`agentic mutate`: the phase adds no code unit, and each case was shown red by a break of the workflow instead (`trail/phases/phase-1.md` *Seen red*).
