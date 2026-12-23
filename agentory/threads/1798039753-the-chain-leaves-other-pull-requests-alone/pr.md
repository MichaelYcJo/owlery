Closes #1892. A person can merge a work item's pull request on GitHub while Owlery's chain still runs on that work item. The chain did not look, so it ran its remaining stages on a branch whose work was already in, pushed the branch, and opened a second pull request nobody had asked for.

The chain now asks GitHub about the pull request the work item stores before each stage, also where one stage follows another without a pause. Where that pull request merged, the chain runs no further stage and says that it merged and that no step of the route is left. A pull request stored as closed is read too, since a person can reopen and merge it.

Before Owlery opens a pull request beside one the work item already has, it reads the earlier one once more, for the chain and for a press of "Open pull request" alike. Where the earlier one merged, or where it cannot be read, Owlery opens none and says why.

Some cases stay as they were. A stage that already runs at the merge, or that the chain has listed and that waits for its turn on the machine, still runs to its end. Where the read before a stage fails, the chain goes on and reads again before the next one. A pull request that a person opened and merged by hand, and that Owlery never stored, is not found, which #1899 holds.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
