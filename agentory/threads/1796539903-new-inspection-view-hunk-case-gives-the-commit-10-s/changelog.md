# Changelog: new-inspection-view's hunk case waits for the bar to say the commit before it reads git

Issue #969. Before this change, the built-app case of New inspection in the commit bar's place of the way back failed on the hosted runner: it pressed the commit bar's commit and gave git 10 s to show the daemon's commit, which the daemon makes in the worktree's turn and which landed later on a slow runner.

- **The case waits until the commit bar says the second commit by hand before it reads git.** The daemon answers a commit only after `git commit` has exited, so the bar's sentence is the condition that the commit has landed. The wait has the file's usual 30 s bound. The case's two reads of the staged hunks wait 30 s for git as well, each press of the file waits for its element to be drawn, and the waits for the daemon's answer to a press of New inspection take the same 30 s bound. Nothing a person sees changes.
