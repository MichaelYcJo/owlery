# Closing memo: 1797484851-test-probe-for-1374-s-run-on-the-real-pa

## Not verified

| Item | Who must answer |
|---|---|
| Row *The pull request opens* of `frame/design.md`: the pull request into `release/v0.10.1` holds the inspection section in its body, and its check `inspection` concludes `SUCCESS` at the head. The pull request opens only after the inspector clears the work, so no run of the build can reach it. | the orchestrator, reading the pull request on GitHub after Owlery opens it |
| Row *Closed unmerged* of `frame/design.md`: the pull request is closed unmerged and its branch is deleted. | the orchestrator, by its own act and its reading on GitHub |
| The full suite and the repository-wide lint. The phase ran only the documents' leg, since no test file reads `docs/name.md`. | the broad gate, `node scripts/gate.mjs`, which Owlery runs |

## Not done

nothing
