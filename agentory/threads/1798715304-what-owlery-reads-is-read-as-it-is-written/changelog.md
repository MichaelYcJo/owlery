# Changelog: Owlery starts your agents where your login shell is fish, tcsh, csh or nushell, and takes the claude that an alias names

Issue #2099: Owlery asks your login shell where `claude` is, and starts your Claude Code panes and a repository's setup command through that shell. It asked in the words of zsh and bash alone. Where your login shell was fish, tcsh, csh or nushell, no stage of the owl chain started, and Owlery said that claude was not found although it ran in your terminal.

- **Stages, Claude Code panes and setup commands now start with these shells too.** Your shell reads its own configuration first, and `/bin/sh` then runs Owlery's line with what that configuration exports, such as `PATH`.
- **With these shells, a repository's setup command is a line for `/bin/sh`.** fish and nushell read it themselves before, so a setup command in the words of one of them has to be written anew. The settings now say this beside "Your setup command".
- **An alias named `claude` that holds the path of a file and nothing else is taken as that file**, also where `PATH` holds another `claude`. The path may open with `~/`, and holds no space. This works in zsh, bash, sh, ksh, dash, fish, tcsh, csh and nushell.
- **An alias that holds more than a path, or a function named `claude`, is not run.** No stage starts with it, and the message says which of the two your shell answered, how to see it, and what to change. It shows no text of such an alias, which may hold a key.
- **Where your shell cannot run what Owlery asks, the message says so**, with a command that shows you why in a terminal and what to do. It no longer says that claude was not found.
- **Where a line of your shell's files never ends, Owlery stops waiting after ten seconds** and ends the shell with the program that line waits for. Before, a zsh or bash that hung this way was waited for without end.
- **Where your shell gives Owlery no `PATH` and GitHub's CLI is not found, the message says that** in place of saying that `gh` is missing from your shell's `PATH`. Owlery asks your shell again after a minute. Before, that answer held until Owlery's background process ended.
