# Phase 4: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## What this phase found

The frame holds. `apps/desktop/src/main/held-daemon.ts` is the new module: whom the app signals, how it knows that a daemon heard, and the end by force. `apps/desktop/src/daemon/held-stop.ts` and `apps/desktop/src/daemon/daemon-children.ts` are called and not changed.

**Decisions.** Each is judged against H5 and S26 to S33 of `frame/design.md`, and fills what H5 leaves open.

- *An id the system gave to another process.* H5(b) names two looks a second apart. A daemon can hold the lock over a file that names an earlier one for as long as its first write does not succeed. So the process a file names counts as the holder only where it is the person's and began no later than the file was written (`couldHaveWritten`, by `ps`). Where that cannot be told, nobody is signalled, nothing is offered, and the sentence names a restart of the Mac.
- *A look that disturbs no other look.* The look asks for a shared lock, so two apps that look at one moment do not take each other for a daemon. It lets the lock go at once.
- *The look right before a signal.* `ps` and the list of the daemon's programs each take time. The app looks at the lock once more with no turn of the event loop between that look and the signal, before the SIGTERM as before the SIGKILL.
- *What counts as heard.* H5(c) names the process that is gone and the `daemon.json` that is gone. A daemon that was stopping before the app asked, as over a git that deletes a worktree, has removed that file already. So the line of its stop in `daemon.log`, written since it took the folder, counts too, and such a daemon is waited for and not offered.
- *A stop that began between the offer and the press.* The daemon is given the 15 seconds of a stop and is not killed. The log is read after the list of its programs and right before the signal.
- *A press where another daemon holds the folder, or none does.* It signals nobody and is done: a restart attaches to that daemon, and a quit leaves it running (S30).
- *What the daemon had started* is ended also where the process itself still stands (S32). A git that removes or makes a worktree is left.
- *The start of an app* names its own held daemon too, and not only one that held the folder before (S33).
- *The dialog* gets a second paragraph for what the end loses, the keyboard goes back to "Cancel", and the second press hands no edit over again, since the daemon was sent each at the first.

**S29 with a late first answer.** At the commit read, `stopDaemon` returned without a word where the hello was not answered within a second. The app now asks the process that holds the lock, so "Restart Daemon…" and "Quit Owlery Completely…" both stop a daemon whose hello comes two seconds late, and offer nothing.

**What the frame says otherwise than the build.** H5(b) holds no check of the process's user and start, H5(c) no line of the log, and H5(e) no stop that began by the press. The pipe of `frame/grounding.md` F12 at an archive's `manifest.json` holds a daemon that has set no handler yet: it dies at the SIGTERM, so the app quits with no offer. The case of S33 shows that end, and the case of S26 holds a daemon that serves, by a pipe its own preload opens.

**Limits this phase leaves.**

- A daemon that answers the hello and is held right after it, before it hears the SIGTERM, is not offered at that press. The app says after 15 seconds that it did not stop, and the next press offers its end.
- A daemon of an earlier build that began its stop and hangs in it wrote the line of the stop, so it is never offered, and the app says that it did not stop.
- Where `ps` gives nothing within two seconds, the process counts as unknown and is not offered.
- The system keeps a process whose call into a disk does not return, also after a SIGKILL (S32). No case holds a process so. A case holds the sentence, with a process nothing was sent to.
- One folder that does not answer still holds the daemon's whole thread, and a daemon that starts looks at the same folder again.

**The runs.**

The files of the phase and those that read its paths, in three runs. The third stands at `4a382908b` and holds the last look before the SIGKILL and the policy as they stand. The two before it ran without that look's change, which the slow run below holds too, with the built app.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the files of the first run>
 Test Files  8 passed (8)
      Tests  139 passed (139)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the files of the second run>
 Test Files  31 passed (31)
      Tests  376 passed (376)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/tests-reading.test.ts test/shot-links-texts.test.ts test/screenshot-command.test.ts test/held-daemon-guards.test.ts test/held-daemon.test.ts
 Test Files  7 passed (7)
      Tests  84 passed (84)
```

The first run, under `apps/desktop/test/`: `held-daemon-guards`, `held-daemon`, `daemon-client`, `daemon-control`, `run-folder-hold`, `stop-record`, `view-removal`, `held-daemon-app`. The second: `citations`, `file-sizes`, `file-sizes-notice`, `daemon-client-reads`, `daemon-files`, `daemon-files-starts`, `navigation`, `page-documents`, `screenshot-command`, `screenshots-drawn-paths`, `screenshots-folder`, `stop-limit`, `stop-reads`, `held-stop`, `update`, `themes`, `tests-reading`, `run-app`, `suite-ends`, `repository-gate`, `dialog-foot`, `daemon-restart`, `daemon-stop-hangs`, `run-folder-hold-app`, `single-instance-app`, `dialog-headless-hold`, `unsaved-edit-kept`, `update-app`, `archive-earlier-daemon`, `daemon-files-app`, `built-app-stop`. Each has `.test.ts` after it.

On the real path, the built app and its daemon in `apps/desktop/test/held-daemon-app.test.ts`: the offer came about six seconds after the press at each menu entry, "Cancel" ended nothing, the press at "End It and Restart" ended the daemon with its pane and the window attached to the next one, and the press at "End It and Quit" ended daemon and app (S26, S27, S28). No volume was mounted in this phase.

**The changed files with every program they start slowed** (`OWLERY_TEST_SLOW=1`):

```
cd apps/desktop && OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-daemon-guards.test.ts test/held-daemon.test.ts test/daemon-client.test.ts test/run-folder-hold.test.ts test/held-daemon-app.test.ts
      Tests  72 passed (72)
```

**The screenshots.** `pnpm --filter @owlery/desktop run screenshots`, 228 files, `Tests  3 passed (3)`. The dialog's two are in `screenshots/`. Both paragraphs, the sessions and both buttons stand whole in each appearance.

**Seen red.** No case ran with a guard taken out against a process that a signal could reach. Each break stood in a copy of the sources, read by a file that holds the one case. In the cases of `held-daemon-guards.test.ts` a list takes the place of `process.kill`, so a break shows as an entry of that list, and `agentic mutate` ran on none of these units.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <24 files, one case each>
      Tests  34 failed (34)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the case of the last look, over a copy that reads the log before the list>
      Tests  1 failed (1)
```

- The guards, each taken out alone: the lock not asked for, at a file left behind and at a copied run folder; the start of the process not read; its user not read; a change between the two looks passed over; the two looks with no second between them; an ended daemon at the press; another process at the press; no look right before the SIGKILL; an unknown id at the press; a stop that began since the offer, and one that began while the programs were listed; no sentence where the process stands
- The behaviour: `stopDaemon` returning without a word as at the commit read, for the held daemon and for the late answer at both entries; the log's line not read; the `daemon.json` not read; one second to hear in place of five; the daemon's programs left; the start's sentence of the commit read; an exclusive lock for the look; the answer `held` left out; its value taken unread; an earlier process's line of a stop taken

The two cases of the built app, in a clone whose `apps/desktop/src/main`, `preload`, `renderer` and `shared` stood at `7e27dc2f0`. In the first the window loaded again and said nothing of the daemon, which nothing had stopped. In the second the status line never named it.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-daemon-app.test.ts
      Tests  2 failed (2)
```

Not seen red by a break of their own: the three plain cases of `lookAtHold`, the case of S28 in `held-daemon.test.ts`, which the return without a word at the commit read contradicts, the case of S32 in `daemon-control.test.ts`, and the words of `daemonSilent` in `view-removal.test.ts`, a function the commit read does not hold.

**The search for the changed facts**: that nobody answering means nothing to stop, that a stop reads `daemon.json` alone, that the way out is "Force Quit", and that #2173 is open.

```
git grep -n -F -e '#2173' -e 'Force Quit' -e 'Activity Monitor' -- docs apps/desktop/src apps/desktop/test README.md README.ko.md
git grep -n -F -e stopDaemon -e holderOf -e 'does not answer' -e 'did not stop' -e '15 seconds' -- docs apps/desktop/src apps/desktop/test README.md
git grep -n -E 'until (that|the) call returns|no daemon answers|never answers' -- docs/architecture.md apps/desktop/src
```

Left standing:

- `apps/desktop/test/editor-measurement.ts`, `launch.ts` and `memory.ts`, "Activity Monitor": how it counts a megabyte.
- `docs/architecture.md`, "It waits up to 15 seconds for the daemon's end": the wait of a daemon that heard, as before.
- `apps/desktop/src/renderer/view/unsaved-edits.ts`, "so the end goes on where the daemon does not answer": the hand-over's own limit, after which the end is asked.
- `apps/desktop/src/daemon/held-stop.ts`, `stop-limit.ts`, `bounded-git.ts` and `read-bound.ts`: a folder that does not answer the daemon.
- `apps/desktop/src/main/daemon-client.ts` and `daemon-client.test.ts`, a daemon that lives and does not answer without the lock: the sentence with the log's path stays for it.

Cases that drive another program:

- `apps/desktop/test/held-daemon.test.ts` "offers its end after five seconds": the ask at line 44 stands on the stand-in's hold of the folder, shown reached by the wait in `held-daemon-process.ts` at line 57, and its thread stays held until the end; the end at line 51 stands on the offer, awaited at 44; the reads at 53 and 54 stand on the daemon's end, shown reached by the wait at 52
- `apps/desktop/test/held-daemon.test.ts` "lets it stop by itself": the release at line 62 stands on the offer, awaited at 60, and on the stand-in at its pipe, shown reached by the wait in `freed`; the reads at 65 and the start at 67 stand on the daemon's end, shown reached by the wait at 63
- `apps/desktop/test/held-daemon.test.ts` "stops one whose thread comes free three seconds after": the release at line 76 stands on the stand-in at its pipe, shown reached by the wait in `freed`; the read at 79 stands on the daemon's end, shown reached by the wait at 78
- `apps/desktop/test/held-daemon.test.ts` "stops at a %s one that answers its hello two seconds late": the read at line 91 stands on the daemon's end, shown reached by the wait at 90
- `apps/desktop/test/held-daemon.test.ts` "offers no end of one that is stopping already": the ask at line 100 stands on the stop the daemon began, shown reached by the wait at 98
- `apps/desktop/test/held-daemon.test.ts` "offers no end of one that heard the ask": the reads at 110 to 112 stand on the refusal, awaited at 109
- `apps/desktop/test/held-daemon-guards.test.ts`, each case with a stand-in: the act stands on that stand-in's hold, shown reached by the wait in `held-daemon-process.ts` at line 57, and, where one ends and another takes the folder, on the first one's end, awaited at lines 74, 94, 102 and 114
- `apps/desktop/test/held-daemon-app.test.ts` "is named at": the press of an entry at lines 85 and 107 stands on the daemon at its pipe, shown reached by the wait at line 55; the reads at 86 and 108 stand on the dialog's words, shown reached by the wait at 65; the reads at 92 stand on the closed dialog, shown reached by the wait at 89, and on the span at 91; the press at 96 stands on the dialog's offer, awaited at 94; the read at 103 stands on the window attached, shown reached by the wait at 102
- `apps/desktop/test/held-daemon-app.test.ts` "is named by the window of an app": the read at line 135 stands on the status line, shown reached by the wait at 133, and on the holder's id, by the wait at 134; the press at 140 stands on the open dialog, shown reached by the wait at 138
- `apps/desktop/test/daemon-client.test.ts` "rejects at the end of the wait" and "names its own daemon": the start at lines 239 and 249 stands on the holder's lock, awaited at 237 and 248; the reads stand on the rejection, awaited there
- `apps/desktop/test/run-folder-hold.test.ts` "gives the id a holder wrote" and "gives no id": the looks at lines 165 and 172 stand on the holder's lock, awaited at 163 and 171
- `apps/desktop/test/screenshots-daemon.ts`: its shot stands on the dialog's words, shown reached by the wait at line 24
- none in `apps/desktop/test/daemon-control.test.ts`, `stop-record.test.ts`, `view-removal.test.ts`, `screenshot-command.test.ts`, `screenshots.test.ts`, `screenshots.ts` and `screenshots-views.ts`: they call functions with stand-ins, or list the views
