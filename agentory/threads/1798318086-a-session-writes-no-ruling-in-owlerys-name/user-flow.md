# User flow: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```mermaid
flowchart TD
    start["You start the chain of a work item, and an agent works at a stage"]
    during{"Do you change one of the work item's records while the agent works?"}
    window["You reverse a decision, mark a step taken or answer a question in Owlery's window. Owlery keeps it"]
    hand["You edit or commit a record by hand. Owlery cannot tell it from the agent's change"]
    ends["The agent ends"]
    branch{"Is the worktree on the work item's branch, with no rebase under way?"}
    away["The stage fails, Owlery puts nothing back, and the chain stops with that"]
    word["You give a word in the window, change the route or press Open the pull request before that. Owlery refuses the word and the press or has the change wait, and says to start the chain again first"]
    back["You bring the worktree back to the work item's branch and start the chain again"]
    loose{"Does a record hold a change that no commit holds?"}
    settle["The chain stops and names the record. You commit what is yours and take back the rest. Where the chain says that the agent had committed a change of it too, you take that out first"]
    changed{"Does a record that no agent writes at that stage differ from what Owlery holds?"}
    goes["The stage goes on, and nothing is put back"]
    could{"Can Owlery put each record back?"}
    cannot["The stage fails, Owlery commits nothing of it, and the chain stops with the reason"]
    right["You put the records right and start the chain again"]
    left{"Does a record still hold a change that no commit holds?"}
    git{"Does git take the commit that gives the records back?"}
    waits["The chain stops with git's words, and Owlery keeps the commit for the chain's next start"]
    press["You press Merge or Open the pull request before that. Owlery makes the commit first and says so, or says why it could not. You press again where the button is still there"]
    mend["You remove what made git refuse"]
    decision["The work item's view shows a heavy decision by Owlery: which records were put back after which stage, and where the text taken out of the worktree is kept"]
    read["You read the decision. A merge you gave Owlery waits until you have"]
    yours{"Was the change your own?"}
    again["You make it again in the window, or by hand while no agent of the chain works"]
    build{"Was it a build whose agent committed the change?"}
    failed["The build failed and the chain stopped. You start the chain again, and the phase is built again"]
    cut["Owlery's background part ended while an agent built a phase, and the agent had changed a record that a build does not write: it had committed the change, or left a decision in decisions.md or an inspection or a gate's record with no commit"]
    held["The chain stops at its next start and names the record. Where the agent had committed the change, Owlery does not merge or open the pull request either"]
    commit["You put the record right in a commit of your own, or take back a change that no commit holds, and start the chain again"]
    on["The chain owes the step it would have owed without the change"]

    start --> during
    during -- "no" --> ends
    during -- "in the window" --> window
    during -- "by hand" --> hand
    window --> ends
    hand --> ends
    ends --> branch
    branch -- "yes" --> changed
    branch -- "no" --> away
    away --> back
    away -. "meanwhile" .-> word
    cannot -. "meanwhile" .-> word
    word -.-> back
    word -.-> right
    back --> loose
    loose -- "yes" --> settle
    settle --> back
    loose -- "no, and Owlery gives back what the agent committed" --> git
    changed -- "no" --> goes
    changed -- "yes" --> could
    could -- "no" --> cannot
    cannot --> right
    right --> left
    left -- "yes, and the chain stops and names it" --> right
    left -- "no" --> on
    could -- "yes" --> git
    git -- "no" --> waits
    waits --> mend
    waits -. "meanwhile" .-> press
    press -.-> mend
    mend --> start
    git -- "yes" --> decision
    decision --> read
    read --> yours
    yours -- "yes" --> again
    yours -- "no" --> build
    again --> build
    build -- "yes" --> failed
    build -- "no" --> on
    cut --> held
    held --> commit
    commit --> on
```
