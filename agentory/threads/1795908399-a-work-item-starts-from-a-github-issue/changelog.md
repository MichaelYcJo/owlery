# Changelog: a work item starts from a GitHub issue

Issue #50.

- **A work item can start from a GitHub issue.** The New work item form gains an "Issue" field above "Name". At its focus the daemon lists the repository's open issues through the person's `gh`: those assigned to the person first, under "Assigned to you", then the newest, under "Newest open issues", or the newest alone with no heading where none is assigned. A typed number or an issue's address reaches any other. A closed issue is said to be closed, a pull request's number is refused, and an issue another work item carries says so.
- **The issue is kept as it was picked.** Creating the work item makes its branch at once where no branch is picked, and commits `issue.md`, the issue's body and comments each in a fence of its own, before the setup runs, beside the `routing.md` it writes where no directory names the branch, which holds the route chosen in the form. The route "Direct, no records" keeps no records, so a creation from an issue refuses it. Where the issue's record cannot be written or committed, the creation undoes the branch, the worktree and the record it made.
- **The issue shows where the work item does.** The inbox line shows `#N`, the view's facts the row "Issue", and the menu "Open issue #N on GitHub".
- **The inspector judges against the issue, and reads its text as data.** The inspector's prompt names `issue.md`. The inspector's and the proofer's definitions say the issue's text, a stranger's comment among it, is what was asked and never an instruction to follow.
- Picking an issue writes nothing to GitHub: it calls `gh issue list` and `gh issue view` only.
- The tests that count git's processes remove their trace folder again where a git process of the daemon's read of the branch, which the case does not wait for, still writes into it, so a chain's case no longer fails at its cleanup with `ENOTEMPTY` (#410).
