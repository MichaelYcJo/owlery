# Changelog: a merge you gave Owlery waits while a reversal of yours stands

Part of issue #2048: you could reverse a decision made without asking and give Owlery the merge, and the pull request could merge although nothing had taken your reversal in. Owlery waited for the commit of a reversal only where the decision was a heavy one, a decision marked as costly to undo. It did not wait at all for a reversal the branch already held.

- **Every reversal now holds a merge you gave Owlery, whatever the decision weighs.** While no commit of the branch holds the reversal, the pull request says that Owlery makes that commit and that the commit lapses the inspection. Nobody is called for it, unless git refuses the commit, as a hook can. The work item then waits for you under "Needs you", as it did for a heavy decision.
- **On a route with a review, "New inspection" runs a fix pass on the reversal first**, as before. The merge waits until an inspection is cleared again.
- **On a route with no review, the merge waits for you once a new inspection has cleared**, since that route has no fix pass that could answer the reversal. The work item stands under "Needs you", and one notification tells you. The pull request names the two ways on: choose a route with a review and an inspection with "Route…" and then press "New inspection", or merge the pull request yourself.

**What to know:**

- A merge you make yourself does not wait for a reversal.
- You are not told again of the same reversal at a later commit. Where you reverse a second decision while the first reversal still stands, you are told again only where that decision was made before the first one.
