Closes #281. Where Owlery's background process could not read one of its files, it wrote over it at the next change, and the window did not say so. A damaged file, or one that a later version wrote, could so lose the accounts, the budgets or the limits a person had set. The list of repositories alone was kept.

Each of these files is now kept beside the new one under a name of its own, with nothing in it changed. The status line says which file could not be read, where it is now and what Owlery started with. Where Owlery could read part of a file, that part holds. To put a file back, a person renames it by hand while no background process runs.

What hangs on a file that could not be read waits for it. A repository or a work item set to an account runs under System default, with the setting kept until the accounts are back. Unsaved edits, ready worktrees and releases wait for the list of repositories, and none of them attaches to a repository or a work item made meanwhile. For that, new ids are drawn at random beside a file that could not be read, so none repeats an id of the kept file.

One path to a wrong account is left, where two files are damaged at once and nothing of the accounts could be kept. The architecture document names it. An earlier version of the app can still write over a file it cannot read.

**Left for a person to decide:** whether the status line should also name the three notes Owlery makes for itself: when a person last looked, since when each decision has waited, and the memory its agents used. It names them now.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
