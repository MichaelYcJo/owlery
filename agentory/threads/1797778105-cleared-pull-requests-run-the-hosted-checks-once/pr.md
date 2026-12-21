A work item whose merge the person gave Owlery now takes its base's turn once its pull request stage has left its pull request open, and holds it while the checks run, so the daemon brings no other work item of that base up to the tip beside it and runs no gate that the first one's merge would make it run again. The wait at the pull request stage is #1741, and the freeze of a release that closes is #1739.

Closes #1081.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
