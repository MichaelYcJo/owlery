# Closing memo: 1798075780-a-removed-folder-leaves-a-work-item-misread

## Not verified

| Item | Who must answer |
|---|---|
| The desktop suite, the repository-wide lint and the typecheck at the work item's last commit | the broad run: the repository's `Broad gate` |
| closed The screenshot run, which the change of comments in `apps/desktop/src/shared/` selects | ran `OWLERY_SCREENSHOT_THEMES=night-watch pnpm run screenshots` at `cd9c6c4bb`: passed, 202 views, and none reads otherwise. Since then the work changed only comments among the paths the entry selects |

## Not done

- An archived work item whose kept folder is removed by hand while the daemon runs, and whose branch no pass read before: by reading, its sheet is refused until the daemon's next start, because a pass reads no archived work item.
- A folder that is back with its `.git` and is still being copied when a pass meets it: by reading, the start of the chain that waits there is refused for uncommitted changes and the chain stops, as after any such refusal.
- A chain that waits for its request, and whose turn comes while a session of a pane works in its work item: by reading, the start is refused and the chain is stopped with why, and does not start once the session has ended. A refused turn did this before this work, and the work leaves it so.
