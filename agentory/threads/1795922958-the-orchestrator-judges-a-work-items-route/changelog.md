# Changelog: the orchestrator judges a work item's route

Issue #51.

- **A route can be left to the orchestrator.** "Leave it to the orchestrator" in the New work item form writes a `routing.md` with the whole Owl Chain's rows and a `route` block, and the orchestrator judges the route before the first stage it changes: the whole Owl Chain or inspection only. It never chooses a route outside IADD, review only or the direct route, which stay the person's.
- **The judgment reads what was built and what earlier work cost.** The orchestrator is given the work item's directory, `issue.md` where it stands, what the branch changed against its base, and the cost and rounds of the repository's earlier work items from the ledger. Where nothing is built yet, the chain rests after the judgment, and an inspection-only judgment made before a build is made again once one stands.
- **The judgment is recorded once, for both chains.** The daemon's chain and a pane's `owl chain` both write it into the route block with what it read and its grounds, and commit it. A person's uncommitted edit of `routing.md` is never written over, and a block that does not read is named among the view's unread lines.
- **A creation from an issue is judged right after it.** A work item made from an issue with "Leave it to the orchestrator" runs the judgment alone, and no round, gate or inspection that no person started.
- **The window shows who judged.** The view's facts gain "Route", which says the route, who judged it and when.
- The judged route rewrites the `Review` and `Inspection` rows alone: a merge still happens only where the person chose it in the form.
