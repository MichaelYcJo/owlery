# User flow: the daemon's settle writes the released rule changes into the documents

```mermaid
flowchart TD
    %% apps/desktop/src/renderer/view/menus.ts (the item "Settings" of a repository's menu), apps/desktop/src/renderer/menus.ts (the action "settings"), apps/desktop/src/renderer/repository-dialogs.ts#openSettings
    open["The person chooses &quot;Settings&quot; in a repository's menu"]
    %% apps/desktop/src/renderer/view/settings.ts#settlesRow, apps/desktop/src/renderer/repository-dialogs.ts#openSettings
    sent{"Does Owlery's background process send the repository's settle setting?"}
    %% apps/desktop/src/renderer/view/settings.ts#settlesRow (shown false)
    nobox["The dialog holds no box &quot;Settle a release once its work has merged&quot;, as against a background process of an earlier build"]
    %% apps/desktop/src/renderer/repository-dialogs.ts#openSettings, apps/desktop/src/renderer/view/settings.ts#settlesRow, #SETTLES_SAYS; screenshots/night-watch-light-settings.png
    box["The box &quot;Settle a release once its work has merged&quot; stands ticked where the setting is on. The sentence under it says that once a release's work has merged Owlery removes the released records it does not keep in a pull request into the release branch, which the person merges, or Owlery where the person gave it the release's merge; that where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent's session first writes the rule changes and decides the open rows, which spends the person's usage; that the person merges a pull request that session changed; and that where Owlery keeps every released work record and no closing memo is in an earlier form or lacks its blocks, no session runs and no pull request opens, so the released rule changes stay unwritten"]
    %% apps/desktop/src/renderer/repository-dialogs.ts#saveSettings, apps/desktop/src/renderer/view/settings.ts#settlesField, apps/desktop/src/daemon/repositories.ts (StoredRepository.settlesReleases)
    tick["The person ticks the box and presses &quot;Save&quot;, and the background process stores the setting on"]
    %% apps/desktop/src/renderer/release-dialog.ts (the dialog "Open a release…"), apps/desktop/src/daemon/daemon-release-close.ts (the read of a release's close)
    release["The person opens a release in &quot;Open a release…&quot;, and the release's work items merge into the release branch"]
    %% apps/desktop/src/daemon/daemon-release-close.ts (`settles`, the call of startSettle), apps/desktop/src/daemon/daemon-release-settle.ts#startSettle, apps/desktop/src/daemon/release-settle-judgment.ts#judgmentRead, apps/desktop/src/daemon/release-settle.ts#settleRead, #workMerged
    read{"At a read of the release's close: has every work item that is not archived merged, while the tip holds a directory the close waits for, or a memo of the form before this one or with no block?"}
    %% apps/desktop/src/renderer/view/release.ts#closeSays, apps/desktop/src/renderer/release-dialog.ts (the rows of "release-releases")
    waiting["Nothing of the settle happens, and the release's row in &quot;Open a release…&quot; says what the close says"]
    %% apps/desktop/src/daemon/release-settle.ts#settleStep (`openPullRequests`, the first return), apps/desktop/src/daemon/daemon-release-settle.ts#startSettle (`facts.openPullRequests`)
    held{"Is a pull request other than the settle's of the tip open into the release branch?"}
    %% apps/desktop/src/daemon/release-settle.ts#settleStep (`does: "nothing"`), apps/desktop/src/daemon/daemon-release-settle.ts#startSettle (`return null`)
    heldnothing["Owlery judges nothing, starts no session and pushes nothing at that read, and the release's row says what the close says"]
    %% apps/desktop/src/daemon/release-settle.ts#settleStep (`found`), apps/desktop/src/daemon/daemon-release-settle.ts#findSettlePullRequest
    open_pr{"Is the settle's pull request of the tip listed open?"}
    %% apps/desktop/src/daemon/daemon-release-settle.ts#startSettle (`holdsJudgment`, `readSettleBranch`), apps/desktop/src/daemon/release-settle.ts#settleStep (`judged`)
    holds{"Where the person gave Owlery the release's merge: does the open pull request's branch hold what a settler's session wrote?"}
    %% apps/desktop/src/daemon/release-settle-judgment.ts#judgmentOwed, apps/desktop/src/daemon/daemon-release-settle.ts#startSettle (`judge`), apps/desktop/src/daemon/release-settle.ts#settleStep (`judge`, `found === null`)
    owed{"Does a released work item hold a design while the policy root stands, or a closing memo that keeps its directory, with no session of this tip ended having changed nothing, and is no pull request of the tip's settle listed?"}
    %% apps/desktop/src/daemon/daemon-release-settle.ts#judgeSettle, apps/desktop/src/daemon/daemon-release-settle-judgment.ts#SettleJudgments.begin, apps/desktop/src/daemon/release-settle-worktree.ts#makeSettleWorktree, apps/desktop/src/daemon/release-settle-judgment.ts#judgmentPrompt, #judgmentSays.working; apps/desktop/src/renderer/view/release.ts#closeSays
    working["Owlery starts one settler's session on the person's login in a worktree of its own at the tip, and the release's row says that a settler's session writes the rule changes and decides the open rows, and that the settle's pull request opens once it ends"]
    %% apps/desktop/src/daemon/daemon-release-settle-judgment.ts#SettleJudgments.run
    ends{"How does the session end?"}
    %% apps/desktop/src/daemon/daemon-release-settle-judgment.ts#SettleJudgments.run (`unfinished`), apps/desktop/src/daemon/release-settle-judgment.ts#judgmentSays.unfinished
    unfinished["Owlery pushes nothing, and the release's row says that the settle's judgment of the tip did not finish, with the session's or git's words, and that Owlery judges again once the branch moves, Owlery restarts, or the setting is turned off and on"]
    %% apps/desktop/src/daemon/release-settle-judgment.ts#memosLeftUnread, #judgmentSays.unread
    unread["Owlery pushes nothing, and the release's row names each memo the session left in no form Owlery's reader reads, and says the settle stopped for that tip"]
    %% apps/desktop/src/daemon/release-settle-worktree.ts#judgmentCommit, apps/desktop/src/daemon/daemon-release-settle.ts#judgeSettle, #openSettle, #bodyOf, apps/desktop/src/daemon/release-settle-judgment.ts#judgedBody, #judgmentPaths
    judged["Owlery commits on the tip the policy documents and the memos the session changed, puts the removal on that commit, pushes the settle's branch, and opens its pull request into the release branch, whose body holds the settler's account and names each path the session changed that the commit left out"]
    %% apps/desktop/src/daemon/daemon-release-settle.ts#openSettle, apps/desktop/src/daemon/release-settle.ts#settleStep, #settleSays.judged, #settleSays.waits
    judgedSays["The release's row says that the pull request waits for the person's merge into the release branch; where the person gave Owlery the release's merge, it says that a settler's session wrote into it, which no one has read, so Owlery does not merge it"]
    %% apps/desktop/src/daemon/release-settle.ts#settleStep (`removes`, `kept`), #settleSays.keeps
    removes{"Does the removal take out a directory at the tip?"}
    %% apps/desktop/src/daemon/release-settle.ts#settleStep (`found.state`), #settleSays.closed
    listed{"Is the settle's pull request of the tip listed, closed or merged?"}
    %% apps/desktop/src/daemon/release-settle.ts#settleSays.closed
    closed["No other pull request opens for that tip, and the release's row says that the settle's pull request was closed without a merge and that the person reopens it or settles the records by hand"]
    %% apps/desktop/src/daemon/release-settle.ts#settleStep (`found.state === "merged"`)
    mergedpr["Owlery does nothing at that read, and the close goes on at its next read"]
    %% apps/desktop/src/daemon/release-settle.ts#settleSays.keeps
    keeps["No pull request opens, and the release's row names each directory the close waits for that the settle keeps, with its reasons, to mend or remove by hand"]
    %% apps/desktop/src/daemon/daemon-release-settle.ts#openSettle, apps/desktop/src/daemon/release-settle-github.ts#pushSettle, apps/desktop/src/daemon/release-settle.ts#settleBody
    removal["Owlery pushes the removal alone on the tip and opens its pull request into the release branch, as before this work"]
    %% apps/desktop/src/daemon/daemon-release-settle.ts#openSettle (releaseMergeOf)
    delegated{"Did the person give Owlery the release's merge in &quot;Open a release…&quot;?"}
    %% apps/desktop/src/daemon/release-settle.ts#settleSays.opened, #settleSays.merged, apps/desktop/src/daemon/daemon-release-settle.ts#mergeSettle
    owlery["The release's row says that Owlery opened the pull request and merges it once its checks have passed; Owlery merges it, and the close goes on at its next read"]
    %% apps/desktop/src/daemon/release-settle.ts#settleSays.waits
    waits["The release's row says that Owlery opened the pull request and that it waits for the person's merge into the release branch"]
    %% the person on GitHub; apps/desktop/src/daemon/release-settle.ts#settleStep (a pull request that reads merged), apps/desktop/src/daemon/daemon-release-close.ts
    merge["The person reads the pull request on GitHub and merges it, and the close goes on at its next read"]

    open --> sent
    sent -- "no" --> nobox
    sent -- "yes" --> box
    box --> tick
    tick --> release
    release --> read
    read -- "no" --> waiting
    waiting -- "a later read" --> read
    read -- "yes" --> held
    held -- "yes" --> heldnothing
    heldnothing -- "a later read" --> read
    held -- "no" --> open_pr
    open_pr -- "yes" --> holds
    holds -- "yes" --> judgedSays
    holds -- "no, or the person keeps the release's merge" --> delegated
    open_pr -- "no" --> owed
    owed -- "yes" --> working
    owed -- "no" --> removes
    working --> ends
    ends -- "it failed, was stopped or refused, or a step of git failed" --> unfinished
    ends -- "it ended well and a memo read old form or no block still does not read" --> unread
    ends -- "it ended well and changed no policy document and no memo" --> removes
    ends -- "it ended well and changed a policy document or a memo" --> judged
    unfinished -- "the branch moves, Owlery restarts, or the setting is turned off and on" --> read
    unread -- "the branch moves, Owlery restarts, or the setting is turned off and on" --> read
    judged --> judgedSays
    judgedSays --> merge
    removes -- "no, and a directory the close waits for is kept" --> keeps
    removes -- "yes" --> listed
    listed -- "closed" --> closed
    listed -- "merged" --> mergedpr
    listed -- "none" --> removal
    removal --> delegated
    delegated -- "yes" --> owlery
    delegated -- "no" --> waits
    waits --> merge
```
