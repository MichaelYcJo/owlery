# Changelog: the runs a change needs are told from their words

Issue #581: a run of one test file waited behind another worktree's whole run where its filter or its bail was written with a space.

- **An option changes no slot, however it is written.** The launcher of the desktop suite now reads its words with the reader vitest uses for its own command line. So `--bail 1` asks as many of the machine's slots as `--bail=1`, and `-t <name>` as many as `--testNamePattern=<name>`. A run of one `logic` file with either starts at once.
- **A run that names another root, configuration or folder of tests asks as a whole run does.** This holds for `--root`, `-r`, `--config`, `-c` and `--dir`, with a space or with `=`. Written with `=`, such an option used to change nothing, although the run could start files the count had not seen.
- **Words vitest refuses ask as a whole run does.** So does a file that vitest takes as an option's value, as in `-u <file>`.
