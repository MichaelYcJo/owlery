# Changelog: a merge that a usage limit stopped goes back to the crafter by itself

Issue #1738: where Git could not merge the base branch into a work item's branch alone, Owlery handed the merge to the work item's crafter. If a usage limit held that session or ended it, Owlery counted the merge as tried. After the limit reset, the work item's chain started again and ended with nothing to do. The pull request then said that the merge was yours, though only the limit had stopped it.

## What changes

- **The merge goes back to the crafter once the limit lets the chain go on.** You press nothing. It also goes back where you raise the share of the limit at which runs are held, or give the work item an account with room. Owlery hands the merge over when it next reads the pull request, which can take up to 5 minutes after the chain has started.
- **The pull request says so while the chain waits.** It names the base and the files in conflict, and says that the merge goes to the crafter once the limit lets the chain go on. Meanwhile Owlery starts nothing for that merge, and it brings other work items of the same base up to date.
- **"Start now" reaches the merge.** Before, the press started a run that found nothing to do, and the merge still waited. Now the run after it, which takes the merge, is not held by the limit either.
- **The crafter is told which files an ended session left.** A file that no commit holds would stop the chain after the merge, so the next session's prompt names each one, to commit or to remove.

## What stays

- Where the limit names no time at which it resets, the chain stops and the merge is yours, as before.
- Where a session ended without a merge for another reason, the chain stops and the merge is yours, as before.
