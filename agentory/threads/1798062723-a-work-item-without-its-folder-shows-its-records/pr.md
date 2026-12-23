Closes #1902. Closes #887. When a person removed a work item's folder by hand, its decisions, questions and steps left the window at Owlery's next read of its work items, though the work item's branch still held those that were committed.

Owlery now reads them from the work item's branch, as they are committed there: at a start of the background process, and while it runs, for a work item that is not archived, when it finds the branch at a commit that no such read has read them at since the start or since it last found the folder standing. Where the branch does not give them, the window keeps what it last showed until the background process ends.

The sheet behind a work item's approval line cannot read its records without the folder. It now says that the worktree is gone, where it could say that the records on the branch hold no stage. The route, who plans and builds, the inspection, the marks on the commits and what came back from the pull request are still not read from the branch. After a restart, or after a new commit on the branch, they are missing until the folder is back. While they are missing, the window shows the route the person chose, where they chose one, and counts every commit as the build's. They now return with the folder, where they stayed missing until the next commit or restart before. #1922 holds the reading of them from the branch.

What nobody had committed goes with the folder, and the screen stops showing it once the branch was read. That includes a reversal, an answer or a step marked as taken that Owlery had not committed yet.

A person's word on such a work item is still refused, since there is no worktree to write it in. The refusal used to be an error of the system. It now names the folder that is gone, and asks for the word again once the worktree stands there on its branch. An answer to a request's batch is refused whole where the folder of one of its work items is gone and that work item is not archived. It was refused before too, as if that work item were still being framed.

The menu of an archived work item whose folder the archive removed no longer offers "Open in" and "Copy path", which led to a folder that is not there. "Restore" puts the folder back.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
