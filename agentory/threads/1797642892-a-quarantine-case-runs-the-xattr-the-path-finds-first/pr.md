Closes #1566. The quarantine case of `daemon-files-starts.test.ts` starts `/usr/bin/xattr` by its path, so it passes on a Mac whose `PATH` finds Python's `xattr` first, as this work item's broad gate did with no folder put first on `PATH`. This pull request also moves the release's version to 0.11.0, in `apps/desktop/package.json` and in the step of `owlery-inspection.yml` that clones the check.

The case on GitHub's hosted macOS runner is read at the release's pull request into `main`, the one run of `check` that runs the suite there.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
