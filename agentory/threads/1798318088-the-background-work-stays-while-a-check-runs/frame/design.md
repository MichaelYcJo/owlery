# Design: the background work stays while a check runs (#2049)

The tree as read at `060c452a2`.

The words of this frame. The daemon is **at work** while what keeps it today holds: a client, a live pane, a headless session that works or waits for the machine, a running chain, or a chain that rests on its account's usage limit. A **wait** is a row of the table *The waits* under *Data & interfaces*: work that goes on without the person while the daemon is not at work. The **stay** is the time during which waits alone keep the daemon. The **idle wait** is the minute after which a daemon that nothing keeps ends. The **bound** is six hours.

## Scope

In:

1. **The stay is a subject of its own, `apps/desktop/src/daemon/stay.ts`.** It decides from values whether a wait keeps the daemon, whether the bound has passed, and which waits are told at the bound. The idle exit of `apps/desktop/src/daemon/daemon-clients.ts` asks it, and keeps its own list of what the daemon is at work on. S1, S10 to S14.
2. **Each wait is said by the subject that owns it** (H1). The watch says a pull request whose checks run (`checks`) and a work item's merge that is on its way (`merge`). The release's close says a release whose close goes on (`release`). A chain's stored rest says a build that waits for other work (`build`), which is the case #2017's frame hands to this issue. The root says an act under way (`act`). S1 to S9.
3. **The stay has a bound, and a last read before it ends** (H2). S10 to S13.
4. **Where the bound ends the wait of a merge, the person is told once, by the daemon** (H3). S10, S18 to S20.
5. **The daemon's stop line says that the bound ended the stay**, apart from an idle stop. S10.
6. **What the stay costs is measured and published** in `apps/desktop/measurements/daemon-stay.md` (H4). S21.
7. The rules of `## Rule changes` in both editions, `user-flow.md`, and each row of `## Statements of a rewritten fact` that reads `rewritten`.

Out, with why:

- **A slower read with no window, how often the close reads, and when Owlery merges.** The daemon that stays reads as a daemon at work reads (`frame/grounding.md` F2). The watch's reads change in what the row `checks` of H1 and H2 state alone: a pull request with a check that runs beside one that failed is read as soon as one with a check that runs alone, one more read follows soon after the last check ended, and each followed pull request is read once more before the daemon ends. A slower read with no window is a saving nobody has measured (`frame/plan.md` C10).
- **"Quit Owlery Completely…", "Restart Daemon…" and a signal.** Each ends the daemon at once, whatever waits (S15).
- **Which daemon the app replaces.** A daemon of another build that only waits is replaced at the window's next load, as one that runs nothing is (S16, `frame/plan.md` C8).
- **A read that serves a window alone**: the branch counts, the draft releases, the kept failed runs, a release's milestone, a Changes tab, and the setup of a worktree kept ready. None is a wait, since nobody is there to read it and nothing is late without it (`frame/grounding.md` F12).
- **A release whose merge the person kept, a chain that rests on its request's batch, and a chain that is parked or stopped.** Each waits for the person.
- **The rest on a usage limit.** It keeps the daemon as today, with no bound of the stay, since its own reset time ends it.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "A daemon with no client stays while a pull request it watches has checks that run" | The Mac goes to sleep during the stay, as a laptop left alone does under the keep-awake choice "While an agent works" | The daemon stays and does nothing while the Mac sleeps. At the wake it reads what is due, tells a check that failed and makes a merge that is owed, before Owlery is opened (S12) | `docs/architecture.md` *Overall layout* holds the Mac awake for an agent that works, and a check on GitHub is no agent on this machine. Holding a laptop awake for up to six hours after a quit spends its battery on the person's behalf, and the choice "Always" is theirs to take | One more reason in what the keep-awake hold wants, a word for it in the choice's text, and its cases | deferred 2026-12-27, #2006: the daemon goes on at the wake, and holding a laptop awake after a quit is the person's to choose |
| "the person is told where the bound ended a merge's wait" | The person refused Owlery's notifications in macOS, or the daemon was started with no program that shows them | The daemon's log says that the notification was not shown, and the stop line says the bound. Nothing is shown to the person. Opening Owlery makes the merge go on | Every notification with no window has this limit since #1266, and this work changes nothing between the daemon and macOS | A record of the ended stay in the run folder, and a place in the window that shows it at the next start | deferred 2026-12-27, #2006: the person chose to be told nothing there, and opening Owlery makes the merge go on |
| "A daemon with no client stays while a pull request it watches has checks that run" | The daemon is killed, crashes, or the Mac restarts during the stay | No daemon runs until Owlery is opened. The daemon that starts then reads each pull request and each close at once (S14) | Nothing starts the daemon but the app, at any time. A start by the system is a thing installed into the person's login items | A login item that starts the daemon, its removal, and what it does where the app was moved or deleted | deferred 2026-12-27, #2006: it is so today for every work of the daemon, and the daemon reads all of it at its next start |
| "a pull request it watches" | A pull request the watch does not follow yet: one a person or a pane's session opened outside Owlery, which the look for it has not found when the daemon stops being at work | The daemon ends after the idle wait. The look finds the pull request at the daemon's next start | The look is due for each work item that stores no open pull request, which most work items are for most of their life. A wait for it would keep the daemon to the bound after every quit | A sign that a branch was pushed since the last look, so that only such a work item's look keeps the daemon | deferred 2026-12-27, nothing owed: the issue names a pull request the daemon watches |

## User scenarios & acceptance *(mandatory)*

In each row the daemon is not at work unless the row says so. "Stays" means that the idle exit does not come. "Ends" means that the daemon exits once the idle wait has passed with nothing keeping it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a check runs | Given a work item the watch follows whose open pull request has a check running, and no merge given to Owlery, then the daemon stays, also where another check of it failed already. When a read finds no check running and the read after it, which comes soon, finds none either, then the daemon ends, and a check that failed is told as it is told with no window | a case of the daemon over real git with the suite's stand-in for `gh`, the idle wait shortened by the daemon's option |
| S2 a head just sent | Given that the chain's stage or the press that opens a pull request sent a head to it and no read of the watch has answered since, then the daemon stays until a read answers, and from then on by what that read found, where one that found no check owes one more read. A head the person pushed, by Owlery's press or by git outside it, is found by the read before the end (H2), and the daemon stays by what that read found. Where that read finds nothing to wait for, or GitHub does not answer it, the daemon ends right after it | a case of the daemon whose pull request stage has just ended, one for each way the person pushes, and one that counts the reads and the idle waits where the read before the end finds nothing |
| S3 a merge on its way | Given a work item whose merge the person gave Owlery, as the row `merge` of H1 states it, then the daemon stays through each hold that Owlery or GitHub ends: a check that runs, a body Owlery still writes, a base's tip Owlery merges in, a workflow run not ended, another merge ahead in the base's turn, a merge asked whose end no read has given, GitHub's merge queue. When the merge is made, then the daemon ends, or stays for the release that merge closes (S6) | cases of the daemon over real git and a bare remote, one for a check that passes and is merged with no client connected, one for a base's tip brought up |
| S4 a merge that waits for the person | Given the same work item, when its pull request carries a hold the person ends (`personHold`), a check that failed, a review that requests changes, no cleared inspection at its head, a routing or a choice that no longer gives Owlery the merge, a chain that is stopped or parked, or the hold of a release that is no wait itself, then that merge keeps no daemon, and the daemon ends | one case for each, of `stay.ts` from values, and one of the daemon for a `personHold` |
| S5 a read that fails | Given a wait of `checks` or `merge`, when GitHub does not answer a read, or git fails while the merge is judged, then the wait stands as the last read that judged it left it, and the daemon stays within the bound | a case of the daemon whose stand-in for `gh` fails once |
| S6 a release's close | Given a release whose merge the person gave Owlery, whose work has all merged and which is not closed, as the row `release` of H1 states it, then the daemon stays through its number, its settle, the checks of its pull requests, its merge and its tag. When it reads closed, or its close stops for the person, then the daemon ends | a case of the close run by a daemon over a real clone and a bare remote, with no client connected |
| S7 a release that waits for the person | Given a release whose merge the person kept, or one whose work is still to merge, then that release keeps no daemon | a case of `stay.ts` from values |
| S8 a build that waits | Given a work item that is not archived whose chain rests on the work its build is built after, then the daemon stays. When the hold passes, then the chain starts with no client connected. When a person had stopped the wait, then it keeps no daemon | a case of the daemon over real git whose prerequisite merges while no client is connected |
| S9 an act under way | Given no wait of another row, when the last client leaves while an act of the row `act` of H1 is under way, then the daemon stays until that act has ended, and what the act was to make stands | a case of the daemon for a creation whose git hook outlasts the idle wait, and one for a press that publishes a draft release |
| S10 the bound | Given that waits alone have kept the daemon for the bound, then the daemon reads each wait once more (H2). Where a wait still stands after that, it hands on one notification for each `merge` and each `release` wait that stands (H3), waits for the program that shows them as it does before an idle stop, writes its stop line with the bound as the cause, and exits. A `checks`, a `build` and an `act` wait end with no notification, and an act under way ends as the daemon's close ends it | a case of the daemon with the bound shortened by the daemon's option, which reads the notices handed on and the stop's cause |
| S11 the bound counts anew | Given a stay, when the daemon is at work again, as where a client connects, a chain starts or a session works, then the bound counts from the moment it is at work no more | a case of the daemon in which a client connects and leaves during the stay |
| S12 the Mac slept | Given that the bound passed while the Mac slept, when it wakes, then the daemon makes the last read of H2 before it judges the bound. A check that ended meanwhile is told, a merge that is owed is made, and the daemon ends at the bound only where a wait still stands after that read. Where GitHub does not answer it, as before the network is back, the daemon reads again as H2 says | cases of the daemon whose clock passes the bound while a read of the watch is due, one whose last read GitHub answers only at a later try, and one it never answers |
| S13 the last read finds work | Given the last read of H2, when it makes the merge, starts a chain or finds the wait gone, then no notification of the bound is handed on, and the daemon goes on as S3, S8 and S11 say | a case of the daemon whose checks pass at the last read |
| S14 the daemon is cut | Given a stay, when the daemon is killed or the Mac restarts, then nothing is told, and nothing of the stay is stored. The daemon that starts next reads each pull request and each close from its start, and holds no stay of the one before it | read in the build: the stay keeps its state in memory alone (`frame/plan.md` C11) |
| S15 the person ends the daemon | Given a stay, when the person chooses "Quit Owlery Completely…" or "Restart Daemon…", or the process is signalled, then the daemon ends at once and hands on no notification of the bound | at the base: a signal while a pane lives; `apps/desktop/src/daemon/main.ts` holds `process.on("SIGTERM", () => void stop(0, "signal SIGTERM"));`, and the stop reads nothing of what keeps the daemon. A case of the daemon's stop during a stay holds it after the work |
| S16 another build | Given a daemon of another build that only waits, when a window of the app loads, then the app replaces it without a question, and the daemon that starts reads the waits from its start | a case of `apps/desktop/src/main/daemon-client.ts` whose `ready` holds a pull request with a check running |
| S17 builds of two ages | Given a window of an earlier build connected to this daemon, then nothing new is sent to it but the optional field `changing` of the answer to its hello, which it does not read. Given this app beside a daemon an earlier build started, then that daemon ends after its idle wait as it does at the commit read, and is replaced at a load as before, since it sends no `changing` | a case of `apps/desktop/src/main/daemon-client.ts`, and read in the build (`frame/plan.md` C11) |
| S18 a muted work item | Given a `merge` wait of a work item whose notifications are muted, when the bound ends the stay, then no notification is handed on for it | a case of the daemon |
| S19 the notification is not shown | Given that the daemon holds no program that shows notifications, or the program fails, then the daemon's log says so in one line and the daemon exits all the same | a case of the daemon given no such program |
| S20 several waits | Given waits of several work items and a release at the bound, then each `merge` and `release` wait is told, together, and where more than three go, as one notice that says that Owlery stopped waiting and counts the merges and the releases | a case of the daemon with four such waits |
| S21 the cost | Given the built work, then `apps/desktop/measurements/daemon-stay.md` holds what H4 names, and `docs/architecture.md` *Memory design* cites it | the two runs of phase 5, and the file read against H4 |

## User flow

The work changes what a person meets after they quit Owlery while a check runs or a merge they gave Owlery waits. Owlery goes on in the background: they hear of a check that failed, or find the merge made. After six hours of waiting alone they are told once that Owlery stopped waiting for a merge, and opening Owlery lets it go on. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | What keeps a daemon that is not at work is the table *The waits* below, and nothing else. | Phases 2 to 4, the person through the rule of `docs/architecture.md` |
| H2 | The bound is six hours of waits alone, counted from the moment the daemon was last at work, and anew after each time it is at work. Once the bound has passed, the daemon makes one last read: the watch's read of each pull request of a `checks` or `merge` wait, the close's read of each release of a `release` wait, and the hold's read of each `build` wait. It judges the waits after those reads have ended, or after they have had as long as one git of the daemon's may run, ten minutes, and ends where one still stands. A read GitHub does not answer leaves its wait standing and says it is unsettled (`Wait.unsettled` of `apps/desktop/src/daemon/stay.ts`), and so does a read of the watch that owes one more by the row `checks`. Where a wait is unsettled after those reads, the daemon waits another idle wait and makes them again, six times in a row at most (`LAST_READS` there), and a read that had its ten minutes is the last. The six are counted by the system's clock: where two idle waits or more passed between two of them, the Mac slept, and the count begins again. The read of each followed pull request before an end with nothing left to wait for is made once for an idle wait: the daemon ends right after it where it left no wait, whether or not GitHub answered. The limits outside the repository that the six hours stand within are `frame/grounding.md` F5 and F6. | Phases 2 to 5, the person |
| H3 | The notification of a wait the bound ended. It goes through the daemon's notices (`apps/desktop/src/daemon/daemon-notices.ts`), so it is gathered, grouped and handed to the program as every notice with no window is. For a `merge` wait it is titled with the work item's title and opens the work item's view. For a `release` wait it is titled with the release's number and its repository's name, as #2016's frame titles a release's notification, and opens that repository's dialog "Open a release" by the target that frame's H4 gives. Its body says that Owlery stopped waiting for the merge in the background after six hours, and that the merge goes on once Owlery is open. For a `release` wait it says so of the release's close, since a close can stand at its settle or its tag, where the merge has not begun or is made already. No comparison of two lists gives it, since no window is connected when it comes. | The person, phase 4 |
| H4 | `apps/desktop/measurements/daemon-stay.md` holds, in the form of `apps/desktop/measurements/memory.md`: the date, the commit, the machine and the method; the `phys_footprint` of the daemon's process while it stays for one pull request whose checks run, after the app quit; and, for each of the waits `checks`, `merge`, `release` and `build`, how many calls of `gh` one read makes and how many that is in an hour at the watch's and the close's times between reads, beside the calls an hour GitHub gives a login (`frame/grounding.md` F6). | The person, `docs/architecture.md` *Memory design* |

**The waits.** Each row holds while its *Keeps the daemon while* cell holds, as the subject in the first cell last read it in this daemon's life.

| Wait, and who says it | Keeps the daemon while | Told at the bound |
|---|---|---|
| `checks`, the watch | A work item the watch follows stores an open pull request of which a check runs or waits to, for a runner or for a person's approval, also where another of its checks failed already, or whose head the chain's stage or the press that opens a pull request sent with no read of the watch answered since, or whose last answered read found nothing running after a check that ran, after such a head or at another head than the read before it, until one more read, which comes as soon as one while a check runs, has found nothing either. Before the daemon ends with nothing left to wait for, it reads each followed pull request once more, since a head pushed after the last read has checks no read has found | no |
| `merge`, the watch | The person's choice gives Owlery the work item's merge, the work item is not archived, its chain is neither `stopped` nor `parked`, and the last read of the watch that judged its merge found the routing at the branch's head and that choice giving Owlery the merge into the pull request's base, found the inspection cleared at the head, and left the pull request open. The lists then show the pull request (`daemon-work-items.ts#pullRequestShown`), from the record as it stands now, with none of these: a hold the person ends (`personHold`, but for `unread`, which a read that judged nothing stores, or `heldForPerson` with no `personHold`, but for a check GitHub does not list yet), a commit the merge waits for that git refused (`merge-waits.ts#waitShown`), checks that read `failed`, a review that requests changes (`changesHold`), and a release's hold (`releaseHold`) of a release that is no `release` wait. A reading of the branch made since, which finds the inspection lapsed or the routing keeping the merge, ends it. Where no read of this daemon found the merge on its way, it keeps the daemon, `unsettled`, where the choice gives Owlery the merge, the daemon's own reading of the branch, at the head the store holds or past it by marks Owlery has still to push (`marksUnsent`), finds the routing giving it and the inspection cleared, and the pull request as the lists show it is no draft and carries none of those holds, one of a check GitHub did not list among them, since the store does not tell it apart. A read that judges the merge and finds it held leaves that hold, which ends it | yes |
| `release`, the release's close | A release whose merge the person gave Owlery is not closed, its work items that are not archived all read merged in the store, one at least, but for those whose merge the release's own hold keeps back, no work item keeps the merge with the person by the routing at its branch's head, and its close carries no stop for the person (`stops`, H3 of #2016's frame) | yes |
| `build`, the chain's stored rest | A work item that is not archived stores a chain that is `rested` with `waits` reading `prerequisites` | no |
| `act`, the root | One of these is under way: a turn of the hold of builds; a commit Owlery makes; or what a person's press began and has not ended, which is the opening or the continuing of a release, the taking on of issues, the opening of a pull request, a "Merge", the publishing of a draft release, the sending of comments to the crafter, and a change in a repository's queue of changes, such as a creation, a hand-over, a delete, a rename and a restore. A turn of the watch and a read of a release's close are no waits: the daemon lets one that is under way end before its exit, once for an exit, and then judges the waits again | no |

## What the daemon could do beyond the issue

None of these is in the work.

- **Say at a quit what Owlery goes on with**, and until when. It costs a sentence in the window and the waits sent in the lists.
- **Name, in the dialog of "Quit Owlery Completely…", the checks and the merges that will no longer be followed**, beside the sessions it names today. It costs the same field, a part of the dialog and its cases.
- **Hold the Mac awake during a stay**, where the person chooses it. It costs a choice or a word in the keep-awake setting, and the laptop's battery for up to six hours. The first row of *Cases left out* is its case.
- **Read less often while no window is connected.** It costs a measurement first, and delays a merge by the longer time between two reads.
- **Start again by itself after the bound, a crash or a restart of the Mac.** It costs a login item installed into the person's system. The third row of *Cases left out* is its case.
- **Say at the next start what happened in the background**: how long Owlery went on, what it merged and where it stopped waiting. It costs a record of the stay in the run folder and a row of the summary. The second row of *Cases left out* is its case.

## Rule changes

| Rule | Document |
|---|---|
| A daemon that is not at work stays while work goes on without the person, which is each wait of H1, for at most six hours of such waiting on end, and ends a minute after the last of them, once it has read each followed pull request once more and found nothing to wait for; at the bound it reads once more, and again a minute later where GitHub does not answer, six times in a row at most, tells the merges and the releases it stops waiting for, and ends. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, as a rule of its own after the rule that opens "The daemon stays alive while the app restarts or updates" |
| A daemon of another build that only waits is replaced at the window's next load, as one that runs nothing is. One with a change under way is kept at that load and replaced at a later one, once the change has ended. | `docs/architecture.md` and `docs/architecture.ko.md`, *What a session survives*, *세션이 견디는 것*, in the rule that opens "An update of the app ends no session" |
| The end of a merge's wait at the stay's bound is told by the daemon alone, through the same notices, since no window is connected when it comes. | `docs/architecture.md` and `docs/architecture.ko.md`, *Screen framework: Electron*, *화면 프레임워크: Electron*, in the rule that opens "What happens while no window is connected" |
| A daemon that stays holds its own process and nothing of the window, for at most the bound, and what that costs in memory and in calls to GitHub is published in `apps/desktop/measurements/daemon-stay.md`. | `docs/architecture.md` and `docs/architecture.ko.md`, *Memory design*, *메모리 설계*, as a rule of its own |

## Statements of a rewritten fact

### R1 what keeps the daemon, and when it ends by itself

*Scope* items 1 to 3 and 5, H1 and H2, and the first two rows of `## Rule changes` change it.

```
git grep -n -E 'keeps the daemon|keep the daemon from|keep the daemon.s process|exits by itself once|idle exit|nothing left to do|holds the daemon or the Mac|holds neither the daemon nor the Mac' -- docs apps/desktop/src
git grep -n -E 'idle exit|keep the daemon|keeps (that|the) daemon (from|until)|nothing left to do' -- apps/desktop/test
git grep -n -E '할 일이 없어진 데몬' -- docs
git grep -n -E 'holds no live pane|shows that it runs nothing|살아 있는 칸도, 일하거나' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-clients.ts` "Whether something keeps the daemon: a client, a pane alive" | `rewritten` |
| `apps/desktop/src/daemon/daemon-clients.ts` "Arranges the daemon's exit where nothing keeps it" | `rewritten` |
| `apps/desktop/src/daemon/daemon-clients.ts` "client, the idle exit, and what the line of the daemon's stop counts", "A session that waits for the machine keeps the daemon", "A running chain keeps the daemon between two stages too" and "A client that says hello takes the timer from here" | `stands`, since each says a part of what the daemon is at work on, which the work keeps |
| `apps/desktop/src/daemon/daemon-parts.ts` "The clients' connection: a client's hello" | `stands`, since it names the idle exit as that subject's, which it stays |
| `apps/desktop/src/daemon/main.ts` "outlives the app; it exits by itself once no session is alive" | `rewritten` |
| `apps/desktop/src/daemon/stop-record.ts` "What stopped a daemon: a signal with its name, its own idle exit" | `rewritten` |
| `apps/desktop/src/daemon/daemon-pull-request.ts` "holds the daemon or the Mac. The daemon arranges it again each time it", whose sentence opens "A daemon that closed arranges none" | `rewritten` |
| `apps/desktop/src/daemon/daemon-release-close.ts` "Arranges the next timed read, where none is arranged. The timer holds neither the daemon nor the Mac" | `rewritten` |
| `apps/desktop/src/daemon/daemon-notices.ts` "Hands on the gathered notices without a wait, as the daemon does before it ends with nothing left to do" | `rewritten` |
| `apps/desktop/src/main/daemon-client.ts` "Whether a daemon's `ready` shows that it runs nothing" with "`src/daemon/daemon-clients.ts#ClientsSubject.checkIdle`, the daemon's own idle exit," | `rewritten`, to say that a wait is not read there, by `frame/plan.md` C8 |
| `apps/desktop/src/daemon/daemon-drafts.ts` "Arranges the next timed read, where none is arranged and a client is connected", `apps/desktop/src/daemon/daemon-failing-cases.ts` "Arranges the next timed listing, where none is arranged", and `apps/desktop/src/daemon/daemon-release-milestones.ts` "Ends the call of `gh` under way, starts none afterwards" and "Arranges the next timed read, where none is arranged: a look arranges it" | `stands`, since each read serves a connected client and is no wait |
| `apps/desktop/src/daemon/daemon-usage-hold.ts` "Sets the timer at `RESET_SLACK_MS` after the earliest `resumesAt`" and `apps/desktop/src/daemon/disk-hold.ts` "Starts the reads where the disk holds a session back" | `stands`, since each says its timer keeps no process, and what keeps the daemon there is what it is at work on |
| `docs/architecture.md` *Overall layout* "The daemon keeps the Mac from idle sleep while an agent works", in its sentence "\"Always\" holds while the daemon runs, and does not keep the daemon from exiting once it has nothing left to do", and its sentence in `docs/architecture.ko.md` *전체 구성* | `stands`, since the keep-awake choice still keeps no daemon |
| `docs/architecture.md` *What a session survives* "A session's process lives as long as the daemon that started it", in its sentence "It keeps the daemon alive under them" | `stands`, since it says what Owlery keeps alive and not for how long |
| `docs/architecture.md` *What a session survives* "An update of the app ends no session", and its sentence in `docs/architecture.ko.md` *세션이 견디는 것* | `rewritten` with the second row of `## Rule changes` |
| `apps/desktop/test/daemon.test.ts` "and the idle exit while no pane is alive", "idle exit" and "only the headless session can keep the daemon"; `apps/desktop/test/daemon-panes-alive.test.ts` "What the daemon counts while a pane of its own is alive" and "idle exit while a pane is alive"; `apps/desktop/test/daemon-role-sessions-end.test.ts` "only the headless session can keep the daemon"; `apps/desktop/test/daemon-usage-hold.test.ts` "waits while the hold still holds, keeps that daemon from its idle exit"; `apps/desktop/test/daemon-notices-run.test.ts` "Has the window leave and then the check `build` fail" and "is handed on before the daemon asks to exit with nothing left to do" | `stands`, since each holds a part of what the daemon is at work on, or the hand-on before an idle stop, in a world with no wait |

### R2 that every notice with no window comes from the comparison of two lists

H3 and the third row of `## Rule changes` change it.

```
git grep -n -E 'decide by one rule|규칙 하나로 정합니다|gathers what it|The gathered notices go once' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron* "What happens while no window is connected is notified by the daemon, once, under Owlery's own name", in its sentence "The window and the daemon decide by one rule what a person is told", and its sentence in `docs/architecture.ko.md` *화면 프레임워크: Electron* | `rewritten` |
| `apps/desktop/src/daemon/daemon-notices.ts` the head of the file, "it at each new ones, and, where no window is connected, gathers what it" | `rewritten` |

## Removes

- nothing
  why: The work adds waits to what keeps the daemon and takes no unit, case or rule out. The sentences that said the watch and the close hold no daemon are rewritten, which R1 names.

Framed 2026-12-27 by framer, before the build.
