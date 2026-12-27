# Changelog: a defect a review puts off reaches you sorted by what it costs

Issue #2015: a review round marks each defect it finds as one to fix before the merge, or as a smaller one, a `should`. Owlery may put a `should` off instead of fixing it. Until now it asked you to file an issue for each one it put off, so a defect that only costs a little time weighed on you as much as one that loses your work.

- **Owlery's orchestrator now says what each defect put off costs you.** It uses the words that sort what a role meets outside its work: the defect loses work, stops a run, shows something that is not so, exposes a secret or passes by a permission, or costs only time or effort.
- **You are asked to file an issue only for those that cost more than time or effort.** They stand in one step for the round under "Steps for you", with any whose cost the orchestrator could not tell or did not say.
- **The others are kept under "Kept findings" in the work item's view.** They stand in one row for the round, which names each one and the round's record that describes it. No line of the inbox counts them, and you can still file an issue for any of them. The row has no "Copy issue", since it can hold several defects.
- **A merge you gave Owlery waits for neither.**

**Owlery now starts a session of the orchestrator where it started none.** Where a round leaves nothing open but defects that Owlery puts off by itself, it asks the orchestrator what they cost, and nothing else. This happens on a route without an inspection, and once the rounds have stopped fixing every defect. If that session fails by itself, or Owlery cannot read what it says a defect costs, Owlery asks you to file an issue for that defect, and the chain goes on. If you stop the session, or it reaches its time limit or its budget, the chain stops, as it does for every judgment.

**A work item with nothing left of its budget stops at that question.** No session starts, and the work item's line names the budget and what was spent. Before, Owlery put such defects off without a session, so the chain needed no budget there. Raise or clear the budget of "Each work item" in Settings, then press "Continue chain" in the work item's view, or "New inspection" where that stands in its place, and Owlery asks the question again.

**Owlery does not check what the orchestrator says a defect costs,** so a loss it calls a matter of time is under "Kept findings".

**On a public repository, these costs are public once the branch is pushed.** The committed `decisions.md` holds them. Owlery leaves them out of the pull request's body, where each defect's title and the orchestrator's reason for putting it off stand as before, and out of a release's list of decisions, where that reason stands.

Nothing changes in a pane, where the session's own fix pass takes each open defect, nor for a defect that an earlier build put off. Until the running Owlery has restarted on this build, its older background part still asks you to file an issue for each one.
