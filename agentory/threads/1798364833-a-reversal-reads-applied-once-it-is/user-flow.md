# User flow: 1798364833-a-reversal-reads-applied-once-it-is

```mermaid
flowchart TD
    given["You gave Owlery the merge of a work item, and its inspection is cleared"]
    reverse["You press #quot;Reverse#quot; on a decision made without asking, heavy or not, and say why"]
    waits["The merge waits. The pull request in the work item's view says that Owlery commits your reversal and that the commit lapses the inspection"]
    commit{"Does git take the commit?"}
    refused["The line stands under #quot;Needs you#quot;, and one notification says that a commit the merge waits for was refused. The pull request gives the reason"]
    mended["You put right what refused the commit, and Owlery tries it again by itself"]
    lapsed["The line stands under #quot;Inspection lapsed#quot;"]
    press["You press #quot;New inspection#quot;"]
    review{"Does the work item's route have a review?"}
    pass["The chain runs a fix pass that gets your reversal, after a first review round where none has run, and then goes on to a new inspection"]
    merged["Once that inspection clears and nothing else holds the merge, Owlery merges the pull request"]
    inspected["The chain goes on to a new inspection with no fix pass, and the inspection clears"]
    persons["The line stands under #quot;Needs you#quot; and says that no fix pass answered your reversal"]
    told{"Were you told of this hold before?"}
    notice["One notification says the same words, with a window or without one"]
    view["The pull request in the work item's view says why the merge waits and names two ways on"]
    way{"Which way do you take?"}
    route["You choose a route with a review and an inspection with #quot;Route…#quot;, and leave the merge with Owlery. Owlery commits the change"]
    byhand["You merge the pull request yourself, and the merge goes out with your reversal unanswered"]

    given --> reverse --> waits --> commit
    commit -->|"no"| refused --> mended --> commit
    commit -->|"yes"| lapsed --> press --> review
    review -->|"yes"| pass --> merged
    review -->|"no"| inspected --> persons --> told
    told -->|"no"| notice --> view
    told -->|"yes"| view
    view --> way
    way -->|"another route"| route --> lapsed
    way -->|"your own merge"| byhand
```
