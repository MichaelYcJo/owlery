# Changelog: a merge that a usage limit stopped goes back to the crafter by itself

Issue #1738: where Git could not merge the base branch into a work item's branch alone, Owlery handed the merge to the work item's crafter. If a usage limit held that session or ended it, Owlery counted the merge as tried. After the limit reset, the work item's chain started again and ended with nothing to do. The pull request then said that the merge was yours, though only the limit had stopped it.

## What changes

- **The merge goes back to the crafter once the limit lets the chain go on.** You press nothing. It also goes back where you raise the share of the limit at which runs are held, or give the work item an account with room. Owlery hands the merge over at a read of the pull request after the chain has started. The first such read can take up to 5 minutes, and where another work item of the same base is being brought up to date by then, yours waits for it.
- **The pull request says so while the chain waits.** It names the base and the files in conflict, and says that the merge goes to the crafter once the limit lets the chain go on. Meanwhile Owlery starts nothing for that merge, and it brings other work items of the same base up to date.
- **"Start now" reaches the merge.** Before, the press started a run that found nothing to do, and the merge still waited. Now the run after it, which takes the merge, is not held by the limit either, unless Owlery's daemon starts again between the two runs.
- **The crafter is told which uncommitted files stood before the merge.** A change outside the work item's directory that no commit holds stops the chain after the merge. An ended session may have left such a change, and so may you. So the prompt names each path. The crafter commits what belongs to the merge, undoes what is plainly a session's draft, and leaves anything else for you.
- **The chain stops at once where waiting would not help.** A limit can end the session right after an edit over which Git refuses to take the unfinished merge back. The chain then stops with Git's words, and does not wait for the limit first. It does the same where the session rewrote a commit of the branch.
- **Owlery keeps what you resolve in a merge it left to you.** Before, a start of the chain could take such a merge back, with a resolution you had staged and not committed. Now your press of a start, and a start Owlery makes because the base moved, are refused while the merge stands under way, and the refusal says so. A start after a rest, "Start now" among them, still takes back a merge that was under way when the chain rested.

## What stays

- Where the limit names no time at which it resets, the chain stops and the merge is yours, as before.
- Where Git refuses to begin the merge, because it would write over a change that no commit holds, the chain stops with Git's words and the merge is yours, as before.
- Where a session ended without a merge for another reason, the chain stops and the merge is yours, as before.
