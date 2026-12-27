# User flow: 1798312226-a-chains-start-keeps-what-stands

```mermaid
flowchart TD
    view["You open a work item whose route takes an inspection and whose branch holds a build that no verdict clears as it stands"]
    offer{"Does a commit of the branch hold a verdict that withholds, is undecided or has lapsed?"}
    first["The view offers First inspection, or Continue chain where the chain stopped, and the inspector's place shows no verdict"]
    new["The view offers New inspection"]
    press["You press what it offers"]
    agent{"Does an agent that the session in a pane of the work item started still work?"}
    works["Nothing starts. You read that the agent still works, that the chain can start once it has ended, and that closing the pane ends the agent. The session's own turn can have ended"]
    wait{"Do you let the agent finish?"}
    ends["The agent ends"]
    close["You close the pane"]
    loose{"Does a record of the work item stand in the worktree with a text no commit holds, that Owlery's own stage did not leave?"}
    refused["Nothing starts. You read which file it is, that no commit holds it and that the chain would write over it. The file stays as it was"]
    choice{"Is the text worth keeping?"}
    commit["You commit the file"]
    back["You take the file back"]
    runs["The chain runs, and a new verdict is written after the one that stood"]

    view --> offer
    offer -- "no" --> first
    offer -- "yes" --> new
    first --> press
    new --> press
    press --> agent
    agent -- "yes" --> works
    agent -- "no" --> loose
    works --> wait
    wait -- "yes" --> ends
    wait -- "no" --> close
    ends --> view
    close --> view
    loose -- "yes" --> refused
    loose -- "no" --> runs
    refused --> choice
    choice -- "yes" --> commit
    choice -- "no" --> back
    commit --> view
    back --> view
```
