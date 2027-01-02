# User flow: 1798752123-what-a-session-wrote-stays-where-it-belongs

```mermaid
flowchart TD
    asks["Press Restore on an archived work item, in its menu or on its screen"]
    asks --> gone{"Did the archive remove its folder?"}
    gone -- "no" --> back["The work item stands in the sidebar again"]
    gone -- "yes" --> reads["The restore dialog opens and reads what the restore puts back"]
    reads --> can{"Can the worktree come back?"}
    can -- "no" --> why["The dialog says why, and Restore stays off"]
    reads -- "Owlery cannot read which hooks git runs" --> unread["The dialog shows git's words, and Restore stays off"]
    can -- "yes" --> hooks{"Does git run a hook as it makes the folder?"}
    hooks -- "yes" --> named["The dialog names each hook, and says it can run files of the branch"]
    hooks -- "no" --> plain["The dialog says nothing of hooks"]
    named --> press{"Restore or Cancel?"}
    plain --> press
    press -- "Cancel" --> stays["The work item stays archived, and no hook ran"]
    press -- "Restore" --> same{"Is the plan still the one the dialog showed?"}
    same -- "no, as where a hook was added" --> again["The dialog says the plan changed and reads it anew, and nothing was restored"]
    again --> reads
    same -- "yes" --> makes["Git makes the folder and runs the hooks the dialog named"]
    makes --> refused{"Did git make it?"}
    refused -- "no, as where a hook refused" --> words["The dialog shows why, and the work item stays archived with its files kept"]
    refused -- "yes" --> back
```
