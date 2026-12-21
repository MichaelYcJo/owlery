At a release's close the daemon now asks the orchestrator for the release's number, judged from the pull requests that merged into its branch since the last tag, and the release takes it: the settle's branch, the release pull request's title and the tag carry that number, and where it differs from the planned one the daemon renames the milestone with a line that says why and the release pull request's body gives the planned number, the number taken and the grounds. The version file's part is #1698 and the dialog's is #1699; the owner's run of a close on GitHub itself is #1354.

Part of #1673.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
