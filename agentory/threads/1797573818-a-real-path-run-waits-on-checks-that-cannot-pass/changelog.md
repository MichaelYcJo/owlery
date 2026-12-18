# Changelog: a run on the real path waits on checks only up to its bound, and ends at the first check that failed

Issue #1371: in #72's run of release 0.9.0 the probe pull request's new head failed `records` 13 s after its checks started, and the run, which waited for every check to pass and had no bound, sat idle for 1 h 40 min until the person asked.

- **A command waits on a pull request's checks at one commit.** `node scripts/checks-wait.mjs <pull request> <commit> --until <time>` ends at the first check of that commit that failed or was cancelled and names it (exit 1), at every check passed (0), where the pull request's head is no longer the commit (4), and at the time it was given with what it last read (3). It reads gh's own buckets, keeps no table of states, reads the zero date gh prints for a check still running as no conclusion time, and exits 2 for what it cannot read. `apps/desktop/test/checks-wait.test.ts` holds each end, a wait whose head fails one check among those still pending among them.
- **Each run on the real path has a bound written before it starts.** `CLAUDE.md` asks each framer for the bound in the *Verified by* cell, has the orchestrator set the run's end from it, and has each wait on a pull request's checks use the command with that end. The work item's own pull request stays on `agentic pr-wait`, and a run a phase gives to its checks takes no bound.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-18 | `CLAUDE.md` gives each run on the real path a bound stated in its frame's *Verified by* cell, and has the orchestrator's waits on a pull request's checks run through `scripts/checks-wait.mjs`. | A wait that needed every check to pass and had no bound held #72's run for 1 h 40 min on a head whose first check had failed after 13 s. | #1371 |
