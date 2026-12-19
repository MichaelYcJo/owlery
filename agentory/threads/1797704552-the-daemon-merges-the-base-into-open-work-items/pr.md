Closes #683. Where a work item's merge that the person handed to Owlery waits only because its head lacks the base's tip, the daemon now merges the base into the branch itself, where git makes the merge with no conflict. It pushes the merged head, and the pull request merges once its checks pass. Before, after each merge into a release branch, the person merged the base by hand into every other such work item, pushed, and started its chain again, since GitHub runs no check again when a base moves.

One work item of a base is brought up at a time, the one made first, and each other says under its pull request which work item it waits behind. Where git stops in conflict, or the base cannot be fetched, nothing is merged and the pull request says why. A work item whose merge the person keeps is left as it was.

The cases hold it on a bare remote with real git and a stand-in for GitHub. The run against GitHub itself, two cleared work items of one base with their merges delegated, stays for the person (`gaps.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
