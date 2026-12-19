# Closing memo: 1797714359-the-daemon-merges-the-settle-pull-request-and-closes-the-release

## Not verified

| Item | Who must answer |
|---|---|
| A daemon of this build reads a release's pull request's base again and then merges that pull request on GitHub (A13, A14, and the issue's first *Done when* item for the release's merge). Phase 1 ran the read on GitHub, read-only, against pull request #1648, and held the merge after it with a stand-in `gh` alone, since a merge leaves the machine. | a person, as `frame/questions.md` Q1 gives it: the first real close of a release on GitHub (#1354), under a daemon of the release that carries this work |
| A daemon of this build merges a release's settle pull request into the release branch on GitHub, where the person gave Owlery the release's merge and the repository's setting "Settle a release once its work has merged" is on (A1, and the issue's first *Done when* item for the settle). Phase 2 ran the reading of the settle's head on a repository with a bare remote and no stand-in for git, and held the merge with a stand-in `gh` alone, since a merge leaves the machine and this repository leaves the setting off. | a person, as `frame/questions.md` Q1 gives it: the first real close of a release on GitHub (#1354) on a repository whose setting is on, under a daemon of the release that carries this work |
| The suite as a whole, with the typecheck, beyond the files phases 1, 2 and 3 ran (`trail/phases/phase-1.md`, `trail/phases/phase-2.md`, `trail/phases/phase-3.md`), the test files that read phase 3's paths among them, and what each test file the runs skipped whole reaches. | the orchestrator, by the broad gate once the build and the review rounds have ended |

## Not done

nothing
