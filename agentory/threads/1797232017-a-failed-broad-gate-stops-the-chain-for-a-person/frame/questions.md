# Questions for the planner: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

The tree answered these judgments the ticket left open, so no row asks them again.

- What "failed alone too, not by load" reads as: `frame/design.md` *Grounding*, "How a failure alone is told from a failure by load", and `frame/plan.md` *Alternatives considered* A6.
- What "the run's limits" are, with no budget in the tree: `frame/design.md` *Grounding*, the rows on the ceiling of rounds and on the budget, and `frame/plan.md` *Alternatives considered* A8.
- How "the same cases" are told: `frame/plan.md` *Alternatives considered* A4 and A5.
- Whether a check beyond the broad gate is handed over: `frame/plan.md` *Alternatives considered* A9.
- Whether a route with no review round hands a failure over: `frame/plan.md` *Alternatives considered* A12.
- Whether the pane's chain command is in this work: `frame/design.md` *Scope*, the first item out of scope, and `frame/plan.md` *Alternatives considered* A3.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | How many failed checks one work item may hand to a pass with nobody watching | The issue bounds the loop by the run's limits and by the stop on the same cases. The tree holds one such limit, the ceiling of rounds, and no budget. Each failure handed over spends a crafter's session, a review round and a run of the check. How much of that the owner accepts unattended is a value the owner answers for, and no read of the tree and no probe gives it. | a person | **The ceiling of rounds**: a failure is handed over while the last round is below the ceiling, so other cases that fail after a fix get a pass of their own, as `frame/plan.md` *Alternatives considered* A8 states. **One pass per passed run**: any failure after a fix stops the chain, whatever failed, so a work item spends one pass at most between two passed runs, and the stop's sentence no longer says that the same cases failed. | **The ceiling of rounds** | open |
| Q2 | How often a repeated case is missed because the pass named it in other words than the next run prints | *Alternatives considered* A4 tells a repeat by the text of the crafter's `case:` lines. A miss costs one more turn of the loop. The answer needs crafter sessions on real checks, which the framer cannot start, so no probe could run. | a measurement | **Count on the real runs**: the orchestrator reads, in its runs on the real path of phase 3 and in the release's own work items after the merge, each failure after a fix against the `case:` lines before it, and files the follow-up issue on a declared file of failing cases with the count where a repeat was missed. **No count**: the miss stays bounded by the ceiling of rounds, and nothing is read. | **Count on the real runs** | open |
