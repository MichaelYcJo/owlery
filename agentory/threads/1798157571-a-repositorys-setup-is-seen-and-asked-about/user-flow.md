# User flow: a repository's setup command, asked about in the form and approved in the settings

```mermaid
flowchart TD
    form["You open 'New work item' and name the repository's folder"] --> stands{"How does the command '.worktreesetup' holds stand?"}
    stands -->|"It holds none"| plain["The form names no command"]
    plain --> plainMade["You press 'Create'. The work item is made, and no command runs"]
    stands -->|"You approved this command"| then["The form says 'Then runs:' with the command, and asks nothing"]
    then --> create["You press 'Create'"]
    create --> same{"Does the file still hold that command as the setup begins?"}
    same -->|"Yes"| runs["The command runs for the new worktree, in a setup pane or ahead of time in a worktree kept ready"]
    same -->|"No, it holds another"| changed["The work item is made and no command runs. Its line says 'Setup failed', and its view says that the command changed"]
    stands -->|"You have not approved it, or it changed since"| ask["The form shows the command whole under a clear box, 'Run this repository's setup command'. It says when the command runs, what your approval does not cover, and what a clear box leaves"]
    ask --> tick{"Do you tick the box?"}
    tick -->|"Yes, and you press 'Create'"| moved{"Does the file still hold the command you were shown?"}
    moved -->|"Yes"| kept["Owlery keeps your approval of that command for this repository, and makes the work item"]
    kept --> runs
    moved -->|"No"| refused["Nothing is approved and nothing is made. The form says so and reads the repository's command again"]
    refused --> stands
    tick -->|"No, and you press 'Create'"| earlier{"Had you approved an earlier command of this repository?"}
    earlier -->|"No"| without["The work item is made and the command does not run. Its line says nothing of the setup, and its view says that you had not approved the command"]
    earlier -->|"Yes"| changed
    without --> later{"Do you want the command after all?"}
    changed --> later
    later -->|"No"| usable["You go on in the work item as it is"]
    later -->|"Yes"| settings
    settings["You open the repository's settings"] --> holds{"Does '.worktreesetup' hold a command?"}
    holds -->|"No"| nothing["The settings show no part for it"]
    holds -->|"Yes"| part["The settings show the command whole over the box 'Run this command in new worktrees', ticked where you approved this command. Where it changed since your approval, they say so"]
    part --> save{"How does the box stand as you press 'Save'?"}
    save -->|"Ticked, for a command you had approved"| stays["Your approval stands as it was"]
    save -->|"Ticked, for one you had not"| still{"Does the file still hold the command shown?"}
    still -->|"No"| said["Nothing is saved. The settings say so and read the repository's command again"]
    said --> holds
    still -->|"Yes"| approved["Your approval is kept, and the command runs in each new worktree until its text changes or you take the approval back"]
    save -->|"Clear"| back["An approval you had given is taken back. The command runs in no new worktree, and the next form asks again"]
    approved --> made{"Is there a work item made without the command?"}
    made -->|"No"| done["The next form asks nothing about this command"]
    made -->|"Yes"| again["You press 'Run setup again' in that work item's view, and the command runs in its worktree"]
```
