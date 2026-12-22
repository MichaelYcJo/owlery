# User flow: a merge a person gave Owlery waits while the release of its branch closes

```mermaid
flowchart TD
    given["The person gives Owlery a work item's merge into a release's branch"] --> cleared["The inspection is cleared at the head and the pull request is open"]
    cleared --> holds{"Does a release of that branch hold its merges?"}
    holds -- "no" --> merges["Owlery merges the pull request once nothing else keeps it back"]
    holds -- "yes" --> line["The work item's line reads 'Cleared, the merge waits for release X'"]
    line --> view["The work item's view says that the merge waits for the release's tag, where to read what the close waits for, and how to go ahead sooner"]
    view --> person{"What does the person do?"}
    person -- "nothing" --> tag["The release's tag stands and the release reads closed"]
    tag --> read["Owlery reads the waiting pull requests at once, and the line reads 'Cleared' again"]
    read --> merges
    person -- "presses 'Merge' or merges on GitHub" --> own["The pull request is merged while the release closes"]
    person -- "closes a pull request of the close without a merge" --> which{"Which pull request?"}
    which -- "the release's own, or that of a settle the close still waits for" --> stops["The close stops and the hold is lifted"]
    stops --> read
    person -- "archives each work item the release could close with, while the release's own pull request does not wait for the person's merge" --> left["The hold is lifted, since no close is owed"]
    left --> read
    which -- "that of a settle the close needs nothing more of" --> goes["The close goes on, and the hold stands until the tag"]
    goes --> view
    stops -- "the person opens that pull request again" --> holds
```
