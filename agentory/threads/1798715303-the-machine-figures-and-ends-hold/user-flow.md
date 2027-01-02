# User flow: the machine figures and ends hold

```mermaid
flowchart TD
    cut["Owlery's background process ends while a stage of a chain works, by a crash or a restart of the Mac"]
    next["You open Owlery, and a new background process starts"]
    mac{"Has the Mac restarted since the stage started?"}
    left{"Does a program of the stage still run?"}
    ends["Owlery ends it where the Mac shows it as the stage's own, and otherwise waits ten seconds for it to end by itself"]
    gone{"Has it ended?"}
    goes["The chain starts again by itself, from the work item's records"]
    held["The chain stays stopped. The work item says that a program was still running when Owlery last looked, names its process group, and says how to list it and what to do"]
    later{"Has the Mac restarted meanwhile?"}
    list["You list the process group in a terminal, with the command the work item gives"]
    end["You end what the stage left there"]
    nothing["You end nothing, since nothing of the stage is left. The sentence still stands in the work item and says so"]
    press["You start the chain again with its button in the work item, such as Continue chain"]
    still{"Does a program of the stage still run?"}
    refused["After a wait of ten seconds, or twenty where Owlery ends the stage's own program, the work item says the same again, and nothing starts"]
    runs["The chain runs again, from the work item's records"]

    cut --> next
    next --> mac
    mac -->|"Yes"| goes
    mac -->|"No"| left
    left -->|"No"| goes
    left -->|"Yes"| ends
    ends --> gone
    gone -->|"Yes"| goes
    gone -->|"No"| held
    held --> later
    later -->|"No"| list
    later -->|"Yes"| nothing
    list --> end
    end --> press
    nothing --> press
    press --> still
    still -->|"No"| runs
    still -->|"Yes"| refused
    refused --> list
```
