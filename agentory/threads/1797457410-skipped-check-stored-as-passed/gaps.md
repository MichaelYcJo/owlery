# Closing memo: 1797457410-skipped-check-stored-as-passed

## Not verified

| Item | Who must answer |
|---|---|
| The first clone of the pin, `--branch v0.10.0`, cannot be shown to succeed while no tag `v0.10.0` stands (`frame/design.md` G9): run on 2026-12-17 in a scratch folder at the commit of the version move, it exited 128 with "Remote branch v0.10.0 not found in upstream origin", and the clone of `--branch release/v0.10.0` exited 0 and held a tree with `agentory`, `apps` and `docs`. The workflow serves from the release branch until the tag exists. | the orchestrator, when the check `inspection` runs on the pull request into the release branch, and the release's tag once it stands |

## Not done

Nothing in phase 1.
