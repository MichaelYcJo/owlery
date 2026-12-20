# User flow: the dialog "Open a release" shows the daemon's proposal

```mermaid
flowchart TD
    %% apps/desktop/src/renderer/view/menus.ts (the item "Open a release…"), apps/desktop/src/renderer/menus.ts, apps/desktop/src/renderer/release-dialog.ts#openRelease
    menu["The person chooses &quot;Open a release…&quot; in a repository's menu"]
    %% apps/desktop/src/renderer/release-dialog.ts#showRelease, apps/desktop/src/renderer/view/release-proposal.ts#proposePress, #PROPOSAL_INTRO; screenshots/night-watch-light-release.png
    opened["The dialog lists the repository's open milestones and the open issues of the first; after the picks stands the quiet press &quot;Propose the number and the order&quot;, off while no issue is picked, with a sentence that a proposal is one session of Owlery's orchestrator on the repository's account"]
    %% apps/desktop/src/renderer/release-dialog.ts#showRelease (each issue's box, &quot;Earlier&quot;)
    pick["The person picks the release's issues, and may move a pick earlier"]
    way{"Does the person ask for Owlery's proposal?"}
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease (the listeners of the version, the order and the version's move), apps/desktop/src/renderer/view/release.ts
    typed["The person types the version, gives the order's text and picks the issue whose pull request moves the version, as before"]
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease (the press's listener), apps/desktop/src/renderer/view/release-proposal.ts#askedIssues, #asked
    press["The person presses &quot;Propose the number and the order&quot;, and the window sends one ask with the picked issues in their order"]
    %% apps/desktop/src/renderer/view/release-proposal.ts#proposePress, #proposalSays, #PROPOSAL_ASKING; screenshots/night-watch-light-release-proposal-asked.png
    asking["The press reads &quot;Withdraw the ask&quot; and the sentence says that Owlery is asking the orchestrator; every other control works, the press that opens the release among them"]
    meanwhile{"What happens while the ask runs?"}
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease (the press's listener), #withdrawAsk, #sendWithdrawal, #showRelease (the issue box's listener); apps/desktop/src/renderer/view/release-proposal.ts#withdrawn, #picksChanged
    withdrawn["The window withdraws the ask and lets its answer go; the part stands as before the ask, a proposal shown before kept, with no sentence of a failure"]
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease (&quot;Cancel&quot; and the dialog's close listener), #withdrawAsk, #showRelease (a repository no longer listed), #openRelease (dialog = OPENED), apps/desktop/src/renderer/dialog.ts#answered
    closed["The dialog closes, and the window withdraws the ask and lets its answer go; nothing of the ask or of a proposal stays, and the next opening of the dialog starts with every field empty"]
    %% apps/desktop/src/renderer/renderer.ts (the socket's close listener, which reloads the window), apps/desktop/src/renderer/release-dialog.ts#releaseConnectionClosed, apps/desktop/src/renderer/view/release-proposal.ts#connectionClosed, #PROPOSAL_CUT_SAYS
    cut["The dialog says that the proposal did not arrive, and a second later the window reloads to reach Owlery's background process again, which opens no dialog"]
    %% apps/desktop/src/renderer/release-dialog.ts#takeRelease, #takeProposal, #takeReleaseRefusal
    answer{"How does the daemon answer the ask?"}
    %% apps/desktop/src/renderer/release-dialog.ts#takeProposal, apps/desktop/src/renderer/view/release-proposal.ts#proposalTaken, #proposalSays, #pickLine, apps/desktop/src/shared/protocol-release-proposal.ts#orderText; screenshots/night-watch-light-release-proposal.png
    shown["The version's field holds the proposed number and the dialog asks its plan; the picks stand track by track; the issue that moves the version is the proposal's; the order's field holds the tracks' text; the sentence gives the number with its grounds and the last release's tag, or that none was tagged, and says the fields stay the person's to change; each pick's row shows its track and its grounds"]
    %% apps/desktop/src/renderer/view/release-proposal.ts#proposalFailed, #proposalSays, apps/desktop/src/daemon/release-proposal.ts#askRefused, #PROPOSAL_SAYS, #sessionEndSays; screenshots/night-watch-light-release-proposal-failed.png
    failed["The daemon's sentence stands as a refusal under the press; the version, the picks, their order, the issue that moves the version, the order's text and a proposal shown before stay as they stood, and the press offers an ask again"]
    %% apps/desktop/src/renderer/view/release-proposal.ts#proposalFailed, #PROPOSAL_OLDER_SAYS
    older["The sentence says that Owlery's background process is from an earlier build and proposes nothing, and to choose &quot;Restart Daemon…&quot; from the menu"]
    change{"What does the person do with the proposal shown?"}
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease, #showRelease (&quot;Earlier&quot;), apps/desktop/src/renderer/view/release-proposal.ts#proposalSays, #pickLine
    changed["The field holds the person's change, and the sentence and the rows keep what was proposed"]
    %% apps/desktop/src/renderer/view/release-proposal.ts#proposalSays, #PROPOSAL_OTHER_ISSUES, #pickLine
    other["The rows of the issues the proposal names keep their track and grounds, a row of another issue shows none, and the sentence adds that the proposal was made for other issues"]
    %% apps/desktop/src/renderer/release-dialog.ts#initRelease (the form's submit), apps/desktop/src/renderer/view/release.ts#openingOf
    submit["The person presses &quot;Open the release&quot;"]
    ready{"Does the dialog hold a version, one pick at least and a plan of the version the daemon gave?"}
    missing["The dialog says what is missing under its buttons and sends nothing"]
    %% apps/desktop/src/renderer/view/release-proposal.ts#carried
    carries{"Does the dialog hold a proposal, as it arrived or with fields the person changed since?"}
    withProposal["The press carries the proposal as it arrived, whatever the person changed since"]
    withoutProposal["The press carries no proposal"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease, apps/desktop/src/daemon/release-opening.ts#inputRefusal, apps/desktop/src/daemon/release-opening-proposal.ts#proposalRefusal
    taken{"Does the daemon take the press?"}
    %% apps/desktop/src/renderer/dialog.ts#answered
    refused["The dialog shows the daemon's sentence under its buttons, a proposal that does not read asking for the proposal again, and nothing is pushed, written or kept"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease (the stopped opening held)
    stopped["The opening continues on what it keeps, with the proposal of its first press, and the press's proposal is not compared"]
    %% apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease, apps/desktop/src/daemon/releases.ts#ReleaseStore.add, apps/desktop/src/renderer/release-dialog.ts#takeRelease (releaseOpened)
    kept["The release keeps the proposal, or none, in releases.json, and the dialog closes"]
    %% apps/desktop/src/daemon/release-opening.ts#openingParagraph, #describedWith
    keeps{"Does the release keep a proposal?"}
    %% apps/desktop/src/daemon/release-opening-proposal.ts#proposalSentences, #orderAsProposed
    paragraph["The paragraph the milestone's description gains holds the proposed number with its grounds, the tracks as proposed with each issue's grounds, and, for the number, the order and the issue that moves the version, whether the release takes what was proposed or what the person gave in its place"]
    plain["The paragraph is the one an opening wrote before, character for character"]

    menu --> opened
    opened --> pick
    pick --> way
    way -- "no" --> typed
    typed --> submit
    way -- "yes" --> press
    press --> asking
    asking --> meanwhile
    meanwhile -- "the person presses &quot;Withdraw the ask&quot;, or picks an issue or lets one go" --> withdrawn
    meanwhile -- "the dialog closes, by &quot;Cancel&quot;, the Escape key, a release that opened or a repository the window no longer lists" --> closed
    meanwhile -- "the person changes the version, the picks' order, the issue that moves the version or the order's text, which withdraws nothing" --> asking
    meanwhile -- "the window's connection to the daemon closes" --> cut
    meanwhile -- "the daemon answers" --> answer
    answer -- "a proposal" --> shown
    answer -- "a refusal: an ask it refused, a read that failed, a session that failed, reached its limit or was stopped, an answer that did not read, or a newer ask in its place" --> failed
    answer -- "the request is unknown to a daemon of an earlier build" --> older
    withdrawn --> way
    failed --> way
    older --> way
    shown --> change
    change -- "changes the version, the picks' order, the issue that moves the version or the order's text" --> changed
    change -- "picks an issue the proposal does not name, or lets one go" --> other
    change -- "asks again" --> press
    change -- "keeps it as proposed" --> submit
    changed --> submit
    other --> submit
    submit --> ready
    ready -- "no" --> missing
    missing --> way
    ready -- "yes" --> carries
    carries -- "yes" --> withProposal
    carries -- "no: never asked, withdrawn, or failed with none shown before" --> withoutProposal
    withProposal --> taken
    withoutProposal --> taken
    taken -- "no: a proposal that does not read, or another refusal of the opening" --> refused
    taken -- "yes, for a version whose opening stopped" --> stopped
    taken -- "yes" --> kept
    stopped --> keeps
    kept --> keeps
    keeps -- "yes" --> paragraph
    keeps -- "no" --> plain
```
