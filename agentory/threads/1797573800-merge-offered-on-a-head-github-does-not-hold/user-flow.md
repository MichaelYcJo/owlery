# User flow: merge offered on a head GitHub does not hold

```mermaid
flowchart TD
    subgraph Before["Before the work"]
        b1["The person opens the work item's view, where the inspection is cleared and the branch's head is not the pull request's head on GitHub"]
        b2["The view shows 'Merge', pressable, with the sentence 'Merges pull request #N into the base through your gh, at the head where the inspection is cleared.'"]
        b3["The person presses 'Merge'"]
        b4["The daemon reads the pull request and refuses: 'The head of pull request #N on GitHub is X, and the branch's head is Y, so Owlery does not merge it. Push the branch, or bring GitHub's head into it.'"]
        b5["The person pushes the branch, or brings GitHub's head into it"]
        b6["The person presses 'Merge' again"]
        b7["The pull request merges"]
        b1 --> b2 --> b3 --> b4 --> b5 --> b6 --> b7
    end

    subgraph After["After the work"]
        a1["The person opens the work item's view, where the inspection is cleared"]
        a2{"Is the branch's head, as the daemon last read it, the pull request's head on GitHub, as Owlery last read it?"}
        a3["The view shows 'Merge' disabled, with the sentence 'The branch's head, X, is not the pull request's head on GitHub, Y, as Owlery last read it, so the pull request does not merge. Push the branch, or bring GitHub's head into it.' The place of the way back stands beside it"]
        a4["The person pushes the branch, or brings GitHub's head into it"]
        a5["The person waits for Owlery's next read of the pull request"]
        a6{"Is the pull request's head on GitHub the commit Owlery last sent with the body?"}
        a7["The view shows 'Merge' disabled, with the sentence 'The pull request's head on GitHub, Z, is not a commit Owlery sent with the pull request's body, so the body does not carry the inspection cleared there and the pull request does not merge.'"]
        a8["The person waits for Owlery's rewrite of the body"]
        a9["The view shows 'Merge' pressable, with the sentence 'Merges pull request #N into the base through your gh, at the head where the inspection is cleared.'"]
        a10["The person presses 'Merge'"]
        a11["The pull request merges"]
        a12["The daemon sends no branch head, as from an earlier build: the view does not refuse for it, and the daemon's press still refuses an unpushed branch as before"]
        a1 --> a2
        a2 -- "no" --> a3 --> a4 --> a5 --> a2
        a2 -- "yes" --> a6
        a2 -- "branch head not sent" --> a12 --> a6
        a6 -- "no" --> a7 --> a8 --> a6
        a6 -- "yes" --> a9 --> a10 --> a11
    end
```
