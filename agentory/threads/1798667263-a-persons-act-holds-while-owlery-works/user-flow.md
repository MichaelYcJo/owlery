# User flow: you remove a repository, or rename, delete or archive a work item, while Owlery works there

```mermaid
flowchart TD
    press["You press Remove in the dialog that removes a repository"]
    now{"Is Owlery at that moment merging or tagging a release of it, merging the pull request that settles one, or merging or opening the pull request of one of its work items?"}
    refused["Owlery removes nothing, and says what it is doing to which release or work item and that you press Remove again afterwards"]
    over["That ends within ten minutes, as a rule within seconds"]
    holds["Owlery starts no further step of a release of the repository, and merges and opens no pull request of its work items"]
    turn{"Is Owlery changing something else in the repository, such as making a work item?"}
    waits["The removal waits for that, and after one second the dialog says so. The row of the release keeps what it said"]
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
    left -->|"Owlery does not know whether GitHub merged it, or still will"| unknown
    left -->|"It is merged, and its tag is not read yet"| merged
    unknown --> look
    look -->|"The pull request is merged"| tag
    look -->|"The pull request is open"| stop

    act["You rename a work item together with its branch, delete it, or archive it and remove its folder"]
    chain{"Is it a rename, and does Owlery's chain run for the work item?"}
    later["Owlery renames nothing and says that the chain runs"]
    writes{"Is it a delete or an archive, and is Owlery merging or opening the work item's pull request at that moment?"}
    begun["Owlery refuses the act at once, changes nothing, and says what it is doing and what to press afterwards"]
    busy{"Is Owlery doing something in its folder that the act waits for, such as your commit or your push, or changing something else in the repository?"}
    says["The act waits for that. After one second the dialog says so, and that the act then follows. While it stays open, its button takes no second press"]
    close{"Do you close the dialog?"}
    follows["The act still follows. A refusal stands in the status line, with the act and the name of the work item"]
    stands["The dialog waits on"]
    ended["What it waited for ends, at the latest at its time limit: five minutes for a commit or a push, ten for another git command"]
    still{"Does what Owlery then reads again still allow the act, as where the commit it waited for is one you had read of?"}
    done["The work item is renamed, deleted or archived, and an open dialog closes. Where Owlery was pushing the branch of a work item you deleted or archived to open its pull request, it opens none, and the status line names the branch that can stand on GitHub"]
    not["Nothing is renamed or removed, and the sessions of the work item run on, unless Owlery had ended them by then. The dialog says why, or the status line where you closed it"]
    again["You press again, after you read what the dialog now shows"]

    act --> chain
    chain -->|"Yes"| later
    chain -->|"No"| writes
    writes -->|"Yes"| begun
    begun --> again
    writes -->|"No"| busy
    busy -->|"No"| still
    busy -->|"Yes"| says
    says --> close
    close -->|"Yes"| follows
    close -->|"No"| stands
    follows --> ended
    stands --> ended
    ended --> still
    still -->|"Yes"| done
    still -->|"No"| not
    not --> again
    again --> act
```
