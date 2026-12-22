Closes #1739. While a release closed, Owlery could merge a pull request a person had handed it into the release's branch, after the release's records were settled and checked, so what shipped was not what was checked. Owlery now holds such a merge until the release's tag stands. The work item says which release it waits for, and how to go ahead sooner.

A person can still merge at any time, by "Merge" or on GitHub. Closing the release's pull request without a merge stops the close and lifts the hold. The release does not wait for the work it holds back, which ships in a later release. It does wait for work whose merge the person kept, and for work it could not read, and names it.

Two states stay open, and #1837 holds both. After a branch is renamed in the window, the release can ship without work whose merge the person kept, until the new name is committed. And in an open release whose settle was stopped, one failed read of git can lift the hold.

The behaviour on real GitHub was not run: that is the owner's run on #1354. The first run of the gate over the last change of the code failed one case of `release-dialog.test.ts`, where a press was lost as its button moved. Its rerun passed, this change does not touch that dialog, and #1645 holds it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
