# Design: a daemon reads its files from inside the app's folder (#1242)

## Grounding

The tree as read at `36646b32`, which holds the release branch's code at `7914d165` and this work item's routing.

In this section `<scratch>` is the framer's scratch folder of this work item, outside the repository. `<package>` is an ad hoc package of the app that the frame of #266 built on 2026-12-14 in a clone under its own scratch folder. Its code is the code of `7914d165` (executed: `git diff --quiet 7914d165 <the clone's commit> -- apps package.json pnpm-lock.yaml patches` exits 0), and its `Contents/Resources/app/package.json` reads version 0.7.0. `<run folder>` is the folder `run` of the app's user data folder, which `apps/desktop/src/main/main.ts` makes readable by the user alone.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *What a session survives* | "An update of the app ends no session": a daemon an earlier build started is kept while it runs something. The same paragraph says a kept daemon "goes on reading its own build's script, node-pty's native files and the role bundle, so an update has to leave those files in place". No update and no person who replaces the app leaves them in place, so *Scope* items 1 to 3 move them, and `## Rule changes` rewrites the sentence. |
| `docs/architecture.md` *What a session survives*, the table of ways to keep a terminal through a restart | The row "Handing each terminal's descriptor to the next daemon" reads "Not built. The first to weigh". The row of `frame/plan.md` *Alternatives considered* that opens "Replace the structure" stands on it. |
| `docs/architecture.md` *Overall layout*, the bullet that opens "Each subject of the code stands in a module of its own" | *Scope* item 1 names a module of its own for the subject this work adds, with its cases in a test file along it. |
| `docs/architecture.md` *What each session loads* and *Options for launching Claude Code* | Three table cells say a role session and a pane load "the bundle inside the app". A daemon of the packaged app loads the bundle of its own build from outside the app's folder after this work, so `## Rule changes` rewrites the three. The row "Role bundle" of *Agent adapters* and the drawing of *Overall layout* say the bundle is shipped in the app, which stays true: the copy is made from the app's files. |
| `docs/architecture.md` *Memory design* | "A feature costs nothing while nobody uses it", and what a feature costs is measured and published. The section states no rule for disk. The copy is on disk alone, and *Scope* item 4 removes each copy no daemon runs from. The measure is a row of **Facts a decision stands on**. |
| `docs/testing.md` *The runs of a work item* | A phase runs the test files that read what it changed, each under the command of the suite that owns it. The cells of `frame/plan.md` *Phases* name those commands. |

**What produces the symptom.** The issue reports that a daemon kept through a replacement of the app opens no pane. The issue names the cause, and the tree and a probe confirm it with two corrections. The cause is what the issue asks to change.

- read: `apps/desktop/src/main/main.ts` names the daemon's script as `daemon.js` beside the main script, and `apps/desktop/src/main/daemon-client.ts` starts it with the app's binary as Node. `apps/desktop/src/daemon/main.ts` and `apps/desktop/src/daemon/chain-main.ts` take `chain.js` and the folder `bundle` from the folder of the script they run.
- read: `apps/desktop/build.mjs` leaves `node-pty` and `ws` outside `daemon.js`, and `node-pty` outside `chain.js`. Node resolves both from `node_modules` above the script, which in a package is the app's own. **First correction of the issue:** `ws` is such a file too. The issue lists the script, the chain command, the role bundle and node-pty.
- executed, 2026-12-14, by the frame of #266: a process started from an app's binary as Node opened no pane through the node-pty inside the app's folder once the folder was removed or replaced, and opened one through a copy outside it. **Second correction of the issue:** the app that probe copied reads version 0.3.0 in its `Contents/Resources/app/package.json` (executed: `grep '"version"'` on that file), and not 0.7.0 as the issue says. The sizes the issue states were measured on it.
- executed, 2026-12-14, on `<package>`: `ELECTRON_RUN_AS_NODE=1 <package>/Contents/MacOS/Owlery <scratch>/test_tmp_outside.js`. The script copied `dist/daemon.js`, `dist/chain.js`, `dist/bundle`, `node_modules/node-pty` and `node_modules/ws` into `<scratch>/builds/<build>/`, the last two under `node_modules`, and started the daemon from the copied script on a run folder of its own. The daemon answered. Its `daemon.json` held a `build` equal to the SHA-256 of the package's `dist/daemon.js`. `lsof -p` showed its `pty.node` open under the copy, and no file under the package's `Contents/Resources/app`. The launchers it wrote, `owl-chain` and `owl-run`, each named one path under the copy, which is `chain.js`, and one under the package, which is the app's binary. A pane through the copy's node-pty printed its line. The daemon stopped at SIGTERM.

**Structural assumptions of the plan.**

| Assumption | What showed it |
|---|---|
| A daemon started from a folder that holds `daemon.js`, `chain.js`, `bundle/`, `node_modules/node-pty/` and `node_modules/ws/` starts and answers, with no other file of the package. | executed: the probe above. No folder above `<scratch>` holds a `node_modules`, so the two modules resolved from the copy. |
| The daemon's code needs no change to read the chain command and the bundle from the copy. | read: `apps/desktop/src/daemon/main.ts` and `apps/desktop/src/daemon/chain-main.ts` take both from the folder of the script they run. executed: the launchers of the probe above. |
| The load's comparison of builds needs no change. | read: `apps/desktop/src/daemon/discovery.ts` defines a build as the SHA-256 of a script's bytes, and `apps/desktop/src/main/daemon-client.ts` compares the build in `daemon.json` with the build of the app's own script. The copy's script holds the same bytes. executed: the `build` of the probe above. |
| A build of before this work that reads a `daemon.json` with one more field reads it as before. | read: `apps/desktop/src/daemon/discovery.ts` takes `port`, `token`, `pid` and `build` from the file and nothing else. |
| An app started from a checkout and each case of the suite start the daemon from `dist/`, through the same call the packaged app uses. | read: `apps/desktop/src/main/main.ts` holds one name for the daemon's script, and `apps/desktop/test/daemon-restart.test.ts` starts the built script from `dist/`. |
| The `package` workflow runs `package:verify` on the package it built, before the upload. | read: `.github/workflows/package.yml`, the step `verify`. So the first run that signs with the Developer ID certificate runs the checks of *Scope* item 7 on a signed app. |

**Facts a decision stands on.**

- executed, the probe above: the copy took 5,440 KiB (`du -sk`) and 49 ms to make, with node-pty's folder whole and no source map. `du -sk` on `<package>` gave 1,432 KiB for `daemon.js`, 432 for `chain.js`, 444 for `bundle`, 2,952 for `node-pty` and 180 for `ws`. The two source maps take 5,612 KiB more, and no file under `apps/desktop/src` or `apps/desktop/build.mjs` loads one (executed: `grep -rn 'source-map\|enable-source-maps' apps/desktop/src apps/desktop/build.mjs` prints nothing).
- executed, on `<package>` and on the app installed on the framer's machine: `codesign -dv` prints `flags=0x10002(adhoc,runtime)` for the app, for `pty.node` and for `spawn-helper`, each with a signature embedded in the file. `codesign -d --entitlements -` prints `com.apple.security.cs.disable-library-validation` among the app's entitlements. `apps/desktop/src/package/package.ts` names no entitlements file, so the packager's own apply on both ways of signing. Whether a Developer ID build carries the same entitlement is `unverified`: no machine of the run holds the certificate (executed: `gh secret list` prints nothing). Q1 of `frame/questions.md` holds it.
- executed, the probe above: a copy made with `fs.cpSync` carried the source's `com.apple.quarantine` attribute, and a copy made with `fs.copyFileSync` did not. A pane opened through a node-pty whose files carried that attribute with the value the installed app's files hold (`01c1;…`), under the ad hoc signature. The files of the app installed from a downloaded `.dmg` carry the attribute (executed: `xattr` on its `pty.node`).
- read: `apps/desktop/src/main/daemon-client.ts` starts a daemon only where none answers on the run folder, and rejects with the log's last line where the process it started ends before it answers. The window shows the rejection's message as it is.
- read: `apps/desktop/src/daemon/pane-chain.ts` writes the two launchers into the run folder at each start of a daemon, each a shell script that starts the binary the daemon runs on with `chain.js`.

**What an ad hoc probe shows, and what only a signed run shows.**

| Question | Ad hoc build | Developer ID build |
|---|---|---|
| The app's binary as Node loads `pty.node` from outside the bundle | executed: it does | `unverified`. Library validation reads a file's signature and not its place, and the copy keeps its embedded signature of the same team. Q1 |
| `spawn-helper` runs from outside the bundle | executed: it does | `unverified`. Q1 |
| The same with the quarantine attribute on the copy | executed: it does, with the value an opened app's files hold | `unverified`. The notarization ticket is stapled to the bundle, and a file outside it carries none. *Scope* item 2 leaves the attribute off the copy, so the question does not arise |
| The daemon starts from the copy in the package | executed: the probe above | The `verify` step of the first signed run of the `package` workflow, on a runner whose copy of the app was never downloaded |
| A downloaded, notarized app makes its copy at its first start and its daemon starts, with no alert of macOS | cannot be shown | Q1 |
| A session at work opens a pane after Electron's updater replaced the folder | cannot be shown | Q1 |

**The limits outside the repository that bound the numbers.** This frame sets no number from runs. It states one measure, the 5,440 KiB of a build's copy. What stands outside the repository is as `agents/framer.md` *A fix of a symptom is framed only after what produces the symptom is named* states it.

| Number | Limit outside the repository | Read |
|---|---|---|
| About 5.4 MB for each build's copy, one copy in the steady state and two while an app has made its own and not yet removed the other (*Scope* item 4) | The free space of the volume that holds the person's user data folder. | No read gives it for a person's machine. A copy that cannot be made is S5. |
| The same | Whether that volume makes a copy without writing its bytes again, as APFS does for a copy on one volume. | `unverified`: the probe's 49 ms were read on the framer's machine alone. The 5.4 MB are what the copy takes where the volume shares nothing. |

**Places that state what this work changes.** executed at `36646b32`: `grep -rn -i 'beside this script\|dist/bundle\|leave those files\|inside the app' --include=*.ts --include=*.md --include=*.mjs --include=*.yml .`, without `node_modules` and `agentory/threads`.

- `docs/architecture.md` and `docs/architecture.ko.md`: the sentences `## Rule changes` names.
- `README.md` *Install* and `README.ko.md` *설치*: *Scope* item 8.
- `apps/desktop/src/daemon/main.ts`, `apps/desktop/src/daemon/adapters/claude-roles.ts` and `apps/desktop/build.mjs`: comments that say the build put the bundle and the chain command beside the daemon's script. They hold as they stand, since the copy keeps that layout (H1).
- `apps/desktop/src/package/package.ts`: the comment on the packager's configuration says the user's `claude` loads the role bundle from `dist/bundle`. A phase of this work changes that file, and the further places are the last `left to the build` row of `frame/plan.md`.
- The test files the search prints name `/app/dist/bundle` as a made-up path handed to a function, and read no place of the app. They hold as they stand.
- `apps/desktop/role-bundle/README.md` says the bundle ships inside the app, so its version is the app's. It holds: the copy is made from the app's files.

The search is a sample of the spellings in view.

**Read and measured at `6d3193b3c` for round 1's findings.** In this block `<fold scratch>` is the scratch folder of the framer's fold of this work item, outside the repository.

- read: `apps/desktop/build.mjs` copies `role-bundle` into the output's `bundle` as files once the scripts are built, and no module under `apps/desktop/src` imports a file of `role-bundle` (executed: `grep -rn` for an import of `role-bundle` under `apps/desktop/src/daemon` and `apps/desktop/src/shared` prints nothing). So no byte of the bundle reaches `daemon.js`. executed: `git show --stat bbfde5b1e -- . ':(exclude)agentory/threads'` lists files under `apps/desktop/role-bundle` and `apps/desktop/test` alone, so #1188's change left `daemon.js` as it was.
- executed: `git grep -n buildOf -- apps/desktop/src` and `git grep -n createHash -- apps/desktop/src/package apps/desktop/scripts` list the readers of a build: `buildOf` of `apps/desktop/src/daemon/discovery.ts`; the `build` the daemon writes in `apps/desktop/src/daemon/main.ts`; `otherBuild` of `apps/desktop/src/main/daemon-client.ts`, whose answer `daemonForLoad` and its set of replaced builds read; `wholeCopy` and `mayRun` of `apps/desktop/src/main/daemon-files.ts`; and the two hashes of a script in the checks of `apps/desktop/src/package/package.ts`.
- executed: `node <fold scratch>/test_tmp_members_digest.mjs <root>/apps/desktop`, three runs. The script hashes with SHA-256 the path and the bytes of each file of `dist/chain.js`, `dist/bundle` and the folder of each module of `OUTSIDE_MODULES` that `node_modules` holds, following symbolic links. It read 362 files and 64,514 KiB in 107, 52 and 50 ms, and gave one hash each time. The worktree's node-pty holds its sources and the files of its install, of which `build/Makefile` and `build/config.gypi` name paths of the build's machine (executed: `grep -c` on the two files). The package's node-pty took 2,952 KiB (**Facts a decision stands on**).
- executed: `esbuild src/main/daemon-files.ts --bundle --platform=node --format=cjs` into `<fold scratch>`, then `require` of the output in Node, which listed the module's exports. So `apps/desktop/build.mjs` can load the module as it loads `src/daemon/workflow.ts`.
- read: `apps/desktop/src/daemon/hooks.ts` and `apps/desktop/src/daemon/turn-socket.ts` remove the socket file that stands at their path before they listen, and `apps/desktop/src/daemon/pane-chain.ts` writes the two launchers at each start of a daemon. So a second daemon started on a run folder takes the first one's hook socket, turn socket and launchers, with or without this work. executed: `git grep -n requestSingleInstanceLock -- apps/desktop/src` prints nothing, so two apps of different builds can run on one user data folder.

## Scope

In. Each item cites the scenarios and handovers that hold its results.

1. **A build's daemon files outside the app's folder**, a new subject, lives in `apps/desktop/src/main/daemon-files.ts`, with its cases in `apps/desktop/test/daemon-files.test.ts`. It answers for making the copy of H1 whole, for judging whether a copy that stands may be run, for removing the copies no daemon runs from, and for the course of a start through the copy, which items 3, 4 and 6 state. It imports nothing of Electron. It is handed the folders it reads and writes, whether the app is packaged, and the start of a daemon it calls, as `apps/desktop/src/main/daemon-control.ts` is handed its acts, so its cases hold that course with no app. Results: H1, S1 to S8, S11.
2. **The copy is made whole or not at all, and carries no quarantine attribute.** It is written under another name inside `builds/` and takes the build's name only once every member of H1 stands in it. No file of it carries `com.apple.quarantine`. Results: S4, S7, S11.
3. **The packaged app starts its daemon from the copy.** Where no daemon answers, the app makes the copy if none stands that may be run, and starts the daemon from the copy's script. It runs a copy only where the copy's script has the bytes of the app's own. The wiring stands in `apps/desktop/src/main/main.ts`, the root. An app started from a checkout starts its daemon from `dist/` as before. Where the copy cannot be made, the app starts no daemon and says why. Results: S1, S2, S4, S5, S9.
4. **The app removes each folder under `builds/` but the one the answering daemon was started from**, each time it has a daemon that answers, found or started. A half copy that a start left behind goes the same way, and one that a start is writing at that moment stays. Results: S6, S7.
5. **`daemon.json` names the script the daemon runs** (H2), written by the daemon of every start, packaged or not. Results: H2, S1, S9, S10.
6. **A copy whose daemon ended before it answered is removed**, so the next start makes it again. Result: S8.
7. **`package:verify` shows that the packaged app's daemon runs from outside the app's folder**, that a folder of another build and a copy with a wrong script were not run and are gone, and that a pane opens through the copy's node-pty. The check of the package's own node-pty stays. The checks stand in `apps/desktop/src/package/package.ts`, with the other checks of a packaged `.dmg`. Result: S12.
8. **`README.md` *Install* and `README.ko.md` *설치* say what a person does before replacing the app by hand.** The paragraph keeps its opening sentence, "Owlery does not update itself yet." It says that a plain Quit is enough and the sessions keep running, where the Owlery being replaced is of the release that carries this work or of a later one, and that "Quit Owlery Completely…" is still the first step where it is older. It names that release by the version `apps/desktop/package.json` holds once the base holds the release's version move. Result: S13.
9. **A build's script carries a hash of the other files of its copy** (round-1#1). A unit of `apps/desktop/src/main/daemon-files.ts` gives the hash of each member of H1 but `daemon.js`, read from the folders a copy is made from: `chain.js` and every file under `bundle` of the build's output, and every file under the folder of each module of `OUTSIDE_MODULES` that `node_modules` holds. It reads each file by its path in the copy and its bytes, and follows symbolic links as the copy does. So a file's bytes, a file added, removed or renamed, and a module that stands in one app alone each change the hash. `apps/desktop/build.mjs` writes `chain.js` and the role bundle, with the files its two steps write into the bundle, before `daemon.js`, and writes the hash into the bytes of `daemon.js`. A build, as `apps/desktop/src/daemon/discovery.ts` defines it, then changes with any byte of the copy, and no reader of a build changes its code. The readers are those **Read and measured at `6d3193b3c` for round 1's findings** lists. Results: H1, S14.

Out, each with why.

- **The app's binary.** It stays inside the app's folder, and the daemon runs on it. A process that already runs keeps running after the folder is replaced (the probe of 2026-12-14 that **What produces the symptom** cites). The two launchers start the binary anew at each use. After an update they run the newer build's binary on the kept daemon's `chain.js`. While the folder is being replaced, and once the app was moved or removed, they start nothing. A copy of the binary with its frameworks takes about 290 MB for each build (`du -sk` on `<package>` gave 295,012 KiB for the whole app). `## Rule changes` states the consequence, and the first part of *What the daemon could do beyond the issue* is the change that ends it.
- **A daemon that a build before this work started.** It reads its files inside the folder, and no change of the tree reaches a process that already runs. The person replaces it with "Quit Owlery Completely…" or "Restart Daemon…" (*Scope* item 8), and the load replaces it once it runs nothing.
- **An app started from a checkout, and the suite's daemons.** A checkout's `dist/` is rebuilt in place on purpose, and each case of the suite that starts a daemon would pay for a copy. The row of `frame/plan.md` *Alternatives considered* that opens "The app started from a checkout" holds the grounds.
- **A smaller node-pty.** The package's node-pty folder holds builds for other platforms. Whether the copy leaves them out is the build's (`frame/plan.md`, a `left to the build` row).
- **The update itself, and the guard against an install over a daemon started from inside the folder.** They are #266's. `frame/plan.md` *Overlap with the release* says what that work reads of this one.
- **A handover of the terminals between daemons.** `frame/plan.md` *Alternatives considered* holds the grounds.
- **Two daemons on one run folder at once.** Two apps of different builds that share a user data folder can each start a daemon during the same start, since no daemon refuses to start where another holds its run folder. The second daemon takes the first one's sockets and launchers (**Read and measured at `6d3193b3c` for round 1's findings**), and with this work each app can remove the other's copy while its own window attaches to its own daemon (round-1#2). The state comes before this work. What removes it is a daemon that holds its run folder alone, which changes every start of a daemon and the load's replacement of a daemon of another build, so it is an issue of its own, whose text stands in the framer's scratch folder. `frame/plan.md` *Alternatives considered* holds the rows.

### What the daemon could do beyond the issue

The issue asks that a kept daemon's files outlive the app's folder. The daemon outlives the window and is told of every app that attaches to it, so it could do more around a replaced app. No part below is in this work's scope, and each is an issue's text in the framer's scratch folder.

- **Point its launchers at the app that attaches.** A window that attaches could tell the daemon where its binary stands, and the daemon could write the launchers again with it. A kept daemon's chain command and its runner of heavy commands would then work after the app was moved, renamed or replaced by a build at another path.
- **Say that the binary its launchers name is gone.** The daemon could read that path when a pane's chain command fails to start, and the status line could name "Restart Daemon…" with the reason, where today the pane's session reads a shell's error.
- **Say in its log, at its start, which build it is and where its script stands.** A person who reads `daemon.log` after an update then sees which build each line is of. H2 already puts the script's path in `daemon.json`, so this part is one line of the log.
- **Replace itself at its first idle moment after an update.** A kept daemon is replaced today only when a window loads while it runs nothing. The daemon knows the moment its last session ends, and its copy is then removed at the next load without a person's word.

## User scenarios & acceptance *(mandatory)*

In this table *the copy* is the folder of H1 for the app's own build, and *a stand-in app folder* is a folder of a case that holds the built files of the checkout in the package's layout.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The first start | Given a packaged app, no daemon that answers and no folder under `builds/`. When the app starts. Then the copy stands with each member of H1, the daemon runs from the copy's script, and `daemon.json` holds a `build` equal to the SHA-256 of the app's own `dist/daemon.js` and a `script` that names the copy's `daemon.js`. | A case of the module on a stand-in app folder, and `package:verify` (S12). |
| S2 A later start | Given a copy whose script has the bytes of the app's own. When the app starts a daemon. Then it writes no file under the copy and starts the daemon from it. | A case of the module that reads the copy's files before and after. |
| S3 The app's folder is replaced under a running daemon | Given a daemon started from the copy that a stand-in app folder gave. When that folder is removed, and then when a folder of another build stands at its path. Then, each time, the daemon opens a pane that prints its line, it launches a role session whose `--plugin-dir` names the copy's `bundle`, and the launcher of the chain command names the copy's `chain.js`. | A case that starts the built daemon's script from the copy, with the suite's stand-ins for a pane's program and for `claude`. The suite's Electron stands outside the stand-in folder, so the case does not hold the binary's part, which is Q1 of `frame/questions.md`. |
| S4 A start that was interrupted | Given a folder under `builds/` that an interrupted start left with some of H1's members, under a name that is no build's. When the app starts a daemon. Then no daemon runs from that folder, and the copy is made whole beside it. | A case of the module with such a folder planted. |
| S5 A folder under the build's name that may not be run | Given a folder under the app's own build's name whose `daemon.js` is absent, cannot be read, or has other bytes than the app's own. When the app starts a daemon. Then no daemon runs from it, and the app puts a whole copy in its place and starts the daemon from that. Where the copy cannot be made, as on a full disk or under a folder the app may not write, the app starts no daemon, not from inside its own folder either, and the window shows a sentence that names the folder and what refused. | Cases of the module for each of the three states and for a folder it may not write, and `package:verify` (S12) for the wrong bytes. |
| S6 The copies no daemon runs from | Given folders under `builds/` beside the one that holds the script the answering daemon's `daemon.json` names. When the app has a daemon that answers, found or started. Then each of those folders is gone, a half copy of an ended start among them, and the answering daemon's folder stands. Given a daemon whose `daemon.json` names no script under `builds/`, as a daemon of an earlier build and one started from a checkout. Then no folder under `builds/` stays. | Cases of the module for a kept daemon of another build, for a daemon the app just started, and for a `daemon.json` with no `script`. `package:verify` (S12) for a planted folder. |
| S7 Two starts at once | Given two starts of an app on one run folder at the same moment, each finding no daemon. Then each ends with a daemon that runs from a whole copy or attached to the other's daemon. Neither runs a half copy, and neither removes the half copy the other is writing. | A case of the module with two calls on one folder at once. |
| S8 The daemon does not start from the copy | Given a copy that stands, whose script has the app's bytes, and whose daemon ends before it answers. Then the start fails with the log's last line, as it does today, the copy is gone, and the next start makes it again. | A case with a copy whose `node_modules` was emptied. |
| S9 An app started from a checkout | Given an app that is not packaged. When it starts a daemon. Then the daemon runs from `dist/daemon.js`, nothing is written under `builds/`, and `daemon.json` holds a `script` that names `dist/daemon.js`. | A case of the wiring's decision, and a case of the daemon's `daemon.json`. The built-app files of the suite start their apps this way. |
| S10 A daemon and an app of different builds | Given a daemon that a build before this work started, found by an app that holds this work. Then the load keeps or replaces it as it does today, and reads it as started from inside the app's folder. Given a daemon of this work found by an app of a build before it. Then that app reads `port`, `token`, `pid` and `build` as before, and leaves `builds/` as it stands. | `apps/desktop/test/daemon-client.test.ts` and `apps/desktop/test/discovery.test.ts` hold the load's decision and the file's reading, with a case for a file that holds `script` and one that holds none. |
| S11 The copy's files | Given a source whose files carry `com.apple.quarantine`. When the copy is made. Then no file of the copy carries it, each file has the bytes of its source, and `spawn-helper` can be run. | A case of the module on macOS that sets the attribute on its stand-in source and reads the copy with `xattr`. |
| S12 What `package:verify` shows | Given a packaged `.dmg`, and a run folder into which the check has put a folder of another name under `builds/` and a folder under the package's own build's name whose `daemon.js` has other bytes. When the check starts the app. Then it prints that the daemon's `script` stands under `builds/` of the run folder and not under the app, that its `build` is the SHA-256 of the package's `dist/daemon.js`, that the two planted folders are gone and a whole copy stands, and that a pane opened through the copy's node-pty. A check that does not hold fails the command and is named. | `pnpm --filter @owlery/desktop run package` and then `pnpm --filter @owlery/desktop run package:verify`. |
| S13 What a person reads | Given `README.md` *Install* and `README.ko.md` *설치*. Then each says a plain Quit is enough before replacing an Owlery of the release that carries this work or a later one, and that "Quit Owlery Completely…" comes first for an older one. | `node scripts/documents-check.mjs`, and the round's reading of the two paragraphs. |
| S14 A build names every file of its copy | Given two builds of the app whose `daemon.js` would be built from the same sources, and whose `chain.js`, a file of the role bundle or a file of a module the copy holds differ, or where a module stands in one alone. Then their `daemon.js` differ in their bytes. So the later app starts its daemon from a copy of its own files and never from the earlier app's copy. A load of the later app that finds the earlier app's daemon reads it as of another build, as for any other build: the status line names it while that daemon runs something, and the load replaces it once it runs nothing. | Cases of the unit of *Scope* item 9 in `apps/desktop/test/daemon-files.test.ts` on stand-in app folders: one for each kind of difference that item names, one that the hash reads no byte of `daemon.js`, and one that two folders of the same files give one hash. A case in `apps/desktop/test/daemon-files-app.test.ts` that the built `dist/daemon.js` holds, as 64 hexadecimal characters, the hash the unit gives for the folder `apps/desktop` it was built in. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The copy of one build's daemon files: the folder `<run folder>/builds/<build>/`, where `<build>` is the build of the app's own `dist/daemon.js` as `apps/desktop/src/daemon/discovery.ts` defines a build, 64 hexadecimal characters. The build writes into `daemon.js` the hash of the copy's other members (*Scope* item 9), so two apps whose copies would differ in any file have two builds. It holds `daemon.js`, `chain.js` and the folder `bundle` of the app's `dist/`, side by side, and under `node_modules/` the folder of each module that `apps/desktop/build.mjs` leaves outside those two scripts and the package holds, which at the commit read are `node-pty` and `ws`. Each file has the bytes of its source, `spawn-helper` keeps its executable mode, and no file carries `com.apple.quarantine`. A folder under `builds/` whose name is no such build is never run. A source map is no member. | The daemon and the chain command, which find `chain.js`, `bundle` and the two modules from the folder of the script they run. `claude`, which loads `bundle` by its path. The pane's shell, which runs `chain.js` through the launchers. `package:verify` of phase 2. A person who removes Owlery's files by hand. |
| H2 | `daemon.json` holds one more field, `script`: the absolute path of the script the daemon runs, as text. The daemon of each start writes it, packaged or not. A file with no `script` is a daemon of a build before this work, or one that could not name its script, and is read as started from inside the app's folder. | *Scope* item 4, which keeps the folder that holds that script. `package:verify` of phase 2. The work of #266, whose guard reads whether the running daemon's script stands inside the app's folder. An app of an earlier build, which ignores the field. |

## Rule changes

- change
  file: docs/architecture.md
  section: What a session survives
  from: A kept daemon goes on reading its own build's script, node-pty's native files and the role bundle, so an update has to leave those files in place.
  to: A kept daemon goes on reading its own build's script, the chain command, the role bundle, node-pty and `ws`. The packaged app therefore starts its daemon from a copy of those files that stands outside the app's folder, in `builds/` of the run folder under the name of the daemon's build, and an update or a person may replace the app under a working daemon. The build writes a hash of every file of the chain command, the role bundle and the modules into the daemon's script, so a change of any of them makes another build. The app makes the copy whole before it starts a daemon, runs a copy only where its script has the bytes of the app's own, and removes each copy but the one the running daemon was started from. `daemon.json` names the script a daemon runs. One build's copy took 5.4 MB (measured 2026-12-14 on an ad hoc package of 0.7.0's code). The app's binary stays inside the folder. A daemon that runs keeps running on it, and the launchers of the chain command and of heavy commands start it anew at each use: after an update they run the newer build's binary on the kept daemon's chain command, and they start nothing while the folder is being replaced or once the app was moved. An app started from a checkout starts its daemon from `dist/`. A daemon that a build before this rule started reads its files inside the folder, and opens no pane once the folder is replaced (probed 2026-12-14).
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 그대로 둔 데몬은 자기 빌드의 스크립트와 node-pty의 네이티브 파일, 역할 묶음을 계속 읽으므로, 업데이트는 그 파일을 그대로 두어야 합니다.
  to: 그대로 둔 데몬은 자기 빌드의 스크립트와 체인 명령, 역할 묶음, node-pty, `ws`를 계속 읽습니다. 그래서 패키지한 앱은 그 파일들의 사본을 앱 폴더 밖에 두고 거기서 데몬을 띄웁니다. 사본은 실행 폴더의 `builds/` 안에, 데몬의 빌드를 이름으로 한 폴더로 있습니다. 그러므로 데몬이 일하는 동안에도 업데이트나 사람이 앱을 바꿀 수 있습니다. 빌드는 체인 명령과 역할 묶음, 모듈의 파일을 모두 읽어 만든 해시를 데몬의 스크립트에 적으므로, 그중 하나만 바뀌어도 다른 빌드가 됩니다. 앱은 데몬을 띄우기 전에 사본을 온전히 만들고, 사본의 스크립트가 앱 자신의 스크립트와 바이트까지 같을 때에만 그 사본을 돌리며, 돌고 있는 데몬을 띄운 사본만 남기고 나머지 사본을 지웁니다. `daemon.json`에는 데몬이 돌리는 스크립트의 경로가 있습니다. 한 빌드의 사본은 5.4 MB였습니다(2026-12-14에 0.7.0 코드의 ad hoc 패키지로 측정). 앱의 실행 파일은 앱 폴더 안에 남습니다. 돌고 있는 데몬은 그 실행 파일로 계속 돌고, 체인 명령과 무거운 명령의 런처는 쓸 때마다 그 실행 파일을 새로 띄웁니다. 그래서 업데이트 뒤에는 런처가 새 빌드의 실행 파일로 그대로 둔 데몬의 체인 명령을 돌리고, 폴더가 바뀌는 동안이나 앱을 옮긴 뒤에는 아무것도 띄우지 못합니다. 체크아웃에서 시작한 앱은 `dist/`에서 데몬을 띄웁니다. 이 규칙보다 앞선 빌드가 띄운 데몬은 앱 폴더 안의 파일을 읽으므로, 폴더가 바뀐 뒤에는 칸을 열지 못합니다(2026-12-14에 확인).
- change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts apps/desktop/test/daemon-files.test.ts apps/desktop/test/daemon-files-starts.test.ts apps/desktop/test/daemon-files-app.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts apps/desktop/test/daemon-files.test.ts apps/desktop/test/daemon-files-starts.test.ts apps/desktop/test/daemon-files-app.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: Loads the bundle inside the app with `--plugin-dir`, and picks the role with `--agent`
  to: Loads the bundle of the daemon's own build with `--plugin-dir`, and picks the role with `--agent`
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: `--plugin-dir`로 앱 안의 묶음을 싣고, 역할은 `--agent`로 고릅니다
  to: `--plugin-dir`로 데몬 자기 빌드의 묶음을 싣고, 역할은 `--agent`로 고릅니다
- change
  file: docs/architecture.md
  section: What each session loads
  from: Loads the bundle inside the app with `--plugin-dir`, for that session alone.
  to: Loads the bundle of the daemon's own build with `--plugin-dir`, for that session alone.
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: `--plugin-dir`로 앱 안의 묶음을 그 세션에만 싣습니다.
  to: `--plugin-dir`로 데몬 자기 빌드의 묶음을 그 세션에만 싣습니다.
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: Loads the Owlery role bundle inside the app into that session only: a role session, and a Claude Code pane of a folder on the Owl Chain
  to: Loads the Owlery role bundle of the daemon's own build into that session only: a role session, and a Claude Code pane of a folder on the Owl Chain
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: 앱 안의 Owlery 역할 묶음을 그 세션에만 싣습니다.
  to: 데몬 자기 빌드의 Owlery 역할 묶음을 그 세션에만 싣습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The instruction to choose "Quit Owlery Completely…" before every install of a newer version, with the sentence that it ends the background process and its sessions | `README.md` *Install* | *Scope* item 8 keeps the instruction for an Owlery older than the release that carries this work, and says a plain Quit is enough from that release on. Nothing a person needs goes. |
| The same instruction of the Korean edition | `README.ko.md` *설치* | The same item writes its Korean text. |
| Nothing, for *Scope* item 9 | `apps/desktop/build.mjs` | The hash adds bytes to the build's script and takes no file, check or rule out of the tree. The order of the build's steps changes, and no step goes. |

Framed 2026-12-14 by framer, before the build.
