# User flow: 1798312220-a-stopped-merge-says-why

```mermaid
flowchart TD
    give["You give Owlery the merge of a work item"]
    reads["Owlery reads the open pull request again and again, and once its inspection is cleared, judges the merge"]
    held{"Does anything hold the merge?"}
    merged["GitHub merges the pull request, and the line reads that it merged"]
    who{"Who ends what holds it?"}
    waits["The pull request in the work item's view says what the merge waits for: the chain, a check that runs, another merge"]
    persons["The line stands under #quot;Needs you#quot; with the reason in a few words"]
    told{"Were you told of this reason before?"}
    notice["One notification says the same words, with a window or without one"]
    view["The pull request in the work item's view says the reason in full"]
    act{"What do you do?"}
    mended["You end the reason: mark the draft ready, take the step, close the other pull request, commit or remove the file that keeps the branch from its base, put right the body of the pull request, approve the workflow, put the pull request back in the queue, put right what refused a commit the merge waits for"]
    byhand["You merge the pull request on GitHub yourself"]
    unread{"Did the reads fail for an hour?"}

    give --> reads --> held
    held -->|"no"| merged
    held -->|"yes"| who
    held -->|"Owlery could not read it"| unread
    unread -->|"no"| waits
    unread -->|"yes"| persons
    who -->|"a stage, a run on GitHub or Owlery"| waits --> reads
    who -->|"only you"| persons --> told
    told -->|"no"| notice --> view
    told -->|"yes"| view
    view --> act
    act --> mended --> reads
    act --> byhand --> merged
```
