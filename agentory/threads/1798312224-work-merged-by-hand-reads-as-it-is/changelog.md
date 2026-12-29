# Changelog: Owlery can now find work you merged on GitHub yourself, a merged work item says when its branch goes on, and a question nobody decided before the merge stays with you as a step

Issue #2013. Two sentences about work a person merged on GitHub by hand were false, and a question could be lost. A build that waited for an archived work item said that it "was archived without a merged pull request", though you had merged it, and waited on. And a work item whose branch you went on with after the merge read "Merged", as if nothing were left. And where an agent had asked a question that nobody decided before the merge, no later run came to decide it, and nothing told you of it.

## A build or a release that waits for your merge finds it

- **Owlery now looks for the merged pull request also where your clone keeps no sign that the branch was pushed, or holds no branch of the work any more.** It looks by the branch's own name, and takes the pull request as the work item's where git shows that it is. The build then stops waiting for that work by itself. This matters for a merge that did not close the issue the build waits for: where GitHub says that a commit in the base closed it, the build already went on.
- **For such work it looks only while something waits**: a build that comes after it, or the close of a release that holds it, where the work item is not archived. Owlery waits five minutes between two looks, so the wait can go on for some minutes after your merge.
- **Where Owlery finds no merge, the wait says what it knows**: the work item "was archived, and Owlery knows of no merged pull request of it". It no longer says that none merged.

**What it still does not find.** The build then keeps waiting. "Start without…" in the waiting work item's view starts it.

- A pull request from a branch you pushed under another name, where nothing in the clone gives that name any more.
- A pull request from a branch you pushed under its own name, where the branch's upstream still names another branch that is gone and your clone keeps no other sign of the push.
- A pull request older than the 100 newest merged ones of the repository.
- A merge of which your clone holds nothing, once the branch is gone from it. After a fetch that brings the base with the merge, Owlery can tell a squash or a merge commit at its next look, and a rebase only where its last commit changes the work item's records.
- Any merge while another pull request with the branch's name is open and your clone keeps no sign that the branch was pushed. Owlery cannot tell whose the open one is, so it takes neither.
- A merge of work whose records Owlery does not know, or of an archived work item whose branch name another work item has too.
- Work that reached the base with no pull request, as by a merge you pushed yourself.

A release's close that finds no merge says the same as before.

**What it can still take wrongly.** Two work items that are not archived can have the same branch name, as where you removed the first one's worktree and branch by hand. As before, Owlery can then store the merge of one for the other (#2148).

## A merged work item says when its branch goes on

- **The line says "Merged, 2 commits since"** where the branch holds commits that the merged pull request does not. This holds whoever merged it.
- **The view says what to do with them**: "Pull request #12 merged. It does not hold 2 commits of the branch, which a new work item takes on." The work item stays finished, and "Archive" stands beside the sentence as before.
- **Merge commits, commits that change the work item's records alone and commits the base holds are not counted.** The base is the work item's base branch, and the branch the pull request merged into, on the remote of that repository. A branch of the same name on another remote, such as one you deploy from, does not stand for it. Bringing the base into the branch after the merge changes no number.
- **Where your clone does not hold the commit that merged, the view says that Owlery cannot tell.** This happens where GitHub updated the branch right before the merge and the branch holds commits that Owlery did not push. The line then says "Merged". Once a fetch brings that commit, the count follows. A fetch no longer brings it where the branch is deleted on GitHub.

**What to know.**

- A second pull request from the same branch is not followed. After it merges by a squash, the line goes on counting its commits, since the first pull request does not hold them (#2145).
- A commit that merged and that you then amended or rebased on the branch can count again.
- Where no remote of your clone names the pull request's repository by its address on github.com, as with a host alias of your SSH configuration or on GitHub Enterprise, every remote's branch of the base's name stands for the base. Commits you pushed to that branch of one of them are then not counted.
- Where your clone holds no copy of the base, or one older than what the branch took from elsewhere, such as from your fork, commits the branch took from it can count as the branch's own.
- Where the work item's own base is a branch of your fork, commits you pushed to that branch are not counted, though the pull request's base may not hold them.
- Where the work item's base is a branch of your clone and not a remote's, a fetch alone does not lower the count. It is read again once your base or the work item's branch moves, or once Owlery's background part has restarted.
- An archived work item says "Merged" alone, and so does one from before Owlery recorded the commit a work item starts from.

## A question nobody decided before the merge stays with you as a step

- **A question an agent asked while it built, reviewed or inspected the work, and that nobody decided before the merge, becomes one step for you**, "Answer a question nothing ruled on: …", whoever merged it. The line counts it, "1 step for you", and the view lists it under "Steps for you" with the question's options and its default, where it has them. "Mark taken" ends it.
- **What Owlery could not commit of the last stage is kept too.** Where a hook had refused the commit of what a stage decided, asked or left to you, Owlery now adds that to the work item's record after the merge, with the steps, in one commit on the merged branch.
- **You see the same step while the work item is archived or its worktree is gone, as long as its branch stands.** Owlery writes nothing then. It writes the step once a merged work item's worktree stands again. Where the work did not merge, the step goes once the worktree is back, and the next run decides the question.
- **An answer you give in "Settle the records…" ends the step as well**, where the work item's worktree still stands on its branch with no merge or rebase under way.

**What to know.**

- At the first start of this version, a work item that merged earlier and is not archived gets its step too, where its record holds such a question. So its branch can gain a commit.
- Owlery writes the step only while its window is open.
- The questions you are asked before the build, and one the work waits for you to answer, get no step. They stay the questions they were, and you answer them where you did before.
- "Mark taken" does not answer the question for a settle, which reads the main checkout's record. The view says so.
- "Settle the records…" does not ask you an inspector's question. You find it as the step of the work item alone, which a settle leaves in place.
- Where you answered in a settle on another machine, or while the worktree could not take the answer, the step still stands. It says that this record holds no ruling and that your answer stands. You mark it taken.
- An archived work item offers no "Mark taken". Restore it first.
- Where you delete both the worktree and the branch after Owlery committed the step, the line keeps it only until Owlery's background part restarts, and then it goes, answered or not. Where you take Owlery's commit off the branch, as with `git reset --hard`, what a hook had refused goes with it. So answer the step first.
- Where you deleted both before Owlery had committed the step, the step can stay on the line instead. Archive or delete the work item to take it off.

## Until Owlery has restarted

Until the running Owlery has restarted on this build, its older background part looks for merges as before, keeps the old sentence and sends no count, so the line says "Merged". It writes no step for such a question either.
