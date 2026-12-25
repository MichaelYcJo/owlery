# Changelog: no merge at a commit you have just moved on from

Issue #705: when you changed a work item's route just as Owlery was about to merge its pull request, Owlery could still merge the commit from before your change. You could take the merge back and find the work merged. The button "Merge" had the same gap: a change of the route that you made after the press did not stop it.

## What changes

- **A change of the route stops a merge that GitHub has not been asked for yet.** Just before Owlery asks GitHub to merge a work item's pull request, it looks once more at the pull request's base, at the branch, at the route and at whether the work item's chain runs. It merges nothing where one of them stands in the way. Owlery's own commits in that worktree and the start of its chain wait until the look and the merge have ended, so neither can slip in between.
- **"Merge" says why it did not merge.** Where you changed the route after the press, or the branch gained a commit meanwhile, the press is refused with a sentence that names the reason. Press "Merge" again if the work should still merge.
- **Neither merge waits for something that is under way in the worktree, such as a commit.** A hook can hold a commit for minutes. The press is then refused, and you can press again once that has ended. A merge you left to Owlery is asked again at a later read of the pull request, and other pull requests are not held up.

## What to know

- Where a hook had already refused the commit of a change of the route when you press "Merge", that change does not stop the press: the press is your newer word.
- Once GitHub was asked to merge, a change of the route no longer stops that merge.
- While GitHub answers, a save or a commit you make in that worktree from Owlery's window waits, normally for seconds.
