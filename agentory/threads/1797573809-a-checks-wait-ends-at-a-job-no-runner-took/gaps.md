# Closing memo: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

## Not verified

| Item | Who must answer |
|---|---|
| The promise that this repository reruns every job no runner took of an attempt, in one call. The cases run only against a stand-in `gh`, never against GitHub's call that reruns a run's failed jobs. The merge into `main` of the release that holds phase 1 applies it first, after which `rerun-unstarted.yml` starts from `main`'s copy (`frame/design.md` G8), and the first attempt with two or more such jobs shows the command's line in the run's summary. | the orchestrator of the release whose pull request into `main` first meets such an attempt, at that pull request |
| S8 of `frame/design.md`: the daemon of this build, following a pull request whose job GitHub cancels for want of a runner, shows its checks as running until the rerun's result, with no failed-check notification. No party of the run can make GitHub withhold a runner, so phase 2 ran the daemon's read on the real path only against #1076's head and against two jobs GitHub annotated as not acquired on 2026-12-15 (`trail/phases/phase-2.md`), and never against a cancellation the daemon followed as it happened. | the orchestrator, at the first such cancellation on a pull request the daemon follows, as `frame/questions.md` Q1 states and `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has the orchestrator take the run and close this row |

## Not done

- #1136's item that a refusal "because the run already runs again" is said and does not fail the run has no case of its own: the one call avoids the refusal, and a refusal of that call still ends the command at 1, as any call's does (`trail/phases/phase-1.md`).
- The daemon reads a cancelled job's annotations again at each read of the pull request while its run may still wait for a rerun, which the watch makes once each 30 seconds while the checks read as running, and keeps no copy of them between reads. A copy would be state kept beside GitHub's, and the calls stop once the ten minutes pass (`trail/phases/phase-2.md`).
