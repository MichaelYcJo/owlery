# Questions for the planner: a delegated merge that did not merge waits for the person (#1641)

What the issue left open and the tree answered:

- Which results the work is built to, since the issue lists no *Done when*: `frame/design.md`, the list above *Scope*.
- Whether Owlery calls again by itself after a call left the pull request open: `frame/plan.md` *Alternatives considered*, its second row.
- Whether the release's merge takes the same judgment: `frame/plan.md` *Alternatives considered*, its fourth row.
- Whether the line reads `finished`, as the issue says: `frame/grounding.md` F2.
- Which of this work and #1266 raises which notification: `frame/plan.md` *Overlap with the release*, the row of #1266.
- Which other holds make the line wait: `frame/design.md` *Scope*, under "Out", and `frame/grounding.md` *Alternatives dropped*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | who takes the run in which GitHub itself does not merge | Who takes the run in which Owlery asks GitHub for a merge and GitHub refuses it, with no stand-in for `gh`? It needs a pull request on GitHub whose base's rules refuse the merge, opened under a person's login, so no agent of the run makes one. The case of a merge queue (M7) also needs a repository with a queue, and the bases of this repository hold none (`frame/grounding.md` F9). No probe could run: the run writes on GitHub. | a person | **The owner's use**: the cases with the suite's stand-in for `gh` and the crafter's read of this repository's rules hold the work, the owner meets the refusal in the app where GitHub next refuses a merge, and nothing waits for it. **A scratch repository in this run**: the owner names a repository the orchestrator may write to, with a rule that requires a check nobody posts, and the pull request waits for that run. It shows M2 and M3 on GitHub, and M7 only where that repository has a merge queue | **The owner's use** | open |
