# User flow: 1798314459-a-keep-out-line-that-matches-nothing-says-so

```mermaid
flowchart TD
    edit["Open the repository's settings and change #quot;Your files to copy#quot;"]
    save["Press #quot;Save#quot;: Owlery stores the lines, then reads what each one matches, with #quot;Save#quot; off meanwhile"]
    early{"Do you close the settings before the answer?"}
    judged{"Does each line do something now?"}
    typed{"Did you change a field since you pressed #quot;Save#quot;?"}
    named["The settings stay open, say that they are saved, and name each line that does nothing"]
    unread["The settings stay open, say that they are saved, and why the lines could not be read"]
    kept["The settings stay open with your change in its field, and say that they are saved as they were at the press"]
    choice{"What do you do in the open settings?"}
    status["The status line shows the text about the lines, where there is one"]
    closed["The settings are closed, and hold what was saved"]
    work["A worktree gets its files: a new or restored work item, or #quot;Run setup again#quot;"]
    idle{"Did a line that starts with ! keep nothing out?"}
    view["The work item's view names the line under #quot;Setup#quot;, above the copied paths: a file it was meant to keep out may have been copied, and correcting the line takes nothing out of this worktree"]
    plain["#quot;Setup#quot; names no line"]

    edit --> save --> early
    early -->|yes| status --> closed
    early -->|no| judged
    judged -->|"no"| named --> choice
    judged -->|"the lines could not be read"| unread --> choice
    judged -->|"yes"| typed
    typed -->|yes| kept --> choice
    typed -->|no| closed
    choice -->|"correct a line, or save what you changed since"| save
    choice -->|"leave it: #quot;Save#quot; with nothing changed, or #quot;Cancel#quot;"| closed
    closed --> work --> idle
    idle -->|yes| view
    idle -->|"no, or Owlery could not tell"| plain
    view -->|"correct the line for the next worktree"| edit
```
