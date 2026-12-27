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
  - GitHub's merge queue let the pull request go
  - for an hour Owlery could not read what the merge needs
- **You are told of a reason once, and not at each read.** At a new commit you are told again only where the pull request still is not at the branch's commit, where a check waits for you, or where the queue let that commit go too. As with other notifications, none comes for a work item you muted or whose view you have in front.
- **Wherever Owlery does not make a merge you gave it, the pull request says why.** It says so too while the chain runs, while your change of the route waits for its commit, and where a read failed.
- **Owlery reads whether GitHub's merge queue still has a pull request.** Once the queue let it go, put it back or merge it on GitHub. Owlery asks again by itself only once the head or the checks change. The dialog "Open a release" says this of a release's pull request too, with no notification yet.
- **A bot's review that requests changes is told once** where it holds a merge you gave Owlery. A person's review was told before.
- **The wait ends as the pull request merges, whoever merged it.** The line then says "Merged", unless something else of the work item asks for you, such as a step you have not marked taken.

**What to know:**

- Before the inspection is cleared, only a worktree or a branch that is gone puts the line under "Needs you". The pull request says the other reasons without it.
- Where the queue takes a pull request back and lets it go a second time at the same commit, the line waits for you again with no second notification.
- A reason that began while Owlery's background part was not running can come with no notification. The line names it once Owlery has read the pull request.
