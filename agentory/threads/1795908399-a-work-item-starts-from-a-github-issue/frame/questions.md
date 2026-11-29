# Questions for the planner: a work item starts from a GitHub issue (#50)

The judgments the issue left open that the tree answered, each with its grounds where it stands:

- Whether this work carries the comment of 2026-11-22, the batch across several work items: `design.md` *Grounding*, the paragraph above the table.
- Whether a pick needs the records place: `design.md` *Grounding*, the row of `docs/product.md` *What we deliberately don't do*.
- When the form asks `gh` for the list: `design.md` *Grounding*, the row "It stays light", and `plan.md` *Alternatives considered*, "List when the field takes the focus".
- Which repository a fork lists: `design.md` *Grounding*, the probe with two GitHub remotes.
- Where the window reads the issue from: `plan.md` *Alternatives considered*, the first row.
- When the record is committed, and what a failed commit leaves: `plan.md` *Alternatives considered*, "Commit at the creation, and undo the creation where the commit fails".
- Whether the creation writes a routing before the route is chosen: `plan.md` *Alternatives considered*, "Keep the directory found by the `Branch` row".
- What the branch is named: `plan.md` *Alternatives considered*, "Branch `owlery/<slug of the name>`".
- Whether the record keeps the comments, and how the issue's text is fenced: `plan.md` *Alternatives considered*, "Keep the comments" and "The body and the comments, each in a fence of its own".
- How a failure of `gh` is told apart: `plan.md` *Alternatives considered*, the last two rows.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Which issues does the picker list first: the newest open issues, or those assigned to the person? No document of the tree says whose issues a person picks from, GitHub's page opens on the newest and VS Code's extension on "My Issues", and no probe can tell what this person reaches for | a person | **Newest open, 100 at most**, with a number or an address for any other: one call, and the list matches GitHub's issue page. **Assigned to the person first**: one more call of `gh issue list --assignee @me`, and a list that is empty for a maintainer who assigns nobody | Newest open, 100 at most, with a number or an address for any other; "Assigned to me" is filed as an issue (`design.md` *What the daemon could do beyond the issue*) | default taken by the orchestrator on 2026-11-29 and put to the owner in chat; open for the owner's answer |
| Q2 | May a work item start from a closed issue reached by its number or its address? The list holds open issues alone, and nothing in the tree says whether a closed issue is work to hand over: reopening work and reading back an old request are both plausible | a person | **Allow it, and the form says it is closed**: one rule fewer, and a person who means to redo closed work can. **Refuse it**: a mistyped number cannot start work on a finished issue, and a person who means it reopens the issue on GitHub first | Allow it, with the form saying "#<number> is closed" beside the pick | default taken by the orchestrator on 2026-11-29 and put to the owner in chat; open for the owner's answer |
| Q3 | How do Return and Escape act in the field while the list is open, beside the dialog's own Return, which presses "Create", and Escape, which closes it? This is decided by trying the keys in the built app, which the build does | the work | Return picks the highlighted issue and Escape closes the list while the list is open, and both act as the dialog's otherwise; or the list takes neither key and picks with Tab | Return picks and Escape closes the list while it is open | open |
| Q4 | Which cases compare a whole `WorkItem` the daemon sends, and so need its new `issue` field? Only running them after the field lands shows each one | the work | Each such case gains `issue: null`, or compares the fields it names | Phase 1 runs the files its *Verified by* cell names and records each case it changed | answered by phase 1, `trail/phases/phase-1.md` |
