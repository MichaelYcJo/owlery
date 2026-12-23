# Changelog: a command that exits at once keeps its output

Issue #1861: a command that printed and ended at once could leave its pane with nothing of what it printed, as a shell's "command not found" under zsh.

- **A pane keeps what a command printed, however soon the command ends.** The message of a command that fails at once stands in the pane before the line that says the process exited, also where the machine is busy.
- **A pane closed while its output is stopped ends as other panes do.** Closing a pane you stopped with Control-S, archiving its work item, or changing the pane's account resumes the output, so that the stop does not hold the process at its end. A Control-S typed just before that can land after it, which #1876 is to repair. A program that turned `ixany` off can leave that resume without effect.
- **A command that ends by itself while its output is stopped, with more to show, keeps its pane open** until you press a key, which shows the rest and the exit line.

Where the background process is of an older version, its panes lose output as before until it is replaced.
