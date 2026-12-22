# Changelog: a repository names the CI check that runs its suite

Issue #1795: a repository whose CI runs its suite had no way to say so to Owlery, so the suite ran on the machine before each inspection and again on the pull request. A repository can now name the check. Where it does, Owlery's chain takes no run of the suite on the machine, and each merge Owlery makes of a work item's pull request at a cleared head waits for that check. A repository that names none keeps the local run before the inspection.

This part takes the local run away under a named check and has every text say so.

- **The chain takes no local run of the broad gate where the work item's base names a check.** The inspection is owed once the review rounds settle, in the daemon's chain and in a pane's. The other checks of the inspector module still run on the machine first. A merge of the base that keeps the inspection owes no run either.
- **The local run comes back where the name cannot be read.** A value that does not read, or a base git cannot read, takes the local run, and Owlery says why it runs. A work item cleared with no local run owes that run before its next step once its base stops naming a check.
- **A name that reaches a cleared branch owes the inspection again where the branch changes a workflow or an action.** The inspection was made on a base that did not name the check, so the change is inspected again on the base that does. The sheet says that the inspection lapsed and why, Owlery's merge waits, and one inspection of the merged head settles it. A pane's chain owes the same. The pull request check on GitHub does not read this and still passes.
- **The inspector is told which check answers for the suite.** Its prompt says that the absent local run is no ground for `withheld` or `undecided`. It names each value of the key the branch changes and, under a name, each workflow or action file the branch changes, and asks whether the check still runs the `Broad gate` command.
- **The inspector withholds on a branch that takes the suite out of the named check.** A change after which the check no longer runs the `Broad gate` command, and which the issue does not ask for, is a ground of `withheld`.
- **The roles' texts and the policy documents say who runs the broad gate in each case.** An open row of `gaps.md` that waits for the broad gate is answered by the named check on the pull request's head where no local run is owed.
- **The inspection sheet and the pull request's body say that the named check runs the suite in the place of a run on this machine.** Three messages that promised the broad gate now name each check owed on the machine: the button of a new or a first inspection, the settlement past the ceiling of rounds, and the pull request check's reason under a verdict that is not cleared.
- **`docs/architecture.md` says over which open row an inspector withholds.** It named each row the daemon stops on, and an inspector withholds over fewer.

## The first part, merged as pull request #1804

- **`agentory/config.json` takes `Test runner`.** Its value is the name of a check as GitHub lists it on a pull request. An absent key or `local` means what held before. Owlery reads the key at the base and never at the branch's own head, so a branch cannot name its own check.
- **A merge of a work item's pull request waits for the named check.** Owlery's own merge of one, and a person's press of "Merge", go through only where the check passed at the pull request's head. The view says which check it waits for and its state. A press on a hotfix branch without a cleared inspection reads no such check, and neither does Owlery's merge of a release's or a settle's pull request.
- **Both bases are read.** Where the pull request merges into another branch than the work item's stored base, the key is read at that branch too. Two bases that name different checks hold the merge, and so does a base git cannot read. Where the clone lacks the branch the pull request merges into, the sentence says to fetch it, and that hold stands for a repository that names no check too.
- **A later workflow run replaces an earlier one as a whole.** A job of an older run that passes late hides no failure of the newer run.
- **The pull request check asks for no gate record under a named check.** The body and the inspection sheet name the check beside what they say of the gate.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-22 | Where a work item's base names a check in `Test runner`, Owlery's chain and a pane's owe the inspection with no run of the broad gate on the machine, and the inspector is told that the check answers for the suite. | The check runs the suite on the pull request's head, and each merge Owlery makes at a cleared head waits for it, so the local run was a second run of the same command. | Issue #1795, commits b71ffca50 and 733126431 |
| 2026-12-22 | A merge of the base that brings the name of a check to a cleared branch that changes a workflow or an action owes the inspection again. | The cleared inspection stood on a base that did not name the check, so no record shows that it judged the change for that check. | Issue #1795, `trail/rounds/round-5.md` finding 1 |
| 2026-12-22 | An inspection after an earlier verdict reads the workflow and action files the branch changed, unless an earlier section judged them for the named check and none changed since. | A run after a `withheld` verdict read only the repair and could clear a change to the check that no run had judged. | Issue #1795, `trail/rounds/round-5.md` finding 2 |
| 2026-12-22 | An inspector withholds on a change after which the named check no longer runs the `Broad gate` command, where the issue does not ask for the change. | With no local run, a branch could otherwise take its own suite away. | Issue #1795, commit 0c9d891c0 |
| 2026-12-22 | A repository can name the check that runs its suite in `Test runner` of `agentory/config.json`, and a merge of a work item's pull request, Owlery's or a person's, waits until that check passed at the pull request's head. | A repository whose CI runs the suite had no way to have a merge stand on that run. | Issue #1795, commits 36f37978e, db902761d and 33106e55b |
| 2026-12-22 | The pull request check asks for no record of the broad gate where the base names a check. | The named check's pass at the head stands in the record's place. | Issue #1795, commit c6d85953e |
