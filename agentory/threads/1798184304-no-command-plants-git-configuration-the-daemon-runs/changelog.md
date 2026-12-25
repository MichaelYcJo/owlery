# Changelog: git runs nothing a stage planted in the worktree

Issue #470: a crafter's command could put a repository into the work item's worktree, or change one that stood there, so that the next git in the worktree ran a program the command had named. That git was often Owlery's own, and it ran outside the sandbox that holds the command.

- **Owlery's reads of a worktree no longer look inside a submodule.** The Changes tab, the Files tab and the badges name a submodule where its commit moved, and no longer where only files inside it changed. `git status` in a pane still names one.
- **A crafter's command can no longer write the files that tell git what to run**, in the worktree or in one of its submodules. A command therefore initializes no submodule and makes no repository in the worktree. Where your repository needs either, let its worktree setup do it.
- **The chain stops where a stage leaves a repository in the worktree that did not stand there so when the stage began.** The stop names the repository and its git directory, and asks you to run no git in the worktree until it is gone. Delete it, or keep it, and continue the chain. Owlery keeps the stage's work and commits its record then, and does not ask about the same repository again while it stays as it is.
- **While such a stop stands, Owlery runs no git that could enter the repository.** Staging, committing, saving and pushing from the window, the archive and the merge of the base are each refused with the repository named. The deletion of the work item still works, and its list names the repository as one Owlery did not look inside.
- **A file under `.codex` is named after a stage that changed it**, as one under `.claude` is, since Codex takes settings and hooks from there.

A submodule you initialize yourself while a stage works stops the chain once, since Owlery sees that it is new and not who made it. Git you run yourself before the stop, in a pane or an editor, is not held back. A program that a command left running after its stage could still add a repository once the read is over.
