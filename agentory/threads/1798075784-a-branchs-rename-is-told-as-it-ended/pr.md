Closes #1926. Closes #1873. A rename of a work item can rename its branch. Git could rename the branch and still end with an error, as where another program held the lock of the repository's `config`. Owlery then kept the old name of a branch that no longer existed.

Owlery now reads what stands after git has ended, and answers by that. Where the branch bears its new name and no worktree is left on the old one, the work item takes it, and the status line says what git did not finish. Where git left the branch half renamed, Owlery gives it its old name back, with the branch's log where git had made the new name, and shows git's words. Where that fails too, the message names the branch's commit.

A repository's hook that did not end could hold every later rename, creation and delete. Renaming a branch, removing one, and making a local branch that follows a remote's now have 60 seconds each. Then Owlery ends git with its hooks, reads what stands, and goes on. `git switch -c`, `git worktree add` and `git worktree remove` still have no limit, which #1935 holds.

A creation from a remote's branch that could not write the upstream left the local branch behind. The next creation then used it with no upstream. Owlery now removes the branch it made. Where git was ended while it made the branch and had already made it, the branch stays, and the message says so.

After a rename, Owlery commits the new name in the work item's `routing.md`. That commit was tried once, and only the log said that it failed. It now goes the way of a person's word: it waits until a working session has ended, and it is tried again after a failure, with growing waits up to an hour. The work item's view says that it waits and why. A daemon that starts again finds it from the tree. A `routing.md` that no commit holds yet is no longer committed by a rename.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
