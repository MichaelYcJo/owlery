# Changelog: a commit two work items share no longer lapses a cleared inspection

Issue #1907: another work item's branch can hold a commit of this branch, and reach the base after this branch has merged the base. The branch and its base then share two newest commits, and neither holds the other. Owlery and the pull request check each compared with one of the two, so they could say that a cleared inspection had lapsed though nothing it cleared had changed. Owlery could also owe a review round for a merge commit of the base whose conflict was resolved by hand. The work item then waited for a new inspection or a new round before its merge.

## What changes

- **The inspection stands in such a history.** Owlery and the pull request check now compare with git's own merge of the commits the two share, so what the base held already reads neither as a change of the branch nor as one of the base.
- **Owlery owes no review round for a commit the base holds.** The walks that decide whether a round is owed, what a later round reads, which commits the inspector is told no round read, and whether a check runs again now leave out the commits the base holds, as the check's walks did before. A commit of the branch's own still counts as it did, and so does a merge on the branch whose conflict was resolved by hand.
- **A line the base took back now lapses the inspection where the merge keeps it.** In such a history, the answer turned on which of the two shared commits was the newer one, and one of the two orders let the inspection stand.
- **An attributes file of your own no longer changes what Owlery reads as changed by a merge's resolution.** A git attributes file of your own, such as `~/.config/git/attributes`, can have git end a conflict by itself. Owlery read a merge's resolution under that file, and the pull request check does not have it, so the two could differ on whether an inspection lapsed. Owlery now reads what a merge's resolution changed, and the merge of the shared commits, without it, unless the repository's own git configuration names it. Its test of whether the base merges cleanly still runs under your configuration. This holds with one shared commit too.

## What stays

- Where a branch and its base share one newest commit, both readers answer as before, but for a merge that such an attributes file touched.

## What this does not cover

- Where the shared commits conflict with each other at a file, a merge of the base that dropped nothing there can still lapse the inspection. It costs a new inspection.
- A git older than 2.38 cannot make the merge the two readers compare with. There a merge of the base can still lapse the inspection in such a history. The same holds for Owlery in a repository that another user of your Mac owns and that git trusts only through your own `safe.directory` setting.
- A connected repository's workflow runs the check at the release it is pinned to. Until the pin moves to a release that holds this change, the check there can say that an inspection lapsed where Owlery says it stands, or the reverse for a line the base took back.
- Where the branch took the common commit back before its inspection, and the base gains that commit after it, neither reader lapses the inspection. With two shared newest commits of which the base's was the newer, it lapsed before this change. #1948 holds that.
