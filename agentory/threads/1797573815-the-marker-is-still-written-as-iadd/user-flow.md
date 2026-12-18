# User flow: the marker is still written as IADD

```mermaid
flowchart TD
    connect["The person connects a repository by its folder"]
    lacks{"Does the repository lack a records root or the check's workflow?"}
    none["No dialog opens; the repository holds every part"]
    dialog["The dialog of the records place opens and the daemon plans the setup"]
    root{"Does the commit hold a records root?"}
    kept["The plan keeps the root; a move of the check is offered alone, as before"]
    pinned{"Does the commit hold Owlery's workflow pinned to a release before 0.10.2?"}
    plain["The dialog shows the setup alone: new README.md and config.json, the workflow kept or written new"]
    both["The dialog shows the setup with the move of the workflow: the README.md, config.json and the workflow whole over the committed file, with the sentences of the older check and the work items whose records its readers refuse"]
    gate["The person reads the files and edits the broad gate command"]
    blocked{"Is the plan blocked?"}
    refused["The dialog shows the refusal and the button stays off"]
    decide{"Does the person press the button?"}
    notnow["Not now: nothing is written and nothing is pushed"]
    changed{"Has the repository, or the workflow's text, changed since the plan was read?"}
    reread["The setup is refused and the person reads the plan again"]
    commit["One commit on the checked-out branch holds the root and the moved workflow; nothing is pushed"]
    fail["A failure puts the workflow back as it stood and removes what the setup made"]

    connect --> lacks
    lacks -- no --> none
    lacks -- yes --> dialog
    dialog --> root
    root -- yes --> kept
    root -- no --> pinned
    pinned -- no --> plain
    pinned -- yes --> both
    plain --> gate
    both --> gate
    gate --> blocked
    blocked -- yes --> refused
    blocked -- no --> decide
    decide -- no --> notnow
    decide -- yes --> changed
    changed -- yes --> reread
    changed -- no --> commit
    commit -- git refuses --> fail
```
