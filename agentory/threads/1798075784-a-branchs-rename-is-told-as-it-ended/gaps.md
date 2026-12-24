# Closing memo: 1798075784-a-branchs-rename-is-told-as-it-ended

## Not verified

| Item | Who must answer |
|---|---|
| The whole desktop suite, the repository-wide lint and the typecheck at the work item's last commit | the broad run |
| The views the change draws, by `pnpm --filter @owlery/desktop run screenshots` | before the preflight: the orchestrator takes the run after phase 2 and commits a shot only where a view that is captured reads otherwise |

## Not done

- The log of a branch whose rename git was ended in once it had taken the old name away and before it made the new one is not put back. The same holds where the git that puts the name back is itself ended between the two. Git leaves that log at `logs/refs/.tmp-renamed-log` in the common git folder, a path another process's rename uses too, and Owlery writes no file of git's own. The commits made in the worktree stand in the log of its `HEAD`. An earlier commit that only the branch's log named, such as one moved off the branch by a `git update-ref` from another folder, is then named by that file alone, until git's next rename of a branch that has a log. Where git had made the new name, the log goes back with the branch.
- A rename whose `routing.md` could not be written, as where the folder refuses it, leaves the old name in the file, and only the daemon's log says so. The work item's records are then not found by its branch until somebody writes the row. The view makes no claim of a commit there. To say it in the window, the daemon would have to keep that the write failed, or read the head's routings for the old name, and #1873 asks for the commit alone. #1936 holds it.
