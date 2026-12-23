Closes #581. Closes #561. A run of one test file no longer waits behind another worktree's whole run because of how its options are written, and moving a release's version no longer makes every open work item run its whole suite again.

- **A run of one file starts at once.** The launcher of the desktop suite reads its words with the reader vitest uses for its own command line. So `--bail 1` and `-t <name>` change nothing about how many of the machine's slots the run takes, whether they are written with a space or with `=`.
- **A run that names another root, configuration or folder of tests waits as a whole run does**, in every spelling, since it can start files the launcher did not count. So does a run whose words vitest refuses.
- **The listing of a `package.json` names the files that read it**, and no longer the whole suite.
- **A version that moved alone runs the files that read it.** Where a `package.json` differs from the broad gate's last run in its top-level `version` and nothing else, the gate runs the typecheck, those files and the files its last run failed in, and says why. Any other change of a `package.json` still runs every file.

A real run with the version moved as a release moves it ran 103 of the 687 test files.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
