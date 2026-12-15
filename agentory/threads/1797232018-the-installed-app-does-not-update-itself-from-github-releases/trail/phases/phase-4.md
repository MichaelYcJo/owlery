# Phase 4: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

## What this phase found

In this record `<root>` is the repository's top, and `<scratch>` the crafter's scratch folder of this phase outside the repository. Commands without a folder ran in `<root>/apps/desktop`.

**The frame holds for this phase, as its correction rows correct it.** `frame/plan.md` *Judgments of the run* holds three correction rows. The row on S9 and *Scope* item 10 has the refusal hold for a daemon that a build from before #1275 started, and the build reads such a daemon as one whose `daemon.json` names no `script`, or names one inside the running app's bundle (`startedInside` of `src/main/daemon-files.ts`). The row on `electron-updater` 6.8.11 has `quitAndInstall` called from the state `downloaded` alone, and `restart` of `src/main/update.ts` hands the release over from that state and no other. *Scope* items 9, 10 and 11 were built as stated, and what items 4, 5 and 7 hold of the install: the course in `src/main/update.ts`, the source in `src/main/update-source.ts`, and the window's part in `src/renderer/update.ts` with its words in `src/renderer/view/update.ts`. Judged against `frame/design.md` *Scope*, S8, S9 and S12, and `frame/plan.md` *Phases* and *Judgments of the run*.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- **The row "How the app tells that the running daemon's script stands inside the app's folder".** The main process reads the run folder's `daemon.json` and asks the daemon it names for its `ready`, waiting up to 10 seconds, since a daemon holds that answer while it reads git again and one that no longer runs refuses the connection at once. Where no daemon answers, the restart goes on. Otherwise the daemon is inside the app's folder where `startedInside` says so: its `script` is absent, or `path.relative` from the running app's bundle, three folders above `process.execPath`, to the script is neither empty nor `..` nor a path that starts with `../`. It runs nothing where `runsNothing` of `src/main/daemon-client.ts` says so, the reading the window's load already makes. Who reads it: the round's proofer, and the owner's run of Q1. Grounds: the row says no other person, program or later phase reads how it is told, and S9 holds the result.
- **The row "Each failure the library reports that S4, S6, S7, S12 and S17 do not name".** `failedInstall` of `src/main/update-source.ts` names a hand-over that failed. A message that holds "read-only volume", as Electron's updater words an app run from a disk image, gives S12's sentence: Owlery runs from a place macOS does not let it be replaced in, such as its mounted `.dmg`, and the person moves it into Applications. Any other failure gives the first line of its message, as a look's does. The words of Electron's updater were read from its framework: `strings` on `node_modules/electron/dist/Electron.app/Contents/Frameworks/Squirrel.framework/Squirrel` printed "Cannot update while running on a read-only volume" (executed). The probe below reached both arms. Grounds: the row, and S12.
- **The row "Each further place of the tree, outside the policy root, that says the app does not update itself or how a person installs a newer version".** The census was `git grep -n -i -E "does not update itself|update itself|스스로 업데이트|replace the app|앱을 바꾸|newer \.dmg|새 \`\.dmg\`" -- ':!agentory/threads'`, run at `ba7112654`. It listed 40 lines. `README.md` *Install* and `README.ko.md` *설치* were the two places that said the app does not update itself, and the build rewrote both. Each other line names a build that cannot update itself, which stays true: the comments and words of `src/main/update.ts`, `src/main/update-source.ts`, `src/main/main.ts`, `src/shared/ipc.ts`, `src/shared/releases.ts`, `src/package/package.ts`, `build.mjs` and `src/renderer/view/update.ts`, their cases, `docs/design.md` and `docs/design.ko.md`, and `docs/architecture.md` *What a session survives*, whose sentence on an update a `## Rule changes` operation rewrites at the settle. The census is a sample of wordings, since the class is every sentence that states the fact in any words. Who reads it: the round's proofer.
- **The row "The shape of the update's state that the main process sends the window, and the names of its channels".** Phase 4 adds to what phases 2 and 3 took. `UpdateState` gains `installing`, with the version, held from the person's second word until the app quits or the hand-over fails. `UpdateAnswer` gains `installing`, which the person's ask answers without a look. The channel `restartUpdate` carries the second word, and `UpdateRestart` is its answer where the app keeps running: `daemonAtWork` with the version, or `installFailed` with the version and why. It answers null where the course holds no release whose check passed. Where the hand-over holds, the app quits before it answers.

**Gaps of the frame, filled.**

- **The window would have cancelled the restart.** Electron's `autoUpdater.quitAndInstall()` closes every window before it emits the app's `before-quit` (read: the comments of `before-quit` and `before-quit-for-update` in `node_modules/electron/electron.d.ts`). On macOS a close of Owlery's window hides it and prevents the close unless the app is quitting (`closeHides` of `src/main/background.ts`), and a quit for an update that finds a window it cannot close does not quit. The frame names the restart as a plain quit (*Scope* item 9) and names no such step. The build sets `quitting` at Electron's `before-quit-for-update`, in a build that can update itself, so the window closes at the restart. Who reads it: the round's proofer, and the owner's run of Q1, which is the first run that reaches it.
- **The form of the restart in the update's dialog.** *Scope* item 7 says a form the window would add is a gap of this frame, and S8 asks for a dialog that names the sessions the daemon holds and says they keep running. What the build took:
  - Where the dialog says the version is downloaded and checked, its foot holds "Restart" as the main button after "Done", in the place "Download" takes. Under its sentence, the dialog names the sessions that run and those that wait for the machine, under the headings "Running sessions that keep running" and "Sessions waiting for the machine that keep waiting". Each line reads as the dialog of "Restart Daemon…" reads it (`runningSessions` of `src/renderer/view/removal.ts`), from the lists the window holds when the dialog is drawn. The drawing is `drawSections` of `src/renderer/dialog-lists.ts`, which `drawSessions` now calls with that dialog's own headings.
  - From the press, the dialog and the status line say the restart as the main process tells it, "Restarting into Owlery 0.9.0" and "Owlery restarts into 0.9.0.". An answer of the main process replaces that only where no later opening of the dialog followed, and stands after it.
  - The sentence of the state `downloaded` that phase 3 wrote, "Nothing is installed at a quit.", is now the restart's offer and says that a quit without Restart installs nothing.

  `docs/design.md` principle 8 has the pull request that draws a form write its row in both editions, so the build rewrote the row "The notice of a newer release, and the update's dialog" in `docs/design.md` and `docs/design.ko.md`, and added the two views of the screenshot run below to the list of views in both editions. Who reads it: the round's proofer, who reads the screenshots against that document.
- **What the course does while the restart runs.** The frame names S16 for a download, and no rule for the restart. The build holds `installing` before it reads the daemon, so no look starts and no second word restarts while the daemon is read or the hand-over runs, and the person's ask is answered with it. A look under way at the second word is awaited first, and where it offers another version, the restart does nothing. A hand-over that failed and a daemon at work hold the version as `downloaded` again, so the restart is offered again. Who reads it: the round's proofer.

**Departures from the frame.** None.

**Statements of the frame HEAD contradicts.** None found in a frame line this phase does not write. `frame/plan.md` *Overlap with the release* names the work of *Scope*'s first item out as not filed, which the second correction row already corrects.

**The restart on the real library and Electron's own updater, against a stand-in feed.** No machine of the run holds an app signed with a Developer ID certificate, so the probe ran from a copy of Electron's app of the checkout, signed ad hoc, at `<scratch>/probe/Electron.app`, so that no hand-over could replace the app of the checkout. The feed of phase 3's probe, `latest-mac.yml` for version 0.9.0 and the zip of an app signed ad hoc, was copied to `<scratch>/probe/feed` and served by `<scratch>/probe/build/test_tmp_feed.js` over the loopback. The probe app `<scratch>/probe/app/test_tmp_probe.js` ran the course of `src/main/update.ts` with `updateSource` over the real `electron-updater`, with `forceDevUpdateConfig`, an `app-update.yml` of the provider `generic` naming the feed, and `autoRunAppAfterInstall` false, so that nothing would start after an install. The trust module answered `trusted` and the daemon `null`, so the restart reached the hand-over. Each run asked once, downloaded, and gave the word to restart. It ran once:

```
HOME=<scratch>/probe/home env -u ELECTRON_RUN_AS_NODE <scratch>/probe/Electron.app/Contents/MacOS/Electron <scratch>/probe/app
STATE {"kind":"downloaded","version":"0.9.0"}
```

The line before that one read `RESTART {"kind":"installFailed","version":"0.9.0","reason":"Could not locate update bundle for com.github.Electron within file:///<home>/Library/Caches/com.github.Electron.ShipIt/update.kCOtni5/"}`, where `<home>` is the person's home folder. So Electron's updater fetched the zip from the library's loopback server, refused it on its own, as the zip holds no bundle of the running app's identifier, and the refusal reached the course through the library's `error` event, and the app kept running. The states it told were `available`, `downloading`, `checking`, `downloaded`, `installing`, then `downloaded` again. The same copy was then put into a read-only disk image, `<scratch>/probe/ro.dmg`, attached at `<scratch>/probe/mnt` with `hdiutil attach -readonly -nobrowse`, and run from there once:

```
env -u ELECTRON_RUN_AS_NODE <scratch>/probe/mnt/Electron.app/Contents/MacOS/Electron <scratch>/probe/app
STATE {"kind":"downloaded","version":"0.9.0"}
```

The line before it read `RESTART {"kind":"installFailed","version":"0.9.0","reason":"Owlery runs from a place macOS does not let it be replaced in, such as its mounted .dmg. Move Owlery into Applications and open it from there, and it offers the update again"}`, S12's sentence. The image was detached and the feed stopped by its recorded process id. Electron's updater wrote `com.github.Electron` and `com.github.Electron.ShipIt` under the person's caches, and the second run, which set no `HOME`, wrote the library's `owlery-probe-updater` there. Each was born at the probe's run (executed: `stat -f %SB`) and was removed. No run reached an accepted hand-over, which Q1 holds.

**A case seen red against the code before the phase.** `test/screenshot-command.test.ts` lists the run's files with the two new views, which covers `test/screenshots.ts` as it stood:

```
agentic red --from ba7112654 --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" test/screenshots.ts
agentic red: red (exit 1 with the paths as ba7112654 holds them, exit 0 at HEAD bc3acd027; 0 of 1 paths did not stand at ba7112654, and 0 files of HEAD's were taken out; 2.0s)
```

**The cases of the units this phase adds, seen red under mutation.** Each `agentic mutate` call below took the mutants of one file in one batch, with `--cwd <root>/apps/desktop`, `--bail=1` in `--tests`, and one `--replace` pair for each mutant, as listed.

The course, `src/main/update.ts`, ran at `bc3acd027` with 13 mutants under `test/update.test.ts`:

- The restart runs from any state but `none` (1). Failed first: "restarts from nothing but a version whose download passed its check".
- A look under way is not awaited (2). Failed first: "restarts once a look under way has ended".
- `installing` is not held (3). Failed first: "restarts on the person's second word".
- The daemon's place is not read (4). Failed first: "restarts on the person's second word", whose daemon at work stands outside the folder.
- Whether the daemon runs nothing is not read (5), and no daemon that answers refuses the install (6). Failed first: "installs over a daemon started from inside the app's folder that runs nothing, and where no daemon answers".
- The refusal does not hold `downloaded` again (7). Failed first: "does not install over a daemon started from inside the app's folder that runs something".
- A failed hand-over does not hold `downloaded` again (8), and loses its reason (9). Failed first: "answers a hand-over that failed with why".
- `installing` is no state during which no look starts (10). Failed first: "starts no look while the restart runs".
- The timer looks during a download (11), and the ask looks during one (12). Failed first: "starts no look while a download or its check runs".
- The source's install is not called (13). Failed first: "restarts on the person's second word".

```
agentic mutate src/main/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update.test.ts --bail=1" --out "<scratch>/mutants-update-ts" --replace <13 pairs, as listed above>
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

The source, `src/main/update-source.ts`, ran at `bc3acd027` with 8 mutants under `test/update-source.test.ts`, with `--testTimeout=2000`, since a mutant that never answers fails at the case's time limit:

- The read-only volume is not read (1), and its message is not read (8). Failed first: "answers a hand-over that failed later with why".
- A failure with no message says nothing (2). Failed first: `failedInstall` "says to move Owlery into Applications".
- The listener of `error` is not removed (3). Failed first: "answers a hand-over that failed later with why".
- The listener of `error` is not added (4), and `quitAndInstall` is not called (5). Failed first: "hands the downloaded release to Electron's updater".
- A call that threw is not answered (6), and a load that failed answers nothing (7). Failed first: "answers an install whose call threw, or whose load of the library failed".

```
agentic mutate src/main/update-source.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update-source.test.ts --bail=1 --testTimeout=2000" --out "<scratch>/mutants-update-source-ts" --replace <8 pairs, as listed above>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (8.3s)
```

`startedInside` of `src/main/daemon-files.ts` ran at `bc3acd027` with 6 mutants under `test/daemon-files.test.ts`: a `daemon.json` with no script read as outside (1), the app's own folder read as inside it (2), its parent folder read as inside it (3), a folder whose name starts with `..` read as outside (4), every path above the folder read as inside it (5), and the relative path taken the other way (6). Each failed first at `startedInside` "reads a daemon whose script stands under the app's folder". The build removed an `isAbsolute` check before that run, since `path.relative` answers no absolute path on macOS and no case could fail on it.

```
agentic mutate src/main/daemon-files.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-files.test.ts --bail=1 -t startedInside" --out "<scratch>/mutants-daemon-files-ts" --replace <6 pairs, as listed above>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (4.8s)
```

The window's words, `src/renderer/view/update.ts`, ran at `bc3acd027` with 11 mutants under `test/view-update.test.ts`:

- The notice of the restart says nothing (1). Failed first: `updateNotice` "says the restart into the downloaded version while it runs".
- The restart is not offered (2), the offer's sentence is phase 3's (3), and the restart under way says the downloaded state (4). Failed first: `updateDialog` "offers the restart into the version whose download passed its check".
- The daemon at work gets the failure's heading (5), its sentence names no "Restart Daemon…" (6), and the failed hand-over drops its reason (7). Failed first: `updateDialog` "says why the app keeps running after the word to restart".
- The running sessions take the heading of those that end (8), the waiting ones are dropped (9), and an empty section stands (10). Failed first: `keptSessions`.
- Every dialog that offers nothing offers the restart (11). Failed first: `updateDialog` "says the look runs".

```
agentic mutate src/renderer/view/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-update.test.ts --bail=1" --out "<scratch>/mutants-view-update-ts" --replace <11 pairs, as listed above>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (8.2s)
```

The window's part, `src/renderer/update.ts`, ran at `c0a93b921` with 11 mutants under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1 -t "offers the restart"`, with `--timeout 500`:

- The restart's button is always hidden (1), has no label (2), and "Done" stays the main button beside it (5). Failed first at the dialog's foot.
- The sessions are never named (3), and are named where no restart is offered (4). Failed first at the sessions the dialog names.
- The press is not taken (6). Failed first: "the window never showed the dialog's sentence of the restart told".
- The press does not have the dialog say what the main process tells (7). It survived: the case opened the dialog from the notice, which already has it say what is told. The build added a press in the dialog that "Check for Updates…" opens at `4959aa4eb`, and the third run below failed on it.
- The answer is drawn over a later opening (8), and an answer null is drawn (9). Failed first: "the window never showed the dialog's sentence of the state told after the earlier answer", and "… after the answer null".
- The answer is not drawn (10). Failed first: "the window never showed the dialog's sentence of the daemon at work".
- The dialog goes on saying each state told after the answer (11). It survived, since no case told a state after the answer.

```
agentic mutate src/renderer/update.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1 -t \"offers the restart\"" --out "<scratch>/mutants-renderer-update-ts" --replace <11 pairs, as listed above>
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (507.5s)
```

Mutants 8 and 9 were red there only because the case read the dialog after a further state told, which the window may take before the answer, so the reading turned on the order the two messages arrived in. The build changed the case at `817c37ac7` to read the dialog once a request of the window's own, asked after the answer, was answered, and to tell a state after the answer and read that the answer stands. The subject line of `817c37ac7` says that a dialog that drew a stale answer passed. The first run shows mutant 8, that dialog, red, so that line overstates it: the change made the reading independent of the order of the two messages, and added the read that mutant 11 survived. The second run took mutants 8, 9 and 11 again:

```
agentic mutate src/renderer/update.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1 -t \"offers the restart\"" --out "<scratch>/mutants-renderer-update-ts-2" --replace <3 pairs, as listed above>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (11.7s)
```

The third run, at `4959aa4eb`, took mutant 7 again. Failed first: "the window never showed the dialog's sentence of the restart told", in the dialog "Check for Updates…" opened:

```
agentic mutate src/renderer/update.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1 -t \"offers the restart\"" --out "<scratch>/mutants-renderer-update-ts-3" --replace <the pair of mutant 7>
red: the cases failed against the mutation (exit 1) (36.4s)
```

**Seams the change touches, broken.** Each break below ran at `817c37ac7`, with `--timeout 500`, one call for each file, under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1 -t "offers the restart|does not update itself"` but the last.

- In `src/main/main.ts`, the handler of `Channel.restartUpdate` is removed. Failed first: "offers the restart", whose call of the main process's own handler answered "Error invoking remote method".
- In `src/main/main.ts`, `updates`, which the course and the listener of `before-quit-for-update` now share, is true. Failed first: "says at "Check for Updates…"", whose dialog never said that the build does not update itself. A first break, `!background || existsSync(…)`, survived: the test's start is in the background and holds no update configuration, so it gave the same value, and the build replaced it with this one.
- In `src/preload/preload.ts`, `restartUpdate` asks the channel of the download. Failed first: "offers the restart", which read the answer `undefined`.
- In `src/renderer/index.html`, the button `#update-restart` is removed. The file's start hook failed first: the window's script stops where it looks the button up, so the status line never said the daemon's state.
- In `src/renderer/dialog-lists.ts`, `drawSessions` hands `drawSections` no section, which breaks the call the change moved into `drawSections`. It ran under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts --bail=1 -t "asks before \"Restart Daemon"`. Failed first: "asks before "Restart Daemon…" ends anything", whose dialog named no session.

```
agentic mutate src/main/main.ts --cwd <root>/apps/desktop --timeout 500 --tests "<the command above>" --out "<scratch>/mutants-main-ts" --replace <the handler's pair> --replace <the first pair of updates>
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (8.3s)
```

```
agentic mutate src/main/main.ts --cwd <root>/apps/desktop --timeout 500 --tests "<the command above>" --out "<scratch>/mutants-main-ts-2" --replace <the second pair of updates>
red: the cases failed against the mutation (exit 1) (34.9s)
```

```
agentic mutate src/preload/preload.ts --cwd <root>/apps/desktop --timeout 500 --tests "<the command above>" --out "<scratch>/mutants-preload-ts" --replace <the pair above>
red: the cases failed against the mutation (exit 1) (5.0s)
```

```
agentic mutate src/renderer/index.html --cwd <root>/apps/desktop --timeout 500 --tests "<the command above>" --out "<scratch>/mutants-index-html" --replace <the pair above>
red: the cases failed against the mutation (exit 1) (34.7s)
```

```
agentic mutate src/renderer/dialog-lists.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts --bail=1 -t \"asks before \\\"Restart Daemon\"" --out "<scratch>/mutants-dialog-lists-ts" --replace <the pair above>
red: the cases failed against the mutation (exit 1) (6.3s)
```

**Units no case reaches.** No case reaches the following, so each stays with the run of Q1 of `frame/questions.md` and with the row of `gaps.md` *Not verified* that names it:

- In `src/main/main.ts`, the course's reading of the daemon, `daemon`, against a real `daemon.json` and a real `ready`. Its two parts are each held: `startedInside` by its cases, and `runsNothing` by `test/daemon-client.test.ts`.
- In `src/main/main.ts`, the listener of `before-quit-for-update`. A start in the background hides no window at its close, so no case started that way could fail on it.
- An accepted hand-over. The probe above reached two refusals of Electron's updater and no acceptance.

**The suites.** Each ran in `apps/desktop`. The typecheck and the two runs of `test/update-app.test.ts` ran at `4959aa4eb`, the phase's last commit of code and tests. The other runs ran at `817c37ac7`, and no file they read changed after it. The set is the plan row's commands over each test file the phase changed, as the *Phase boundary* row of the plugin's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives it for the plan's last phase. The files that read the phase's paths, which `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only ba7112654 HEAD` named, were 69: 54 of the layer `app`, 11 of `logic` and 4 of `process`. They are the broad gate's, whose first run runs every test file. The 15 of the layers `logic` and `process` among them were run too, and the 54 of the layer `app` were not.

- `pnpm run typecheck`: exit 0.
- `node scripts/test-in-electron.mjs test/update.test.ts test/update-source.test.ts test/view-update.test.ts test/daemon-files.test.ts test/screenshot-command.test.ts`: exit 0, "Tests  88 passed (88)".
- `node scripts/test-in-electron.mjs <the 15 files of the layers logic and process that read the phase's paths>`: exit 0, "Tests  188 passed (188)", at `4959aa4eb`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts`: exit 0, "Tests  5 passed (5)".
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts`, the slowed run `docs/testing.md` *The runs of a work item* asks of a phase that changes a case of the layer `app`: exit 0, "Tests  5 passed (5)".
- `node scripts/documents-check.mjs` at `<root>`, for `README.md`, `README.ko.md`, `docs/design.md` and `docs/design.ko.md`: exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."

**The screenshots.** `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots` ran at `817c37ac7` and exited 0, "156 screenshots in <scratch>/shots", in Night watch's two appearances. Each of the four shots of the two new views was opened and read against `docs/design.md`:

- In `update-restart`, the dialog over the summary is headed "Owlery 0.9.0 is downloaded", with the offer's sentence, then "Running sessions that keep running" over the scene's nine live panes and "Sessions waiting for the machine that keep waiting" over its one waiting session, then the releases page's address, and "Done" beside "Restart", the main button. The status line ends in "Owlery 0.9.0 is downloaded and checked." in the strong ink.
- In `update-waits`, the dialog is headed "Owlery 0.9.0 waits for the running sessions", says that the daemon was started from inside this version's folder and names waiting and "Restart Daemon…", names no session, and holds "Done" alone as the main button.

The four files stand in the work item's `screenshots/`. The other themes draw the same forms with their own tokens, so no shot of them was committed. The views of phases 2 and 3 draw no part this phase changed, so their shots were not committed again.

**Policy documents.** Phase 4 rewrote the row "The notice of a newer release, and the update's dialog" and added its two views to the list of the screenshot run, in `docs/design.md` and `docs/design.ko.md`, as the gap above states. The operations of `frame/design.md` `## Rule changes` stay for the settle, as the *Verified by* cell of phase 4 states, and `gaps.md` *Not verified* names that settle.

**No `Fast checks` key.** `agentory/config.json` declares none, so no run of it was made.
