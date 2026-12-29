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

    release["You give Owlery the merge of a release"]
    closes["Once every work item of the release has merged, Owlery reads its close again and again"]
    closeheld{"Does anything hold the close?"}
    closed["Owlery merges the release's pull request and tags the merge"]
    closewho{"Who ends what holds it?"}
    row["The release's row in the dialog #quot;Open a release#quot; says what the close waits for"]
    closetold{"Were you told of this stop, or is that dialog in front of you?"}
    closenotice["One notification names the release and its repository and says what stopped it, with a window or without one"]
    pressed["You click the notification"]
    another{"Is another dialog open in the window?"}
    front["Owlery comes forward with the dialog that is open"]
    dialog["Owlery opens the dialog #quot;Open a release#quot; of the release's repository, whose row says the reason in full"]
    ends["You end the reason: have the review settled, mend the check, make the pull request ready or put it back in the queue, merge or close another pull request into the branch, restore the work item you archived, mend the version file, move the tag, put right what your git could not sign with"]
    hour{"Did a read or a write of the close fail at each try for an hour?"}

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

    release --> closes --> closeheld
    closeheld -->|"no"| closed
    closeheld -->|"yes"| closewho
    closeheld -->|"a read or a write failed"| hour
    hour -->|"no"| row
    hour -->|"yes"| closetold
    closewho -->|"a run on GitHub or Owlery"| row
    closewho -->|"only you"| closetold
    row --> closes
    closetold -->|"yes"| row
    closetold -->|"no"| closenotice --> pressed --> another
    another -->|"yes"| front --> row
    another -->|"no"| dialog --> ends --> closes
```
