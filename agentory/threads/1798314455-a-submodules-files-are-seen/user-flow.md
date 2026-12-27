# User flow: 1798314455-a-submodules-files-are-seen

```mermaid
flowchart TD
    work["A work item's worktree holds a submodule that was made ready"]
    want{"What do you do?"}

    delete["Press #quot;Delete#quot; in the work item's menu"]
    dialog["The dialog names the submodules that go with the folder, with their changed, new and ignored files and each commit that still stands there, on what is checked out, on a branch or in the stash, and that is on no remote's branch, under no tag and not in what the work item started with"]
    lost{"Does it name a commit, a changed or new file, or something Owlery could not look at?"}
    force["#quot;Delete#quot; stays off until you check #quot;Force delete#quot;"]
    plain["#quot;Delete#quot; is on"]
    again{"Did something change since the dialog listed it?"}
    refused["Nothing is deleted, and the message says why"]
    gone["The worktree and the submodule's repository in it are deleted, and the branch where Owlery made it"]
    stays["You close the dialog, and nothing is deleted"]

    changes["Open the Changes tab and choose #quot;Not staged#quot;"]
    inside{"What does Owlery find inside the submodule?"}
    list["The submodule is listed with the files that changed inside it"]
    unread["The submodule is listed as #quot;Not looked inside#quot;, with why"]
    none["The submodule is not listed"]

    files["Open the Files tab"]
    mark{"What does Owlery find inside the submodule?"}
    letter["The submodule is marked M, or keeps its A where the branch added it"]
    question["The submodule is marked ?"]
    clean["The submodule has no mark"]

    start["Start Owlery's chain, or let it go on to its next stage"]
    held{"Does the submodule hold a changed or new file that is not committed, and that neither the submodule's ignore rules nor the repository's git configuration has git ignore?"}
    stops["Owlery does not go on, and names the file and what ends it"]
    goes["The chain goes on. It does not say which files that setting had it pass over, or that Owlery could not look inside"]
    commit["Commit the file inside the submodule and push it to the submodule's remote, then commit the submodule in the worktree. Or undo the change. For files git does not track there, such as those a build writes, run #quot;git config submodule.NAME.ignore untracked#quot; in the repository, which the agent of a pane is told to do only on your word. The chain then passes over every untracked file there, your own among them"]

    work --> want
    want -->|"delete the work item"| delete --> dialog --> lost
    lost -->|yes| force
    lost -->|no| plain
    force -->|"check it and press #quot;Delete#quot;"| again
    force -->|"keep the work"| stays
    plain -->|"press #quot;Delete#quot;"| again
    again -->|yes| refused --> dialog
    again -->|no| gone

    want -->|"read what is not committed"| changes --> inside
    inside -->|"changed files"| list --> commit
    inside -->|"it could not look, and knows of no change"| unread
    inside -->|"no change"| none
    want -->|"read the files"| files --> mark
    mark -->|"changed files, or another commit"| letter
    mark -->|"it could not look, and knows of no change"| question
    mark -->|"no change"| clean

    want -->|"have it reviewed"| start --> held
    held -->|yes| stops --> commit
    held -->|no| goes
    commit -->|"start again"| start
```
