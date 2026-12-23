# Changelog: a work item Owlery can no longer merge does not hold back the next one

Issue #1894: Owlery brings the work items that wait to merge into one branch up to date one at a time. Where the one whose turn it was had lost the folder of its worktree, the next one waited behind it with no end.

- **The next work item goes on where Owlery cannot judge the merge of the one ahead.** Owlery passes the turn on at the next read of the pull request ahead that finds the folder of the worktree gone, the branch deleted or renamed in git outside Owlery, or the work item's records missing. It does the same where the read ends in an error while it judges the merge from your clone, as where you removed the remote the work item's base stands on and Owlery cannot tell which other remote to use.
- **Owlery still does not merge the work item it passed over in these cases.** Where the folder is gone, its pull request says so and leaves the merge on GitHub to you, as before.

The next work item still waits, as before, while the checks of the one ahead have not ended or GitHub lists none, and while GitHub does not answer for that pull request.
