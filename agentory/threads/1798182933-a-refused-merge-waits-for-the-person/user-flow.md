# User flow: a merge you gave Owlery that GitHub did not make, or that needs a merge of the base only you can make

```mermaid
flowchart TD
    given["You gave Owlery the merge of a work item. Its inspection is cleared, its pull request is open and its checks passed"] --> base{"Does the pull request lack commits of its base?"}
    base -->|"No"| asks["Owlery asks GitHub for the merge, and then reads the pull request"]
    base -->|"Yes"| alone{"Can git merge the base into the branch alone?"}
    alone -->|"Yes, or a pass of the crafter makes the merge"| brought["The base is merged into the branch, and what that merge owes runs, the checks on GitHub among it"]
    brought -->|"The inspection is cleared there and the checks passed"| given
    alone -->|"No, and no pass of the crafter makes it"| yours["The line stands under 'Needs you' and says 'The merge of the base is yours'"]
    asks --> became{"What does that read say?"}
    became -->|"Merged"| merged["The line says 'Merged'"]
    became -->|"Open, though GitHub took the call"| queued["The line stays as it was. The view says that GitHub holds the pull request open, as where a merge queue merges it later"]
    became -->|"Nothing, since the read failed"| unknown["The view says that Owlery does not know yet. It asks no other merge you gave it into that base until a read answers"]
    unknown --> later["Owlery reads the pull request again"]
    later --> became
    became -->|"Open at another commit than Owlery named"| newer["The line does not wait for you. Owlery judges the new commit at its next read"]
    newer -->|"The inspection is cleared there and the checks passed"| given
    became -->|"Open, and the call failed"| refused["The line stands under 'Needs you' and says 'GitHub did not merge the pull request'"]
    refused --> told{"Is the work item muted, or in front of you?"}
    yours --> told
    told -->|"No, and a window is connected"| notified["One notification says the same words, and a click opens the work item's view"]
    told -->|"Yes, or no window is connected"| finds["No notification comes. You find the line under 'Needs you'"]
    notified --> view["The view says why under the pull request: GitHub's answer and each required check that is missing, or the files in conflict"]
    finds --> view
    view --> which{"What is left to you?"}
    which -->|"The merge of the base"| resolve["You merge the base into the branch and push. The checks run at the new commit, and an inspection the merge lapsed is owed again"]
    resolve -->|"The inspection is cleared there and the checks passed"| given
    which -->|"The merge on GitHub, and you change the branch or its checks"| changed["Owlery asks again by itself once the head or the checks change"]
    changed -->|"The inspection is cleared and the checks passed"| given
    which -->|"The merge on GitHub, and you press 'Merge'"| press["Owlery asks GitHub at once"]
    press --> answer{"Does GitHub merge it?"}
    answer -->|"Yes"| merged
    answer -->|"No"| again["The answer stands under the button, and the line keeps waiting for you"]
    again --> view
```
