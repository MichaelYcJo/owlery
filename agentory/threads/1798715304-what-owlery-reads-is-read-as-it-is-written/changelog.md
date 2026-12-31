# Changelog: the settings say which pattern of "Branches you merge" matches no branch

Issue #2080. In a repository's settings, "Branches you merge" holds patterns for the branches whose merge stays yours, such as `release/*`. A mistyped one, such as `relase/*`, was taken with no word. Where you had given Owlery a work item's merge, it could then merge into the branch you meant to keep.

- **A Save tells you which of the patterns you set match no branch.** The settings stay open and name each one. The patterns are saved all the same.
- **The settings name such a pattern each time you open them**, under the field, as a hint and not as an error. So you also see one you saved before this version, and one whose last branch was deleted later. Once a branch matches, the settings no longer name it when you open them.
- **A pattern for a branch you have yet to make can stay.** It keeps Owlery from merging a work item's pull request into each branch it matches, from the moment that branch stands.

**What to know:** Owlery compares the patterns with the branches your clone holds, and does not ask GitHub. A pattern for a branch that GitHub holds and your clone has not fetched is named too, although it is right. It already does its work for that branch, and the text says that it can stay.
