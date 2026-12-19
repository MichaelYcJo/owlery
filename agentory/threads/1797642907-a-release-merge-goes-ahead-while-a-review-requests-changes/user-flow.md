# User flow: a release's merge into the default branch waits while a review of its pull request requests changes (#1436)

```mermaid
flowchart TD
    open["The person opens a release in the dialog Open a release"]
    who{"Who merges the release into the default branch and tags it?"}
    kept["The release's row: closing through its pull request #N. The release's pull request #N waits for your merge into main, then for the tag on its merge commit"]
    personMerges["The person merges the pull request and tags it on GitHub"]
    work["The release's work merges and its settle runs; Owlery opens the release's pull request into the default branch"]
    other{"Does a pull request open into the release branch, a draft, a check or the settle at the head still hold the merge?"}
    otherSays["The release's row says what the merge waits for, and the close reads again at its next read"]
    reviews["In the merge's turn, Owlery reads every review of the release's pull request"]
    read{"Did the reviews read?"}
    unread["The release's row: Owlery could not read the reviews of the pull request, so it does not merge it, with the failure's words"]
    request{"Does a request for changes stand that no later review of its login approves and nobody dismissed?"}
    held["The release's row: Owlery holds the merge of the release's pull request #N while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and your own merge of the pull request on GitHub goes over it"]
    act{"What does the person do on GitHub?"}
    nextRead["The close reads the release again at its next read"]
    rest{"Do the merge method, the base's tip and the runs of the head let the merge go?"}
    restSays["The release's row says which of them holds the merge, and the close reads again"]
    owleryMerges["Owlery merges the release's pull request and tags the merge commit"]
    tags["Owlery tags the person's merge commit"]
    closed["The release's row: closed, tagged vX.Y.Z on the merge commit"]

    open --> who
    who -- "the person keeps it" --> work
    who -- "Owlery merges and tags it" --> work
    work -- "the person kept the merge; no review is read" --> kept
    kept --> personMerges --> closed
    work -- "Owlery merges" --> other
    other -- "yes" --> otherSays --> other
    other -- "no" --> reviews --> read
    read -- "no" --> unread --> nextRead
    read -- "yes" --> request
    request -- "yes" --> held --> act
    act -- "the reviewer approves, or the person dismisses the request" --> nextRead
    act -- "the person merges the pull request over the request" --> tags --> closed
    act -- "nothing yet" --> nextRead
    nextRead --> other
    request -- "no" --> rest
    rest -- "no" --> restSays --> other
    rest -- "yes" --> owleryMerges --> closed
```
