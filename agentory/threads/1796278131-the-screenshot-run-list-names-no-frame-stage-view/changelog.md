# Changelog: the list of the screenshot run's views names the frame stage's view

Issue #495. `docs/design.md`, in both editions, lists the views the screenshot run takes, and the pull request that adds a view to the run adds it to that list. The run has taken the view of a work item whose frame stage failed since #52 merged, and the list did not name it.

- **Both editions name the view of a work item whose frame stage failed, with the failure under its approval line**, in the run's order, between the view of the work item judged direct and the view of the work item whose build of a phase failed. Every other view the run takes was already named, and the list names no view the run does not take.
- **The version moves to 0.3.4, and the inspection workflow that `pr-checks` installs in a connected repository reads the check at Owlery 0.3.4**, from the tag `v0.3.4` and from the branch `release/v0.3.4` until the tag exists.
