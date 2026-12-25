# User flow: 1798184304-no-command-plants-git-configuration-the-daemon-runs

```mermaid
flowchart TD
    ends["A stage that writes in the worktree ends"]
    planted{"Does a repository stand in the worktree that did not stand there so when the stage began?"}
    goes["The chain goes on"]
    stops["The chain stops and names the repository, its git directory and the two ways on"]
    acts["Owlery refuses to stage, commit, save, push or archive, and names the repository"]
    yours{"Did you make it?"}
    delete["Delete it, and commit that where git tracks it"]
    keep["Keep it: commit it, or have git ignore it"]
    continue["Continue the chain"]
    commit["Owlery commits the record of a finished stage and asks no second time about what you kept"]

    ends --> planted
    planted -- "no" --> goes
    planted -- "yes" --> stops
    stops -. "until you continue" .-> acts
    stops --> yours
    yours -- "no" --> delete
    yours -- "yes" --> keep
    delete --> continue
    keep --> continue
    continue --> commit
    commit --> goes
```
