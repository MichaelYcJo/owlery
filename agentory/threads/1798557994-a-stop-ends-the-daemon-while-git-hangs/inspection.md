# Inspection: 1798557994-a-stop-ends-the-daemon-while-git-hangs

The tables hold the audit of the last part, phase 4, at the target of the newest block, and judge both issues, which its pull request closes. The first part merged as #2176, and the blocks of the parts before stand first. `<clone>` is a clone of `c6b8cc9e4` in this inspection's scratch folder, and `<run>` is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in its `apps/desktop`. What came after that commit changes words alone in `apps/desktop/src` and `apps/desktop/test`, and was read. `<breaks>` is one run of 14 files there: 13 copies of `apps/desktop/src` with one break each, each read by a copy of the test file that holds the named case alone, and the seven cases of `held-daemon-guards.test.ts` over the sources as they stand. It gave 20 failed, all over a break, and those seven passed. In every case of `held-daemon-guards.test.ts` a list stands in the place of `process.kill`, so no signal of a broken guard reached a process.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Without this work the window names no daemon that does not answer | `trail/phases/phase-4.md`, "Seen red" | in a clone whose `main`, `preload`, `renderer` and `shared` of `apps/desktop/src` stand at `e0c95e242`, `<run> test/held-daemon-app.test.ts` | holds: 3 failed. After "Restart Daemon…" the window loaded again and said nothing, and a daemon held at its start was never named. The third case fails because it calls a function the base does not hold |
| Nobody is signalled where nobody holds the lock | the same passage | `<breaks>`, `apps/desktop/src/daemon/run-folder-hold.ts#lookAtHold`, a lock that was got counted as held | holds: "nobody holds the lock on a file an ended daemon left" red |
| A process that got an ended daemon's id is not signalled | the same passage | `<breaks>`, `apps/desktop/src/main/held-daemon.ts#couldHaveWritten`, the start out | holds: "began after the file was written" red, the app named that other process as the daemon |
| A program of the person's that is no daemon is not signalled | `apps/desktop/src/main/held-daemon.ts#runsDaemon` | `<breaks>`, the command line out | holds: "a program of the person's that is no daemon" red |
| A daemon that took the folder between the two looks is not signalled | `trail/phases/phase-4.md`, "Seen red" | `<breaks>`, `heldBy`, the comparison of the looks out | holds: "names neither of two daemons" red |
| The press ends the process the person read of and no other | the same passage | `<breaks>`, `endHeldDaemon`, the comparison of the id out | holds: "another daemon holds the folder by then" red, the list held a SIGKILL to that daemon |
| The hold is looked at once more right before a signal | the same passage | `<breaks>`, `signals`, that look out | holds: "takes the folder while it lists what the first had started" red, the list held four signals |
| A daemon that began its stop since the offer is given the time of a stop | the same passage | `<breaks>`, `endHeldDaemon`, the look at the log out | holds: "began its stop since the offer" red |
| Another app's look is taken for no daemon | the same passage | `<breaks>`, `lookAtHold` with the exclusive lock | holds: "takes another app's look at the same moment for no holder" red |
| A line of a stop from before counts for none | the same passage | `<breaks>`, `apps/desktop/src/daemon/stop-record.ts#stoppedSince`, the time out | holds: "finds a stop's line of a process" red |
| Each press gets an answer the window can show, and what is no process ends nothing | `apps/desktop/src/main/daemon-control.ts` | `<breaks>`, four breaks: the answer `held` out, a second press given "Owlery is quitting.", a restart that clears a quit's mark, the check of the value out | holds: the cases of `daemon-control.test.ts` on each red |
| What came of a press stands in the status line where its dialog was closed or opened again | `trail/rounds/round-8.md`, finding 1, and round 9's confirmation | in a clone of `688db63e0` with `opening !== openings` out of `apps/desktop/src/renderer/removal.ts#endDaemon`, `<run> test/held-daemon-app.test.ts -t "stands in the status line where"` | holds: red, the status line never held the answer to the first press |
| Where the Mac lists no programs, an end by force leaves what the daemon had started running | `changelog.md`, "Owlery says when its background process does not answer" | a probe in `<clone>`: `endHeldDaemon` on a stand-in daemon with a program under it, once with its list read and once with a list that gives nothing | holds for a stand-in: the program was gone with the list, and ran on without it, with no word of that in the answer. No real agent was run, which #2227 asks for |

At `c6b8cc9e4` the dialog and both editions of `docs/architecture.md` said without a condition that everything ends, which that last row contradicts. The words now name the state, and were read against the code at the target.

The rows of *Removes* in `frame/design.md` that are phase 4's are gone: `docs/architecture.md`, `docs/design.md`, their twins and `apps/desktop/src` name neither #2156 nor #2173, nor the way out by Activity Monitor.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2156: a stop the person asks for ends the daemon within a bound, also while a git read of an act hangs, and the next daemon opens on the run folder | `apps/desktop/src/daemon/main.ts` `stop` and `held-stop.ts`, which the parts before brought; `apps/desktop/src/main/daemon-client.ts#stopDaemon` | closed: within ten seconds, and fourteen where a call holds the thread once the stop began. A daemon held before it heard the stop is named after about six seconds and ended at the person's press. A git that removes or makes a worktree puts the end off, to ten and a half minutes at the latest, as `changelog.md` says |
| #2156: a case holds it with a git that hangs | `apps/desktop/test/daemon-stop-hangs.test.ts` | closed: the real git on a named pipe |
| #2173: "Quit Owlery Completely…" and "Restart Daemon…" say so where the background process does not answer, name it, and offer what ends it | `apps/desktop/src/main/held-daemon.ts#askHolder`, `apps/desktop/src/renderer/view/removal.ts` `daemonSilent` and `silentBehindDialog`, `apps/desktop/src/renderer/removal.ts#endDaemon` | closed: the dialog names the process and offers "End It and Restart" or "End It and Quit", and the status line names it where the dialog was closed. Where the process cannot be told, the dialog says that and offers nothing |
| #2173: whether a folder whose calls the system does not answer holds the daemon is run once and written down, and the person has a way to end the daemon from the window | `frame/grounding.md` F12; `apps/desktop/src/main/held-daemon.ts#endHeldDaemon` | closed: F12 writes down the run on a network folder that stopped answering, which held the daemon, and SIGKILL ended it. The dialog's button is the way. No disk and no SMB folder was tried, as F12 says |
| #2173: a case holds the first with a daemon whose thread is held | `apps/desktop/test/held-daemon-app.test.ts` | closed: the built app with its daemon held on a named pipe, at both entries, red at the base |

Each sentence of `changelog.md`, each sentence the diff adds to `docs`, and the words in the four pictures of `screenshots/` were read against the code and hold.

## Notes

No note.

```aicd
target: f6560c58073153032dfa801dc9b74e21a146a4b2 against e55956324e6f41f95d992bf748c3430af18df681
confirms: round-1#1
confirms: round-1#2
confirms: round-1#3
confirms: round-1#4
confirms: round-1#5
confirms: round-1#6
Verdict: withheld reason: ground (b), sentences of the diff that HEAD contradicts, written by the build. (1) `docs/architecture.md:104` says that the app's 15 seconds are "longer than a stop takes where git removes no worktree", and `docs/architecture.ko.md:104` that the daemon ends before them "git이 워크트리를 지우는 중이 아니면"; a stop during a person's settle whose plan's git hangs (`apps/desktop/src/daemon/settle.ts:111`) removes no worktree and outlasted the 15 seconds in the probe, as line 34 of both editions says of a call that holds the daemon's thread, so both sentences owe that second exception. (2) `docs/architecture.md:65` and `docs/architecture.ko.md:65` say that the close leaves no git at work and ends the ones that hang, and that a close that is not cut waits until each process has exited; `apps/desktop/src/daemon/daemon.ts#Daemon.close` waits for no plan of a settle (`apps/desktop/src/daemon/daemon-settle.ts#planSettle`), and `apps/desktop/src/daemon/stop-limit.ts#stopWithin` ends the process without a look at what `under-way.ts` still lists, so the probe's hung git of a plan outlived the daemon: either the stop ends what is still listed before it exits, or the sentences and the header of `apps/desktop/src/daemon/under-way.ts` name what is left
```

```aicd
target: f5fda648f39aa244ea8730e81f25c61ecf55c0e9 against e55956324e6f41f95d992bf748c3430af18df681
Verdict: cleared
```

```aicd
target: cb2623d0ba81fe6bd6166938908e67cd7ee33333 against 84d114c2545f59a05372ccb032cdfea2dcbbbaf7
Verdict: cleared
```

```aicd
target: 29635fea85ed809949e0250c2c6e8c2bbc04c121 against e0c95e242ae3bc24932a7d30de31dbde64d87f73
Verdict: cleared
```
