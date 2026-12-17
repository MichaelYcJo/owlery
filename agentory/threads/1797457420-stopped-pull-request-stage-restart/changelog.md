# Changelog: a pull request stage that stopped can be started again from the work item's view

Issue #1374: a work item whose chain stopped at its pull request stage could not start that stage again, so its pull request kept an old body or none, and the stopped line stayed on the work item.

- **A work item whose pull request stage stopped at a cleared head shows "Retry pull request" in its view's pull request section.** A press runs that stage alone: the daemon pushes the head, finds or opens the pull request and writes its body. No review round, broad gate or inspection runs, and no agent session starts. The chain then rests at the end of its route with the sentence that the pull request carries the cleared commit.
- **The control stands in place of "Open pull request".** The section's sentence names the failure of the stage and the cleared commit. The daemon judges each press by the same rule the window draws the control by, and shows its refusal under the button. A press that finds a commit made after the cleared one rests the chain and says why, so the person meets the way back to a cleared inspection and not a round the press did not name.
- **A window of an earlier build presses "Open pull request" in that state and is refused with the sentence that the work item offers no pull request.** A daemon of an earlier build answers the new press as a request it does not know, and the window shows that refusal. No stored file changes its form.
- **`docs/architecture.md`, `docs/product.md` and `docs/design.md` state the rule**, each with its Korean edition.
- **The screenshot run's scene holds a work item whose pull request stage stopped with no pull request stored**, so the new view `pull-request-retry` shows "Retry pull request" in its place.
