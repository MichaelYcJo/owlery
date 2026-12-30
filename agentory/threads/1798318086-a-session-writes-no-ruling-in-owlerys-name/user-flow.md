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
    build{"Did the build end by itself after its agent had committed the change?"}
    failed["The build failed and the chain stopped. You start the chain again, and the phase is built again"]
    cut["Owlery's background part ends while an agent works, and the next one starts"]
    meant["You press Merge or Open the pull request. Owlery puts the files back first, says so, and does not do what you pressed at that moment"]
    old{"Does Owlery hold the text the records had?"}
    unread["The work item's view shows a heavy decision by Owlery that it did not read what became of the records. You read them and make right what the agent changed"]
    gone{"Does git still hold the commits of that time?"}
    partly["Owlery puts back what differs in the worktree. The view shows a heavy decision by Owlery that it did not read what was committed. You read the records and make right what the agent committed there"]
    word2["You give a word in the window while no stage runs: you reverse a decision, mark a step taken, answer a question, choose another route or rename the branch"]
    other{"Does routing.md hold a change that Owlery did not write?"}
    committed["Owlery commits your word"]
    touches{"Does your word change routing.md too?"}
    alone["Owlery commits your word without routing.md. The other change stays there"]
    which{"Is your word an answer?"}
    refused["Owlery refuses the answer and names the file"]
    pending["The work item's view names the file, and Owlery waits to commit your route or the branch's name"]
    held["The work item's view says what holds your route or the branch's name, and Owlery waits to commit it"]
    stopped["The chain takes no step and stops with the reason"]
    clear["You commit the file, or take out the other change alone"]
    redo["You answer again"]
    itself["Owlery commits its own change by itself"]
    restart["Once nothing holds the change, you start the chain again. It goes on at your route and under the branch's new name"]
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
    start -. "or the agent is cut" .-> cut
    cut -- "you start the chain" --> old
    cut -- "you press Merge or Open the pull request" --> meant
    meant --> old
    old -- "yes" --> gone
    gone -- "yes" --> changed
    gone -- "no" --> partly
    partly --> on
    old -- "no" --> unread
    unread --> on
    word2 --> other
    other -- "no" --> committed
    other -- "yes" --> touches
    touches -- "no" --> alone
    touches -- "yes" --> which
    which -- "yes" --> refused
    refused --> clear
    which -- "no" --> pending
    committed -. "but where git refuses the commit of a route or a name, or a broad gate in the worktree holds a route" .-> held
    pending --> clear
    pending -. "you start the chain meanwhile" .-> stopped
    held -. "you start the chain meanwhile" .-> stopped
    held -- "once nothing holds it" --> itself
    stopped --> restart
    clear -- "after a refused answer" --> redo
    redo --> other
    clear -- "after another route or name" --> itself
```
