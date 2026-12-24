Closes #1922. When a person removed a work item's folder by hand and Owlery started again, the window lost most of what it knew of that work item, although its branch still held the records. The other work items of the same request could wait for it for good.

Owlery now reads such a work item from its branch. Its route, its inspection, the marks of its commits and the rest of what the window shows of its records come from there, also after a restart and when the branch gets a new commit. The sheet of the records and the text of one record open from the branch too, also where an archive removed the folder. A pull request is found where the branch was pushed under another name. Where a pull request merged without a reversal a person had made, the window says so without the folder. A folder that stands is still read first.

A request no longer waits for a work item without its folder, where that work item's questions are answered or it had none. A chain that waited for it starts by itself once Owlery has read the branch, and the questions of the others can be answered. Where a question is still open in it, or it is not framed yet, the answers are refused with the name of the folder. The others stop waiting for it once the work item is archived or deleted, or once its folder is back and its questions are answered. An archive or a delete of a work item whose folder stands lets its request go on too, and so does the next start of Owlery for a chain that nothing holds any more.

No chain starts in the folder that is gone. Where the work item's own chain was waiting for the request, it goes on waiting. Once no other work item holds the request, it says which folder is missing. Owlery looks for the folder while its window is open and when it starts. Once the folder is back, the chain starts by itself, or stops and says why where something else keeps it from starting, such as a change in the folder that no commit holds.

A change of the route of such a work item is refused at once, with the name of the folder. Before, Owlery took the change and could not commit it. A change made just before the folder went waits, and is committed once the worktree is back.

Where the branch is gone too, or does not show which records are the work item's, the window keeps the decisions it last read until Owlery starts again. It cannot read the route, the roles or the inspection of a new commit there. The branch's commits and changed files are shown as long as the branch stands.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
