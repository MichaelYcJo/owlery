# User flow: the daemon merges the settle pull request and closes the release

```mermaid
flowchart TD
    %% apps/desktop/src/renderer/view/release.ts, shared/protocol-release.ts#releaseMergeWords
    answer["The person opens a release in &quot;Open a release…&quot; and answers who merges it into the default branch and tags it"]
    %% apps/desktop/src/renderer/view/settings.ts#SETTLES_SAYS, daemon/daemon-release-close.ts#read (settles)
    setting{"Is the repository's setting &quot;Settle a release once its work has merged&quot; on?"}
    noSettle["Owlery reads no settle: the close goes on as before, and a settle's pull request that stands is the person's to merge"]
    %% daemon/daemon-release-close.ts#start, #storeChanged, #arm, #openClose, daemon/release-settle.ts#settleRead
    read{"At a read of the close, at the daemon's start, after a work item of the release reads merged, or at a timed read, has every work item of the release that is not archived merged, and does the release branch's tip hold work records the settle removes?"}
    closeSays["The release's row says what the close waits for, and the next read looks again"]
    %% daemon/release-settle.ts#settleStep
    others{"Is another pull request open into the release branch, besides the settle's of the tip?"}
    othersSays["The release's row names each pull request open into the release branch"]
    found{"Is the settle's pull request of the tip open?"}
    keeps["The row names each record the settle keeps and why, so no settle starts: the person mends or removes them by hand"]
    closedBefore["The row says the settle's pull request of this tip was closed without a merge, so the settle stopped"]
    %% daemon/daemon-release-settle.ts#startSettle, daemon/release-settle-github.ts#pushSettle, #openSettlePullRequest
    start["Owlery pushes the settle's commit on its own branch and opens its pull request into the release branch"]
    startFails["The row says the settle did not start, with the call's words, or that a branch of the settle's name holds another commit"]
    %% shared/protocol-release.ts#releaseMergeOf
    who{"Does the release's answer read as Owlery's merge? Only Owlery's answer in words that still grant it reads so"}
    opened["The row says Owlery opened the settle's pull request and merges it once its checks have passed"]
    waits["The row says the settle's pull request waits for the person's merge into the release branch"]
    personMerge["The person merges the settle's pull request on GitHub"]
    %% daemon/daemon-release-settle.ts#mergeSettle, daemon/github.ts#viewPullRequest, daemon/release-settle.ts#settleMergeOwed
    state{"How does GitHub's view read the settle's pull request now?"}
    alreadyMerged["The row says the settle's pull request merged and the close goes on at its next read; Owlery asks no second merge"]
    closed["The row says the settle's pull request was closed without a merge, so the settle stopped"]
    %% daemon/release-settle-github.ts#readSettleHead
    fetch{"Does the fetch of the settle's branch succeed?"}
    readFails["The row says Owlery could not read the close of the release, with the call's words, and the next read tries again"]
    %% daemon/release-settle.ts#settleMergeOwed, first judgment (reads null)
    viewHolds{"Is its base the release branch, is it no draft, has no check at its head failed or still running, and did the check inspection conclude SUCCESS there, in a result Owlery read as one that judged the work?"}
    viewSays["The row names the first that holds: another base, a draft, a check that runs, the failed check, an inspection that passed but whose judgment Owlery could not read from GitHub, or no inspection that passed"]
    head{"Is its head exactly the settle's commit of the tip: one parent, the tip, and the tip's tree without the records the settle removes?"}
    notSettle["The row says the head is not the settle Owlery made, so Owlery does not merge it and it waits for the person's merge"]
    %% daemon/release-merge.ts#delegatedMerge, daemon/merge-turns.ts
    turn["Owlery waits for its turn of the merges into the release branch, behind any work item's merge already waiting"]
    %% daemon/release-merge.ts#delegatedMerge, daemon/release-settle.ts#settleMergeOwed with reads
    turnReads{"In the turn: no request for changes stands and the reviews read, a merge method is allowed, the head holds the release branch's tip, and every workflow's newest run at the head ended and passed?"}
    turnSays["The row names the first hold: who requested changes and that the person's own merge goes over it, reviews unread, no method, the head behind the tip, or runs not ended or failed"]
    %% daemon/base-again.ts#readBaseAgain
    baseAgain{"Read once more as the last read of GitHub, is the pull request's base still the release branch?"}
    baseSays["The row names the base GitHub now gives, or says the base was not read again with gh's words"]
    %% daemon/github.ts#mergePullRequest, daemon/pull-request-watch.ts#mergeRefusedSays
    mergeCall{"Does GitHub take gh pr merge with the method and --match-head-commit at that head?"}
    refused["The row carries GitHub's words, and the next read judges the pull request again"]
    %% daemon/release-settle.ts#settleSays.merged, #settleSays.unmerged
    after{"Does GitHub read the pull request merged after the merge?"}
    unmerged["The row says GitHub does not read it merged yet, so the close reads it again"]
    merged["The row says Owlery merged the settle's pull request, and the close goes on at its next read"]
    %% daemon/daemon-release-close.ts#openClose, release-close.ts#closeOwed
    nextRead["At the next read the tip reads settled, and where no pull request stays open into the release branch, Owlery opens the release's pull request into the default branch"]
    %% daemon/daemon-release-close.ts#followClose, #merge
    release{"Does the release's answer read as Owlery's merge?"}
    releasePerson["The row says the release's pull request waits for the person's merge and the tag"]
    %% daemon/daemon-release-close.ts#merge, daemon/release-merge.ts#delegatedMerge, daemon/base-again.ts#readBaseAgain
    releaseMerge["Owlery merges the release's pull request in its turn, after the same reads and the base read once more as the default branch; it holds with the row's sentence where one fails"]
    %% daemon/release-close-github.ts#tagRelease
    tag["Owlery tags the merge commit, and once the tag stands on the remote the release reads closed"]
    publish["The person publishes the draft release"]

    answer --> setting
    setting -- "off" --> noSettle
    setting -- "on" --> read
    read -- "no" --> closeSays
    read -- "yes" --> others
    others -- "yes" --> othersSays
    others -- "no" --> found
    found -- "no, and the settle would remove no record, keeping each one the close waits for" --> keeps
    found -- "no, and the one of this tip was closed without a merge" --> closedBefore
    found -- "no, the settle removes records, and none of this tip was merged or closed" --> start
    start -- "a call fails, or the branch holds another commit" --> startFails
    start -- "opened" --> who
    found -- "yes" --> who
    who -- "the person's, or asked again" --> waits
    waits --> personMerge
    personMerge --> nextRead
    who -- "Owlery's, at the read that opened it" --> opened
    opened -- "at the next read" --> state
    who -- "Owlery's, at a later read" --> state
    state -- "merged" --> alreadyMerged
    alreadyMerged --> nextRead
    state -- "closed" --> closed
    state -- "open" --> fetch
    fetch -- "no" --> readFails
    fetch -- "yes" --> viewHolds
    viewHolds -- "no" --> viewSays
    viewHolds -- "yes" --> head
    head -- "no" --> notSettle
    notSettle --> personMerge
    head -- "yes" --> turn
    turn --> turnReads
    turnReads -- "no" --> turnSays
    turnReads -- "yes" --> baseAgain
    baseAgain -- "no, or the read fails" --> baseSays
    baseAgain -- "yes" --> mergeCall
    mergeCall -- "refused" --> refused
    mergeCall -- "taken" --> after
    after -- "no" --> unmerged
    after -- "yes" --> merged
    merged --> nextRead
    nextRead --> release
    release -- "the person's, or asked again" --> releasePerson
    release -- "Owlery's" --> releaseMerge
    releaseMerge --> tag
    tag --> publish
```
