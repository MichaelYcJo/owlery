# User flow: 1798314458-a-renamed-branch-keeps-its-work-item

```mermaid
flowchart TD
    gone["You rename a work item's branch in a terminal, or switch to a new branch there and delete the old one"]
    log{"Does git's log lead from the old name to a branch that stands, and does that branch hold the last commit known of the work item's, if one is known?"}
    takes{"Can the new name be taken now: nothing works in the work item, no merge or rebase is half done, no other work item has the name, a commit or a record tells that the branch holds this work, and the work item's records can take the name?"}
    chain{"Does the work item's chain run?"}
    new["The work item stands under the new name, with its commits, its records and its pull request. Where it has records, one commit of its routing.md names the new branch"]
    waits["The preview and the view say that the branch is gone, which name or names the log leads to, why Owlery has taken none and what ends that"]
    ends["That ends: the session rests, you finish or abort the merge, you commit your change, or you give the branch another name"]
    silent["The view does not say that the branch is gone until the chain has ended"]
    folder{"Does the work item's worktree folder stand?"}
    command["The preview and the view say that the branch is gone and that git's log tells of no rename, and give a command"]
    nothing["The view says nothing of the branch"]
    choice{"Does another branch hold the work?"}
    run["You run the command in the folder that has that branch checked out"]
    old["The work item reads its branch again under the old name, and the sentence is gone"]
    leave["You leave the work item, archive it or delete it"]

    gone --> chain
    chain -->|yes| silent
    chain -->|no| log
    silent -->|"the chain has ended"| log
    log -->|yes| takes
    log -->|no| folder
    takes -->|yes| new
    takes -->|no| waits
    waits --> ends
    waits -->|"you give the branch its old name back"| old
    ends --> takes
    folder -->|yes| command
    folder -->|no| nothing
    command --> choice
    choice -->|yes| run
    choice -->|no| leave
    run --> old
```
