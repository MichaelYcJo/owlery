Closes #1640. Owlery's pull request check now posts its verdict as the commit status `inspection`, in place of a check run, and the daemon reads that status as the check's verdict. Before, the check run landed in the head's first check suite of GitHub Actions. Where that suite was the `inspection` run of a push that an edit of the body then cancelled, GitHub counted the required check `inspection` as missing, and the cleared pull request could not merge. A commit status belongs to no check suite, so a cancelled run cannot hide it, whichever suite GitHub made first.

The workflow Owlery writes now grants `statuses: write`. The daemon reads the status's description from the head's statuses, since `gh pr view` gives none. That tells a draft's or a hotfix branch's neutral result from a pass, and a failed read merges nothing.

A probe on a release-pattern branch (#1660) passed: after a push whose run was cancelled and an edit of the body, the pull request read `CLEAN`, the status `inspection` read `success`, and the merge was taken with `required_status_checks: pass`. How GitHub reads a head that holds a failed check run from an earlier release beside a passed status is filed as #1662.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
