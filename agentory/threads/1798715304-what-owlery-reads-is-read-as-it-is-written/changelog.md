# Changelog: the settings say which pattern of "Branches you merge" matches no branch

Issue #2080. In a repository's settings, "Branches you merge" holds patterns for the branches whose merge stays yours, such as `release/*`. A mistyped one, such as `relase/*`, was taken with no word. Where you had given Owlery a work item's merge, it could then merge into the branch you meant to keep.

- **A Save tells you which of the patterns you set match no branch.** The settings stay open and name each one. The patterns are saved all the same.
- **The settings name such a pattern each time you open them**, under the field, as a hint and not as an error. So you also see one you saved before this version, and one whose last branch was deleted later. Once a branch matches, the settings no longer name it when you open them.
- **A pattern for a branch you have yet to make can stay.** Once that branch exists, Owlery merges no work item's pull request into it, and the text says to leave such a pattern.
- **What a Save says stays in the settings.** The line at the foot of the sidebar no longer repeats it in the colour of a failure after you close them. This holds for a line of "Your files to copy" that does nothing too. Where you close the settings before the answer comes, that line still says it.

**What to know:** Owlery compares the patterns with the branches your clone holds, and does not ask GitHub. A pattern for a branch that GitHub holds and your clone has not fetched is named too, although it is right. It already does its work for that branch, and the text says to leave it.

In a clone whose remote has a slash in its name, such as `team/origin`, Owlery reads the remote's branches under a wrong name. There the settings can name a pattern that works, and say nothing of one that does not. For a branch `hotfix/1` of that remote, `hotfix/*` is the pattern that keeps Owlery's merges out, although the settings name it, and `origin/hotfix/*` does not. GitHub's own name for the branch is the one to write the pattern for.
