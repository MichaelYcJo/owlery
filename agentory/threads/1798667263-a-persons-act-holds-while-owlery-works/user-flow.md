# User flow: you remove a repository while Owlery works on a release of it

```mermaid
flowchart TD
    press["You press Remove in the dialog that removes a repository"]
    now{"Is Owlery at that moment merging or tagging a release of it, or merging the pull request that settles one?"}
    refused["Owlery removes nothing, and says what it does to which release and that you press Remove again afterwards"]
    over["The merge or the tag ends within ten minutes, as a rule within seconds"]
    holds["Owlery starts no further step of a release of the repository"]
    turn{"Is Owlery changing something else in the repository, such as making a work item?"}
    waits["The removal waits for that. The row of the release keeps what it said"]
    ground{"Does something else stop the removal, such as a session that does not end or a work item you were not shown?"}
    stays["Owlery says why, and the repository stays. Its releases go on"]
    removed["The repository is removed, and an agent that works on the release's records is stopped"]
    left{"What had Owlery last read of a release of the repository?"}
    closed["Owlery says nothing of it, since it is merged and tagged"]
    opening["Owlery says that it does not go on opening it, and which branch and milestone to look for on GitHub"]
    branch["Owlery says that its branch stays on GitHub. To publish it, you merge the branch and push the tag"]
    open["Owlery names the pull request that stays open. To publish the release, you merge it and push the tag"]
    shut["Owlery says that the pull request was closed. To publish the release, you reopen it, merge it and push the tag"]
    unknown["Owlery says that it does not know whether GitHub merged it, and names the pull request to look at"]
    look{"What does GitHub show?"}
    tag["You push the tag on the merge commit"]
    stop["You close it there, so GitHub does not merge it later, or leave it"]
    merged["Owlery names the commit it was merged with. To publish the release, you put the tag on that commit and push it"]

    press --> now
    now -->|"Yes"| refused
    refused --> over
    over --> press
    now -->|"No"| holds
    holds --> turn
    turn -->|"Yes"| waits
    waits --> ground
    turn -->|"No"| ground
    ground -->|"Yes"| stays
    ground -->|"No"| removed
    removed --> left
    left -->|"It is closed"| closed
    left -->|"It was still being opened"| opening
    left -->|"It is open, with no pull request into the main branch"| branch
    left -->|"Its pull request is open"| open
    left -->|"Its pull request was closed without a merge"| shut
    left -->|"GitHub was asked to merge it, with no answer read that it did"| unknown
    left -->|"It is merged, and its tag is not read yet"| merged
    unknown --> look
    look -->|"The pull request is merged"| tag
    look -->|"The pull request is open"| stop
```
