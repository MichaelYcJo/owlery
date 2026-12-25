# User flow: a person sets a repository's setup of their own in its settings

```mermaid
flowchart TD
    open["You open the repository's settings"] --> daemon{"Does the daemon that runs keep a setup of your own?"}
    daemon -->|"No, it is of an earlier build"| earlier["The settings show the repository's command and its box, and no field of your own"]
    daemon -->|"Yes"| read["The settings show what the repository names: the command of '.worktreesetup' over its box, and the patterns of '.worktreeinclude', each where the file holds one. Two fields hold your own command and patterns as you last saved them"]
    read --> command{"What does 'Your setup command' hold?"}
    command -->|"A command, typed now or saved before"| yours["The box of the repository's command is clear and takes no press, and its sentence says that yours runs in place of it"]
    command -->|"Nothing, or you empty it"| theirs["The box of the repository's command stands as your approval has it, and you can tick or clear it"]
    yours --> patterns["You write, change or empty the patterns in 'Your files to copy', or leave them"]
    theirs --> patterns
    patterns --> unseen{"Does a field hold a character you cannot see?"}
    unseen -->|"Yes"| signs["The text stands again under that field, with the code of each such character"]
    unseen -->|"No"| save["You press 'Save'"]
    signs --> save
    save --> taken{"Does the daemon take the save?"}
    taken -->|"No, as where '.worktreesetup' no longer holds the command you approve"| refused["Nothing is saved, and the settings say why"]
    refused --> command
    taken -->|"Yes"| kept["Owlery keeps each field you changed on this Mac and writes nothing in the repository. Where it keeps a worktree ready and your setup changed, it makes that worktree again"]
    kept --> create["Later you open the 'New work item' form, the release dialog or the restore dialog, and it reads what a new worktree gets"]
    create --> which{"Do you have a command of your own?"}
    which -->|"Yes"| says["It names your setup command and asks nothing"]
    which -->|"No"| repo{"Does the repository name a command?"}
    repo -->|"No"| copies["It names no command"]
    repo -->|"Yes, and you approved it"| approved["It names the repository's setup command and asks nothing"]
    repo -->|"Yes, and you have not"| asks["The form asks whether to run it. The dialogs say that it does not run and that the settings approve it"]
    says --> runs["The new worktree gets the ignored files that your patterns and the repository's name, and runs the command shown"]
    approved --> runs
    asks -->|"You tick the form's box"| runs
    asks -->|"You leave it clear, or it is a dialog"| none["The new worktree gets the ignored files that your patterns and the repository's name, and no command runs"]
    copies --> none
```
