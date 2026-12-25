# Changelog: a repository's setup command runs only after you approve it

Issue #1094: a repository can name a setup command in `.worktreesetup`. The "New work item" form showed it, and Owlery ran it in each new worktree without asking you.

- **Owlery asks before a repository's command first runs.** The "New work item" form shows the command under a box, "Run this repository's setup command", which is clear each time the form opens. Tick it to approve the command and run it. Leave it clear, and the work item is made without the command. Its view then says that the command did not run, and how to run it later.
- **An approval is for one text in one repository.** When the command changes, it does not run until you approve it again. If it changes while the form or the settings are open, your approval is refused, and the form or the settings show the new command, if there is one. An approval does not cover what the command runs from the worktree, such as a script or a package's install step that a later commit changes.
- **A repository's settings show its command**, with a box, "Run this command in new worktrees", that approves it or takes the approval back.
- **The release dialog and the restore dialog say when the command will not run**, and that the repository's settings approve it. A repository that keeps a worktree ready keeps none until its command is approved.

After the update, no command counts as approved, so Owlery asks once for each repository that names one.
