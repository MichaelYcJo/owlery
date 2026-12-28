# User flow: 1798364834-a-kept-directory-is-let-go-from-the-window

```mermaid
flowchart TD
    view["A merged work item's view says that a mark or an answer given there does not reach the settle"] --> open
    release["The pull request of a release's settle names the rows it keeps"] --> open
    open["The person opens 'Settle the records…' from the repository's menu"] --> plan["The dialog lists the directories it removes, and under 'Keeps' each other one with the rows that keep it"]
    plan --> blocked["The plan is blocked: a sentence says why, and no press that ends a row is on, but the carry of a reversed decision"]
    plan --> nopress["The row of a record that does not read, or of the branch's own work, says what ends it"]
    plan -->|"a step that asks to file an issue"| take["The person presses 'Mark taken'"]
    plan -->|"a question, a stage's question or an open row of the closing memo"| answer["The person presses 'Answer…', and picks an option or types their own words"]
    plan -->|"the same rows, the plan's open phases or a reversed decision"| carry["The person presses 'Carry to an issue…', and reads the draft and what the press writes"]
    answer -->|"Send the answer, or Close the row"| ends{"Does the checkout still stand as it was read, and does git take the commit?"}
    take --> ends
    carry -->|"Carry to this issue: the number of an open issue"| check{"Can the row be carried from this checkout to that repository?"}
    carry -->|"Open the issue and carry"| check
    check -->|"no"| refusedcarry["The dialog says why, and keeps the draft as the person changed it. Where GitHub was reached while an issue was opened, it says that GitHub may hold it"]
    refusedcarry --> carry
    check -->|"yes, and GitHub holds the issue"| ends
    ends -->|"yes"| written["One commit on the main checkout's branch, not pushed. The dialog says which row ended and reads the plan again"]
    ends -->|"no, for a mark or an answer"| refused["The dialog says why and reads the plan again. An answer stands as it was typed"]
    ends -->|"no, for a carry"| opened["The dialog names the issue, whose number stands in the field, so the next press opens no second one"]
    refused --> plan
    opened --> carry
    written -->|"another row keeps the directory"| plan
    written -->|"no row is left"| removes["The directory stands under 'Removes'"]
    removes --> settle["The person presses 'Settle', and one commit removes the directory"]
```
