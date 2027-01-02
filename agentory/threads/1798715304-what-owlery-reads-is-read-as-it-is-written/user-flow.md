# User flow: a pattern of "Branches you merge" that matches no branch is told

```mermaid
flowchart TD
    write["In a repository's settings, you write under Branches you merge the patterns of the branches whose merge stays yours, and press Save"]
    reads{"Can Owlery read each pattern?"}
    refused["The settings stay open and say which pattern Owlery cannot read. Nothing of this Save is kept"]
    kept["Owlery keeps the patterns, and compares them with the branches your clone holds"]
    matches{"Does each pattern match a branch?"}
    closes["The settings have nothing to say of the patterns"]
    unknown["Owlery says that it could not tell, and why"]
    named["Owlery names each pattern that matches no branch: in the settings, or in the line at the sidebar's foot where you closed them before the answer"]
    meant{"What did you mean?"}
    leave["You leave the pattern as it is"]
    opens["You open the settings again later"]
    still{"Does each pattern match a branch now?"}
    hint["The settings name each one that does not, as a hint under the field"]
    quiet["The settings name no pattern"]
    work["You give Owlery the merge of a work item's pull request into a branch"]
    holds{"Is it the default branch, or does a pattern match it?"}
    yours["Owlery does not merge into it, and that merge stays yours"]
    merges["Owlery merges the pull request once its inspection is cleared and its checks have passed"]

    write --> reads
    reads -->|"No"| refused
    refused -->|"You correct it"| write
    reads -->|"Yes"| kept
    kept --> matches
    matches -->|"Yes"| closes
    matches -->|"No"| named
    matches -->|"Git could not list the branches"| unknown
    named --> meant
    meant -->|"Another branch: you mistyped it"| write
    meant -->|"A branch still to come, or one on GitHub your clone has not fetched"| leave
    closes --> work
    unknown --> opens
    leave --> opens
    leave --> work
    opens --> still
    still -->|"No"| hint
    still -->|"Yes"| quiet
    hint --> meant
    quiet --> work
    work --> holds
    holds -->|"Yes"| yours
    holds -->|"No"| merges
```
