# Changelog: a branch's merged pull request is looked for before another opens

Issue #1899: a person could push a work item's branch, open its pull request and merge it on GitHub while the work item's chain ran. The work item stored nothing of that pull request, so the chain's last stage opened a second one for work that had already merged. A press of "Open pull request" did the same.

- **Right before Owlery opens a work item's pull request, it asks GitHub for the merged pull requests of the branch's name.** The list holds the 30 newest. Where one of those it lists is the branch's own merged work, Owlery opens none. The chain's stage, or the answer to the press, names the merged pull request, and says that a pull request of commits made after that merge is one to open by hand. A work item that was not archived or deleted, and stores no other pull request by then, shows it as merged.
- **The next part of a work merged in parts still opens its own pull request.** A branch that took in the merge of the earlier pull request before Owlery met that merge goes on from it. Where Owlery met it first, the work item stays merged, and the next pull request is one to open by hand or from a new work item. A branch that holds none of the earlier pull request's commits, or that holds only ones the work started from, opens its own too. So does a new work item on the earlier part's branch, where that part merged before the work item was made. A pull request from a fork is passed over.
- **Where the list, or the read of the pull request it found, fails, Owlery opens none.** The chain's stage stops with the reason and offers "Retry pull request", and the retry asks again.
- **A branch the person pushed under another name is asked for under both names.** That holds where the branch's upstream still names the other one, and the clone still holds the remote's branch of that name with the work item's `routing.md`. A try that fails at the push or at these questions leaves that upstream as it was, so the retry asks for that name too. The look for a pull request that a person opened then takes both names, the upstream's first, and the branch's own only where the remote's branch of that name holds the work item's `routing.md`.

Each pull request Owlery opens for a work item costs one more call of the person's `gh`, or two more where the branch's upstream names another branch.

Another pull request can still open in cases such as these:

- A pull request merges between that question and the opening.
- Its merge commit is among the branch's own commits, and the branch goes on after it.
- It is not among the 30 newest merged ones of the branch's name.
- The branch it merged from had another name, was deleted on GitHub, and a fetch that prunes took it out of the clone (#1953).
- A push from the Changes tab wrote the branch's upstream over, so the name it merged from is no longer known.
- It merged before the work item was made, by GitHub's clock for the merge and the Mac's for the work item.
