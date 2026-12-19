# Closing memo: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

## Not verified

| Item | Who must answer |
|---|---|
| A daemon of this build reads a release's pull request's base again and then merges that pull request on GitHub (A13, A14, and the issue's first *Done when* item for the release's merge). Phase 1 ran the read on GitHub, read-only, against pull request #1648, and held the merge after it with a stand-in `gh` alone, since a merge leaves the machine. | a person, as `frame/questions.md` Q1 gives it: the first real close of a release on GitHub (#1354), under a daemon of the release that carries this work |
| The suite as a whole, with the typecheck, beyond the files phase 1 ran (`trail/phases/phase-1.md`), and what each test file the runs skipped whole reaches. | the orchestrator, by the broad gate once the build and the review rounds have ended |

## Not done

nothing
