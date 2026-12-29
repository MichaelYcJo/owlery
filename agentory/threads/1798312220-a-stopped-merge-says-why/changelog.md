# Changelog: a merge you gave Owlery says why it waits, and a release that stops tells you

Issues #996 and #2016: a work item's merge you gave Owlery could stand still for a reason that only you could end, while its line did not ask for you and nothing told you. A release whose merge you gave Owlery could stop the same way, and only its row in the dialog "Open a release" said so.

## The merge of a work item

- **A merge that only you can let go puts its work item under "Needs you".** The line names the reason, a notification says the same words, and the pull request in the work item's view says it in full. The reasons it names, beside those it named before:
  - the pull request is a draft
  - it merges into another base than you chose, or into one you merge yourself
  - the base is not one Owlery can follow on GitHub, or GitHub allows no way to merge into it
  - a step left for you holds the merge
  - the work item's worktree or its branch is gone
  - the pull request is not at the branch's last commit, and nothing of the work item runs that could bring the two together
  - the branch has more than one open pull request
  - Owlery cannot bring the branch up to its base until you act, as where the worktree holds a file no commit holds or a rebase you have not finished. Once you have acted, Owlery goes on by itself
  - Owlery cannot write the inspection into the pull request's body until you act, as where you removed or doubled a line that marks its section there
  - a check the merge needs ended without judging the work, or GitHub still does not list it five minutes after Owlery first missed it, with no workflow run left to end
  - GitHub waits for an approval of a workflow
  - GitHub's merge queue let the pull request go
  - a commit the merge waits for was refused, as by a hook of the repository: of your change of the route, a step you marked as taken, a heavy decision you reversed, or a new name of the branch
  - for an hour Owlery could not read what the merge needs
- **You are told of a reason once, and not at each read or each start of Owlery.** At a new commit you are told again of a reason that still holds, except where it does not turn on the commit: a draft, a base Owlery does not merge into, a step left for you, a second open pull request, a branch Owlery cannot bring up to its base, a body it cannot write into, a worktree or a branch that is gone, a commit that was refused, or an hour of failed reads. A refused commit is told again only for another one, such as of another route you chose, whatever refused it. As with other notifications, none comes for a work item you muted or whose view you have in front.
- **A step you marked as taken is no longer counted as one you have not taken.** The pull request says that the merge waits for the commit of your mark, which Owlery makes.
- **A refused commit no longer sends you to GitHub to merge while a word of yours waits too.** Where Owlery could not commit the branch's new name or your change of the route, and your reversal of a decision or your mark of a step waits as well, the pull request does not offer the merge on GitHub, which would go out without it. Another reason the pull request gives, such as a merge queue that let it go or an hour of failed reads, can still offer that merge.
- **Wherever Owlery does not make a merge you gave it, the pull request says why.** It says so too while the chain runs, while your change of the route waits for its commit, and where a read failed. After an hour of failed reads that followed a merge Owlery asked for, it says that Owlery does not know whether GitHub made that merge, or that the last read found the pull request still open. Where GitHub had taken the merge and something other than the pull request could not be read, it says only that Owlery could not read what the merge needs.
- **Owlery reads whether GitHub's merge queue still has a pull request.** Once the queue let it go, put it back or merge it on GitHub. Owlery asks again by itself only once the head or the checks change.
- **A bot's review that requests changes is told once** where it holds a merge you gave Owlery. A person's review was told before.
- **The wait ends as the pull request merges, whoever merged it.** The line then says "Merged", unless something else of the work item asks for you, such as a question you have not answered.

**What to know:**

- Before the inspection is cleared, only a worktree or a branch that is gone, a last commit in which Owlery no longer finds the work item's records, or a refused commit of your change of the route or of the branch's new name puts the line under "Needs you". The pull request says the other reasons without it.
- Where something keeps Owlery from bringing the branch up to its base, you are called once it still does at least five minutes after Owlery first met it, since you may be working in that worktree. The pull request says why from the start. You are not told again where it ends and another such reason comes before a chain of the work item has run.
- While a pane of the work item runs a stage, or an agent its session started has not ended, the merge of the base waits, also where that stage or agent never ends by itself. The line reads "Working", except for an agent of an older pane while a newer pane of the work item is open: the line then reads the newer one, and can say "Cleared". The pull request says what it waits for. Closing the pane ends it.
- Where the queue takes a pull request back and lets it go a second time at the same commit, the line waits for you again with no second notification.
- Where Owlery's background part stops right after a read that failed, it can ask GitHub once more for a merge that GitHub had taken.
- A workflow whose job waits for a reviewer of its environment does not call you. GitHub gives a wait for a timer the same status, and that one ends by itself.
- A reason that began while Owlery's background part was not running can come with no notification. So can one that Owlery found, with no window open, right after that part started or right before it was stopped. The line names it once Owlery has read the pull request.

## The close of a release

- **A release whose merge you gave Owlery tells you when its close waits for you.** One notification names the release and its repository and says what stopped it:
  - GitHub did not merge the pull request, or its merge queue let it go
  - a review requests changes
  - a check stops the merge, as where it failed, ended without judging or is not listed by GitHub, or where a workflow waits for an approval
  - the pull request waits for you, as where it is a draft or was closed without a merge, or where, once Owlery has begun the close, another pull request is open into the release's branch or you archived the last work item of the release
  - the settle waits for you, as where a version file cannot be moved or your git could not sign the settle's commit
  - the release's tag waits for you, as where a tag of its name stands on another commit or your git could not sign it
  - for an hour Owlery could not go on with the release's close, since each try ended at a read or a write that failed
- **You are told of a stop once, with a window open or without one.** Each line of that list is one reason. You are told again of another of them, of the same one at another commit, of another such hour, and of another pull request open into the release's branch once the one you were told of is gone. Where the settle's pull request and the release's own both wait for you at one commit, you are told of the first alone. A stop that comes while the dialog "Open a release" of that repository is open in the window you have in front is not told, then or later.
- **A click on the notification opens the dialog "Open a release" of the release's repository**, whose row says in full what the close waits for.

**What to know:**

- A release you kept the merge of tells nothing, as before. Its row says what it waits for.
- Nothing is told of the close's wait for work of the release that is still to merge, since each work item says its own hold. While such work is open, you can still be told of another stop: once the release's pull request was closed without a merge, once it has merged, as where its tag waits for you, or where that work is work whose merge you gave Owlery, which a close that has begun goes on without.
- Before Owlery has begun the close, or once Owlery has read that you stopped it by closing the settle's pull request, nothing is told of a pull request open into the release's branch, or of a release with no work item left that is not archived. The release's row says so.
- Once the close has begun, a notification can name a wait that ends by itself: over a pull request you merge or close just as Owlery reads the branch, or over one opened outside Owlery for a work item whose merge you gave it, until Owlery finds that pull request.
- A stop that ended and comes back at the same commit is told once more where Owlery's background part started again in between, or where you were told of another stop in between.
- With no window open, Owlery's background part ends about a minute after its last work, and a release that waits, such as for a check of its pull request, does not keep it. A stop that comes after that is told once you open Owlery again.
- A stop that Owlery found right after its background part started, with no window open, or right before that part was stopped, can come with no notification. The release's row says it.
- With no window open, more than three notifications that come together can go as one that counts them. A click on that one opens the window alone.
- Where another dialog is open in the window, the click brings the window forward and opens nothing over that dialog.
