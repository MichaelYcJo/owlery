Closes #1788. Closes #1847. Closes #1008. Some cases of the desktop suite failed now and then, on the hosted runner or on a busy machine, and passed when they ran again. A probe that delays one read or one message at a time showed what produces each failure. Two of them were defects of Owlery itself.

While Owlery archives a work item, it ends the running panes first and stores the archive after. Lists sent in between offered to resume a pane that had just ended, and Owlery refused the press. Such a pane now reads as archived from the moment it ends. Where Owlery refuses the archive, the pane offers the resume again if its conversation can still start.

Owlery watches a work item's pull request on GitHub. A read of it that ended while the work item's chain ran was dropped, but the next one still waited its usual time, 30 seconds or five minutes. A merge that Owlery owed the pull request could come that much later. Owlery now reads the pull request again as the run ends, unless the run set the next read itself or the pull request is no longer followed. Where it does so, it makes one more read through the person's `gh` than before.

The other failures were the cases' own: they read before what they read had arrived. Seven cases did not wait for the read of git that a new connection starts: five took the connection's first message as its result, and two met its late lists among the messages they read. They now go through one helper that waits for that read, and the testing document names it. Two cases of the gate and one of the keyboard now wait for the state they read. None of the repairs adds a wait of a fixed time.

While a work item is deleted, or its repository is removed from Owlery, an ended pane of it can still offer a resume for a moment. #1952 holds that.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
