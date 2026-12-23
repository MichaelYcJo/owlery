Closes #1902. Closes #887. When a person removed a work item's folder by hand, its decisions, questions and steps were missing from the window after a restart of Owlery's background process. They could be missing before it too, where Owlery read the folder while its files were being removed.

Owlery now reads them from the work item's branch, as they are committed there: at a start of the background process, and while it runs, for a work item that is not archived, when it finds the branch at a commit it has not read them at. Where the branch does not give them, the window keeps what it last showed until the background process ends.

What nobody had committed goes with the folder, and the screen stops showing it once the branch was read. That includes a reversal, an answer or a step marked as taken that Owlery had not committed yet.

A person's word on such a work item is still refused, since there is no worktree to write it in. The refusal used to be an error of the system. It now names the folder that is gone, and asks for the word again once the worktree stands there on its branch. An answer to a request's batch is refused whole where the folder of one of its work items is gone and that work item is not archived. It was refused before too, as if that work item were still being framed.

The menu of an archived work item whose folder the archive removed no longer offers "Open in" and "Copy path", which led to a folder that is not there. "Restore" puts the folder back.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
