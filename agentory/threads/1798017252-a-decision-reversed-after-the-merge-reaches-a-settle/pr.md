Closes #1842, closes #1859 and closes #1857. A person can reverse a decision after its work item merged. Nobody read that reversal until now: it was committed on a branch that no settle reads, and the view said only "Reversed".

The view now says it. Where the commit that merged does not hold the reversal, the decision's row says that nothing that merged takes it in and no settle reads it, and offers "Carry to an issue…". The carry opens an issue, or takes the number of an open one, and records it in one commit on the work item's branch, which is not pushed. It works after a squash merge and after the release was settled.

A work item starts no chain any more once Owlery has read that its pull request merged. "New inspection" beside such a reversal ran agents that wrote it as applied on the merged branch. "Send comments" and "Hand to the crafter" are refused there too, and the comments stay.

Two repairs of the carry come with it. Where a carry opened an issue and could not write the record, a second window whose carry to a new issue waited behind it is told of that issue, also where the checkout changed meanwhile, unless a carry to the number of an issue wrote the decision in between. And a carry works where `origin` names an SSH host alias: Owlery asks `gh` which repository the alias leads to, and takes no other remote in its place.

Two gaps stay. A chain that was running when the pull request merged, or that a person starts before Owlery has read a merge made on GitHub, goes on and can open a second pull request (#1892). And where a person merges the branch again by hand after the reversal, the row still says that no settle reads it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
