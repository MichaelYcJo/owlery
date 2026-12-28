# Changelog: a branch you rename in a terminal keeps its work item

Issue #1937: after `git branch -m` in a terminal, the work item stayed on a branch name that was gone. Its commits left the view, its line went on showing the old name, and nothing said why.

- **The work item goes on under the new name**, with its commits, its records and its pull request. Rename the branch in the work item's worktree or in another folder of the repository. Owlery reads the new name from git's own log, and takes it only where a commit or the work item's records tell that the branch holds this work. A rename made while Owlery was not running is followed once you open a window.
- **Owlery writes the new name into the work item's `routing.md` and commits that file alone.** Your other files stay as they were. Where the inspection had cleared, this commit lapses it, as a rename in Owlery does, and the view offers a new one. A merge you gave Owlery then waits for that inspection.
- **Owlery waits while the new name would get in the way**: while the chain, a session, an agent or the broad gate works in the work item, while a merge or a rebase is half done, or while `routing.md` holds a change you have not committed, unless Owlery still has an answer or a route of yours to commit there. A name that another work item of the repository already has is not taken. If the branch stays gone, the work item's view names the new branch, why Owlery has not taken it, and what ends that. While the chain itself runs, the view does not say it.
- **Where git's log tells of no rename, the view says that the branch is gone and gives you a command.** This happens after `git switch -c` and a delete of the old branch. The command gives the branch that holds the work its old name again, and Owlery then reads the work item again. If the worktree's folder is gone too, the view says nothing of the branch.
- **A rename in Owlery is now refused where another directory of the worktree's work records already names the new branch.** Owlery would have taken the records there for this work item's. Choose another name.

**What Owlery does not follow.**

- The branch keeps its name on GitHub. Where you pushed it there from this clone and one open pull request stands on it, your next push from Owlery can go on to it. Otherwise the push can make a branch of the new name there. After a push from the Changes tab, Owlery says which branch it went to.
- Where Owlery cannot ask GitHub about the old name, as on a remote that is not GitHub, a push may be refused. The Changes tab then gives you the command that pushes the new name.
- If the worktree's folder is gone, Owlery may be unable to tell whether the renamed branch holds this work. The view then names that branch, and Owlery reads the work item again once you give the branch its old name back.
- If you make another branch with the old name before Owlery has looked, the work item reads that branch.
- A work item that starts from the renamed branch keeps the old name as its base.
- If the work item was archived and its folder removed, a restore makes the old branch again, and tells you before you press that it is gone. The renamed branch stands beside it.

Until the running Owlery has restarted on this build, its older background part does none of this.
