# Closing memo: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

## Not verified

| Item | Who must answer |
|---|---|
| The promise that this repository reruns every job no runner took of an attempt, in one call. The cases run only against a stand-in `gh`, never against GitHub's call that reruns a run's failed jobs. The merge into `main` of the release that holds phase 1 applies it first, after which `rerun-unstarted.yml` starts from `main`'s copy (`frame/design.md` G8), and the first attempt with two or more such jobs shows the command's line in the run's summary. | the orchestrator of the release whose pull request into `main` first meets such an attempt, at that pull request |

## Not done

- Phase 2, the daemon's reading, is a later spawn and is not built here.
- #1136's item that a refusal "because the run already runs again" is said and does not fail the run has no case of its own: the one call avoids the refusal, and a refusal of that call still ends the command at 1, as any call's does (`trail/phases/phase-1.md`).
- `changelog.md` is written in the last phase of the work item, which is phase 2.
