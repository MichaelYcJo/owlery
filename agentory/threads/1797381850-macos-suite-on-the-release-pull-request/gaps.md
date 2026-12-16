# Closing memo: 1797381850-macos-suite-on-the-release-pull-request

## Not verified

| Item | Who must answer |
|---|---|
| Rows A1 and A2 of `frame/design.md` on GitHub's runner: the run's jobs and the result of `check` on a draft into the release branch and on a draft into `main`, which the orchestrator applies first before the inspection | The orchestrator, which opens the two drafts and closes the draft into `main` unmerged, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it, and `frame/questions.md` Q1 |
| Row A5: a pull request into the release branch opened before this work merged runs no macOS job at its first event after the merge | The orchestrator, at the first event of another pull request into the release branch after this work merges, a later act |
| Row A6: the paragraph that opens "A job that fails in the hosted run of the release's pull request into `main` holds the release" | The release's pull request after this work merges, which the orchestrator takes; before the merge, the round reads the rule in the tree |
| The 516 test files that read `scripts/suite-reads.mjs`, which is the whole suite | The orchestrator's broad gate (contract rule 2) |

## Not done

`agentic mutate`: the phase adds no code unit, and each case was shown red by a break of the workflow instead (`trail/phases/phase-1.md` *Seen red*).
