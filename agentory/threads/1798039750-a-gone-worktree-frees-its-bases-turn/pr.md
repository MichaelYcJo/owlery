Closes #1894. Owlery brings the work items that wait to merge into one branch up to date one at a time. Where the one whose turn it was had lost the folder of its worktree, Owlery could no longer merge it and still kept its turn, so the next one waited behind it.

Owlery now passes the turn on wherever a read of the pull request ahead finds that it cannot judge the merge: the folder of the worktree is gone, the branch is deleted or renamed outside Owlery, the worktree holds no one directory of the work item's records, or git fails while the merge is judged. The next work item is brought up to date at that same read, and the one passed over is still not merged.

The next one goes on waiting while the checks of the one ahead run or GitHub lists none, where Owlery can still judge its merge, and while GitHub does not answer. Checks that never come keep the turn too, for another reason, which #1903 holds.

Where the one ahead can be judged again later, two work items of a branch can be up to date at once. The merges still go one at a time, so what this can cost is one more run of the gate and of the checks.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
