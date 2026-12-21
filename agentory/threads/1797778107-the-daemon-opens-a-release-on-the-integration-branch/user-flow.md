# User flow: the daemon opens a release on the integration branch

```mermaid
flowchart TD
    %% apps/desktop/src/renderer/view/menus.ts (the item "Open a release…"), apps/desktop/src/renderer/release-dialog.ts#openRelease
    menu["The person chooses &quot;Open a release…&quot; in a repository's menu"]
    %% apps/desktop/src/renderer/release-dialog.ts#showRelease, apps/desktop/src/renderer/view/release.ts#releaseRows, #closeSays, apps/desktop/src/renderer/index.html (the dialog release-dialog); screenshots/night-watch-light-release.png
    opened["The dialog lists the repository's releases, each with its number, its branch and its state, a stopped opening with &quot;Continue&quot;; under them the field &quot;The number the release is planned to take&quot;, the milestones and their issues, the picks, and the three answers"]
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease (the number's listener), #askPlan, apps/desktop/src/renderer/dialog.ts (PLAN_WAIT_MS)
    typed["The person types the planned number, and once the typing pauses the window asks the daemon what an opening of it takes"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.planRelease, #heldOf, apps/desktop/src/daemon/release-opening.ts#holderOf, #inputRefusal
    plan{"What does the daemon read of the repository's releases?"}
    %% apps/desktop/src/daemon/release-opening.ts#inputRefusal, apps/desktop/src/renderer/release-dialog.ts#takeReleaseRefusal, apps/desktop/src/renderer/view/release.ts#planSays
    badNumber["Under the field the dialog says that the text is no number a release opens for, and what a number holds"]
    %% apps/desktop/src/daemon/release-opening.ts#heldRefusal, apps/desktop/src/renderer/release-dialog.ts#takeReleaseRefusal, apps/desktop/src/renderer/view/release.ts#planSays
    held["Under the field the dialog says that release &lt;number&gt; of this repository is still opening, is open, is closing, or is kept by a later build of Owlery as its state, on release/next, that a repository holds one release on that branch at a time, and what ends the hold: for one still opening, to continue its opening from the list of releases and open the next release once it has closed; for any other, to open the next release once it has closed"]
    %% apps/desktop/src/renderer/view/release.ts#releaseRows (a state this build does not give), apps/desktop/src/daemon/release-close.ts, apps/desktop/src/daemon/daemon-release-close.ts#read
    heldEnd["The hold ends with the person: a stopped holder is continued from its row and then closes as any open release does; an open or closing holder closes once its work merges and its pull request merges and is tagged; a holder a later build kept offers nothing in this window, and this build never closes it"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.planRelease (the branch of a stopped opening), apps/desktop/src/renderer/view/release.ts#planSays
    planStopped["The plan names the branch the stopped release keeps, which its continue takes, and is not refused"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.planRelease, apps/desktop/src/daemon/release-opening.ts#mergeOffered, apps/desktop/src/renderer/view/release.ts#planSays, #destinationOptions; screenshots/night-watch-light-release.png, screenshots/night-watch-light-release-proposal.png
    planned["Under the field the dialog says &quot;Cuts release/next on origin from main.&quot;, or &quot;Takes release/next, which origin already holds, as it stands.&quot;, then that it makes the milestone &quot;release: &lt;number&gt;&quot; or takes the open one, and the setup each work item runs; &quot;When each work item is done&quot; offers &quot;Merge into release/next&quot; where Owlery may merge into that branch"]
    %% apps/desktop/src/renderer/release-dialog.ts#showRelease (each issue's box, &quot;Earlier&quot;), #initRelease (the form's submit); screenshots/night-watch-light-release.png
    press["The person picks the issues in their order, the one whose pull request moves the version and the answers, and presses &quot;Open the release&quot;"]
    %% apps/desktop/src/renderer/view/release.ts#openingOf
    ready{"Does the dialog hold a number, one pick at least, and a plan of that number the daemon answered with no refusal?"}
    %% apps/desktop/src/renderer/view/release.ts#openingOf, apps/desktop/src/renderer/release-dialog.ts#initRelease (RELEASE.error)
    missing["Under its buttons the dialog says what is missing, or the plan's refusal, and sends nothing"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease, #inTurn, #heldOf, apps/desktop/src/daemon/release-opening.ts#holderOf
    taken{"How does the daemon take the press, in the turn of the presses?"}
    %% apps/desktop/src/daemon/release-opening.ts#standingRefusal, #stoppedRefusal, #heldRefusal, #inputRefusal, apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease, apps/desktop/src/renderer/dialog.ts#answered
    refused["Under its buttons the dialog shows the daemon's sentence, and nothing is pushed, written or kept: release &lt;number&gt; is already open in Owlery; it stopped while it opened, opens with its issues and the answers of its first press, and is continued from the list of releases; the hold of release/next as the plan says it; the remote holds the tag v&lt;number&gt;; the milestone of that title is closed; the default branch cannot be read; or an input it refuses"]
    %% apps/desktop/src/daemon/releases.ts#ReleaseStore.add, apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.run, apps/desktop/src/renderer/view/release.ts#releaseRows
    kept["The release is kept opening on release/next, and its row reads &quot;opening now.&quot;"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.step (fetch), #remoteReadOf
    stands{"Does origin hold release/next?"}
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.step (fetch, push)
    take["The opening takes release/next as it stands: it fetches nothing for a cut, moves no commit and keeps no commit it was cut from"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.step (fetch, push)
    cut["The opening fetches the default branch and pushes release/next at the commit the fetch read, by that commit's id and never by force"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.step (milestone, issues), apps/desktop/src/daemon/release-opening.ts#describedWith, #openingParagraph, #plannedSays
    milestone["The milestone &quot;release: &lt;number&gt;&quot; is made, or the open one taken, and its description gains the paragraph that says the number is the one the release is planned to take, names the milestone alone, and that the pull request of the named issue is the release's first and moves the version as the repository's documents give the move; each picked issue moves into it"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.step (hand-over), #workItemsOf, apps/desktop/src/shared/release-members.ts#membersOf, apps/desktop/src/daemon/release-opening.ts#routingSays, #versionMoveSays
    handOver["Each picked issue with no work item of this release, an earlier release's on release/next not counted, is handed over from origin/release/next, and each routing names the release planned as &lt;number&gt; on release/next"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.run, apps/desktop/src/daemon/releases.ts (DAEMON_ENDED), apps/desktop/src/renderer/view/release.ts#releaseRows (STEP_WORDS)
    stopped["The row reads &quot;Release &lt;number&gt;, on release/next: stopped at&quot; the step, with the step's sentence or that the daemon ended while it ran, and offers &quot;Continue&quot;"]
    %% apps/desktop/src/renderer/release-dialog.ts#showRelease (the row's button), apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.continueRelease
    resume["The person presses &quot;Continue&quot;: the dialog puts the number in the field and asks its plan; the row shows the plan and then offers &quot;Continue with this setup&quot;, which runs the steps left"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.run (releaseOpened), apps/desktop/src/renderer/release-dialog.ts#takeRelease
    open["The release reads open, the dialog closes, and the inbox lists the release's work items"]
    %% apps/desktop/src/daemon/daemon-release-milestones.ts, apps/desktop/src/renderer/release-dialog.ts#showRelease (an open release's issues), #drawIssues, apps/desktop/src/renderer/view/release.ts#releaseIssues, apps/desktop/src/shared/release-members.ts#releaseOfWorkItem
    rowIssues["While the release reads open, its row names its milestone's open issues as the daemon last read them, then its closed ones; an open issue that no work item of this release was made from, a work item an earlier release on release/next holds not counted, says &quot;with no work item of the release&quot; and offers &quot;Hand over&quot;"]
    %% apps/desktop/src/renderer/release-dialog.ts#askSetup, #drawIssues, apps/desktop/src/renderer/view/release.ts#handOverSays, #takeOnOf, apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.planRelease, #heldOf
    setupKnown{"Has the daemon answered the plan of the release's own number, which the row asks for the setup a hand-over runs, with no refusal? The release holding release/next does not refuse the plan of its own number"}
    %% apps/desktop/src/renderer/view/release.ts#handOverSays, #takeOnOf, apps/desktop/src/renderer/release-dialog.ts#drawIssues (the button disabled)
    setupWaits["Under the issues the row says that it asks what a hand-over's work item runs, or the plan's refusal, and &quot;Hand over&quot; sends nothing"]
    %% apps/desktop/src/renderer/view/release.ts#handOverSays, apps/desktop/src/renderer/release-dialog.ts#handOver
    handPress["Under the issues the row says what a hand-over's work item copies and runs as its setup, and the person presses &quot;Hand over&quot; beside an issue"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.takeOnIssues, #inTurn, #workItemsOf, apps/desktop/src/daemon/release-take-on.ts#takeOnRefusal, #outsideRefusal
    takeOn{"How does the daemon take the press, in the turn of the presses?"}
    %% apps/desktop/src/daemon/release-take-on.ts#takeOnRefusal, #outsideRefusal, apps/desktop/src/renderer/release-dialog.ts#takeReleaseRefusal
    takeRefused["Under its buttons the dialog shows the daemon's sentence, and nothing is written: the release no longer reads open; Owlery keeps no repository of it; the issue has a work item of release &lt;number&gt; already; or the issue is not in the milestone, and the person adds it to the milestone on GitHub first"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.takeOnIssues, apps/desktop/src/daemon/release-take-on.ts#describedWithTakeOn, apps/desktop/src/daemon/releases.ts#ReleaseStore.takeOn, apps/desktop/src/renderer/release-dialog.ts#takeHandOverDone
    takenOn["The milestone's description gains the line &quot;Owlery took #&lt;issue&gt; on: handed over from release/next on &lt;day&gt;.&quot; where it lacks it, the issue is handed over from origin/release/next and its routing names the release planned as &lt;number&gt;, the release keeps it among its issues, the milestone is read again at once, and the row offers no &quot;Hand over&quot; for it"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.takeOnIssues (the hand-over), apps/desktop/src/renderer/release-dialog.ts#takeReleaseRefusal
    takeFailed["Under its buttons the dialog says that the issue could not be handed over, so no work item was created, with why; the description keeps its line, and the same press again adds none"]
    %% apps/desktop/src/shared/release-members.ts#releaseOfWorkItem, apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.storeChanged, #arm
    work["Each work item runs its route and its pull request merges into release/next, by the person or by Owlery where the dialog's answer gave Owlery that merge; the close reads the release at each such merge and every two minutes"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.openClose, apps/desktop/src/daemon/release-close.ts#closeOwed
    owed{"Has each work item of this release that is not archived merged, with no pull request open into release/next and nothing there the settle removes?"}
    %% apps/desktop/src/daemon/release-close.ts#closeOwed, apps/desktop/src/renderer/view/release.ts#closeSays
    waits["The row reads &quot;open.&quot; with what the close waits for: the work to merge, the pull requests open into release/next, or the settle of the release"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.read, apps/desktop/src/daemon/release-close.ts#closeSays (failed)
    failed["The row says that Owlery could not read the close of release &lt;number&gt;, with the call's words, and the next read tries again; nothing is opened, taken or tagged"]
    %% apps/desktop/src/daemon/release-close-github.ts#findReleasePullRequest, #releasePullRequestsOf
    found{"Does GitHub hold a pull request from this repository's release/next into the default branch that is open, or merged with release/next's tip as its head?"}
    %% apps/desktop/src/daemon/release-close-github.ts#findReleasePullRequest
    takePull["The close takes it, the open one first; a merged one whose head is not the tip, as an earlier release's on release/next is, is not taken and no tag goes on its merge"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.openClose, apps/desktop/src/daemon/release-close-github.ts#unreleasedOf, #openReleasePullRequest, apps/desktop/src/daemon/release-close.ts#pullRequestTitle, #pullRequestBody
    openPull["The close opens the pull request &quot;Release &lt;number&gt;&quot; from release/next into the default branch; its body lists under &quot;Pull requests of the release&quot; each pull request merged into release/next whose merge commit release/next's tip holds and the default branch's tip does not, or whose merge commit GitHub does not name, in the order they merged, and under &quot;Issues it closes&quot; a Closes line for each issue those descriptions close"]
    %% apps/desktop/src/renderer/view/release.ts#closeSays
    closing["The row reads &quot;closing through its pull request&quot; with its number"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.followClose, apps/desktop/src/shared/protocol-release.ts#releaseMergeOf, apps/desktop/src/daemon/github.ts#viewPullRequest
    who{"What does the release's pull request read, and who merges the release, as the dialog's answer kept it?"}
    %% apps/desktop/src/daemon/release-close.ts#closeSays (closed)
    closedUnmerged["The row says the pull request was closed without a merge, so the close stopped: the person reopens it to continue the close"]
    %% apps/desktop/src/daemon/release-close.ts#closeSays (personMerges)
    personWaits["The row says the release's pull request waits for your merge into the default branch, then for the tag v&lt;number&gt; on its merge commit"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.followClose (the person's merge)
    personMerges["The person merges the pull request on GitHub and tags its merge commit"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.merge, apps/desktop/src/daemon/release-close.ts#closeMergeOwed, apps/desktop/src/daemon/base-tip.ts, apps/desktop/src/daemon/release-merge.ts#delegatedMerge
    owlMerge{"Have the checks and Owlery's inspection passed, with nothing at the head the settle removes, no request for changes standing, and a head that holds the default branch's tip?"}
    %% apps/desktop/src/daemon/release-close.ts#closeMergeOwed, apps/desktop/src/daemon/base-tip.ts, apps/desktop/src/renderer/view/release.ts#closeSays
    owlHeld["The row says what holds Owlery's merge; from the second release on release/next the head lacks the default branch's merge commits of earlier releases, and the sentence says the head lacks that many commits of the default branch, so the merge waits for the person"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.followClose (viewed merged), apps/desktop/src/daemon/release-close-github.ts#tagRelease
    owlerTags["Owlery merges, or reads the person's merge, and tags the merge commit v&lt;number&gt;, taking a tag of that name that stands on it"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.followClose, apps/desktop/src/daemon/release-close-github.ts#remoteTagCommit, #tagRelease
    tag{"Does the remote hold the tag v&lt;number&gt;, and on which commit?"}
    %% apps/desktop/src/daemon/release-close.ts#closeSays (tagWaits)
    tagWaits["The row says the pull request merged as its commit, and the close waits for the tag v&lt;number&gt; on that commit"]
    %% apps/desktop/src/daemon/release-close.ts#closeSays (tagElsewhere)
    tagElsewhere["The row says the tag stands on another commit than the merge commit, so the close stopped and moved nothing"]
    %% apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.keep (closed), apps/desktop/src/renderer/view/release.ts#closeSays; screenshots/night-watch-light-release.png
    closed["The row reads &quot;closed, tagged v&lt;number&gt; on the merge commit&quot; with its first seven characters; release/next stays as it stands, and the release no longer holds it"]

    menu --> opened
    opened --> typed
    typed --> plan
    plan -- "the text is no number a release opens for" --> badNumber
    badNumber --> typed
    plan -- "another release of the repository on release/next is not closed, and none of this number is open or opening" --> held
    held --> heldEnd
    heldEnd -- "a stopped holder" --> resume
    heldEnd -- "an open or closing holder" --> work
    plan -- "a release of this number stopped while it opened" --> planStopped
    planStopped --> press
    plan -- "no release on release/next that is not closed, or only this number's open one; a release an earlier build opened on release/v&lt;number&gt; holds nothing" --> planned
    planned --> press
    press --> ready
    ready -- "no" --> missing
    missing --> typed
    ready -- "yes" --> taken
    taken -- "a refusal" --> refused
    refused --> typed
    taken -- "the stopped opening of this number, with its issues and answers" --> stands
    taken -- "nothing refuses it" --> kept
    kept --> stands
    stands -- "yes" --> take
    stands -- "no" --> cut
    take --> milestone
    cut --> milestone
    milestone --> handOver
    handOver --> open
    stands -- "a step fails, or the daemon ends while one runs" --> stopped
    milestone -- "a step fails, or the milestone of that title is closed" --> stopped
    handOver -- "the hand-over fails" --> stopped
    stopped --> resume
    resume --> stands
    open --> work
    open --> rowIssues
    rowIssues -- "an issue offers &quot;Hand over&quot;" --> setupKnown
    setupKnown -- "no" --> setupWaits
    setupWaits -- "the daemon answers the plan" --> setupKnown
    setupKnown -- "yes" --> handPress
    handPress --> takeOn
    takeOn -- "a refusal" --> takeRefused
    takeRefused --> rowIssues
    takeOn -- "the hand-over fails" --> takeFailed
    takeFailed --> handPress
    takeOn -- "nothing refuses it" --> takenOn
    takenOn --> work
    work --> owed
    owed -- "no" --> waits
    waits --> work
    owed -- "a call fails" --> failed
    failed --> work
    owed -- "yes, and the release reads open" --> found
    found -- "yes" --> takePull
    found -- "no" --> openPull
    takePull --> closing
    openPull --> closing
    closing --> who
    who -- "closed without a merge" --> closedUnmerged
    closedUnmerged -- "the person reopens it" --> who
    who -- "open, and the person merges" --> personWaits
    personWaits --> personMerges
    personMerges --> tag
    who -- "open, and Owlery merges" --> owlMerge
    owlMerge -- "yes" --> owlerTags
    owlMerge -- "no" --> owlHeld
    owlHeld -- "a later read finds the hold gone" --> owlMerge
    owlHeld -- "the person merges on GitHub" --> owlerTags
    who -- "merged, and Owlery merges" --> owlerTags
    who -- "merged, and the person merges" --> tag
    owlerTags --> tag
    tag -- "none, the person merging" --> tagWaits
    tagWaits --> tag
    tag -- "on another commit" --> tagElsewhere
    tag -- "on the merge commit" --> closed
    closed -- "the person opens the next release, which takes release/next as it stands" --> typed
```
