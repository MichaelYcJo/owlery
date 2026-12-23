# Changelog: a build that waits for archived work starts once that work merged

Issue #1884: a build that waits for other work of its release rests until that work has merged. Where you archived the other work item while its pull request was still open, Owlery stopped reading that pull request. If you then merged it on GitHub, the waiting build never started, and nothing said why.

## What changes

- **Owlery reads the open pull request of an archived work item while a build waits for it.** It reads it about every five minutes, and at once when a window connects or you have the lists read again. Once the pull request has merged and the base branch holds the merge, the build starts and you press nothing. This also holds where the archive removed the folder, where the branch is deleted, and after Owlery's daemon started again.
- **The waiting work item names the pull request.** It says that the other work item was archived and that its pull request, by its number, is still open, so you can see what is left to merge.
- **Owlery looks for a pull request you opened by hand.** Where the archived work item has no pull request in Owlery, or a closed one, and its branch was pushed, Owlery looks for an open one of that branch about every five minutes. It does not look where another work item of the repository has a branch of the same name.

## What stays

- Owlery does not merge a pull request it reads or finds this way and writes nothing to it, also where the work item's route gave Owlery the merge. You merge it on GitHub, or restore the work item.
- An archived work item that no resting build waits for costs no such call to GitHub.

## What this does not cover

- A pull request that was opened and merged between two looks is not found, and the build goes on waiting.
- With every window closed and nothing running, the daemon ends after a minute, also while a build waits. It reads the merge once you open Owlery again.
