# User flow: 1798184517-a-role-sessions-findings-reach-the-person

```mermaid
flowchart TD
    met["A role of the chain meets a problem outside its work item, and says what it costs you"]
    putoff["A review round finds a smaller defect, a should, and Owlery puts it off instead of fixing it"]
    asks["Owlery asks the orchestrator what each defect put off costs you"]
    cut{"Did the orchestrator answer?"}
    stopped["The chain stops, and the work item's line says why"]
    again["You press Continue chain, or New inspection where it stands in its place. Where the budget was spent, you raise or clear it in Settings first"]
    sorts{"Does it cost more than a convenience, or did nobody say or could nobody tell?"}
    line["The work item's line counts a step for you"]
    quiet["No line counts it"]
    merge["A merge you gave Owlery waits for neither"]
    opens["You open the work item's view"]
    steps["Steps for you lists it: a step for each problem met outside the work, with how you come to it and its places, and one step for the defects a round put off"]
    kept["Kept findings, after the decisions, says how many rows there are. You press Show"]
    list["The list opens: a row for each problem met outside the work, and one row for the defects a round put off"]
    worth{"Is it worth an issue?"}
    which{"Where does it come from?"}
    copy["You press Copy issue, and the status line says that the issue is on the clipboard"]
    record["The step or row names each defect and the round's record that describes it. You write an issue from there"]
    file["You file the issue where you file issues. Owlery files nothing"]
    taken["You press Mark taken, and the row reads Taken"]
    leave["You leave a kept finding as it is"]

    met --> sorts
    putoff --> asks
    asks --> cut
    cut -- "no: you, a time limit or a budget stopped it, no budget was left to start it, or it failed while it judged more than the costs" --> stopped
    stopped --> again
    again --> asks
    cut -- "yes, or it failed by itself with only the costs asked, so nobody said" --> sorts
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
    worth -- "yes" --> which
    which -- "met outside the work" --> copy
    which -- "put off by a round" --> record
    copy --> file
    record --> file
    file --> taken
    worth -- "no" --> taken
    worth -- "no, and it is in Kept findings" --> leave
```
