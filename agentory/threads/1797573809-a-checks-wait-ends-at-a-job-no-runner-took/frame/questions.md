# Questions for the planner: a wait on a pull request's checks ends at a job no runner took (#1079)

The ticket left these open, and the tree or a probe answered them:

- Whether this repository's own runs make GitHub cancel a job for want of a runner: `frame/design.md` G1.
- Why `rerun-unstarted.yml` did not take the jobs of 2026-12-15: `frame/design.md` G3.
- How the daemon knows that a repository runs such a job again: `frame/plan.md` *Alternatives considered*, the row that opens "Read such a job as running with no bound".
- Whether the plugin's own wait changes here: `frame/design.md` *Scope*, the first item under Out.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | The daemon's line through a real job no runner took | Does the daemon of this build, following a pull request whose job GitHub cancels for want of a runner, show its checks as running until the rerun's result, with no failed-check notification (S8)? No read of the tree answers it, and no probe can, because the run needs GitHub to withhold a runner, which no party of the run can cause, and no pull request's head holds such a job as its newest run today (read on #1423, #1340, #1073, #1076 and #1075 on 2026-12-18). | a measurement | **Read at the first cancellation**: the orchestrator reads the work item's line and the notifications at the first such cancellation on a pull request the daemon follows, such as a release's pull request into `main`, and writes what it read on the issue. **Close on the cases**: the cases of `apps/desktop/test/unplaced-checks.test.ts` and the builder's read of #1076 stand for the run, and no reading follows. | **Read at the first cancellation**; the build and the pull request go ahead on the cases and the read of #1076. | open |
