# User flow: 1798184517-a-role-sessions-findings-reach-the-person

```mermaid
flowchart TD
    met["A role of the chain meets a problem outside its work item, and says what it costs you"]
    sorts{"Does it cost more than a convenience, or could nobody tell?"}
    line["The work item's line counts it: 1 step for you"]
    quiet["No line counts it"]
    merge["A merge you gave Owlery waits for neither"]
    opens["You open the work item's view"]
    steps["Steps for you lists it, with how you come to it, its places and Copy issue"]
    kept["Kept findings, after the decisions, says how many there are. You press Show"]
    list["The list opens, each row with Copy issue"]
    worth{"Is it worth an issue?"}
    copy["You press Copy issue, and the status line says that the issue is on the clipboard"]
    file["You paste it where you file issues. Owlery files nothing"]
    taken["You press Mark taken, and the row reads Taken"]
    leave["You leave a kept finding as it is"]

    met --> sorts
    sorts -- "yes" --> line
    sorts -- "no" --> quiet
    line --> merge
    quiet --> merge
    merge --> opens
    opens --> steps
    opens --> kept
    kept --> list
    steps --> worth
    list --> worth
    worth -- "yes" --> copy
    copy --> file
    file --> taken
    worth -- "no" --> taken
    worth -- "no, and it is in Kept findings" --> leave
```
