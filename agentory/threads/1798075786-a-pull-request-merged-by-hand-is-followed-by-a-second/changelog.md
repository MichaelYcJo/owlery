# Changelog: a branch's merged pull request is looked for before another opens

Issue #1899: a person could push a work item's branch, open its pull request and merge it on GitHub while the work item's chain ran. The work item stored nothing of that pull request, so the chain's last stage opened a second one for work that had already merged. A press of "Open pull request" did the same.

- **Right before Owlery opens a work item's pull request, it asks GitHub for the merged pull requests of the branch's name.** The list holds the 30 newest. Where one of those it lists is the branch's own merged work, Owlery opens none. The chain's stage, or the answer to the press, names the merged pull request. A work item that was neither archived nor deleted meanwhile shows it as merged.
- **The next part of a work merged in parts still opens its own pull request.** A branch that holds the merge of the earlier pull request goes on from it. So does a branch that holds none of its commits, and one whose commits of it the work started from. A pull request from a fork is passed over.
- **Where the list, or the read of the pull request it found, fails, Owlery opens none.** The chain's stage stops with the reason and offers "Retry pull request", and the retry asks again.
- **A branch the person pushed under another name is asked for under both names.** That holds where the branch's upstream still names the other one. A try that fails at the push or at these questions leaves that upstream as it was, so the retry asks for that name too.

Each pull request Owlery opens costs one more call of the person's `gh`, or two more where the branch's upstream names another branch.

Two cases stay as they were. A pull request merged between that question and the opening is not seen. One whose merge commit is among the branch's own commits reads as a merge the branch goes on from, so Owlery opens another after it.
