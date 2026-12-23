# User flow: a connected repository's records are settled by Owlery

```mermaid
flowchart TD
    release["The person reads in 'Open a release…' the row of a release whose close waits for its records"]
    named{"Which directories does the row name?"}
    byHand["The person mends or removes the directory by hand on the release's branch and pushes the change"]
    setting{"Is 'Settle a release once its work has merged' on for the repository?"}
    owlery["Owlery settles the release itself"]
    checkout["The person puts the main checkout on the release's branch and brings it level with the remote"]
    menu["The person opens a repository's menu and presses 'Settle the records…'"]
    settle["The dialog of the settle shows the directories the commit removes and keeps, each kept one with the rows that keep it"]
    row{"Does a row under 'Keeps' name a reversed decision?"}
    settled["The person presses 'Settle' for the directories under 'Removes', or 'Close'"]
    press["The person presses 'Carry to an issue…' on that row"]
    draft{"Can the decision be carried from this checkout, to the repository its remote 'origin' names?"}
    blocked["The dialog of the carry says why not, and the person closes it, puts that right and opens it again"]
    read["The dialog of the carry names the repository the issue goes to and shows the title and the body drafted from the record, and the person reads and changes them"]
    where{"Does an open issue of that repository already hold the decision?"}
    opens["The person presses 'Open the issue and carry'"]
    names["The person types the issue's number and presses 'Carry to this issue'"]
    ends{"How did the carry end?"}
    refused["The dialog says why, with the person's texts kept, and nothing was written"]
    unwritten["The dialog names the opened issue and why the commit was not made, and its number stands in the field of an issue that exists"]
    unknown["The dialog says that GitHub may hold the issue, now and each time it opens for that decision, and the person reads the repository's issues"]
    other["The dialog names the issue another window's carry of the decision opened, now and each time it opens for that decision, but where the checkout takes no carry by then (issue 1859)"]
    carried["The dialog of the settle opens again, says which issue the decision was carried to, and reads the plan again"]
    alone{"Does another row keep the directory?"}
    removes["The directory stands under 'Removes'"]
    keeps["The directory stays under 'Keeps' with its other rows"]
    push["Where a release waited, the person pushes the settle's commit to its branch"]
    goesOn["Owlery reads the release's close again, and the row says what it waits for next"]

    release --> named
    named -- "one no settle removes, with why" --> byHand
    named -- "one a settle removes" --> setting
    setting -- "yes" --> owlery
    setting -- "no, and the person turns it on in the repository's settings" --> owlery
    setting -- "no, and the person settles from the window" --> checkout
    checkout --> menu
    byHand --> goesOn
    owlery --> goesOn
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
    ends -- "refused before an issue was opened" --> refused
    refused --> read
    ends -- "GitHub's answer was lost, or gh's words do not say that it refused" --> unknown
    unknown -- "the issue stands there" --> names
    unknown -- "it does not" --> opens
    ends -- "another window's carry opened the issue and its commit was not made" --> other
    other --> names
    ends -- "the issue was opened and its commit was not made" --> unwritten
    unwritten --> names
    ends -- "the commit was made, and is not pushed" --> carried
    carried --> alone
    alone -- "no" --> removes
    alone -- "yes" --> keeps
    removes --> settled
    keeps --> row
    settled --> push
    push --> goesOn
```
