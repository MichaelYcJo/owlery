# Changelog: the daemon reads a pull request's base again right before its merge

Issue #918: GitHub holds a merge to the head Owlery names and to no base. A pull request could be given another base while its merge waited for its turn, and Owlery read the base only before that wait.

- **A merge Owlery makes reads the pull request's base once more, last.** Where the person gave Owlery a work item's merge, Owlery reads the pull request's base on GitHub right before it asks GitHub to merge, with no other call between. Where that base is no longer the one Owlery judged, the merge does not go out, and the work item's view says which base GitHub gives now and which Owlery judged. Where the read fails, the view says Owlery could not read the base again, with `gh`'s first line. Owlery judges the merge again at its next read of the pull request.
- **A press of "Merge" reads the base again too.** In its turn of the base, the press reads the pull request's base once more before it merges. Where that base is not the one the press read, or the read fails, the press is refused with the same sentence and nothing merges.
- **Each merge Owlery asks makes one more call of the person's `gh`**, a read of the pull request's base.
