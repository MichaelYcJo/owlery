Closes #1903. Where several work items merge into one base, one of them at a time holds the base's turn while Owlery brings its pull request up to date and waits for its checks. A pull request whose checks never came kept that turn for good, and every work item behind it waited.

| The pull request that holds the turn | Before | Now |
|---|---|---|
| It conflicts with the base, so GitHub starts no check for it | It waited for the check | The merge of the base is handed over, as it is for any pull request that lacks the base's newest commit |
| GitHub lists no check and no unended workflow run for another reason, or does not answer for it alone | It kept the turn | The turn goes on at the second such read in a row, where GitHub answered for another waiting work item in between |
| A check never ends | It kept the turn | The turn goes on at a read made six hours or more after the first that found the checks running at the same commit |

The pull request that was passed over keeps its place in the window and says that its work item no longer holds the turn of that base, and why. The sentence goes once its checks have passed. Where its branch then holds the base's newest commit, Owlery judges its merge as any other's, and otherwise it waits for the turn again. A restart of Owlery's background process counts neither the two reads nor the six hours on: both start again.

Six hours is GitHub's own limit for a job on a runner it hosts. A turn that goes on too early costs one more merge of the base and one more run of the checks, and merges nothing unchecked. The cases use a stand-in for GitHub; that GitHub starts no check for a pull request in conflict is taken from its documentation.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
