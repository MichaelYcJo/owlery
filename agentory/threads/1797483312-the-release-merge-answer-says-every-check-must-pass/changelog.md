# Changelog: a release's merge answer no longer says every check must pass

Issue #1395: Owlery's answer on who merges a release said that every check of the release's pull request must pass, though the close has merged over a check GitHub skipped since release 0.9.0.

- **Owlery's answer in the dialog "Open a release" now names the conditions of the merge.** It reads "once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go". The close merges as it did, and only the words changed.
- **A release opened by a build of releases 0.9.0 or 0.10.0 keeps Owlery's merge.** Its kept answer carries the earlier words, and the daemon now reads those words, for the release's default branch, as Owlery's merge beside the new ones. The dialog asks such a release nothing, and its close merges and tags as before. Words from before release 0.9.0, and any other words, are read as asked, as they were.
- **A daemon of an earlier build that still runs after an update reads the new words as asked**, so its close leaves the merge and the tag to the person until this build's daemon replaces it. Nothing merges without a grant it reads.
- **`docs/architecture.md` *Code runs the order, the orchestrator judges* states the reading**, with its Korean edition. The screenshot run's view `release` shows the new words.
