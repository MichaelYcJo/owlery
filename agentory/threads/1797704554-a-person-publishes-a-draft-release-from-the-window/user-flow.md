# User flow: a person publishes a draft release from the window

```mermaid
flowchart TD
    start["A person who can push to a repository has tried its release's build, and the release waits on GitHub as a draft"]
    where{"Where does the person find the draft?"}
    inbox["The inbox's group 'Draft releases' shows the draft's row: its title, its age, its tag and its repository, with 'Publish…' after it"]
    release["The dialog 'Open a release' shows the closed release whose build waits as a draft, with 'Open the draft' and 'Publish…'"]
    rowPress{"Which press?"}
    github["The draft's page opens on GitHub, and Owlery publishes nothing"]
    onGitHub["The person edits and publishes the draft on GitHub"]
    releaseClosed["'Open a release' closes"]
    opens["The dialog 'Publish' and the draft's title opens on the repository and the tag, says 'Reading the release…', and Owlery reads the release and the note the draft holds on GitHub again"]
    readHolds{"Does that read find a draft Owlery can publish?"}
    readRefused["The dialog says why in one sentence, and offers no field, no box and no 'Publish'"]
    tagHeld{"Does the clone hold the draft's tag?"}
    fetch{"Can Owlery fetch that one tag from the remote whose address names the repository?"}
    composed{"Did Owlery compose a note from the changelog fragments added since the earlier release tag, or since the start of the tag's history where none stands earlier?"}
    writtenSome{"Does the draft already hold a note written on GitHub?"}
    writtenNone{"Does the draft already hold a note written on GitHub?"}
    fieldComposed["The field holds the composed note, and the sentence above it names the release tag the note starts after and how many pull requests' fragments it holds, and any fragment Owlery could not read"]
    fieldReplaced["The field holds the note written on GitHub, and the sentence says it stands in place of the note Owlery composed"]
    fieldEmpty["The field is empty, and the sentence says why Owlery composed no note: the tag could not be fetched, git failed, or no changelog fragment was added"]
    fieldWrittenWhy["The field holds the note written on GitHub, and the sentence says so and why Owlery composed no note"]
    prerelease{"Does GitHub hold the draft as a prerelease?"}
    boxOff["The box 'Mark as the latest release' stays unticked and off, under the sentence that GitHub marks no prerelease as the latest release"]
    boxOn["The box 'Mark as the latest release' starts ticked, unless a published release that is no prerelease carries a higher version"]
    edit["The person reads the note, edits it in the field, and ticks or unticks the box"]
    press{"Which press?"}
    cancelled["The dialog closes and forgets what it held, and nothing is published"]
    publishing["'Publish' stands off while Owlery reads the release and its note on GitHub again"]
    stillHolds{"Does GitHub still hold the draft as the dialog read it?"}
    publishRefused["The sentence of the refusal stands above the buttons, the note stays in the field, and 'Publish' is offered again"]
    noteChanged["The dialog says the note of the release on GitHub changed since the dialog opened, so Owlery published nothing, and the person opens the dialog again to read the new note"]
    ghPublishes{"Does GitHub publish the draft with the field's note and the box?"}
    daemonClosed["The daemon ends the publish's call of gh and drops the window's connection, so no sentence reaches the dialog: the window says 'Reconnecting to the daemon…' and loads again, which closes the dialog and drops the note in the field; the inbox's next read shows the draft's row again where GitHub still holds it as a draft"]
    published["The dialog closes, Owlery reads the repository's drafts at once, and the draft's row leaves the inbox"]
    nextRead["Owlery's next read of the drafts, every 15 minutes or when a window connects, finds the release published, and the draft's row leaves the inbox"]
    updates{"Is the repository the one a signed Owlery updates from?"}
    noNotice["No notification is raised"]
    offer{"Does GitHub mark the release latest, and does it hold the update's file latest-mac.yml?"}
    offered["One notification, titled with the release's title and 'is published', says installed signed apps are offered this version"]
    notLatest["One notification says installed signed apps are not offered this version, because GitHub's latest release is another"]
    noUpdate["One notification says installed signed apps are not offered this version, because the release holds no update files"]

    start --> where
    where -- "in the inbox" --> inbox
    where -- "in 'Open a release'" --> release
    inbox --> rowPress
    rowPress -- "the row itself" --> github
    rowPress -- "'Publish…'" --> opens
    release -- "'Open the draft'" --> github
    release -- "'Publish…'" --> releaseClosed
    releaseClosed --> opens
    github --> onGitHub
    onGitHub --> nextRead
    opens --> readHolds
    readHolds -- "no: gh stands nowhere, or is not logged in to GitHub" --> readRefused
    readHolds -- "no: the repository has no remote, or the read of its releases fails" --> readRefused
    readHolds -- "no: the person's permission on the repository does not push" --> readRefused
    readHolds -- "no: GitHub holds no release of the tag among the repository's newest 100" --> readRefused
    readHolds -- "no: the release of the tag is published already" --> readRefused
    readHolds -- "no: Owlery keeps the repository no more, or its daemon is of an earlier build" --> readRefused
    readRefused --> cancelled
    readHolds -- "yes" --> tagHeld
    tagHeld -- "yes" --> composed
    tagHeld -- "no" --> fetch
    fetch -- "yes" --> composed
    fetch -- "no remote names the repository, or the fetch fails" --> writtenNone
    composed -- "yes" --> writtenSome
    composed -- "no: git failed, or no fragment was added" --> writtenNone
    writtenSome -- "no" --> fieldComposed
    writtenSome -- "yes" --> fieldReplaced
    writtenNone -- "no" --> fieldEmpty
    writtenNone -- "yes" --> fieldWrittenWhy
    fieldComposed --> prerelease
    fieldReplaced --> prerelease
    fieldEmpty --> prerelease
    fieldWrittenWhy --> prerelease
    prerelease -- "yes" --> boxOff
    prerelease -- "no" --> boxOn
    boxOff --> edit
    boxOn --> edit
    edit --> press
    press -- "'Cancel' or Escape" --> cancelled
    press -- "'Publish'" --> publishing
    publishing --> stillHolds
    stillHolds -- "no: the read fails, the permission does not push, the release is gone, or it is published already" --> publishRefused
    stillHolds -- "no: the note on GitHub changed since the dialog opened" --> noteChanged
    noteChanged --> opens
    stillHolds -- "yes" --> ghPublishes
    ghPublishes -- "no: GitHub refuses, and the sentence is the first line gh printed" --> publishRefused
    ghPublishes -- "the daemon closes before GitHub answered" --> daemonClosed
    publishRefused --> press
    ghPublishes -- "yes" --> published
    published --> updates
    nextRead --> updates
    updates -- "no" --> noNotice
    updates -- "yes" --> offer
    offer -- "latest, with the file" --> offered
    offer -- "not latest" --> notLatest
    offer -- "latest, with no such file" --> noUpdate
```
