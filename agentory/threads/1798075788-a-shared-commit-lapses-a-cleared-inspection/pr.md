Closes #1907. Another work item's branch can hold a commit of this branch, and reach the base after this branch has merged the base. The branch and its base then share two newest commits, and neither holds the other. Owlery and the pull request check each compared a cleared inspection with one of the two. What only the other one held read as a change, so the inspection could lapse though nothing it cleared had changed. The answer turned on which of the two commits was the newer.

Both readers now compare with git's own merge of the commits the two share. In such a history the inspection stands where nothing changed, in either order. A line the base took back, which one of the two orders let through, now lapses the inspection where the merge keeps it.

Owlery also owed a review round for a merge commit of the base whose conflict was resolved by hand. The walks that decide whether a round is owed, what a later round reads, which commits the inspector is told no round read, and whether a check runs again now leave out the commits the base holds, as the check's walks did.

Where the shared commits conflict with each other at a file, a merge of the base that dropped nothing there can still lapse the inspection. So can a merge of the base under a git older than 2.38, which cannot make that merge, or in a repository that git trusts only through the person's own `safe.directory` setting, where Owlery cannot make it. Each costs a new inspection. With one shared newest commit, both readers answer as before, except for one thing: Owlery now reads what a merge's resolution changed without a git attributes file of the person's own, unless the repository's own git configuration names it.

A connected repository runs the check at the release its workflow names. Until that moves to a release with this change, the check there and Owlery can answer differently in such a history.

One history is still read wrongly (#1948): the branch took the shared commit back before its inspection, and the base gains that commit after it. With one shared newest commit, both readers already let that inspection stand. With two, it lapsed where the base's commit was the newer, and now it stands in either order.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
