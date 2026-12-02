# Changelog: a review that does not converge no longer stops the work item

Issue #538. The daemon's chain stopped for the person at three places: at the ceiling of review rounds, at the orchestrator's `no` on convergence, and at an inspector's `undecided` verdict past the ceiling of rulings. Each stop held a work item that the agents could not settle themselves, though the person reads every pull request before the merge. The agents now judge first, and only what they cannot settle is carried to the person, who reads it under `Read before merging` before the merge.

### Changed

- **A round past the ceiling is settled, not stopped.** At the ceiling of rounds, after a `no` on convergence, and after any earlier settlement, the daemon asks the orchestrator to settle each open finding of the round as `fix`, `reject` or `defer`. The settlement is recorded as one decision of the kind `route` by the orchestrator, with a `heavy:` line where a finding is deferred. A finding settled `reject` or `defer` is closed in the round's record in the same commit, `rejected` or `deferred decision <id>`, and a finding settled `fix` goes to the fix pass with the settlement's grounds. The chain goes on and never rests `stopped` for want of a person's word.
- **A deferred finding is shown to the person before the merge.** The decision's `heavy:` line puts it at the top of the pull request's body under `## Read before merging`, and holds a merge the person delegated until the person's look holds it.
- **A person's start is no answer to a judgment.** A start of a chain no longer counts as the answer to the orchestrator's judgment of convergence, so a `no` an earlier build recorded asks the judgment again.
- **An inspector's question past the ceiling of rulings may be carried to the person.** The inspector's `undecided` verdict is still ruled on by the orchestrator, for the first two verdicts as before. At the third, the ruling may also be `defer`: the daemon records the question as a decision of the kind `route` by the orchestrator whose `heavy:` line says that the question stands unanswered in the merged code unless the person acts on it, and the pull request shows it under `## Read before merging`.
- **Past the ceiling the inspector offers `cleared` and `withheld` alone.** Every later inspection's prompt names the carried questions by their decisions' ids and says that a verdict of `undecided` fails the stage. Owlery writes no verdict of it, and the stage fails with the sentence "its verdict is `undecided`, and this inspection offered `cleared` and `withheld` alone, since the ceiling of rulings is past".
- **A cut between an `undecided` verdict and its ruling is recovered.** The ruling now runs at the start of the next turn of the chain, from the branch's own commits, so a daemon that ended after the verdict and before the ruling asks the ruling and not another inspection.
- **A settlement's record is read back before its decision is written.** A round record that cannot take the settlement's close blocks refuses the settlement before the decision is written, so no decision, close block or commit is left behind.
- **The orchestrator's and the inspector's definitions say so.** `apps/desktop/role-bundle/agents/orchestrator.md` gives the settlement's form and the `defer` ruling, and drops the argument for the stops; `apps/desktop/role-bundle/agents/inspector.md` says that a question the orchestrator carried ends the inspector's questions.

### What stays as it is

- The chain command of a pane keeps its stops at the ceiling of rounds and at a `no`, and its inspector keeps all three verdicts: the daemon's order reads the run's `settles` field, which is false there.
- This work item carries no version move, and `docs/` is the settle's.
