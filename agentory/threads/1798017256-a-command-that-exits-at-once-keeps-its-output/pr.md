Closes #1861. A pane now shows what a command printed, however soon the command ends. Until now a command that printed and ended at once, such as one the shell does not find, could leave the pane with nothing but the line that says the process exited.

Under load, 43 of 600 such commands lost their output before the change, and none of 400 after it. The loss came from this repository's own patch of its terminal library: it closed one end of the terminal right after the start, macOS discarded what nobody had read 0.6 seconds later, and Owlery could not read while it waited in that close. Now the command's process holds its terminal until its output is read.

A process therefore waits at its end until its output has been read. A pane closed while a person had stopped its output with Control-S, with more to show, would then stay until Owlery's background process ended, so closing a pane also resumes the output. A program that set its terminal otherwise can leave that without effect, and a Control-S typed just before the close can land after it, which #1876 is to repair.

After this merges, a checkout of the repository needs `pnpm install` before its tests run on the new patch.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
