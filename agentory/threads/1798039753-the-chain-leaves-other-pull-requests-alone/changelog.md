# Changelog: Owlery opens no second pull request after you merge the first on GitHub

Issue #1892: while Owlery's chain ran on a work item, it did not check whether the work item's pull request had merged. If you merged it on GitHub meanwhile, the chain ran its remaining stages on a branch whose work was already in, pushed the branch, and opened a second pull request that nobody had asked for.

## What changes

- **The chain reads the pull request before each stage, the first after a start among them.** Where GitHub says that it merged, the chain stops before that stage. It says that the pull request merged and that no step of the route is left, and the work item shows the pull request as merged. A stage that runs when you merge still runs to its end, and so does one that the chain has already listed and that waits for its turn on the machine.
- **A pull request that was closed counts too.** If you reopened it on GitHub and merged it, the next read finds the merge.
- **Before Owlery opens a pull request beside one the work item already has, it reads that one once more.** This holds for the chain and for your press of "Open pull request". Where the earlier one merged, or where Owlery cannot read it, Owlery opens none and says why.

## What stays

- Where the read before a stage fails, as with no network, the chain goes on with the stage, and reads again before the next one.
- A work item that has no pull request yet costs no further call to GitHub.
- A pull request you closed on GitHub without merging does not stop the chain, which opens another one as before.

## What this does not cover

- A merge in the moment between Owlery's last read and the opening of the new pull request is not seen, and the second one opens.
- Owlery pushes the branch before that last read. Where a pull request that Owlery still holds as closed has merged, a press of "Open pull request" is refused only after the push, so a branch that GitHub deleted at the merge can come back.
- A pull request that you open and merge by hand while the chain runs, and that Owlery never stored, is not found. Issue #1899 holds it.
