# Changelog: a merge with a later edit is taken back

Issue #1875: where Git cannot merge the base branch into a work item's branch alone, Owlery hands the merge to the work item's crafter. If the session ended with the merge unfinished after it had edited a file it had already staged, Git refused to undo the merge. The merge then stayed in the worktree for you to clean up. Where Git did undo a merge, it dropped what the session had written in it, and nothing said so.

## What changes

- **Owlery undoes a merge it began also where a file in it was edited again.** You no longer clean such a merge up by hand. After a usage limit that names its reset, the chain waits for the limit and goes on, where it used to stop.
- **It first keeps a copy of what would be lost.** The copy holds each file of the merge that somebody changed after Git wrote it, whether the crafter, a hook or you, and a staged version that differs from the file. The copies are plain files in the folder `taken-back` of Owlery's run folder. What is saved while Owlery copies goes into a further copy. If Owlery cannot make a copy, or something keeps writing in the merge, it leaves the merge under way and says why. A file saved at the very moment Git undoes the merge can still go without a copy.
- **Owlery tells you where the copy is.** The message names the files and the folder. It stands where the chain stopped, under the crafter's place in the approval line, or in the reason a start was refused. In that last case the next start goes on. If Owlery's background process is ending while it undoes the merge, the message can stand in its log alone, or be missing.
- **The advice for a merge that is left to you warns you first.** It now says that `git merge --abort` drops what the merge's files hold, so that you copy what you want to keep.

## What stays

- Owlery undoes only the merge of the base's commit that it began. Before, it also undid a merge of another commit that was under way when the crafter's session ended. It now leaves that merge as it is, and where the chain stops, the message names it.
- Where something else keeps Git from undoing the merge, such as a lock of another Git command, the merge stays and the message says why.
- Archiving a work item keeps its copies, and so does removing its repository from Owlery without deleting its work items. Deleting a work item together with its worktree deletes its copies. The dialog names each text they hold, and the delete then runs only with Force delete checked.
