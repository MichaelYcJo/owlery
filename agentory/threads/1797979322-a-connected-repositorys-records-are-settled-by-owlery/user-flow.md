# User flow: a connected repository's records are settled by Owlery

```mermaid
flowchart TD
    menu["The person opens a repository's menu and presses 'Settle the records…'"]
    settle["The dialog of the settle shows the directories the commit removes and keeps, each kept one with the rows that keep it"]
    row{"Does a row under 'Keeps' name a reversed decision?"}
    settled["The person presses 'Settle' for the directories under 'Removes', or 'Close'"]
    press["The person presses 'Carry to an issue…' on that row"]
    draft{"Can the decision be carried from this checkout?"}
    blocked["The dialog of the carry says why not, and the person closes it, puts that right and opens it again"]
    read["The dialog of the carry shows the title and the body drafted from the record, and the person reads and changes them"]
    where{"Does an open issue already hold the decision?"}
    opens["The person presses 'Open the issue and carry'"]
    names["The person types the issue's number and presses 'Carry to this issue'"]
    ends{"How did the carry end?"}
    refused["The dialog says why, with the person's texts kept, and nothing was written"]
    unwritten["The dialog names the opened issue and why the commit was not made, and its number stands in the field of an issue that exists"]
    carried["The dialog of the settle opens again, says which issue the decision was carried to, and reads the plan again"]
    alone{"Does another row keep the directory?"}
    removes["The directory stands under 'Removes'"]
    keeps["The directory stays under 'Keeps' with its other rows"]

    menu --> settle
    settle --> row
    row -- "no" --> settled
    row -- "yes" --> press
    press --> draft
    draft -- "no" --> blocked
    blocked --> settle
    draft -- "yes" --> read
    read -- "Cancel: nothing is written" --> settle
    read --> where
    where -- "no" --> opens
    where -- "yes" --> names
    opens --> ends
    names --> ends
    ends -- "refused, by GitHub or by the checkout" --> refused
    refused --> read
    ends -- "the issue was opened and its commit was not made" --> unwritten
    unwritten --> names
    ends -- "the commit was made, and is not pushed" --> carried
    carried --> alone
    alone -- "no" --> removes
    alone -- "yes" --> keeps
    removes --> settled
    keeps --> row
```
