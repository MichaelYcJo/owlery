# User flow: a work item whose chain waits, and what a person can do at the view's foot

```mermaid
flowchart TD
    view["You open a work item's view and read the foot"] --> waits{"Does its chain wait, and for what?"}
    waits -->|"It waits for its request: answers another work item of the request owes, or the frames of the others"| request["The foot says what the chain waits for. 'Stop' stands"]
    waits -->|"It waits for the work its build is built after"| work["The foot says so and lists each issue the build waits for, with what holds it. 'Start without…' and 'Stop' stand"]
    waits -->|"Neither"| other["No such place stands. The foot says where the chain stands"]

    request -->|"You leave it, and the wait ends"| goes["The chain goes on by itself"]
    work -->|"You leave it, and the listed work merges"| goes
    request -->|"You press 'Stop'"| stop
    work -->|"You press 'Stop'"| stop
    work -->|"You press 'Start without…'"| dialog["The dialog lists the same issues, each checked. You uncheck those the build still waits for, and say why under 'Why'"]

    dialog --> changed{"Does the wait change while the dialog stands open?"}
    changed -->|"An issue left the wait"| left["Its row goes, and the dialog names it"]
    changed -->|"An issue joined the wait"| joined["Its row stands unchecked"]
    changed -->|"The chain no longer waits for this work"| over["The dialog says that nothing is left to start without, and 'Start' is off. What you typed stays"]
    changed -->|"No"| ready{"Is an issue checked, and did you say why?"}
    left --> ready
    joined --> ready
    over -->|"You press 'Cancel'"| view
    ready -->|"No"| off["'Start' is off"]
    off -->|"You check an issue or say why"| ready
    ready -->|"Yes, and you press 'Cancel'"| view
    ready -->|"Yes, and you press 'Start'"| taken{"Does Owlery take it?"}

    taken -->|"No: the chain started, stopped or no longer waits for one of these issues, or the work item is archived or its folder is gone"| gone["The dialog says why. Nothing was written"]
    gone --> view
    taken -->|"No: a session, a pane's stage or the broad gate works in the work item, the worktree takes no commit, or the plan or 'routing.md' holds a change you did not commit or does not read"| cause["The dialog says why. Nothing was written, and what you typed stays"]
    cause -->|"You take the cause away, or let what runs end"| ready
    taken -->|"No: git or a commit hook of yours refused the commit"| hook{"What did the hook leave in the two files?"}
    hook -->|"Nothing, or other white space alone"| back["The dialog gives git's reason. Both files stand as before"]
    hook -->|"Words of its own"| kept["The dialog gives the reason and names the file. Owlery's change is out of it, and the hook's words stay"]
    hook -->|"Owlery's own words, changed"| read["The dialog gives the reason and asks you to read the file, which can still say that the build starts without that work"]
    back -->|"You take the hook's reason away"| ready
    kept -->|"You commit the rest or take it back, and take the hook's reason away"| ready
    read -->|"You put the file right, and take the hook's reason away"| ready
    taken -->|"Yes"| record["One commit takes the issues out of the plan and writes your word, the day and why into 'routing.md'"]

    record --> holds{"Does an issue still hold the build?"}
    holds -->|"Yes"| work
    holds -->|"No"| start{"Can the chain start?"}
    start -->|"Yes"| goes
    start -->|"No, as where the worktree holds a change you did not commit"| stopped["The chain is stopped, and the foot says why"]

    stop{"Does the chain still wait?"}
    stop -->|"No, it left the wait first"| refused["The foot says that nothing was stopped"]
    refused --> view
    stop -->|"Yes"| halted["The chain is stopped. The foot says that a person stopped it, the day, and what it waited for. The end of that wait starts nothing, and the request's other work items go on"]

    stopped -->|"You take the cause away"| again["You press the button the foot offers: 'Continue chain', or 'New inspection' where the branch owes one"]
    halted -->|"You want it to go on"| again
    again --> resume{"What holds the chain now?"}
    resume -->|"The same wait"| view
    resume -->|"Nothing"| goes
    resume -->|"Something else, as an open question of its own or a change you did not commit"| why["The reason stands under the button, or the foot says it"]
    why -->|"You take the cause away"| again
```
