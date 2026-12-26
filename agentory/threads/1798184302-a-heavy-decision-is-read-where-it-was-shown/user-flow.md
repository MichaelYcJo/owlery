# User flow: 1798184302-a-heavy-decision-is-read-where-it-was-shown

```mermaid
flowchart TD
    given["You gave Owlery the merge of a work item, and its chain made a heavy decision"]
    ready{"Does anything else keep the merge back: a draft, a check that runs, an inspection not cleared?"}
    other["The pull request in the view says that, and you are not called to a decision"]
    record{"What do the last commit and the worktree hold?"}
    unread["The work item stands under Needs you with its count of heavy decisions, one notification says a heavy decision waits for your read, and the merge waits"]
    github{"Where do you meet it?"}
    body["The pull request on GitHub says under Read before merging that the merge waits until you read the decision in the work item's view"]
    byhand["You merge by hand on GitHub"]
    view["You open the work item's view. It opens at the first unread heavy decision, which says Not read yet"]
    sight{"Did its whole text stand in sight for a second, in a window that has the keyboard?"}
    waits["It stays unread. The list, the preview, a view you only pass through and a page on GitHub count for nothing"]
    read["It says Read, and Owlery judges the merge again at once"]
    broken["The work item stands under Needs you: the merge waits for you to put the work item's records right"]
    ends{"What do the hold's words ask of you?"}
    back["You bring the file or its folder back with the command it gives"]
    mend["You mend the line in the worktree or take it out"]
    commit["You commit the file, as a commit alone ends the hold"]
    reversed["You reversed the decision, and Owlery commits that word"]
    lapsed["The commit lapses the inspection, and you press New inspection"]
    merged["Owlery merges with no press"]

    given --> ready
    ready -- "yes" --> other
    other -- "that ends" --> ready
    ready -- "no" --> record
    record -- "a heavy decision you have not read, shown in the view" --> unread
    record -- "every heavy decision read" --> merged
    record -- "a line not read, a decision of the commit that the worktree does not show, or a folder that cannot be told" --> broken
    record -- "your reversal, not committed yet" --> reversed
    unread --> github
    github -- "in Owlery" --> view
    github -- "on GitHub" --> body
    body -- "you open the view" --> view
    body -- "you decide there" --> byhand
    view --> sight
    sight -- "no" --> waits
    waits -- "you scroll to it, or come back to the window and press, scroll or use a key" --> view
    sight -- "yes" --> read
    read --> record
    broken --> ends
    ends -- "bring it back" --> back
    ends -- "mend it" --> mend
    ends -- "commit it" --> commit
    back --> record
    mend --> record
    reversed --> lapsed
    commit --> lapsed
    lapsed -- "it is cleared" --> ready
```
