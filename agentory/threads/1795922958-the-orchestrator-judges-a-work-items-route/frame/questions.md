# Questions for the planner: the orchestrator judges a work item's route (#51)

The issue left these judgments open, and the tree answered each. The grounds stand where each line points.

- Where the judgment and its grounds are written: `routing.md`'s `route` block, and not `decisions.md` or a file of its own (`frame/plan.md` *Alternatives considered* rows 2, 4 and 6).
- When the judgment is made: after a creation from an issue, at the step `route`, and again on the built diff where a judgment from the issue alone skipped the review rounds (`frame/plan.md` *Alternatives considered* rows 1, 3, 7 and 10).
- Which routes the orchestrator may name: the whole Owl Chain and the inspection alone (`frame/design.md` *Grounding*, the rows of issue #51 and of `docs/iadd.md` *A work item's route*).
- Who judges in a pane: the orchestrator's subagent, and not the session that builds (`frame/plan.md` *Alternatives considered* row 8).
- What the judgment reads, and what it receives in its prompt rather than by a command of its own (`frame/design.md` *Grounding*, the row of `orchestrator.md` and `role-grants.ts:47`).
- Whether a script chooses the route by the diff's size: no (`frame/plan.md` *Alternatives considered* row 5).

No row below is a person's: the issue, its re-triage and the policy documents answer every choice of what the product should be that this work meets.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Do a small issue and a large issue of Owlery's own repository, each judged by the orchestrator agent on a real login, get routings that name different routes with their grounds (*Done when* 5, `frame/design.md` *User scenarios* row 13)? The suite's cases run on the fake adapter, which answers what the case gives it, so no case shows what a model judges. A crafter starts no agent (contract rule 6), so no phase can run it. | a measurement, by the orchestrator, after the pull request merges (`frame/plan.md` *Judgments of the run*, the row on the pull request's part of #51) | Same route for both: the rule of `orchestrator.md` is read too loosely or too strictly, and the orchestrator routes it as a finding on phase 3's text. Different routes, each with grounds that name what decided it: *Done when* 5 holds. | Take #403 as the small issue (one heading's words of a failed setup) and #55 as the large one (the daemon runs the whole order). For each, in a scratch clone of the branch's head, make the work item's directory with an unjudged `route` block and `issue.md` as #50 writes it, run the chain command's `owed`, start the bundle's `orchestrator` subagent on the prompt it names, and run `route <file>`. Write the two `route` blocks, with the clone's commit, into this row's Status. | open |
| Q2 | How many earlier work items the judgment's prompt lists with their costs (`ROUTE_HISTORY_ITEMS`), so the prompt stays within what one judgment reads | the work, phase 2 | More lines show more of the repository's history and lengthen every judgment's prompt. Fewer leave a repository's earlier kinds of change unseen. | 20, the most recent first. Phase 2 measures the prompt's length on the fake adapter's ledger and records the number it keeps in `trail/phases/phase-2.md`. | open |
