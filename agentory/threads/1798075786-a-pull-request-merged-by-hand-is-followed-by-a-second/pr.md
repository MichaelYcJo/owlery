Closes #1899. A person could push a work item's branch, open its pull request and merge it on GitHub while the work item's chain ran. The work item had stored nothing of that pull request, so the chain's last stage opened a second one for work that had already merged. A press of "Open pull request" did the same.

Right before Owlery opens a work item's pull request, it now asks GitHub for the merged pull requests of the branch's name. Where one of them is the branch's own merged work, Owlery opens none. The stage, or the answer to the press, names the merged pull request, and a work item that was not archived or deleted, and stores no other pull request by then, shows it as merged. A pull request for commits made after that merge is then the person's to open, and the sentence says so.

A merged pull request counts as the branch's own where four things hold. It is not from a fork. It merged after the work item was made. The branch holds one of its commits that the work did not start from. The branch does not hold its merge. So the next part of a work merged in parts still opens its own pull request, where its branch took that merge in before Owlery met it, or its work item was made after it.

Where the list or the read of the pull request it found fails, Owlery opens none. The stage stops with the reason and offers "Retry pull request".

A branch pushed under another name is asked for under both names, as long as its upstream names the other one and the clone still holds the remote's branch of that name with the work item's `routing.md`. Where the chain's stage or "Open pull request" pushes to another name than the upstream's, it now writes the upstream later, right before the pull request is opened or updated. So a retry after a failed push or a failed question still asks for both names. The look for a pull request that a person opened now takes the branch's own name too, where the remote's branch of that name holds the work item's `routing.md`. A push from the Changes tab writes the upstream at once, as before, and the other name is then not asked for.

Each pull request Owlery opens for a work item costs one more call of the person's `gh`, or two where both names are asked for. The list holds the 30 newest merged pull requests of a name. One merged between the question and the opening is not seen. One whose merge commit is among the branch's own commits reads as an earlier part, so another opens where the branch goes on after it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
