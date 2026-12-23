# Changelog: a build that waits for archived work starts once that work merged

Issue #1884: a build that waits for other work of its release rests until that work has merged. Where you archived the other work item while its pull request was still open, Owlery stopped reading that pull request. If you then merged it on GitHub, Owlery did not see the merge, and the waiting build did not start.

## What changes

- **Owlery reads the open pull request of an archived work item while a build waits for it.** It reads it about every five minutes, and at once when a window connects or you have the lists read again. Once Owlery has read the merge and finds it on the base branch, the build starts and you press nothing, unless it waits for other work too. This also holds where the archive removed the folder, where the branch is deleted, and after Owlery's daemon started again.
- **The waiting work item names the pull request.** Where the sentence of the wait says that a work item was archived, and Owlery holds that one's pull request as open, the sentence now names the pull request by its number and says that it is still open, so you can see what is left to merge. Where the issue has a newer work item that is not archived, the sentence speaks of that one.
- **Owlery looks for a pull request you opened by hand.** Where the archived work item has no pull request in Owlery, or a closed one, and its branch was pushed, Owlery looks for an open one of that branch about every five minutes while a build waits. It does not look where another work item of the repository has a branch of the same name.
- **An archive or a merge that comes while Owlery reads whether a build has to wait is no longer missed.** Where you archived the other work item in that moment, or its merge was read then, the build went on waiting on what Owlery had read before. Owlery now reads the wait again once the waiting work item's run has ended. It also reads it again when you restore a waiting work item that you had archived during such a read.

## What stays

- This read and this look merge nothing and write nothing to GitHub, also where the archived work item's route gave Owlery the merge. You merge the pull request on GitHub, or restore the work item.
- For an archived work item that no resting build waits for, Owlery makes no such read and no such look.

## What this does not cover

- Where Owlery holds no open pull request of an archived work item, it looks for one only while a build waits, and only among the open ones. One that was opened and merged before a build waited, or between two looks, is not found, and the build goes on waiting.
- The look goes by the branch's name. Where a branch of the same name was made again outside Owlery, Owlery can take that branch's open pull request for the archived work item's, as it can for a work item that is not archived.
- With every window closed, nothing running and no work item waiting for an account's usage limit, the daemon ends after about a minute, also while a build waits for other work. It reads the merge once you open Owlery again.
