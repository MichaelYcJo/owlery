# Design: a stop ends the daemon while a git read hangs (#2156), and a daemon that does not answer is named and ended from the window (#2173)

The tree as read at `b2224bfa4`, and for phases 2 to 4 at `8be89fd8c`, which holds phase 1.

The words of this frame. The daemon is Owlery's background process. Its **thread** is the one its code runs on, and a call that **holds** it lets no timer, no answer and no signal through until it returns. A **held daemon** is one whose thread a call holds. The **stop** is what the daemon's process does from the moment something asks it to end until the process is gone: "Quit Owlery Completely…", "Restart Daemon…", the load that replaces a daemon of another build, a signal, the idle exit and the end of the six hours. An **act** is work the stop finds under way: a person's press, a change Owlery makes, a read, or a turn of the watch. A git that **deletes** is a `git worktree remove`, one Owlery runs to take back a worktree among them, and a `git worktree add` that was ended and takes back what it wrote.

## Scope

In:

1. **The stop ends the process within a bound, whatever still hangs** (H1). A new subject, how long a stop may take and what is done at its end, lives in its own module, `apps/desktop/src/daemon/stop-limit.ts`, and `apps/desktop/src/daemon/main.ts` calls it for every stop. S1 to S4, S9 to S13, S15.
2. **Before that bound, the stop ends the reads that hang, so each act ends by its own path for a git that failed** (H1). `apps/desktop/src/daemon/bounded-git.ts` ends what it started. The snapshots of `apps/desktop/src/daemon/worktree-snapshot.ts` and the copying of `apps/desktop/src/daemon/worktree-setup.ts` end then too. S5 to S8, S14.
3. **The app waits for the daemon's end for longer than the stop may take** (H1). `apps/desktop/src/main/daemon-client.ts`. S1, S16, S17.
4. **Every git the daemon starts for an act has a limit, and is started in `apps/desktop/src/daemon/bounded-git.ts` or in a module that has a limit and an end of its own** (H2). The starts without one are the rows of `frame/grounding.md` F3 that say so. #314's first pull request moves most of them to `apps/desktop/src/daemon/bounded-git.ts` and has each git read, before it starts, which hooks it runs with (`frame/grounding.md` F15). Four things are left to this work after that merge. The limit of a git covers that whole reading, the files it reads among it, and not its `git config` alone. The reading for what Owlery takes back takes a limit too, and where it reaches that limit the git after it does not start and the act says so. The reads of `apps/desktop/src/daemon/record-at-commit.ts` take the limit where their caller gives none, as `apps/desktop/src/daemon/renamed-routing.ts` does, and each names itself in `apps/desktop/src/daemon/under-way.ts`. The `du` of `apps/desktop/src/daemon/worktree-archive.ts` takes a limit and a name there, since it reads the same folders. S18.
5. **The reads of a settle no longer hold the daemon's thread.** `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/daemon/earlier-releases.ts` wait for git as every other read does, for the daemon and for the command `pnpm run settle` of `apps/desktop` alike. Since the thread is free between those reads, the settle's commit reads the checkout's commit and branch again right before it removes, and refuses where either moved. S19, S20.
6. The rules of `## Rule changes` in both editions, `user-flow.md`, the release note's entry, and each row of `## Statements of a rewritten fact` that reads `rewritten`.
7. **A stop that began ends the process also where a call then holds the daemon's thread** (H3). A second thread of the process does it, which stands only while a stop runs. It is a new subject in a module of its own, `apps/desktop/src/daemon/held-stop.ts`, and `apps/desktop/src/daemon/stop-limit.ts` starts it. S21 to S25.
8. **What a daemon's process had started is found and ended without the daemon** (H4). A new subject in a module of its own, `apps/desktop/src/daemon/daemon-children.ts`, which item 7 and item 9 call. S22, S27.
9. **The app names a daemon that does not answer when the person quits or restarts it, and ends it on the person's word** (H5). A new subject in a module of its own, `apps/desktop/src/main/held-daemon.ts`, beside `apps/desktop/src/main/daemon-client.ts`, which keeps the start and the stop of a daemon that answers. The dialog of "Quit Owlery Completely…" and "Restart Daemon…" says it and offers the end. The sentence of a start whose daemon does not answer names that way too. S26 to S33.

Out, with why:

- **An end of the daemon by SIGKILL that nobody asked for.** The app ends a held daemon at a press alone, because that end cuts its sessions and whatever Owlery is in the middle of. The load that replaces a daemon of another build, the restart into an update and a start end none so.

- **How long the stop gives a commit, a push and each other act that writes.** It stays 3 seconds, with what each leaves as at the commit read (S4). The issue is about what never ends, and #2049 decided what a person began just before a quit is given.
- **What keeps a daemon that nobody asked to end.** #2049's rule stands: an act under way puts off the idle exit for up to six hours. This work begins where the stop does.
- **`/bin/ps`, `sysctl`, the lookups of Claude Code and the programs of a pane.** They read no folder of a repository, and H1 bounds the stop over them too (`frame/grounding.md` F3).

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "the next daemon opens on the run folder" | The folder of a work item still does not answer, as on a network drive that is gone, when the next daemon starts. That daemon looks at each work item's folder at its start and is held again | Owlery does not open. The start says after its wait "the daemon did not start; see" the log, names no process and no way out, and the process stays. Shown by the runs `v2` and `v3` of `frame/grounding.md` F12 | The next daemon takes the run folder and is held. The start says which process does not answer, that a disk or a network folder that does not answer can hold it, and that disconnecting that volume or "Quit Owlery Completely…" gets the person out (S33). Owlery opens once the volume answers or is disconnected, and not before | The stop does what both issues ask: the daemon ends, from the window and with no end by hand, and the run folder is free. What remains is that one folder that does not answer holds up every repository. What decides it is each look of the daemon at a folder on its own thread, and no single place decides that | To decide right, each look has to know, before it is made, that the folder answers. The fact that shows it is a look taken off the thread with a limit, which keeps one of Node's few file threads until the folder answers. The daemon makes such looks throughout `apps/desktop/src/daemon/`, so each of them would ask that fact first, the lists would name a repository whose folder does not answer, and a volume that goes away later would have to be met too. It is a work item of its own | deferred 2026-12-30, #1887: worked at the base and stops: nothing; at the base the next daemon is held too, and the start names neither the process nor a way out, which it does after the work. The harm the issue names, an end of that process by hand, is gone. That one folder holds every repository is #1887's, reopened with what F12 measured |
| "whatever asks it to end" | The thread was held before anything asked the daemon to end, and no person asks: the idle exit and the end of the six hours come from timers that do not run then | The process and its sessions stay until the call returns. The next start says after 10 s which process it is and to end it with "Force Quit" (the run `sync` of `frame/grounding.md` F2) | The process stays the same way. The next time the person opens Owlery, the start names it and the menu's entry, which ends it (S26, S33) | Nobody is there to say that the sessions may be cut, and a busy thread looks the same from outside | A second thread that always stands and asks the first for a sign of life. It costs about 8 MB in every daemon (`frame/grounding.md` F13), and what it may cut without a person's word is a decision of its own | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; the process stays at the base too. The person who opens Owlery next is told of it and can end it (S26, S33), and nobody else is there to say that its sessions may be cut |
| "in place of quitting with no word" (#2173) | The held daemon is of a build before the lock of the run folder, which 0.19.2 brought, or runs on another system than macOS | The app quits with no word. `apps/desktop/src/main/daemon-client.ts` "Where no file stands or nothing answers, it signals nothing and is done." | The same | With no lock nothing shows that a process still is the daemon that `daemon.json` names. After a crash or a restart of the Mac the number can be another program's, and the app would name, and offer to end, a process of the person's | A second sign that the process is the daemon, such as its command line. No version this work is merged into brings the state about: each daemon it starts on macOS takes the lock, and Owlery ships for macOS alone | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; both quit with no word there. The merged version cannot bring that state about, and an offer to end a process that nothing shows to be Owlery's could end a program of the person's |
| "the next daemon opens on the run folder" | A git that deletes still runs when the stop comes, as for a delete of a work item with a large folder | The stop waits for it for up to 10 minutes and the app says after 5 s that the process did not stop. `apps/desktop/src/daemon/worktree-loss.ts` runs it with `commitRunner({ limitMs: gitLimitMs() })` and no signal, and `apps/desktop/src/daemon/bounded-git.ts` holds `GIT_LIMIT_MS = 10 * 60_000` | The stop waits for it as before, and the app stays open after 15 s. The process ends within 10 minutes and some seconds, and right after git where git ends sooner (S10) | The wait has a bound, and a git ended in the middle of a removal leaves a folder that no git command removes, which `docs/architecture.md` *Overall layout* rules out | The daemon ended while git goes on by itself, and a record from which the next daemon learns that the removal was under way | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; at the base the stop waits up to 10 minutes for such a git, and it does after the work. The issue is about a read that never returns, and this wait ends by itself, so its harm, an end by hand, does not come. A removal cut in its middle leaves a folder no git command removes, which costs a person more than the wait |
| "whatever asks it to end" | The daemon that hangs is of a build before this work, as at the first start after the update | The app says after 5 s that the process did not stop, and a start says after 10 s to end it with "Force Quit" (the run `ignore` of `frame/grounding.md` F1) | The same, the first sentence after 15 s | That daemon runs its own build's code | The app offers the end of H5 also for a daemon that heard the signal and did not end in time. For a daemon of this build that is one whose git deletes, and the offer would invite the person to cut a removal | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; both give the earlier build's daemon, which hangs as it did. The merged version cannot bring that state about, and it is gone after the first restart on the new build |

## User scenarios & acceptance *(mandatory)*

"Hangs" means that git neither prints nor ends. "Ends" means that the daemon's process is gone and the lock of its run folder is free. "The bound" is H1's ten seconds.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the issue's case | Given a push whose `git check-ignore` hangs, when the person confirms "Quit Owlery Completely…" or "Restart Daemon…", then the daemon ends within the bound, the app says nothing of a process that did not stop, and the next daemon answers on the run folder | a case of the built daemon with real git whose `core.excludesFile` is a named pipe nobody writes to, through the app's `stopDaemon` and `ensureDaemon` |
| S2 a read that has a limit | Given an act whose git hangs and would be ended at its own limit of ten minutes, when a stop comes, then the daemon ends within the bound | a case of the daemon's close with a git that hangs |
| S3 no person asked | Given a git that hangs, when a signal, the idle exit or the end of the six hours stops the daemon, then it ends within the bound, counted from the stop | the case of S1 with a signal, and a case of the idle exit |
| S4 an act that writes | Given a commit, a save, a push or the press that opens a pull request under way, when a stop comes, then it has 3 seconds to end by itself and is then ended. A commit ended so leaves its files written and not committed. A push ended so can have reached the remote | the cases of `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/daemon-hand-git.test.ts` and `apps/desktop/test/daemon-open-pull-request.test.ts` that close a daemon, unchanged; at the base: a commit runs, the daemon closes, 3 seconds pass, and `apps/desktop/src/daemon/daemon.ts` calls `this.ending.abort()` after a wait of `COMMIT_CLOSE_WAIT_MS` |
| S5 a push whose read was cut | Given the push of S1, when the stop ends its read, then nothing was sent, and a press after the next start sends the commits | the case of S1 reads the bare remote |
| S6 a creation whose read was cut | Given a creation whose git hangs after its worktree was made, when the stop ends that read, then the creation ends as one whose git failed at its limit: what it takes back at such a failure it takes back, and a work item it had stored stands | a case of the daemon with a git that hangs in the creation from an issue |
| S7 a creation that copies | Given a creation that copies the paths `.worktreeinclude` names, when the reads end, then the copying ends, no half of a path stands in its place, and the work item is stored with each path not yet copied named as not copied, as a path whose copy failed is | a case with a copy that lasts past the bound |
| S8 an archive | Given an archive that still writes its store when the stop's bound comes, then the work item's folder stands, and the next daemon removes the half-written store and lists the work item as not archived | a case of a daemon killed there stands in the tree for `recoverStores`; this work adds one that ends by the stop |
| S9 a settle's commit | Given a person's settle whose git hangs before the commit, when the stop ends it, then nothing is committed. Where git had taken the records out of the index already, the settle puts them back, and where that git hangs too they stay taken out and not committed, as after a daemon that was killed there | a case of the settle with a git that hangs before the commit |
| S10 a git that deletes | Given a delete whose `git worktree remove` outlasts the bound, when git ends, then the act goes on as today, and the daemon ends 2 seconds after git at the latest | a case with a `git` that ends after the bound |
| S11 a chain | Given a chain that runs, when a stop cuts its step, then the next daemon reads the chain as stopped and starts the cut stage again, as today | at the base: a chain runs, the daemon closes, the next one starts, and `apps/desktop/src/daemon/daemon-chain-start.ts` resumes the cut stage (`resumeCut`); the cases of `apps/desktop/test/chain-stage-cut.test.ts` |
| S12 something else hangs | Given anything else the stop waits for that does not end, such as a file the daemon reads that never answers, when the bound comes, then the process is gone all the same | a case of the process whose read of a named pipe hangs, which `process.exit` alone does not end (`frame/grounding.md` F5) |
| S13 what stays at work | Given the end at the bound, then no git that `apps/desktop/src/daemon/bounded-git.ts` or `apps/desktop/src/daemon/worktree-snapshot.ts` started runs on, and no `gh` either | the cases of S1 and S2 read the processes |
| S14 a healthy act | Given acts whose git answers, when a stop comes, then the daemon ends as soon as they have ended, and no stop lasts longer than at the commit read | the cases that close a daemon, unchanged |
| S15 the log | Given a stop that ended reads or came to its bound, then the daemon's log says in one line what was still under way, by the names of git's commands and with no path, no title and no prompt | a case of the line |
| S16 Owlery opened during the stop | Given an idle exit or a signal whose stop still waits, when the person opens Owlery, then the start waits as today. A stop that only had reads to end leaves the folder within that wait, and the window opens. Where the stop takes its whole bound, the window can say that the background process does not answer and to quit Owlery and open it again, and that opens it | a case of `ensureDaemon` beside a stop whose git hangs |
| S17 builds of two ages | Given an app of an earlier build and a daemon of this one, then the app says after 5 s that the process did not stop where the stop takes longer, and the daemon ends within the bound all the same. The other way round is a row of *Cases left out* | read in the build: `stopDaemon` of an earlier build is not changed by this work |
| S18 a read that hangs with no stop | Given a git of item 4 that hangs while Owlery runs, or the reading of its hooks before it, or a file of that reading that never answers, then the wait is over at ten minutes at the latest, the person's act is refused with the sentence that names the command and the limit, and the next act in that worktree runs. At the commit read that act, and each after it in the worktree, waited until the daemon ended | a case for each start of git and each reading that item 4 leaves to this work, with a git that hangs, with a file of the hooks' reading that is a named pipe, and with a limit shortened by the daemon's option |
| S19 a settle's reads that hang | Given the plan of a settle, or the read of a release that closes, whose git hangs, and whose next gits hang too, then the panes and every other work item go on, a stop ends the daemon within the bound, and with no stop the read ends as S18 says | two cases of the built daemon. One stands in a repository whose `.git/shallow` is a named pipe, which real git waits on and the daemon does not read. In the other each git of the plan, one after another, takes longer than the stop gives it. At the commit read that daemon was gone 28.5 s after its stop began (`frame/grounding.md` F11) |
| S20 the settle's command | Given `pnpm run settle` in `apps/desktop` with each of its flags, then it prints and exits as at the commit read | the cases of `apps/desktop/test/settle.test.ts` |
| S21 a call that holds the thread after the stop began | Given a stop that has begun, when a call then holds the daemon's thread and does not return, then the process is gone within 14 seconds of the stop's beginning, the app reports no process that did not stop, and the next daemon takes the run folder | a case of a process that runs a stop and then opens a named pipe nobody writes to on its first thread; and one of the built daemon with a pipe in place of `daemon.json`, since no git of a settle holds the thread once phase 3 is built |
| S22 what that end leaves | Given the end of S21 and a list of H4 that came, then no process that the daemon had started itself runs on, a git, a `gh` and an agent's session among them, but a git that deletes | the case of S21 with a git, a program that leads a process group of its own with a child in it, and a git that deletes |
| S23 a git that deletes under a held thread | Given S21 while such a git runs, then the process ends 3 seconds after that git was last seen, and at the latest 10 minutes and 30 seconds after the stop began. The latest time holds too where the first thread runs | a case with a git that ends after the bound, and one with the 10 minutes shortened |
| S24 a healthy stop, and no stop at all | Given a stop whose acts end, then it ends as at the commit read, with the same exit code, and the second thread has done nothing. Given a daemon that nobody stops, then no second thread stands in it | the cases that close a daemon, unchanged; a case of the exit code with the thread standing; a case that reads that the thread starts at the stop alone |
| S25 the log of that end | Given the end of S21, then the daemon's log says in one line that a call held the daemon's thread, how many seconds after its beginning the stop was cut, and which programs were ended, by the names of the programs alone, with no argument, no path, no title and no prompt. Where the first thread still ran at the latest time, the line says instead that the removal or the making of a worktree was not over | the case of S21 reads the log |
| S26 a held daemon at a quit or a restart | Given a daemon whose thread is held already, when the person confirms "Quit Owlery Completely…" or "Restart Daemon…", then the window says within 8 seconds, and within 11 where it holds an edit of a file that is not saved, that Owlery's background process does not answer. It gives the process number, says that ending it cuts the sessions it runs, though an agent can go on where the Mac lists no programs, and whatever Owlery is in the middle of, and that such an edit is lost with it where the daemon did not take it, and offers that end. The app stays open, and nothing was ended by force. At the commit read the app quits, or loads the window again, with no word | a case of the built app whose daemon a named pipe holds, through the menu's entry; a case of the dialog's words |
| S27 the person ends it | Given S26, when the person takes the offer, then the process is gone, no process it had started itself runs on, where the list of H4 came, but a git that deletes, and the app quits, or the window loads again and the next daemon answers. The work items stand as after a crash of the daemon | the case of S26 goes on to the press, once for each of the two entries |
| S28 the person does not | Given S26, when the person cancels, then the app stays open and ends nothing. A press on the menu's entry made while a quit still waits for its answer gets that quit's answer. A daemon whose thread comes free afterwards ends by itself in the order of H1, since the signal waited for it, and the window then loads again and starts the next one | a case of the app's side with a daemon whose thread is held for longer than the app's wait and then comes free |
| S29 a daemon that is only busy | Given a daemon whose thread is held for less than 5 seconds after the signal, then the stop goes on as for any other and the window shows no offer. Given one that answers its hello only after the second the app waits for it, as on a slow Mac, then it is stopped too: at the commit read "Restart Daemon…" signalled nobody there, and the old daemon stood 30 s later | a case with a thread held for 2 seconds; a case with a daemon whose first answer comes 2 seconds late, for both entries |
| S30 it ends while the offer stands | Given S26, when the daemon ends before the press, then the press signals nobody and the quit or the restart goes on | a case of the app's side |
| S31 no daemon, or another's process | Given no daemon that holds the run folder, whatever `daemon.json` and `daemon.lock` name, then the app signals nobody and the quit or the restart goes on at once, as at the commit read | the cases of `apps/desktop/test/daemon-client.test.ts` "signals nobody where nothing answers at the file's address" and "signals nobody where the daemon at the file's address does not answer the file's token", and a case whose `daemon.lock` names a living process that holds no lock |
| S32 the system keeps the process | Given S27 where the process still stands 5 seconds after the press, then the window says that macOS still holds it, that this comes of a disk or a network folder that does not answer, and that disconnecting that volume or a restart of the Mac ends it. The app stays open. The process ends as soon as the system lets it go | a case of the app's side with a process that its caller reports as standing |
| S33 a start whose daemon does not answer | Given a daemon that holds the run folder and does not answer, an earlier one or the one this start brought up, when the wait of 10 seconds is over, then the window names the process, and says that a disk or a network folder that does not answer can hold it, that the person disconnects that volume, then quits Owlery and opens it again, and that "Quit Owlery Completely…" in the Owlery menu ends it. S26 and S27 hold for that daemon too, also where it has written no `daemon.json` yet or the file still names an earlier one. Where `daemon.lock` gives no process number, the window names a restart of the Mac in place of the menu's entry | the cases of `apps/desktop/test/daemon-client.test.ts` on a holder that does not answer, and one of a daemon held at its start, by a named pipe in the place of an archive's `manifest.json` (`frame/grounding.md` F12), which has set no handler yet and so ends at SIGTERM with no offer |

## User flow

The work changes what a person meets who quits Owlery completely, restarts the daemon or opens Owlery again while a git hangs: the background process ends within seconds and Owlery opens, where a person had to end a process by hand. The work owes `user-flow.md`.

Phase 4 changes the flow once more. A person who quits completely or restarts while the background process does not answer reads that it does not, with its process number, and chooses between ending it and leaving it (S26 to S28, S32). A person whose Owlery does not open reads the way out (S33). `user-flow.md` takes both. Phase 2 and phase 3 take out of it the exception for the list of what a settle would remove and for a release that closes, phase 3 as the later one.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The times of a stop**, each counted on the process's own timers. (a) Up to 3 seconds for the acts under way that write, and then the end of their writes, as at the commit read. (b) 2 seconds after (a), each git that `apps/desktop/src/daemon/bounded-git.ts` started and that still runs, but for a git that deletes, is ended as at its limit: SIGTERM to its group, and SIGKILL 2 seconds later. A git started after that moment has 2 seconds. The snapshots and the copying of a creation end at (b) too. (c) 10 seconds after the stop began, the process ends, whatever it still waits for: the git and the `gh` it can name are sent SIGKILL first, as they are right before a process whose stop ended by itself ends. (d) A git that deletes puts (c) off until it has ended, within its own limit, and for 2 seconds more, in which its act stores what became of it, and at the latest until H3's latest time, since a git can stand past its SIGKILL. A call that holds the process's thread puts each of these off until it returns, and H3 ends the process then. The app waits 15 seconds for the process to be gone. A change of one of these keeps (c) longer than (a) and (b) with their SIGKILL, and the app's wait longer than (c). `frame/grounding.md` F7 names what outside the repository bounds them. | Phases 2 and 3, `apps/desktop/src/main/daemon-client.ts`, the person through the rules of `docs/architecture.md` |
| H2 | **A git the daemon starts for an act is started through `apps/desktop/src/daemon/bounded-git.ts`**, which gives it a limit, ten minutes where its caller names none, and ends it at a stop by H1. What a caller is told of a git ended so is what it is told of one that failed: no output, no exit code, and as its error the sentence that names the command and the limit or the stop. | Phase 3, and #314's phases that start git |
| H3 | **The second thread of a stop.** It starts as the stop begins, before the stop's first step, and is told one thing, when the stop began. It asks nothing of the first thread after that. The first thread notes in memory both share, every 200 ms, that it runs. 11 seconds after the beginning, one second past H1's (c), and for as long after as that note is less than a second old, up to 10 minutes and 30 seconds after the stop began, the second thread leaves the process to the first, which ends it at its own limit or stands on purpose for a git that deletes and its act. Where the note is a second old, a call holds the first thread, and the second then ends what the process had started, as far as H4 lists it, writes the line of S25 to the process's own output, which is the log, and ends the process by SIGKILL. While H4 names a git that deletes, it waits until 3 seconds after that git was last seen, and at the latest until 10 minutes and 30 seconds after the stop began, whether the first thread runs or not, so that a git at its own limit has ended before the process has. Once it has begun the end, the first thread leaves the end to it, by a mark in memory both share, though ending the git that held the first thread lets that one run again. A process that ends sooner, by itself or at (c), ends the thread with it and keeps its exit code. Where the thread cannot start, the log says so and the stop goes on by H1 alone. No such thread stands before a stop. A change of these times keeps the end of H3 past (c) and, with H4's second, within the app's 15 seconds | Phases 3 and 4, the person through the rules of `docs/architecture.md` |
| H4 | **What a daemon's process had started, read and ended from outside its thread.** The list is what `/bin/ps` gives of the processes whose parent is the daemon's process, and the two looks of an end share 2 seconds. A `git worktree remove` or a `git worktree add` in it counts as a git that deletes and is left to end by itself. Each other one is sent SIGHUP and then SIGTERM, to its process group where it leads one and to it alone otherwise, and SIGKILL one second later, with whatever the daemon's process has started in that second. Where `/bin/ps` gives nothing within its time, or a list that holds a process whose parent is not the daemon's, nothing but the daemon's process is ended | H3, and phase 4 for H5 |
| H5 | **How the app ends a daemon that does not answer.** (a) Where a daemon answers its hello, the app stops it as H1 has it. (b) Otherwise the process is the one that holds the lock on `daemon.lock` of the run folder now and that the file names, read twice at least a second apart with the lock held both times and the same number. It counts only where it is a process of this user's that began no later than the file was written and whose command line ends in `/dist/daemon.js` or in `/builds/<64 hexadecimal digits>/daemon.js`, which each later build keeps; otherwise the app signals nobody and names a restart of the Mac. The app tries the lock to see whether it is held, and lets it go at once. Where nobody holds it, no daemon stands and the app signals nobody. What `daemon.json` names decides nothing here. (c) The app sends that process SIGTERM. The daemon heard it where, within 5 seconds, its process is gone or a `daemon.json` that named it before names it no longer, since the first step of a stop takes that file away, or its log holds the line of a stop. Then the app waits as H1 says, 15 seconds from the signal. (d) Where the daemon did not hear it, the app reports that to the window and sends nothing more by itself. (e) At the person's press the app reads (b) again. Where a stop of the same process has begun since the offer, it gets the 15 seconds of H1 and is not killed. Where the same process still holds the lock, it reads H4's list, sends the process SIGKILL, waits up to 5 seconds until it is gone, and ends the list by H4. Where another process or none holds the lock, it signals nobody and goes on. `frame/grounding.md` F7 names what bounds the times. | The person through the window and the rules of `docs/architecture.md`; a daemon of this build and of later ones, which keep the lock, their number in `daemon.lock`, and the removal of `daemon.json` as a stop's first step |

## What the daemon could do beyond the issue

None of these is in the work.

- **Say in the window that a git has not answered for some time in a worktree, and offer to end it.** A person whose push hangs sees nothing for ten minutes. It costs a field in the lists, a sentence, a button and their cases.
- **Say at the next start what the last stop cut.** It costs a record in the run folder and a row of the summary.
- **Say in the dialog of the stop what it still waits for**, such as a folder being deleted. It costs a message from the stopping daemon to the app, since the window's connection is gone by then.
- **Tell a repository's folder that does not answer from one that does, and stop asking it.** One folder on a network that is gone would then no longer hold up every other repository. It costs each call on a folder moved off the daemon's thread. The first row of *Cases left out* is its case.
- **Say in an open window that the background process does not answer**, once it has said nothing for some seconds, and offer S26's end there. Today the person finds out when they quit or restart. It costs a sign of life between the window and the daemon, and a sentence.
- **Say at the next start that the last daemon was ended by force, and which sessions that cut.** The log says it today. It costs a row of the summary.

## Rule changes

| Rule | Document |
|---|---|
| A stop of the daemon ends its process within ten seconds of its beginning, also where a git or another program hangs. Two things put that off: a git that removes a worktree or takes back one it was making, within its own limit, and a call that holds the daemon's thread, until it returns, as a git of a settle's plan or of a release's close (#2156), or a look at a folder the system does not answer for (#2173). The sentences that say a read with no limit outlives the stop until a person ends the process go. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A daemon that is not at work stays while a check runs" |
| A stop of the daemon leaves no git or `gh` it can name at work: its close gives the writes a few seconds, then ends the reads that still run, and each act then ends as one whose git failed. What still does not end is cut at the stop's bound, and the next daemon goes on from what stands, as after a crash. What the close does not wait for is killed right before the process ends by itself. A read of git that has no limit yet and hangs is left at work by the stop (#2156). | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A stop of the daemon leaves no git" |
| Every git the daemon starts for an act ends within a limit, a read that starts no program of the repository among them, and none holds the daemon's thread once the daemon listens. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "Every git the daemon starts that can run a hook" |
| The daemon's close ends a snapshot under way with its reads, since nothing keeps a turn past the daemon's end, and does not wait for the snapshot's 30 seconds. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A pane's turn is bounded by two snapshots" |
| "Quit Owlery Completely…" waits up to 15 seconds for the daemon's end, which is longer than a stop takes where git removes no worktree and no call holds the daemon's thread. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "One app runs on a user data folder", and *Agent adapters*, *에이전트 어댑터*, in the rule that opens "A headless run ends at its limit" |
| A stop that has begun ends the process also where a call then holds the daemon's thread: a second thread, which stands only while a stop runs, ends what the process had started and the process itself a second after the stop's limit. A git that removes or makes a worktree puts that off too. Phase 2 writes it in place of the words that such a call puts the end off until it returns, and leaves there that a daemon whose thread was held before it was asked to stop hears nothing until the call returns. Phase 3 takes the git of a settle's plan and of a release's close out of the examples of such a call. Phase 4 takes out the reference to #2173 and names the rule on the person's stop below. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A daemon that is not at work stays while a check runs" |
| Every read of git of an act ends at the stop and within its limit, a read of a work item's records from a commit and the measure of an archive's files among them. The sentence that names a read left at work by the stop goes, with its reference to #2156. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A stop of the daemon leaves no git" |
| Where the daemon does not answer, "Restart Daemon…" and "Quit Owlery Completely…" say so with its process number and offer to end it, and the app ends it by force only at that press. The app signals a process that did not answer only where that process holds the run folder's lock, and tells one that is held from one that is busy by whether it heard the signal within five seconds. What the ended daemon had started is ended with it where the system lists it within two seconds, but for a git that removes or makes a worktree, and the dialog says before the press that an agent can go on otherwise. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A person stops the daemon from the app's menu" |
| A holder of the run folder that does not answer is named to the person with what gets them out, the menu's entry that ends it and the disconnecting of a volume that does not answer, and the app signals it only as the rule on the person's stop says. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "One daemon holds a run folder" |
| The app's wait of 15 seconds is longer than a stop takes where git removes or makes no worktree, also where a call holds the daemon's thread after the stop began. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "One app runs on a user data folder" |

## Statements of a rewritten fact

### R1 how long the close waits, and what it leaves

*Scope* items 1 and 2, H1, and the first, the second and the fourth row of `## Rule changes` change it.

```
git grep -n -E 'leaves no git|waits for it within|waits that long|outlives its stop|does not end it\. A' -- docs apps/desktop/src apps/desktop/test
git grep -n -E '제한 시간 안에서 기다립니다|실행 폴더를 붙듭니다|데몬의 종료는 그만큼 기다린' -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "The stop then waits for each git under way, and some of git's reads have no limit" and `docs/architecture.ko.md` *전체 구성*, the same rule's sentence that ends with "#2156" | `rewritten` |
| `docs/architecture.md` *Overall layout* "The daemon's close leaves no git or `gh` it started at work" and `docs/architecture.ko.md` *전체 구성* "데몬은 종료할 때 자기가 띄운 git이나" | `rewritten` |
| `docs/architecture.md` *Overall layout* "and the daemon's close waits that long and then for each git it ended to exit" and `docs/architecture.ko.md` *전체 구성* "데몬의 종료는 그만큼 기다린 다음" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts` "since git may be deleting its files, and the close waits for it within", in the comment that opens "Closes the daemon" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts` "The reads of a Changes tab under way are waited for", "A person's word whose worktree git is still reading is waited for" and "A read of git under way, of the commits or of one branch" | `rewritten`, where they say that the wait lasts until git has ended by itself |
| `apps/desktop/src/daemon/daemon-diffs.ts` "The reads under way, which the daemon's close waits for", and the same sentence of `apps/desktop/src/daemon/daemon-ledger-export.ts`, `apps/desktop/src/daemon/daemon-line-comments.ts` and `apps/desktop/src/daemon/daemon-workflow-drafts.ts` | `stands`, since the close still waits for them until H1's (b) ends their git, and leaves none at work |
| `apps/desktop/src/daemon/file-reads.ts` "What reads begun together give" | `stands`, since it speaks of an answer to a client and not of the close |
| `apps/desktop/src/daemon/worktree-making.ts` "no hook of the repository, and the daemon's close does not end it" | `stands`: a git that deletes is H1's (d) |
| `apps/desktop/test/chain-start.test.ts` "reads the branch again once the chain rests", `apps/desktop/test/daemon-diffs.test.ts` "waits at its close for a read of a folder" and "waits at its close for a read of the Changes tab", and `apps/desktop/test/daemon-inbox-reads.test.ts` "waits at its close for the read of git under way" | `stands`: each git there ends within the time H1 gives it |

### R2 how long the app waits for the daemon's end

*Scope* item 3, H1 and the fifth row of `## Rule changes` change it.

```
git grep -n -E 'up to 5 seconds|waits 5 seconds|timeoutMs = 5000|5초 기다리고' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/main/daemon-client.ts` "export async function stopDaemon(runDir: string, timeoutMs = 5000)" | `rewritten` |
| `docs/architecture.md` *Overall layout* "It waits up to 5 seconds for the daemon's end and keeps the lock until then" and `docs/architecture.ko.md` *전체 구성* "앱은 데몬이 끝나기를 길게는 5초 기다리고" | `rewritten` |
| `docs/architecture.md` *Agent adapters* "The app waits 5 seconds for the daemon to be gone" and `docs/architecture.ko.md` *에이전트 어댑터* "앱은 데몬이 사라지기를 5초 기다리고" | `rewritten` |

### R3 which gits have a limit

*Scope* item 4, H2 and the third row of `## Rule changes` change it.

```
git grep -n -E 'that can run a hook, a filter|which can start a program of the person|훅, 필터, 파일 시스템 감시' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "Every git the daemon starts that can run a hook, a filter or a file system monitor" and `docs/architecture.ko.md` *전체 구성* "사람의 저장소에 있는 훅, 필터, 파일 시스템 감시 프로그램을" | `rewritten` |
| `apps/desktop/src/daemon/bounded-git.ts` "The start of a git under a limit, for the gits of the daemon's process which can start a program of the person's repository" | `rewritten` |

### R4 how a settle reads git

*Scope* item 5 and the third row of `## Rule changes` change it.

```
git grep -n -E 'settle\.ts#git|that it awaits|no longer than one of a few|earlierReleases\(|execFileSync\("git"|spawnSync\("git"' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/settle.ts` "Every record, memo and plan is read by one `git cat-file --batch` that it awaits", with its next line "many directories holds the daemon's thread no longer than one of a few" | `rewritten`: no read of it holds the thread |
| `apps/desktop/src/daemon/settle.ts`, the start by `execFileSync` and the two calls of `earlierReleases` | `rewritten` |
| `apps/desktop/src/daemon/earlier-releases.ts`, the start by `spawnSync` and `earlierReleases` | `rewritten` |
| `apps/desktop/src/daemon/git-past-settings.ts` "The starts of git that apply it are", which names `settle.ts#git` | `rewritten` |
| `apps/desktop/src/daemon/settle-removal.ts` "Every `routing.md` is read by one `git cat-file --batch` that it awaits" | `stands` |
| `apps/desktop/src/daemon/worktree-repository.ts`, the start by `execFileSync` | `stands`: it runs before the daemon listens, within 2 seconds for each folder |

### R5 a call that holds the daemon's thread puts off the end of a stop

*Scope* items 5, 7 and 9, H3, H5 and the sixth and the last row of `## Rule changes` change it. The search ran at `8be89fd8c`.

```
git grep -n -E "no call holds|whose thread a call holds|a call that holds (its|the daemon's thread)|스레드를 붙잡" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "Two things put that end off: a git that removes a worktree", with the sentence after it that names #2156 and #2173, and `docs/architecture.ko.md` *전체 구성* "이 끝을 늦추는 것은 두 가지입니다", with the sentences up to the one that ends with "그런 호출입니다" | `rewritten`: by phase 2, by phase 3 for the reference to #2156, and by phase 4 for the one to #2173 |
| `docs/architecture.md` *Overall layout* "It waits up to 15 seconds for the daemon's end, which is longer than a stop takes" and `docs/architecture.ko.md` *전체 구성* "git이 워크트리를 지우는 중이거나 어떤 호출이" | `rewritten` by phase 2 |
| `apps/desktop/src/daemon/stop-limit.ts` "Each time is counted by the process's own timers" | `rewritten` by phase 2 |
| `apps/desktop/src/daemon/stop-limit.ts` "How long, in milliseconds, after it began a stop ends the process at the latest" | `rewritten` by phase 2 |
| `apps/desktop/src/main/daemon-client.ts` "How long, in milliseconds, the app waits for a daemon it stopped to be gone", its last sentence | `rewritten` by phase 2 |
| `docs/testing.ko.md` "테스트 파일과 도우미의 기다림은 모두" | `stands`: it speaks of a case's own thread |

### R6 which daemon the app signals, and what it does with one that does not answer

*Scope* item 9, H5 and the eighth and the ninth row of `## Rule changes` change it. The search ran at `8be89fd8c`.

```
git grep -n -E "nothing signals|Nothing signals|only after a daemon answered|which it does not signal|signals nothing|signals nobody|신호는 보내지 않습니다|응답한 뒤에만 보냅니다" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "It sends a signal to the process that `daemon.json` in its run folder names, and only after a daemon answered" and `docs/architecture.ko.md` *전체 구성* "앱은 실행 폴더의 `daemon.json`이 가리키는 프로세스에 신호를 보내며" | `rewritten` |
| `docs/architecture.md` *Overall layout* "A holder that does not answer within the app's wait is named to the person" and `docs/architecture.ko.md` *전체 구성* "폴더를 붙든 데몬이 앱이 기다리는 동안 응답하지 않으면", with "신호는 보내지 않습니다" | `rewritten` |
| `apps/desktop/src/daemon/run-folder-hold.ts` "Nothing signals a process by it", in the comment that opens "The process id the hold's file gives" | `rewritten`: H5's (b) says when the app does, and how it meets the moment before a holder wrote its number |
| `apps/desktop/src/main/daemon-client.ts` "Where no file stands or nothing answers, it signals nothing and is done" | `rewritten` |
| `apps/desktop/src/main/daemon-client.ts` "with the holder named where another process held the folder, which it does not signal" | `stands`: a start signals nobody |
| `apps/desktop/src/main/daemon-client.ts` "sentence the window shows as it is. It signals nothing else then" | `stands`: it speaks of a daemon that answered and heard the signal |
| `apps/desktop/test/daemon-client.test.ts` "signals nobody where nothing answers at the file's address", "signals nobody where the daemon at the file's address does not answer the file's token" and "fails with the process's id where the daemon outlives the wait, and signals nothing else" | `stands`: no process holds the run folder's lock in the first two (S31), and the third is a daemon that answered |
| The other cases the search prints, in `apps/desktop/test/chain-command-run-end.test.ts`, `apps/desktop/test/chain-handover-cut.test.ts`, `apps/desktop/test/claude-adapter.test.ts`, `apps/desktop/test/gate.test.ts`, `apps/desktop/test/leftover-ends.test.ts`, `apps/desktop/test/notice-program.test.ts` and `apps/desktop/test/role-session.test.ts` | `stands`: each speaks of another process than the daemon |

### R7 what a person reads of a daemon that does not answer a start

*Scope* item 9, S33 and the ninth row of `## Rule changes` change it. The search ran at `8be89fd8c`.

```
git grep -n -E 'Force Quit|does not answer within the app|앱이 기다리는 동안 응답하지|that lives and did not answer|the daemon did not start; see' -- docs README.md README.ko.md apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/main/daemon-client.ts` "What the window shows where a daemon holds the run folder and did not answer within the app's wait", and the sentence under it that names "Force Quit" | `rewritten` |
| `apps/desktop/src/main/daemon-client.ts` "the daemon did not start; see", for a daemon of the app's own that lives and holds the folder | `rewritten`; it stays for one that wrote no number and holds nothing |
| `apps/desktop/test/daemon-client.test.ts`, the sentence with "Force Quit" and the two with "the daemon did not start; see" | `rewritten`, where the daemon of the case holds the folder |
| `apps/desktop/test/daemon-files.test.ts` "keeps the copy where the start failed with a process that lives and did not answer in time" | `stands` |
| The rule on the run folder's holder in `docs/architecture.md` and `docs/architecture.ko.md` | `rewritten`, the second row of R6 |

### R8 what the window is told of an end of the daemon that did not come

*Scope* item 9 and H5 change it. The search ran at `8be89fd8c`.

```
git grep -n -E "why the daemon was not ended|or why it did not, as a sentence" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/ipc.ts` "Asks the main process to end the daemon and every session it holds", its last sentence | `rewritten` |
| `apps/desktop/src/main/daemon-control.ts` "Ends the daemon, for `"restart"` or for `"quit"`, and answers null, or why it did not" | `rewritten` |
| `apps/desktop/src/main/main.ts` "The window asks after the person confirmed it in the dialog" | `rewritten` |

### R9 which reads of git the stop leaves at work

*Scope* item 4 and the seventh row of `## Rule changes` change it. The search ran at `8be89fd8c`.

```
git grep -n -E "few reads of git still have|이름도 모르는 읽기|ask git with no limit" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "A few reads of git still have no limit and no name there" and `docs/architecture.ko.md` *전체 구성* "보관할 때 스테이징한 파일을 읽는 git처럼" | `rewritten`. #314's branch holds the same sentence with another example, the git that reads a work item's records from a commit, and phase 2 takes the sentence as it stands after that merge |
| `apps/desktop/src/daemon/renamed-routing.ts` "A plan and a rename ask git with no limit of their own" | `rewritten` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The limit of the close that #2049 wrote down as not repaired: the sentences that a hung read keeps the process and its run folder until a person ends it, with their reference to #2156 | `docs/architecture.md`, *Overall layout*, and `docs/architecture.ko.md`, *전체 구성* | H1 takes the limit away. The first row of `## Rule changes` says what holds in its place |
| The two starts of git that hold the daemon's thread | `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/daemon/earlier-releases.ts`, their starts by `execFileSync` and `spawnSync` | `apps/desktop/src/daemon/bounded-git.ts` starts their git (H2). The cases of `apps/desktop/test/settle.test.ts` and `apps/desktop/test/settle-removal.test.ts` hold what the reads give |
| The words that a call which holds the daemon's thread puts off the end of a stop until it returns, with their references to #2156 and #2173 | `docs/architecture.md`, *Overall layout*, and `docs/architecture.ko.md`, *전체 구성*, in the two rules R5 names | H3 and H5 take the limit away. The sixth and the eighth row of `## Rule changes` say what holds in its place |
| The way out that names "Force Quit" in Activity Monitor | `apps/desktop/src/main/daemon-client.ts#silentSays`, its words on Activity Monitor | The menu's entry ends the process (S33, H5) |

Framed 2026-12-30 by framer, before the build.
