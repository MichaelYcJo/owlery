# Changelog: a pull request merged by hand is found, and only a merge into the work's base counts

Issues #1943 and #1953: a person can open a pull request of a work item's branch on GitHub and merge it there, unseen by Owlery. Owlery asked for such a merge only right before it opened a pull request of its own, and that question missed one merged under a deleted branch's name and counted one merged into the wrong branch.

- **A pull request opened and merged within five minutes no longer stays unseen.** Owlery looks for a repository's open pull requests at most once every five minutes. The same look now also reads its newest merged ones where a pushed work item has no open pull request, and shows the work item as merged with no press. A build or a release that waits for that work goes on.
- **A merge into another branch no longer counts as the work's own.** Where a person merged the branch into a branch other than the work item's base, Owlery still opens the pull request into the base when its route or a press asks for it, and the look does not take the work as done. A pull request that Owlery followed while it was open still ends its work item, wherever it merged.
- **A merge under another name is found after the branch was deleted.** Where a person pushed the branch under another name, merged it, and GitHub deleted that branch, a fetch that removes deleted branches made Owlery forget the name and open a second pull request. Owlery now takes the name from the branch's upstream, and counts the merge where its commits hold the work item's own records.
- **The message that says Owlery opens no other pull request names the branch the merged one went into.**

The look reads the 100 newest merged pull requests of a repository. It does not see an older one, and the question before a pull request opens still does.
