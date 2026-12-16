# Changelog: the release the daemon opened says that its build waits as a draft

Issue #1261: the dialog "Open a release" listed a closed release with its tag and merge commit and said nothing of the GitHub Release its tag's package run drafted, so a person had to know to look for the draft in the inbox's group.

- **A closed release whose build waits as a draft says so, and opens the draft.** Where the repository's draft releases, as the daemon last read them, hold one of the release's tag, its row in the dialog "Open a release" adds "Its build waits as a draft on GitHub, to be published." and offers the button "Open the draft", which opens the newest such draft's page in the browser. The button publishes nothing. A release that has not closed, and a closed one whose tag no draft names, say nothing of a draft.
- **The row follows the daemon's reads without the dialog being closed.** Once a read finds the draft published, the sentence and the button leave the open dialog, and a failed read keeps the row as the last read that succeeded left it.
- **`docs/architecture.md` *Code runs the order, the orchestrator judges* states the sentence and the press**, with its Korean edition.
