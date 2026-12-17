# Closing memo: probe for #1388's run on the real path

## Not verified

| Item | Who must answer |
|---|---|
| While the pull request stage stands stopped, the view's "Merge" stands disabled with the sentence of the stopped stage, and "Retry pull request" stands above it. The run starts agents and needs the built app of #1388's branch, and it begins only once this work item's chain reaches its pull request stage. | the orchestrator that runs the probe of #1388 |
| After one press of "Retry pull request", the chain rests and the view offers "Merge" enabled, and nobody presses it. It belongs to the same run. | the orchestrator that runs the probe of #1388 |
| The pull request is closed unmerged, its branch is deleted and issue #1464 is closed. These are the orchestrator's own acts at the end of the run. | the orchestrator that runs the probe of #1388 |
| The full suite, which no role session runs. | the broad gate, which Owlery runs |

## Not done

nothing
