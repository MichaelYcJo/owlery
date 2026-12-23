Closes #1569. Closes #967. Closes #987. Closes #956. In four places, two things Owlery did at the same moment in one repository, or in one work item's folder, could get in each other's way. Each pair now takes turns.

Two work items that pushed at the same moment both wrote the git settings their repository shares. Git does not wait for the lock on that file, so one of the two failed and its chain stopped. Owlery now writes that file one write at a time for each repository. A push whose branch is already noted there writes nothing. The turn orders Owlery's own commands, so a git in a person's terminal can still hold the lock while Owlery has something to write.

A chain could start while a person's press of "Open pull request" was under way, and both could then push and open a pull request for the same branch. The start now waits until the press has ended and reads the pull request it opened. A press that comes while a chain is starting waits, and is refused once the chain runs. The cost is a wait. In the same worktree, a save, an act of the Changes tab, a send of line comments and the commit of an answer or of a changed route wait while the press runs. A start that waits for the press also holds the daemon's one queue of changes, so new work items, branch renames, archives that remove the folder, deletes and the starts of other chains wait with it, in every repository. The push and each call of `gh` end after 60 seconds at most, and the press's own reads of git have no such limit.

A change of a work item's route that failed to commit could be tried twice in a row, which doubled the wait before the next try. Owlery now counts the try it makes at the change itself, and starts no other beside it.

The last issue, line comments sent while a chain starts, was already repaired by an earlier change. This one adds the test that was missing, and the test fails with that repair taken out.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
