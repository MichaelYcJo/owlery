# User flow: 1797893289-a-repository-names-the-check-that-runs-its-suite

```mermaid
flowchart TD
    named["A person commits the name of the check that runs the suite, as Test runner of agentory/config.json, and the commit reaches the base"]
    cleared["The review rounds settle, and the inspector clears the work item with no run of the broad gate on the machine"]
    opened["The pull request opens, its body and the inspection sheet name the check, and the check runs at its head"]
    who{"Who merges the pull request?"}
    owlery{"Has the check passed at the head, with every other condition of Owlery's merge met?"}
    held["The view says which check Owlery waits for and its state"]
    merged["Owlery merges the pull request"]
    view{"Did the check pass at the head when Owlery last read it?"}
    disabled["Merge stands disabled, and its sentence names the check and its state"]
    press["The person presses Merge, and Owlery reads the work item's base, the pull request, the base it merges into and the check again"]
    again{"What did the press read?"}
    refused["The press is refused with the sentence that names the check and its state"]
    unread["The press is refused with the sentence that a base could not be read, which also says to fetch the branch the pull request merges into where the clone lacks it, or that the two bases name different checks"]
    github["GitHub merges the pull request, or refuses and its reason stands under the button"]
    more["The check runs again, or a fix is pushed, cleared and checked at the new head"]

    named --> cleared --> opened --> who
    who -->|"Owlery, as the person chose"| owlery
    owlery -->|"yes"| merged
    owlery -->|"the check has not passed"| held --> more --> who
    who -->|"the person, in the work item's view"| view
    view -->|"no"| disabled --> more
    view -->|"yes, or Owlery has read no state yet"| press --> again
    again -->|"the check passed"| github
    again -->|"any other state"| refused --> more
    again -->|"git could not read one of the bases, or they name different checks"| unread
```
