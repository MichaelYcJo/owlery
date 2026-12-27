# User flow: 1798364831-a-pane-says-how-it-ended

```mermaid
flowchart TD
    leaves["A Claude Code session in a pane ends its turn and leaves an agent it started at work"]
    works["The pane's tab carries the working mark and says Working. The work item's line says Working where this is its newest Claude Code pane and nothing else of the work item waits for you. No notification says Finished"]
    next{"What happens next?"}
    asks["The agent asks you for a permission or a question. The pane waits for you, and says what the agent asks"]
    answer["You answer in the pane, and the agent's next step ends the wait"]
    ends["The agent ends. Its session can take its report in a turn of its own, and the mark stands until that turn ends, or for 5 seconds where none starts. Then the mark goes, and a notification says Finished where the pane is not in front of you"]
    close["You close the pane with its ×, with ⌘W or from a menu"]
    dialog["A dialog says that an agent of the session still works and that the close ends it"]
    choice{"Do you close it?"}
    stays["Nothing closes"]
    meanwhile["The agent ends while the dialog is open, and the dialog says that the pane is no longer at work"]
    gone["The pane closes, and the agent ends with it"]
    other["You archive or delete the work item, remove its repository, or restart or quit Owlery's background part. The dialog names the pane and says that an agent it started is still working"]
    account["You change the pane's account. The dialog says that a turn under way and such an agent are cut"]
    cut["The pane's process ends beside the agent"]
    line["The pane's last line says how its program ended: by a signal, with a code of its own, or with a code after Owlery ended it"]
    can{"Can the pane's conversation go on?"}
    offer["A bar says that the pane ended with work under way, and offers Resume"]
    why["The bar says why it cannot"]
    resumed["You press Resume. The pane prints that the work under way was cut, and the conversation goes on"]

    leaves --> works
    works --> next
    next -- "the agent asks" --> asks
    asks --> answer
    answer --> works
    next -- "the agent ends" --> ends
    next -- "you close the pane" --> close
    close --> dialog
    dialog --> choice
    dialog -- "the agent ends first" --> meanwhile
    meanwhile --> choice
    choice -- "yes" --> gone
    choice -- "no" --> stays
    stays --> next
    next -- "you press what ends the pane another way" --> other
    next -- "you change its account" --> account
    next -- "its process ends, as when it is killed" --> cut
    cut --> line
    line --> can
    can -- "yes" --> offer
    can -- "no" --> why
    offer --> resumed
```
