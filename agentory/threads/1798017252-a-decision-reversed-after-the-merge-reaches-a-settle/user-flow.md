# User flow: a decision reversed after the merge reaches an issue

```mermaid
flowchart TD
    view["Open the view of a work item whose pull request merged"] --> reverse["Press Reverse on a decision and write a message"]
    reverse --> holds{"Does the commit that merged hold the reversal?"}
    holds -->|"Yes"| settle["The row reads Reversed, and the dialog of the settle offers its carry"]
    holds -->|"No"| late["The row says that nothing that merged takes the reversal in and no settle reads it"]
    holds -->|"The clone does not hold that commit"| unknown["The row says that Owlery cannot tell"]
    late --> press["Press Carry to an issue… on the row"]
    unknown --> press
    press --> ready{"Can the carry be made now?"}
    ready -->|"No"| blocked["The dialog says why, and its button is disabled"]
    blocked --> again["Close the dialog, and open it again once the reason is gone"]
    again --> press
    ready -->|"Yes"| draft["Read the draft of the issue, and change it"]
    draft --> where{"Does an issue for it exist?"}
    where -->|"No"| opens["Press Open the issue and carry"]
    where -->|"Yes"| takes["Type its number and press Carry to this issue"]
    opens --> ends{"How did the carry end?"}
    takes --> ends
    ends -->|"Carried"| done["The view stands again, the status line names the issue, and the row reads Carried to its number"]
    ends -->|"The issue was opened and the record was not written"| number["The dialog names the issue and holds its number"]
    number --> takes
    ends -->|"Refused"| refused["The dialog says why and keeps what you typed"]
    refused -->|"The checkout stands as it did"| draft
    refused -->|"The checkout moved"| again
```
