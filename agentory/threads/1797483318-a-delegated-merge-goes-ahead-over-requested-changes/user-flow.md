# User flow: a delegated merge waits for a request for changes

```mermaid
flowchart TD
    delegate["The person delegates the merge of a work item's pull request to Owlery"]
    ready["The pull request is open, its checks passed and its inspection cleared at the head"]
    read["In the merge's turn of the base, the watch reads every review of the pull request"]
    request{"Does a login's latest review that approves or requests changes request changes, and has nobody dismissed it?"}
    unread{"Did the reviews read fail?"}
    merges["Owlery asks GitHub to merge, and the line says the pull request merged"]
    holdsRead["The merge is held; the work item's pull request section says Owlery could not read the reviews, and the line shows no row of a request"]
    line["The line waits with: The merge waits for the changes dana requested"]
    section["The pull request section says Owlery holds the merge while the changes stand, and that Merge merges over it"]
    button["The button's sentence, read from the stored review events, ends: It merges over the changes dana requested."]
    choice{"What does the person do?"}
    approve["The colleague approves, or the request is dismissed on GitHub"]
    next["The watch's next read finds no request standing"]
    press["The person presses Merge in the work item's view"]
    pressMerges["The press merges through the person's gh, without reading a review, and drops the hold from the line"]

    delegate --> ready --> read --> unread
    unread -- "yes" --> holdsRead
    unread -- "no" --> request
    request -- "no" --> merges
    request -- "yes" --> line
    delegate --> button
    line --> section
    section --> choice
    button --> choice
    holdsRead -- "the watch's next read tries again" --> read
    choice -- "waits" --> approve --> next --> read
    choice -- "presses Merge" --> press --> pressMerges
```
