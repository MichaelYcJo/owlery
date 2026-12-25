# Changelog: a work item whose chain stopped offers "Continue chain" in its view

Issue #927: when a work item's chain stopped, its view said why and often offered no way to go on. A branch that held a build had no way to a first inspection from its view until its pull request was open.

- **"Continue chain" stands in the view of a work item whose chain stopped.** A press goes on at the next step the work item's records owe, whatever stopped the chain. A review round that finished does not run again, and nothing the route owes is passed by.
- **"First inspection" stands as soon as the branch holds a build and no verdict.** It no longer waits for an open pull request, except on the direct route.
- **On the "Review only" route, "Continue chain" also starts the review** of a branch that holds a build the review does not cover yet.
- **"New inspection" stands where it did:** after a commit that lapsed the inspection, and after a verdict that withheld it or stayed undecided. It stands there in place of "Continue chain" when the chain stopped too.
- **A chain that waits offers none of the three.** What it waits for starts it, such as your answers to its questions or the reset of the usage limit.
- **A branch that holds no work records shows no such button,** as in a repository you have not set up for the Owl Chain. Its pull request's section says that the records have to be set up first. Before, "First inspection" stood there once a pull request was open, and every press was refused.
- **On a route that takes no inspection, the pull request's section no longer says that the pane's chain gives one.**
- **"Retry pull request" and "Merge" stay as they were.** "Retry pull request" stands instead of "Continue chain" where the inspection is cleared and only the pull request's stage failed. "Merge" is still the way on after GitHub refused a merge at a cleared head.

The button stands at the foot of the view, in the Changes tab's bar, in the head of a file you edit, and in the pull request's section beside "Open pull request" or beside a "Merge" that is off or that merges a hotfix branch. Where the chain cannot start, the reason stands under the button. That is so while the worktree holds a change you have not committed, and while a pane of the work item runs a stage of its own chain.
