Closes #1601, and moves the release's version to 0.12.0. The records dialog cut a long record path with an ellipsis, so a person could not read which file the plan moves or keeps. Each path of the dialog now wraps whole inside it, the path of a file's span and each path inside a sentence alike.

The built-app case of `records-dialog.test.ts` now holds a record of a long name with no hyphen. It reads that no path, no sentence and the dialog itself is wider than its box, and that the wide path wraps. Striking either of the two new rules fails it. A new screenshot view, `records-earlier`, draws the plan from the earlier form with that long path, dark and light, and both shots are committed in the work item's `screenshots/`.

The version moves in `apps/desktop/package.json` and in the step of `owlery-inspection.yml` that clones the check.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
