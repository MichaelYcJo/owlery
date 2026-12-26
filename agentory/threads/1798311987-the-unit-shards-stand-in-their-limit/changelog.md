# Changelog: the release's check runs the tests that need no window in four parts

Issue #2073: the check of a release's pull request ran the tests that need no window in three parts, and one of them ran out its 30 minutes, so the release could not merge. They now run in four. Nothing changes in the app.
