Closes #1837 and closes #1838. A closing release leaves out the work whose merge a person gave Owlery, since that work merges after the release's tag. It could also leave out work whose merge the person had kept, and a tagged release cannot be taken back.

That happened after a rename of the work's branch whose commit did not go in, as where a hook refused it. Owlery then took the work's routing for another work's. The close now reads each routing the branch brought itself, whatever branch it names, in the worktree and in the branch's last commit, and waits for the work.

Two more states of a closing release are told apart now. A failed read of git no longer lifts the hold on the merges a person gave Owlery. And work whose worktree is gone no longer reads as an open pull request after the person closed it. Where the person closed a pull request, opened it again and merged it, the release no longer waits for it.

The cases on what a closing release leaves out stand in a file of their own.

A release can still ship without kept work in the four states the release note names, among them a routing that stands only in commits another machine pushed.

**Left for a person to decide:** whether closing a settle's pull request that the release does not need should lift the hold. The hold stands now.

**Left for a person to run:** a release closed on GitHub itself beside work whose branch was renamed, with the first release Owlery merges and tags on GitHub (#1354).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
