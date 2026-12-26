# User flow: a work item whose chain does not run, and the button in its view that starts it

```mermaid
flowchart TD
    view["You open a work item's view and read the foot. It says where the chain stands and why it stopped or rests"] --> goes{"Does the chain run, or wait for something?"}
    goes -->|"It runs"| runs["No button stands. The foot says the stage"]
    goes -->|"It waits for your answers, or for a hold to end"| waits["None of these buttons stands. Your answers, or the end of the hold, start the chain again. On the usage limit, 'Start now' starts it before the reset"]
    waits --> runs
    goes -->|"Neither"| over{"Is the work item archived, or its pull request merged?"}
    over -->|"Yes"| none["No button stands. No step is left"]
    over -->|"No"| records{"Does the branch hold a place for work records?"}
    records -->|"No"| setup["No button stands. Where the pull request section turns the branch away because it was never inspected, it says, on any route but direct, to set the records up with 'Records and check…', or to move the ones in the earlier form"]
    setup -->|"You bring the records onto the branch"| view
    records -->|"Yes"| only{"Is the inspection cleared, and did the pull request stage fail?"}
    only -->|"Yes"| retry["'Retry pull request' stands, and runs that stage alone"]
    only -->|"No"| route{"Is the route the review alone, or a direct one whose records owe nothing more?"}
    route -->|"Yes"| review{"Did the chain stop? Or, where the route is the review alone, do its rounds not cover a build, or does a committed frame with a phase still to build wait for the crafter?"}
    route -->|"No"| state{"What holds of the branch and its chain? The first of these"}
    state -->|"The inspection is cleared, and the chain did not stop"| section["The way on is in the pull request section: 'Open pull request' or 'Merge'"]
    state -->|"The inspection lapsed or the newest verdict clears nothing"| new["'New inspection' stands"]
    state -->|"The chain stopped at any other point"| chain["'Continue chain' stands"]
    state -->|"No verdict stands, and the pull request is open or the branch holds a build on a route that takes an inspection. On a branch no round reviewed yet, a merge of the base is no build while the base branch stands"| first["'First inspection' stands"]
    state -->|"The chain rested for your commit, and the commit came: a build after the route was judged direct, or a frame with a phase still to build, for the crafter"| chain
    state -->|"None of these"| rests["No button stands. The foot says what the chain rests for, where it ran"]
    rests -->|"You commit what it rests for"| view
    review -->|"Yes"| chain
    review -->|"No"| done["No button stands"]
    new --> press["You press the button"]
    first --> press
    chain --> press
    press --> can{"Can the chain start?"}
    can -->|"No, as while a pane runs a stage of its own chain, or while the worktree holds a change you did not commit, unless a build or a fix pass that was cut short left its draft there"| refused["The reason stands under the button. The chain stands as it was"]
    refused -->|"You take the cause away"| press
    can -->|"Yes"| starts["The chain runs the next step its records owe. What they hold as done does not run again"]
    starts --> runs
    runs -->|"It stops, rests or ends"| view
```
