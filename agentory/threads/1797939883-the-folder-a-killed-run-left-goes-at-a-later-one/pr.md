Closes #1759. A run of the test launcher, or of the runner of a heavy command, that was ended by `SIGKILL` left its folder in the machine's temporary folder, and nothing removed it later. A later run now removes it, and the daemon removes what a runner left at its start too. Each removed folder is named in one line.

A folder stays while the process that made it runs, and while its command runs on after its runner was killed. It also stays where it belongs to another person, where it is a link or a file, or where its name only looks like such a folder's. A person who wants to keep one renames it, and no setting turns the removal off. Folders made before this change stay until a person removes them.

What this leaves out: the folder of a pane's gate that was killed while its check runs on is still removed too early (#1831), and the suite's own daemons remove ended runs' folders from the machine's temporary folder (#1835).

The frame's *Removes* says that the case of an ended runner's folder stays. The build took it out, and the case of a missing or unreadable `command` file holds that such a folder stays. The first run of the gate failed one case of `daemon-work-items-archive-panes.test.ts`, which #1155 holds and this change does not touch, and its rerun passed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
