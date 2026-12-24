# Closing memo: 1798075780-a-removed-folder-leaves-a-work-item-misread

## Not verified

| Item | Who must answer |
|---|---|
| The desktop suite, the repository-wide lint and the typecheck at the work item's last commit | the broad run: the repository's `Broad gate` |
| The screenshot run, which the change of comments in `apps/desktop/src/shared/` selects | before the preflight: the orchestrator, by `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* |

## Not done

- An archived work item whose kept folder is removed by hand while the daemon runs, and whose branch no pass read before: by reading, its sheet is refused until the daemon's next start, because a pass reads no archived work item.
