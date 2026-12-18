# Changelog: a held merge no longer says every check must pass

Issue #1420. While a check of a pull request's head still ran, the sentence the person read on a held merge said that Owlery merges once every check has passed. Owlery also merges where GitHub skipped a check, so the sentence promised less than the merge does.

- **A release's merge and a work item's merge.** While a check of the head still runs, the release's row in the dialog "Open a release" and the work item's view say that Owlery merges once its own inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.
- **A workflow that has not ended.** The hold that names the running workflow says that Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.
- **What the merges decide is unchanged.** Only the words of the three holds changed. A hold an earlier build stored is replaced by the new sentence at the next read of the release's close or of the pull request.
