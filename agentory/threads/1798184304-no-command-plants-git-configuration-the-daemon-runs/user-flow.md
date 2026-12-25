# User flow: 1798184304-no-command-plants-git-configuration-the-daemon-runs

```mermaid
flowchart TD
    ends["A stage that writes in the worktree ends"]
    planted{"Does the worktree hold a repository that is new or changed since the stage began?"}
    goes["The chain goes on"]
    stops["The chain stops and names the repository, its git directory, whether it is new or changed, and the ways on"]
    acts["Owlery refuses to stage, commit, push or archive, and names the repository. A saved file is written and not committed"]
    yours{"Is it yours, or is its change?"}
    new{"Is it new?"}
    delete["Delete it, and commit that where git tracks it"]
    back["Put back what changed in it"]
    keep["Keep it: commit a new one, or have git ignore it, and leave a changed one"]
    continue["Continue the chain"]
    commit["Owlery commits the record the stage left, with any question its agent asked, and asks no second time about what you kept"]

    ends --> planted
    planted -- "no" --> goes
    planted -- "yes" --> stops
    stops -. "until you continue" .-> acts
    stops --> yours
    yours -- "no" --> new
    new -- "yes" --> delete
    new -- "no" --> back
    yours -- "yes" --> keep
    delete --> continue
    back --> continue
    keep --> continue
    continue --> commit
    commit --> goes
```
