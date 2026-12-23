Closes #1875. Where git cannot merge the base branch into a work item's branch alone, Owlery hands the merge to the work item's crafter. If that session ended with the merge unfinished after it had edited a file it had already staged, git refused to undo the merge, and a person had to clean it up. Where git did undo such a merge, it dropped what the session had written in it without a word.

Owlery now undoes its merge whatever was written in it, and first keeps a copy of what would be lost. The copies are plain files in the folder `taken-back` of Owlery's run folder. The message on the work item names the files and the folder. Where a usage limit that names its reset ended the session, the chain now waits for the limit, where that edit used to stop it.

What is saved while Owlery copies goes into a further copy. Where something is still writing in the merge when Owlery's five tries are used up, or a copy cannot be made, the merge stays under way. The message says why where the chain stops or a start is refused; while the chain waits for a usage limit, it says so only where a copy was kept. A file saved at the very moment git undoes the merge can still go without a copy.

When the session ends, Owlery undoes a merge under way only where it merges the commit of the base that Owlery handed over. One that somebody else began of that same commit is undone too, with a copy of what was written in it. A merge of another commit now stays, where Owlery undid it before.

Deleting a work item together with its worktree deletes its copies too. The dialog names what they hold among the untracked files, of which it lists the first 500 and counts the rest, and the delete then needs "Force delete". Where Owlery cannot read a folder of the copies, it counts the folder among those files in the place of its texts, and the copies stay on disk.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
