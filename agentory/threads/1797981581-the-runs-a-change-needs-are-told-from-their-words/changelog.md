# Changelog: the runs a change needs are told from their words

Issue #581: a run of one test file waited behind another worktree's whole run where its filter or its bail was written with a space.

- **An option changes no slot, however it is written.** The launcher of the desktop suite now reads its words with the reader vitest uses for its own command line. So `--bail 1` asks as many of the machine's slots as `--bail=1`, and `-t <name>` as many as `--testNamePattern=<name>`. A run of one `logic` file with either starts at once.
- **A run that names another root, configuration or folder of tests asks as a whole run does.** This holds for `--root`, `-r`, `--config`, `-c` and `--dir`, with a space or with `=`. Written with `=`, such an option used to change nothing, although the run could start files the count had not seen.
- **Words vitest refuses ask as a whole run does.** A file that vitest takes as an option's value, as in `-u <file>`, is no named file. Where such words name no other file, the launcher refuses them as before, with its line about an empty list. With `--all` beside them, the run asks as a whole run does.

Issue #561: a changed `package.json` ran every test file, and each release's version move cost every open work item such a run.

- **The listing of a `package.json` names the files that read it.** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` prints the test files that open the file and each built-app file, and no longer the whole suite. It is handed no base to compare with, so it does not name the files a changed dependency reaches; the broad gate runs every file for that.
- **A version moved alone no longer makes a later broad gate run every file.** Where a `package.json` differs from the last run's commit in its top-level `version` and nothing else, the gate runs the typecheck, the files that read it and the files its last run failed in, and says that the version alone differs. A `package.json` that changed in anything else, or that the gate cannot compare, still runs every test file.
