# Changelog: parallel work does not fill the disk

Issue #1258: work items that run side by side could fill a Mac's disk through Owlery's own sessions. Each framer, proofer and inspector that cloned the repository copied its whole history, a daemon that was killed left its sessions' folders behind for good, and nothing kept the next session from starting on a disk that was nearly full.

- **An agent's clone copies no history.** The commands Owlery gives its agents clone the repository with `git clone --shared`, which reads the history from your repository in place of copying it.
- **Folders a killed daemon left are removed.** Owlery's daemon removes, at its start, after each agent's session and while a stage waits for disk space, the scratch folders of agents that an earlier daemon left. It leaves a folder that a running process still names, and removes none while it cannot tell that the earlier daemon has ended.
- **You set how much disk is kept free.** The Machine dialog has a new row, "Disk kept free", in whole gigabytes, 10 until you change it. The proposed number of worktrees, the warning of the "New work item" form and the worktree kept ready all use your number, where they used a fixed 10 GB.
- **No agent of a chain starts on a disk with less free than that.** The stage it would run waits, the work item's line says "Waiting for disk space", and its view says how much is free, how much is kept free and what you can do. While Owlery asks for a release's number or order, or judges a release's number or settle, the dialog "Open a release" says the same of that session. Owlery reads the disk again every 15 seconds while something waits. The work starts by itself once enough is free, or once you lower the number. At 0 the disk holds nothing back.

## What to know

- On a Mac with less than 10 GB free, the next stage of each chain that runs an agent waits from this version's first start, until you free space or lower "Disk kept free".
- Space that macOS can clear by itself does not count as free, so macOS may show more as available than Owlery does.
- An agent that already runs is not stopped when the disk falls, and can still fill it. Panes you open, work items you create and heavy commands do not wait for the disk either.
- The disk Owlery reads is the one your worktrees stand on. Where it cannot be read, nothing waits for it.
- "Start now" on a chain that waits for a usage limit does not pass the disk: the stage then waits for disk space.
- Owlery does not touch the temporary folders Claude Code itself keeps, which can be large too.
