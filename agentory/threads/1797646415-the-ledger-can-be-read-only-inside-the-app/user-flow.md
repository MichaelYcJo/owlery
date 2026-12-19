# User flow: a person copies a repository's ledger out of the app as Markdown (#76)

```mermaid
flowchart TD
    open["The person opens a repository's menu: the right button on its row in the sidebar, its … button, or the key M with the keyboard on the row"]
    press["The person presses Copy ledger as Markdown, directly after Copy path"]
    reading["The status line: Reading the ledger of project."]
    daemon{"What does Owlery's background process answer?"}
    copied["The clipboard holds the ledger as one Markdown document: the title Ledger, then one section for each work item of the repository the ledger names, a deleted one among them, headed by its branch, with each round's findings beside the table of its stages and their costs"]
    copiedSays["The status line: The ledger of project is on the clipboard as Markdown, with 3 work items."]
    nothing["The status line: The ledger holds no stage of this repository yet, so there is nothing to copy. The clipboard holds what it held before."]
    older["The status line: Owlery's background process is from another build and copies no ledger. Choose Restart Daemon… from the menu to replace it. The clipboard holds what it held before."]
    silent["After 10 seconds, the status line: Owlery's background process is from another build and has not answered. Choose Restart Daemon… from the menu to replace it. The clipboard holds what it held before."]
    restart["The person chooses Restart Daemon… from the application menu"]
    where{"Where does the person publish it?"}
    file["The person pastes the document into a file of the repository and commits it"]
    notes["The person pastes the document, or the sections of a release's work items, into the release's notes"]
    page["The person pastes the document into a web page's source"]

    open --> press --> reading --> daemon
    daemon -- "the document" --> copied --> copiedSays --> where
    daemon -- "the ledger names no work item of the repository" --> nothing
    daemon -- "a process of an earlier build that does not know the request" --> older --> restart --> open
    daemon -- "a process of an earlier build that answers nothing" --> silent --> restart
    where -- "in the repository" --> file
    where -- "in a release's notes" --> notes
    where -- "on a web page" --> page
```
