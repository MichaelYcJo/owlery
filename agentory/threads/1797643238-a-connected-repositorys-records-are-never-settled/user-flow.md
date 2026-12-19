# User flow: a person settles a connected repository's released work records from the window (#139)

```mermaid
flowchart TD
    open["The person opens a repository's menu: the right button on its row in the sidebar, or its … button"]
    entry["The person chooses Settle the records…, after Open a release…; the entry stands only where the repository holds a records root"]
    reading["The dialog Settle the records: project opens, with the sentence that Owlery removes the directories under Removes in one commit on the branch named below, pushes nothing, writes no rule change of a removed design into the policy documents, and that each removed file stays in the repository's history; under it: Reading the records…"]
    daemon{"What does Owlery's background process answer?"}
    refused["In place of the plan: the daemon's sentence, such as that the repository's folder is gone or git's words where git cannot read the commit; Settle stays off"]
    older["In place of the plan: Owlery's background process is from another build and does not know this request. Choose Restart Daemon… from the menu to replace it."]
    restart["The person chooses Restart Daemon… from the application menu"]
    plan["The plan, read at the commit the main checkout stands at: Commit: chore: settle the released work records, and Branch: the checkout's branch"]
    parts["Removes: each released work item's directory under agentory/threads/ that nothing keeps. Keeps: each other directory, and under it each row that keeps it: Line 3: question 2 is open; asks: …, a reversed decision or a line the reader refuses, a row of gaps.md's Not verified that is open, with its line, its item and who must answer it, a decisions.md or gaps.md that is a link or cannot be read, or a routing.md that declares the checkout's branch"]
    blocked{"Is the plan blocked?"}
    blockedSays["Above the parts, one sentence: the commit holds no records root; no branch is checked out; a rebase, a merge, a cherry-pick or a revert is under way; or git lists a path under agentory/threads/ as staged, changed or not tracked, each path named. Settle stays off"]
    fix["The person checks out a branch, finishes or aborts what is under way, or commits or puts back each path, and opens Settle the records… again"]
    none{"Does the commit remove a directory?"}
    noneSays["Removes says: No directory is left to remove. Settle stays off, and the flow ends at the dialog"]
    close["The person closes the dialog with Close, and nothing was written"]
    press["The person reads the plan and presses Settle"]
    answer{"What does the commit answer?"}
    done["One commit on the checkout's branch removes those directories alone, with the trailer AICD-Routing: no work item, the person's git identity and the repository's hooks; nothing is pushed, and a file git ignores stays in the working tree"]
    again["The dialog stays open and reads the plan again: Removes says No directory is left to remove, and Keeps still names each kept directory with its rows"]
    changed["Above the dialog's foot: The checkout changed since the plan was read. Read the plan again. Nothing was committed, and the dialog reads the plan again"]
    hook["Above the dialog's foot: why git refused the commit, such as a hook's words or that it ran past its bound; each directory stands again as the commit before held it, and the dialog reads the plan again"]
    kept["To have a kept directory removed by a later settle, the person answers its question or closes its row in the records, commits that, and opens Settle the records… again"]
    push["The person pushes the branch, or opens its pull request, with their own git"]

    open --> entry --> reading --> daemon
    daemon -- "a refusal" --> refused --> close
    daemon -- "a process of an earlier build" --> older --> restart --> open
    daemon -- "the plan" --> plan --> parts --> blocked
    blocked -- "yes" --> blockedSays --> fix --> open
    blocked -- "no" --> none
    none -- "no" --> noneSays --> close
    none -- "yes" --> press --> answer
    answer -- "done" --> done --> again --> push
    again -. "a directory is kept" .-> kept --> open
    answer -- "the checkout moved after the plan was read" --> changed --> plan
    answer -- "git refused the commit" --> hook --> plan
```
