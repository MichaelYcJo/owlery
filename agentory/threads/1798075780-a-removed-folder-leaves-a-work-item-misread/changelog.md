# Changelog: a work item whose folder you removed is read from its branch

Issue #1922: when you removed a work item's folder by hand and Owlery started again, the window lost most of what it knew of that work item, although its branch still held the records. The other work items of the same request could wait for it for good.

- **The work item keeps its facts.** Its route, its inspection, the marks of its commits, what came back and the rest of what the window shows of its records are read from the branch, also after a restart and when the branch gets a new commit.
- **The records open again.** The sheet of the records and the text of one record are answered from the branch, also for a work item whose folder an archive removed.
- **Owlery sees a decision that was reversed too late.** Where a pull request merged without a reversal you made, the window says so without the folder. To carry the reversal over you still need the folder.
- **Its pull request is found** where the branch was pushed under another name.
- **A request goes on without the folder.** Where that work item's questions are answered, or it had none, the others no longer wait for it. A chain that waited for it starts by itself once Owlery has read the branch, and you can answer the questions of the others. Where a question is still open in it, or it is not framed yet, the answers are refused with the name of the folder.
- **Nothing starts in the folder that is gone.** If the work item's own chain was waiting for the request, it stops and says which folder is missing. Start it again once the folder is back.
- **A change of its route is refused at once,** with the name of the folder. Before, Owlery took the change and could not commit it. Put the worktree back on its branch and send the change again. A change you made just before the folder went waits, and is committed once the worktree is back.
- **What stays as it was:** a folder that stands is still read first, with what you have not committed. Where the branch is gone too, or it does not show which records are the work item's, the window shows what it last knew of the decisions and none of the facts it reads from commits.
