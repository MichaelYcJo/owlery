# Changelog: a merge you gave Owlery says why it waits

Issues #996 and #2016: a merge you gave Owlery could stand still for a reason that only you could end, while the work item's line did not ask for you and nothing told you.

## The merge of a work item

- **A merge that only you can let go puts its work item under "Needs you".** The line names the reason, a notification says the same words, and the pull request in the work item's view says it in full. The reasons it names, beside those it named before:
  - the pull request is a draft
  - it merges into another base than you chose, or into one you merge yourself
  - the base is not one Owlery can follow on GitHub, or GitHub allows no way to merge into it
  - a step left for you holds the merge
  - the work item's worktree or its branch is gone
  - the pull request is not at the branch's last commit, and nothing of the work item runs that could bring the two together
  - the branch has more than one open pull request
  - a check the merge needs ended without judging the work, or GitHub still does not list it five minutes after Owlery first missed it, with no workflow run left to end
  - GitHub waits for an approval of a workflow
  - GitHub's merge queue let the pull request go
  - a commit the merge waits for was refused, as by a hook of the repository: of your change of the route, a step you marked as taken, a heavy decision you reversed, or a new name of the branch
  - for an hour Owlery could not read what the merge needs
- **You are told of a reason once, and not at each read or each start of Owlery.** At a new commit you are told again of a reason that still holds, except where it does not turn on the commit: a draft, a base Owlery does not merge into, a step left for you, a second open pull request, a worktree or a branch that is gone, a commit that was refused, or an hour of failed reads. A refused commit is told again only for another one, such as of another route you chose, whatever refused it. As with other notifications, none comes for a work item you muted or whose view you have in front.
- **A step you marked as taken is no longer counted as one you have not taken.** The pull request says that the merge waits for the commit of your mark, which Owlery makes.
- **Wherever Owlery does not make a merge you gave it, the pull request says why.** It says so too while the chain runs, while your change of the route waits for its commit, and where a read failed. After an hour of failed reads that followed a merge Owlery asked for, it says that Owlery does not know whether GitHub made that merge, or that the last read found the pull request still open. Where GitHub had taken the merge and something other than the pull request could not be read, it says only that Owlery could not read what the merge needs.
- **Owlery reads whether GitHub's merge queue still has a pull request.** Once the queue let it go, put it back or merge it on GitHub. Owlery asks again by itself only once the head or the checks change. The dialog "Open a release" says this of a release's pull request too, with no notification.
- **A bot's review that requests changes is told once** where it holds a merge you gave Owlery. A person's review was told before.
- **The wait ends as the pull request merges, whoever merged it.** The line then says "Merged", unless something else of the work item asks for you, such as a question you have not answered.

**What to know:**

- Before the inspection is cleared, only a worktree or a branch that is gone, a last commit in which Owlery no longer finds the work item's records, or a refused commit of your change of the route or of the branch's new name puts the line under "Needs you". The pull request says the other reasons without it.
- Where the queue takes a pull request back and lets it go a second time at the same commit, the line waits for you again with no second notification.
- A workflow whose job waits for a reviewer of its environment does not call you. GitHub gives a wait for a timer the same status, and that one ends by itself.
- A reason that began while Owlery's background part was not running can come with no notification. So can one that Owlery found, with no window open, right after that part started or right before it was stopped. The line names it once Owlery has read the pull request.
- Where Owlery could not commit the branch's new name or your change of the route, the pull request offers the merge on GitHub also while your reversal of a decision, or your mark of a step, is in no commit yet. A merge on GitHub then goes out without it. The work item's view says when a word of yours was not committed.
