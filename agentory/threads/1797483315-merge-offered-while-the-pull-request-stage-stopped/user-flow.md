# User flow: the view offers "Merge" while the pull request stage stopped (#1388)

The drawing follows the person who merges a work item's pull request from its view, at a head where the inspection is cleared. It is drawn from the code at HEAD: `mergeOffer` of `apps/desktop/src/shared/merge-offer.ts`, the button of `apps/desktop/src/renderer/view/merge-pull-request.ts` and the press of `apps/desktop/src/daemon/daemon-merge-pull-request.ts`. The shots `screenshots/night-watch-light-merge-stopped.png` and `screenshots/night-watch-dark-merge-stopped.png` show the stopped state.

```mermaid
flowchart TD
    open["The person opens the work item's view; its pull request is open, no draft, and the inspection is cleared at the head"]
    open --> stage{"Did the chain stop where its pull request stage failed?"}

    stage -- "yes" --> stopped["Sees 'Merge' disabled, with the sentence under it: the chain stopped where its pull request stage failed and the pull request does not merge until that stage runs again. Above it stands 'Retry pull request' with the failure and the cleared commit"]
    stopped --> retry["Presses 'Retry pull request'"]
    retry --> running["The chain runs the stage again; the button reads 'Retrying...'"]
    running --> rested{"Did the stage pass and the chain rest?"}
    rested -- "no, it failed again" --> stopped
    rested -- "yes" --> sent

    stage -- "no" --> sent{"Is the pull request's head on GitHub, as Owlery last read it, the commit stored as sent: the commit Owlery last sent with the body or found open?"}

    sent -- "no" --> stale["Sees 'Merge' disabled, with the sentence under it: the head on GitHub is not a commit Owlery sent with the body, so the body does not carry the inspection cleared there"]
    stale --> wait["Waits for Owlery's watch to rewrite the body at that head, which stores that commit as sent"]
    wait --> sent

    sent -- "yes" --> offered["Sees 'Merge' enabled; the sentence says it merges the pull request into its base through the person's gh, at the head where the inspection is cleared, with what GitHub says of the merge"]
    offered --> press["Presses 'Merge'; the button reads 'Merging...'"]
    press --> daemon{"Does the daemon, reading the branch's head, the inspection and the pull request again, still offer the merge, and is GitHub's head the branch's head?"}
    daemon -- "no" --> refusal["Sees the daemon's refusal under the button: a head that is not the branch's head, or the offer's sentence of the stopped stage or of the head not stored as sent"]
    refusal --> open
    daemon -- "yes" --> gh{"Does gh merge it, with the head named to GitHub?"}
    gh -- "no" --> ghrefusal["Sees GitHub's refusal under the button"]
    ghrefusal --> open
    gh -- "yes" --> merged["Sees 'Archive' and the sentence that the pull request merged"]
```
