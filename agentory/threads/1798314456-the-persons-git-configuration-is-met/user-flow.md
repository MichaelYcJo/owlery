# User flow: 1798314456-the-persons-git-configuration-is-met

```mermaid
flowchart TD
    owed["A release's work has merged, and Owlery settles it, or tags its merge commit where you gave Owlery the merge and the tag"]
    signs{"Does your git sign here, by commit.gpgsign for the settle or tag.gpgSign for the tag?"}
    works{"Did git make the signature within five minutes?"}
    on["The close goes on: the settle's pull request opens, or the release reads closed"]
    row["The release's row in the dialog Open a release says that the settle or the tag stopped, with every line git printed. Nothing was pushed"]
    does{"What do you do?"}
    mend["You put right what git names, such as a locked or missing key"]
    off["You turn the setting off for the repository. For a settle, the row warns you to leave it on where the release's branch requires signed commits"]
    tag["For a tag, you push it on the merge commit yourself"]
    wait["Owlery tries again by itself, after about two minutes at first and about an hour at most"]
    next["Owlery's next read goes on with no signature"]
    unread["The row says that git could not read the setting, with git's words, and Owlery reads it again at its next read"]

    owed --> signs
    signs -->|no| on
    signs -->|yes| works
    signs -->|"git cannot read the setting"| unread
    unread -->|"you give it a value git reads"| signs
    works -->|yes| on
    works -->|no| row
    row --> does
    does -->|"mend it"| mend
    does -->|"sign nothing here"| off
    does -->|"tag it by hand"| tag
    does -->|nothing| wait
    mend --> wait
    wait --> signs
    off --> next
    next --> on
    tag --> on
```
