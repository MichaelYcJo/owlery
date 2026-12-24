# Closing memo: 1798075784-a-branchs-rename-is-told-as-it-ended

## Not verified

| Item | Who must answer |
|---|---|
| The whole desktop suite, the repository-wide lint and the typecheck at the work item's last commit | the broad run |

## Not done

- The log of a branch whose rename git was ended in, before it made the new name, is not put back. Git leaves it at `logs/refs/.tmp-renamed-log` in the common git folder, a path another process's rename uses too, and Owlery writes no file of git's own. The commits made in the worktree stand in the log of its `HEAD`. An earlier commit that only the branch's log named, such as one moved off the branch by a `git update-ref` from another folder, is then named by that file alone, until git's next rename of a branch that has a log.
