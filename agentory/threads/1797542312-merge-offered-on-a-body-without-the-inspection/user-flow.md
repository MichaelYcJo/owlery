# User flow: a pull request Owlery found open is offered "Merge" only once its body carries the inspection (#1463)

```mermaid
flowchart TD
    open["The person opens the work item's pull request outside Owlery: with gh, on GitHub or through a pane's session, with a body of their own lines"]
    find["Owlery's look finds the open pull request for the work item and adopts it, storing no commit as sent (pushed is empty)"]
    cleared{"Is the inspection cleared at GitHub's head, which is the branch's head?"}
    nocleared["Nothing is written. Where the inspection is cleared at the branch's head but GitHub's head is another commit, Merge is refused with the sentence of a head Owlery did not send with the body; otherwise the offer is what it was for that head: Merge refused for a lapsed inspection, a route that took no inspection or none, and offered on a hotfix branch"]
    wait["The watch reads the pull request again after the short wait, and writes the body once a reading finds the head cleared"]
    write["Owlery rewrites the body with gh pr edit: the inspection section, the inspection sheet's section and the screenshots' links, every line the person wrote kept"]
    wrote{"Did the rewrite go?"}
    stored["Owlery stores GitHub's head as the commit sent, and GitHub runs the check inspection again on the edit"]
    failed["The head stays not sent. The view shows Merge disabled with: The pull request's head on GitHub, its short id, is not a commit Owlery sent with the pull request's body, so the body does not carry the inspection cleared there and the pull request does not merge."]
    retry["Where gh refused the edit, the rewrite is tried again at that head once the rest wait has passed since it failed; where the branch lists no or two open pull requests, or the worktree holds no directory of the work item, it is tried again at the next short wait; and at the next head that clears"]
    pressRefused["A press of Merge is refused with the same sentence"]
    who{"Who merges?"}
    offered["The view offers Merge at the head where the inspection is cleared"]
    press["The person presses Merge in the work item's view, and the daemon reads the offer again before it calls gh pr merge"]
    delegated["The person chose the merge for Owlery in its window, and the routing answers Merge Owlery"]
    held{"Is GitHub's head the stored commit sent?"}
    heldsays["The pull request's held reads: The pull request's body does not carry the inspection cleared at its head, so Owlery does not merge it until it has written that inspection there. No read of GitHub for the merge is made. Where the inspection is not cleared at the head, the hold for that shows instead, and a hold on the checks shows only after this one"]
    checks["Owlery judges the checks, the unread decisions, the reviews, the merge method, the base's tip and the runs of GitHub's Actions, and merges where all hold"]
    moved["A later push moves the head: the watch reads it, rewrites the body again for a cleared head, and the offer waits until it has"]

    open --> find
    find --> cleared
    cleared -- "no" --> nocleared
    nocleared --> wait
    wait --> cleared
    cleared -- "yes" --> write
    write --> wrote
    wrote -- "yes" --> stored
    wrote -- "no: gh refused it, the branch lists no or two open pull requests under its name, or the worktree holds no directory of the work item" --> failed
    failed --> pressRefused
    failed --> retry
    retry --> write
    stored --> who
    who -- "the person" --> offered
    offered --> press
    who -- "Owlery" --> delegated
    failed --> delegated
    delegated --> held
    stored --> held
    held -- "yes" --> checks
    held -- "no" --> heldsays
    heldsays --> retry
    stored --> moved
    moved --> write
```
