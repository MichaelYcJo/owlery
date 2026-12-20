# User flow: an open release takes issues on and follows its milestone

```mermaid
flowchart TD
    gh["[1] The person adds an issue to an open release's milestone on GitHub, or closes one there"]
    connected{"[2] Is a window connected to the daemon?"}
    noread["The daemon reads no milestone until a window connects"]
    read["[3] The daemon reads each open release's milestone with one call of the person's gh: at the window's connection, at each refresh of the lists, on its timer, and after an opening or a press of Hand over"]
    readok{"Did the read succeed?"}
    reading["The daemon holds the milestone's open and closed issues in memory and sends the window the lists where they changed"]
    failed["The release keeps the issues of its last read that succeeded, with the failure's sentence"]
    menu["[4] The person chooses Open a release... from the repository's menu"]
    dialog["[5] The dialog Open a release of the repository lists the repository's releases"]
    shown{"Does the release read open, with a reading or a failure of its milestone's read?"}
    asbefore["The release's row reads as it did before this work"]
    row["[6] The release's row names each open issue by number and title, then the closed issues by number, and says where the milestone holds no issue, where more may stand on GitHub, and where the latest read failed"]
    made{"[7] For each open issue: was a work item of the release made from it, in the release's repository on the release's branch, archived or not?"}
    nooffer["The issue's line offers nothing"]
    offer["The line says with no work item of the release and offers Hand over. An archived work item whose folder the archive removed counts as none, so its issue is offered again"]
    setup["[8] The dialog asks the daemon what a hand-over's work item copies and runs, and the row says Asking what a hand-over's work item runs..."]
    setupok{"Did the daemon answer the setup with no refusal?"}
    setupno["The row says the refusal, and Hand over sends nothing"]
    setupyes["The row says which ignored files a hand-over's work item copies and the setup command it runs"]
    press["[9] The person presses Hand over beside one issue. Every Hand over of the dialog is held until the daemon answers"]
    refused{"[10] Does what the daemon holds refuse the press?"}
    refusal["The press is refused with one sentence: no such release, a release that is not open, a repository Owlery no longer keeps, or an issue that has a work item of the release already"]
    inmilestone{"[11] Does the release's milestone hold the issue on GitHub at the press?"}
    outside["The press is refused: add the issue to the milestone on GitHub first, then hand it over"]
    describe{"[12] Does the milestone's description already hold the issue's line?"}
    addline["The daemon adds the line Owlery took the issue on: handed over from the release branch on the day, to the milestone's description on GitHub"]
    ghfail["Reading or changing the milestone failed: nothing is handed over, and the press is refused with the failure's sentence"]
    handover{"[13] Does the hand-over from the release branch, on the release's route with the setup command the row showed, succeed?"}
    handfail["No work item is kept, the description keeps its line, and the press is refused with the hand-over's sentence. Pressing Hand over again hands the issue over and adds no second line"]
    kept["[14] The release keeps the issue among its issues, the window gets the lists with the new work item, and the press is answered done"]
    reread["[15] The daemon reads the release's milestone again, whatever the press's end"]
    donerow["[16] The dialog stays open. The issue's line offers no Hand over, the other lines send again, and the new work item stands in the sidebar and runs its chain on the release's route"]
    errorrow["[17] The dialog says the refusal above its foot, or that the daemon is from an earlier build and must be restarted, and Hand over sends again"]

    gh --> connected
    connected -->|no| noread
    noread -->|a window connects| read
    connected -->|yes| read
    read --> readok
    readok -->|yes| reading
    readok -->|no| failed
    reading --> menu
    failed --> menu
    menu --> dialog
    dialog --> shown
    shown -->|no| asbefore
    shown -->|yes| row
    row --> made
    made -->|yes| nooffer
    made -->|no| offer
    offer --> setup
    setup --> setupok
    setupok -->|no| setupno
    setupok -->|yes| setupyes
    setupyes --> press
    press --> refused
    refused -->|yes| refusal
    refused -->|no| inmilestone
    inmilestone -->|no| outside
    inmilestone -->|the read failed| ghfail
    inmilestone -->|yes| describe
    describe -->|the read failed| ghfail
    describe -->|no| addline
    describe -->|yes| handover
    addline -->|the change succeeded| handover
    addline -->|the read or the change failed| ghfail
    handover -->|no| handfail
    handover -->|yes| kept
    refusal --> reread
    outside --> reread
    ghfail --> reread
    handfail --> reread
    kept --> reread
    kept --> donerow
    refusal --> errorrow
    outside --> errorrow
    ghfail --> errorrow
    handfail --> errorrow
    reread --> row
```

Where each numbered step stands at HEAD:

- [1] and [2]: the person's own act on GitHub; the daemon reads only while a window is connected, `apps/desktop/src/daemon/daemon-release-milestones.ts#ReleaseMilestonesSubject.tick`.
- [3]: `apps/desktop/src/daemon/daemon-release-milestones.ts#ReleaseMilestonesSubject.read`, with the one call `apps/desktop/src/daemon/milestones.ts#milestoneIssuesArgs`; the read at a connection and at a refresh is `apps/desktop/src/daemon/daemon-clients.ts`'s `look`, and the timer `RELEASE_MILESTONES_EVERY_MS`.
- [4]: `apps/desktop/src/renderer/view/menus.ts#repositoryMenu`, the entry "Open a release…", sent to `apps/desktop/src/renderer/release-dialog.ts#openRelease` by `apps/desktop/src/renderer/menus.ts`.
- [5] to [7]: `apps/desktop/src/renderer/release-dialog.ts#showRelease` and `#drawIssues`, with the row's words from `apps/desktop/src/renderer/view/release.ts#releaseIssues`; shown in `screenshots/night-watch-dark-release.png` and `screenshots/night-watch-light-release.png`, where release 0.2.1's row names two open issues with "Hand over" and the milestone's closed issues.
- [8]: `apps/desktop/src/renderer/release-dialog.ts#askSetup`, the answer taken by `#takeRelease` and `#takeReleaseRefusal`, and the row's sentence `apps/desktop/src/renderer/view/release.ts#handOverSays`; the setup's sentence is in the same shots.
- [9]: `apps/desktop/src/renderer/release-dialog.ts#handOver`, which sends `takeOnIssues` with the message `apps/desktop/src/renderer/view/release.ts#takeOnOf` gives.
- [10] to [15]: `apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.takeOnIssues`, with the refusals `apps/desktop/src/daemon/release-take-on.ts#takeOnRefusal` and `#outsideRefusal`, the description `#describedWithTakeOn`, the hand-over `apps/desktop/src/daemon/daemon-creation.ts#handOverFrom`, and the release's issues `apps/desktop/src/daemon/releases.ts#ReleaseStore.takeOn`.
- [16]: `apps/desktop/src/renderer/release-dialog.ts#takeHandOverDone`, called from the `done` handler of `apps/desktop/src/renderer/renderer.ts`; the work item's chain is started by `apps/desktop/src/daemon/daemon-creation.ts#handOverFrom` through `startHandedOver`.
- [17]: the refusal branch of `apps/desktop/src/renderer/release-dialog.ts#takeReleaseRefusal`, with the earlier build's sentence from `apps/desktop/src/renderer/view/release.ts#refusedList`.
