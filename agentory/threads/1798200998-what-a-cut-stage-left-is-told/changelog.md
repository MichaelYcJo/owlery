# Changelog: what a stage left when Owlery ended is told before the work goes on

Issue #2031: a stage of a chain can write a file that another program runs, such as an editor's task or a setting of Claude Code, or a `.env` file. Owlery names such files in a heavy decision when the stage ends. Where Owlery itself ended while the stage worked, the decision for files that run waited for the next stage that writes, and nothing named the `.env` files. A review, an inspection and a merge could all come before anyone was told.

- **The decision comes first now.** When the chain runs again, Owlery compares these files with what stood before the stage that was cut. It commits a heavy decision for the files that differ, before any other stage starts. This also holds where the chain only rests, for instance at a usage limit, and where you finished the phase yourself.
- **`.env` files are named too**, in a heavy decision of their own.
- **Owlery asks no merge before it has told you.** Where you gave Owlery the merge or press "Merge" and such a decision is still owed, Owlery records it and does not merge. The pull request, or the answer to your press, says so. The record is a new commit on the branch, so the pull request then waits for what any new commit waits for. Where Owlery cannot write the record at that moment, for instance because the worktree is on another branch, it does not merge either, and says why. Where the reason is a repository inside the worktree that is new or changed since the stage began, it names the repository and says what to do with it: it asks you to delete none that stood there before.
- **What a stage's waiting commit holds is told before a merge too.** Where a stage left a repository inside the worktree, Owlery holds back the commit of what that stage decided, asked and left to you. If you then finished in a pane and merged, none of it was shown. Owlery now records it first and does not merge that time.
- **Where Owlery could not compare the files, the decision says that**, and names the files the stage was allowed to write.
- **The words "A file that runs changed" are gone from a work item's line.** The count of heavy decisions on the line stands in their place.
- **A decision on a `.env` file no longer says that the stage changed it.** You or another program may have changed the file in the same time, so the decision now says only what changed and since when.

A merge that you make on GitHub yourself is not held back.
