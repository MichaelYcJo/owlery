# Closing memo: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

## Not verified

| Item | Who must answer |
|---|---|
| The issue's second item from the built app: the daemon the app starts reads an open release's milestone with the person's own `gh` against GitHub, while a window is connected | a person, Q2: the owner, in the run of #1239 that opens a release from the built app against GitHub itself |
| The issue's third item from the built app: a press of the daemon adds an issue's line to the description of a milestone on GitHub with the person's own `gh`, and hands the issue over from the release branch of a release the daemon opened there | a person, Q2: the owner, in the run of #1239 that opens a release from the built app against GitHub itself, adds an issue to its milestone on GitHub and hands it over |
| The issue's second and third items as the window shows them against GitHub itself: the row of an open release in the dialog "Open a release" names the issues of its milestone on GitHub, says which no work item was made from, shows the setup a hand-over runs, and its "Hand over" hands one over | a person, Q2: the owner, in the run of #1239, which opens a release from the built app against GitHub itself, adds an issue to its milestone on GitHub, reads it in the release's row and presses "Hand over" |
| The whole suite, the typecheck and the documents' check over the work item's tree | the broad run: the orchestrator's broad gate, `node scripts/gate.mjs`, once the build and the rounds have ended |

## Not done

No `daemon` case of a take-on archives a work item of the release before the press, so T3's archived work item is held by reading alone: `apps/desktop/src/daemon/repositories.ts#RepositoryStore.workItems` lists the archived work items among the others, and the press reads the release's work items through it as the opening's hand-over does. Grounds: the archive of a work item whose chain runs names the chain's sessions, and every work item a release hands over starts its chain at once, so such a case would hold the archive's own conditions more than the press's.

The window's side of the same count stands on reading too: no case draws an open release's row after a work item of the release was archived, so that the archived work item's issue offers no "Hand over". `apps/desktop/src/renderer/release-dialog.ts#showRelease` reads `held.archived` beside `held.workItems`, and the `logic` cases of `apps/desktop/src/renderer/view/release.ts#releaseIssues` hold the count of any work item handed to it. Grounds: the built-app case would archive a work item whose chain runs, as above.
