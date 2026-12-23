Closes #1875. Where git cannot merge the base branch into a work item's branch alone, Owlery hands the merge to the work item's crafter. If that session ended with the merge unfinished after it had edited a file it had already staged, git refused to undo the merge, and a person had to clean it up. Where git did undo such a merge, it dropped what the session had written in it without a word.

Owlery now undoes its merge whatever was written in it, and first keeps a copy of what would be lost. The copies are plain files in the folder `taken-back` of Owlery's run folder. The message on the work item names the files and the folder. After a usage limit that names its reset, the chain waits for the limit and goes on, where it used to stop.

What is saved while Owlery copies goes into a further copy. Where something keeps writing in the merge, or a copy cannot be made, the merge stays as it is and the message says why. A file saved at the very moment git undoes the merge can still go without a copy.

Owlery undoes only the merge it began. A merge of another commit that is under way when the session ends now stays, where Owlery undid it before.

Deleting a work item together with its worktree deletes its copies too. The dialog names each text they hold, and the delete then needs "Force delete".

🤖 Generated with [Claude Code](https://claude.com/claude-code)
