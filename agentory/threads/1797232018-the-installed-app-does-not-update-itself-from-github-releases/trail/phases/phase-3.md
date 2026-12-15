# Phase 3: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

## What this phase found

In this record `<root>` is the repository's top, and `<scratch>` the crafter's scratch folder of this phase outside the repository. Commands without a folder ran in `<root>/apps/desktop`.

**The frame holds for this phase, with one statement it words otherwise than the build.** `frame/plan.md` *Judgments of the run* holds one correction row. It corrects `frame/design.md` S9 and *Scope* item 10, which phase 4 builds, so phase 3 reads nothing of it. *Scope* items 4, 5 and 7 were built as far as the download, and item 6 as stated, in `src/main/update-trust.ts`. The statement worded otherwise is *Scope* item 6's "It reads the system's tools by their exit codes". Each judgment of the trust module is an exit code. The team the downloaded app has to be signed by is read from what `codesign --display --verbose=2` writes of the running app, its `TeamIdentifier=` line, because no exit code names a team. The team then enters a requirement that `codesign --verify` judges by its exit code. Judged against `frame/design.md` *Scope* item 6 and S7.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- **The row "The commands and arguments by which the trust module reads a signature, a team and a notarization".** The trust module runs each tool by its path with no shell, in this order, and the first that fails is the answer:
  1. `/usr/bin/ditto -x -k <zip> <folder>` unpacks the zip into a new folder of the system's temporary folder, which is removed whatever the answer.
  2. The folder has to hold one `.app`.
  3. `/usr/bin/codesign --verify --deep --strict <app>` checks the signature.
  4. `/usr/bin/codesign --display --verbose=2 <running app>` gives the running app's team. The running app's bundle is three folders above `process.execPath`.
  5. `/usr/bin/codesign --verify -R=anchor apple generic and certificate leaf[subject.OU] = "<team>" <app>` checks that a certificate Apple issued to that team signed the app. A signature checked against its own designated requirement alone would pass for a certificate anyone made with any team's name in it, so the requirement names Apple's anchor.
  6. `/usr/sbin/spctl --assess --type execute <app>` checks that macOS accepts it, which for an app signed with a Developer ID certificate means its notarization holds.

  Each tool may run five minutes, so an assessment that waits on a network that never answers ends as a refusal. Who reads it: the round's proofer, and the owner's run of Q1, which reaches the accepted arm of steps 5 and 6. Grounds: the frame's row says no other person, program or later phase reads the commands.
- **The row "Each failure the library reports that S4, S6, S7, S12 and S17 do not name".** `failedDownload` of `src/main/update-source.ts` names a download's failure:
  - `ERR_CHECKSUM_MISMATCH` says the downloaded zip does not match the hash the release states.
  - `ERR_UPDATER_ZIP_FILE_NOT_FOUND` says the release holds no zip of the app for this Mac.
  - Any other failure is named as a look's failure is: a refused request by its status, no connection by the network's error, and otherwise the first line of its message.

  The reason shared by a look and a download stands in one function, `reasonOf`, which `failedLook` now calls too. The dialog says each reason with the releases page. Grounds: the row, and S6.
- **The row "The shape of the update's state that the main process sends the window, and the names of its channels".** Phase 2 took the shape, and phase 3 adds to it as `trail/phases/phase-2.md` says. `UpdateState` keeps its three states and gains four:
  - `downloading`, with the version and the whole percent of it that has arrived;
  - `checking`, with the version;
  - `downloaded`, with the version, held once the downloaded app passed the trust module;
  - `downloadFailed`, with the version and the reason, which the dialog offers to download again.

  `UpdateAnswer` gains `downloading`, `checking` and `downloaded`, the state the course holds, which the person's ask answers without a look for the first two. The channel `downloadUpdate` carries the person's word, and the window's `downloadUpdate()` answers once the download and its check have ended. Phase 4 reads it.

**Gaps of the frame, filled.**

- **The form of the download's states in the status line and the dialog.** *Scope* item 7 says a form the window would add is a gap of this frame. `docs/design.md` *Components and their states* had no notice of a download and no dialog with two buttons at its foot. What the build took:
  - The notice keeps its form and says each state, as "Owlery 0.9.0 is downloading, 37% so far.", and "The update to Owlery 0.9.0 failed.", still in `--ink-strong`.
  - Opened from the notice, the dialog says each state of the download as the main process tells it.
  - Where the dialog says that a version is available, its foot holds "Download" as the main button after "Done", which is then not the main button. Where it says that the update failed, that button reads "Download again".

  `docs/design.md` principle 8 has the pull request that draws a form write its row in both editions, as phase 2 did, so the build rewrote the row "The notice of a newer release, and the update's dialog" in `docs/design.md` and `docs/design.ko.md`. It also added the three views of the screenshot run below to the list of views in both editions. Who reads it: the round's proofer, who reads the screenshots against that document, and the builder of phase 4, who adds the restart to the same dialog.
- **The state after the check passed.** The frame names the download's check and the restart, and no state between them. The build took `downloaded`. Its dialog says "Its signature and its notarization hold. Nothing is installed at a quit." and offers nothing. Phase 4 writes the restart's offer into that state. Who reads it: the builder of phase 4.
- **What a look does once a version is downloaded.** No scenario says it. A look that finds the version again keeps `downloaded`, and a look that finds another newer version offers that one, so the timer's look does not take back a download that passed its check. Who reads it: the round's proofer.

**Departures from the frame.** None beyond the wording of *Scope* item 6 above.

**What phase 4 needs.**

- The restart is offered from the state `downloaded` alone. A word to restart that the course takes in any other state installs a zip the trust module did not accept.
- At a download's end, `electron-updater` 6.8.11 already gives Electron's updater a feed address: `MacUpdater.updateDownloaded` starts a server on the loopback that serves the zip, and calls `nativeUpdater.setFeedURL` with its address, before the trust module runs. With `autoInstallOnAppQuit` false it calls no `checkForUpdates` of Electron's updater, so Electron's updater fetches nothing until `quitAndInstall` (read: `out/MacUpdater.js`). The server stays open until `quitAndInstall` or `closeServerIfExists`.
- `configured` of `src/main/update-source.ts` now adds a listener to the library's `error` event that drops what it gets, because the library re-emits each error of Electron's own updater on that event, and an `error` with no listener would end in an exception of the main process. Phase 4 has to read the failure of `quitAndInstall` from a listener of its own or from the call, since this one says nothing.
- The library's `download-progress` arrived three times for a zip of 31 MB in the probe below, at 37, 70 and 100.

**The download on the real library, against a stand-in feed.** No machine of the run holds an app signed with a Developer ID certificate or a release with the update's files, so the probe served a feed from `<scratch>/probe` over the loopback. The probe file `<scratch>/probe/build/test_tmp_feed.js` serves a folder's files a megabyte every 100 ms. The folder held `latest-mac.yml` for version 0.9.0, naming `Owlery-0.9.0-arm64-mac.zip` with its `sha512` and size, and that zip of an app signed ad hoc of 31,473,379 bytes. The probe app `<scratch>/probe/app/test_tmp_probe.js` ran the course of `src/main/update.ts` with `updateSource` over the real `electron-updater`, with `forceDevUpdateConfig` and an `app-update.yml` of the provider `generic` naming the feed, and with `updateTrust(systemTrust(...))` judging against the running app, which is Electron's binary of the checkout, signed ad hoc. `HOME` named a folder of `<scratch>`, so the library's cache folder stood there. Each run asked once and then gave the word to download. It ran once:

```
HOME=<scratch>/probe/home env -u ELECTRON_RUN_AS_NODE <root>/apps/desktop/node_modules/.bin/electron <scratch>/probe/app
STATE {"kind":"downloadFailed","version":"0.9.0","reason":"The running app's signature names no team to compare the downloaded app's with"}
```

Before that line it printed the states it told: `available`, `downloading` at 0, 37, 70 and 100, then `checking`. So the real library downloaded the zip with its progress and checked its hash. The trust module then unpacked the zip and found its signature holding, and refused at the running app's team, as an app signed ad hoc names none. A second feed, `<scratch>/probe/feed2`, named a wrong `sha512` for the same zip, and its run, with its own `HOME`, ran once:

```
HOME=<scratch>/probe/home2 env -u ELECTRON_RUN_AS_NODE <root>/apps/desktop/node_modules/.bin/electron <scratch>/probe/app2
STATE {"kind":"downloadFailed","version":"0.9.0","reason":"The downloaded zip does not match the hash the release states"}
```

Neither run printed an exception of the main process, and Electron's updater took the library's `setFeedURL` in an app signed ad hoc without one. Both feeds were stopped by their recorded process ids. No folder of the probe stood under the person's caches or application support afterwards (executed: `ls`).

**A case seen red against the code before the phase.** `test/screenshot-command.test.ts` lists the run's files with the three new views, which covers `test/screenshots.ts` as it stood:

```
agentic red --from 26d2784a3 --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" test/screenshots.ts
agentic red: red (exit 1 with the paths as 26d2784a3 holds them, exit 0 at HEAD ed9453b29; 0 of 1 paths did not stand at 26d2784a3, and 0 files of HEAD's were taken out; 2.2s)
```

**The cases of the units this phase adds, seen red under mutation.** Each `agentic mutate` call below took the mutants of one file in one batch, with `--cwd <root>/apps/desktop`, `--bail=1` in `--tests`, and one `--replace` pair for each mutant, as listed.

The course, `src/main/update.ts`, ran at `75a6ce52c` with 18 mutants under `test/update.test.ts`:

- A look that finds the downloaded version again offers it as available (1), and so does a look that finds another version (2). Failed first: "keeps the downloaded version where a look finds it again".
- The download's first state is not told (3). Failed first: "does nothing at the person's word", since a second word then found the version still offered.
- The percent is not cut to a whole one (4), and it is rounded (5). Failed first: "downloads on the person's word alone".
- The percent's lower bound is removed (6). It survived. No answer of the library is under 0 or over 100, so the build removed the bound at `4538278ea`, and mutant 7 of the batch below took the cut alone.
- A failed download holds no failure (7). Failed first: "holds why a download failed".
- The check's state is not told (8), the trust module is not asked and its answer taken as trusted (9), and the answer is turned around (10). Failed first: "downloads on the person's word alone".
- The timer looks during a download (11), and the ask looks during one (12). Failed first: "starts no look while a download or its check runs".
- A look under way is not awaited (13). Failed first: "downloads once a look under way has ended".
- The word downloads from `available` alone (14), and from any state but `none` (15). Failed first: "holds why a download failed" and "does nothing at the person's word".
- The ask answers `available` where the downloaded version is found again (16). Failed first: "keeps the downloaded version".
- The download is never let go (17). Failed first: "starts no look while a download or its check runs".
- The download is not awaited (18). Failed first: "does nothing at the person's word".

```
agentic mutate src/main/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update.test.ts --bail=1" --out "<scratch>/mutants-update-ts" --replace <18 pairs, as listed above>
agentic mutate: 18 mutants, 17 red, 1 SURVIVED, 0 with no verdict (13.2s)
```

```
agentic mutate src/main/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update.test.ts --bail=1" --out "<scratch>/mutants-update-ts-2" --replace "percent: Math.floor(percent) }" "percent }"
red: the cases failed against the mutation (exit 1) (1.4s)
```

The source, `src/main/update-source.ts`, ran at `4538278ea` with 12 mutants under `test/update-source.test.ts`:

- The listener of the library's `error` is removed (1). Failed first: "listens to the library's error event".
- The checksum's code is not read (2). Failed first: "answers a download that failed with why".
- The missing zip's code is not read (3), and the download's sentence for no reason is the look's (4). Failed first: `failedDownload` "names a zip whose hash is not the release's".
- The progress is not listened to (5), the listener is not removed (6), and the percent is rounded (7). Failed first: "downloads the release its last look found".
- The first file is taken whatever it is (8), and no zip reads as downloaded (9). Failed first: "answers a download that failed with why".
- A download's failure is read as a look's (10). Failed first: "answers a download that failed with why".
- A look's failure says one word (11), and a message with nothing says nothing (12). Failed first: "names a request GitHub refused" and "names any other failure".

```
agentic mutate src/main/update-source.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update-source.test.ts --bail=1" --out "<scratch>/mutants-update-source-ts" --replace <12 pairs, as listed above>
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (9.0s)
```

The trust module, `src/main/update-trust.ts`, ran at `4538278ea` with 22 mutants under `test/update-trust.test.ts` and `test/update-trust-system.test.ts`:

- `ditto` (1) and `spctl` (2) are run by their names and not their paths. Failed first: "trusts the app of a zip that unpacks".
- The team is read from any `TeamIdentifier=` line (3). Failed first: "says which check failed".
- The unpack's code is not read (4). Failed first: "says which check failed".
- The zip is unpacked as no zip (5). Failed first: "trusts the app of a zip that unpacks".
- Two apps pass as one (6), and a name that is no app is taken (7). Failed first: "says which check failed".
- The signature's check is removed (8), and it is neither deep nor strict (9). Failed first: "trusts the app of a zip that unpacks".
- The running app's team is read from a run that failed (10), and a team that stands nowhere passes (11). Failed first: "says which check failed".
- The requirement names no team (12), no Apple anchor (13), or a team with no quotes (14). Failed first: "trusts the app of a zip that unpacks".
- The assessment is removed (15), or run with no type (16). Failed first: "trusts the app of a zip that unpacks".
- The folder is not removed (17). Failed first: "trusts the app of a zip that unpacks".
- A folder is removed where none was made (18). Failed first: "answers an act that threw".
- A thrown failure loses its message (19). Failed first: "answers an act that threw".
- A tool's exit code is taken as 1 whatever it was (20). Failed first, on the Mac's own tools: "refuses an app signed ad hoc as one not signed by the running app's team", whose `codesign` exits 3 where the requirement is not met.
- What a tool wrote to its error output is dropped (21). It survived: no case read `systemTrust`'s output, and `codesign` writes what it displays to its error output, so every update would have been refused at the team. The build added the case "hands on what a tool wrote to its error output" at `ed9453b29`, and the second run below failed on it.
- The unpacked folder's names are not read (22). Failed first, on the Mac's own tools: "refuses an app with a file changed after it was signed".

```
agentic mutate src/main/update-trust.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update-trust.test.ts test/update-trust-system.test.ts --bail=1" --out "<scratch>/mutants-update-trust-ts" --replace <22 pairs, as listed above>
agentic mutate: 22 mutants, 21 red, 1 SURVIVED, 0 with no verdict (17.6s)
```

```
agentic mutate src/main/update-trust.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/update-trust.test.ts test/update-trust-system.test.ts --bail=1" --out "<scratch>/mutants-update-trust-ts-2" --replace "out: \`\${stdout}\${stderr}\` });" "out: \`\${stdout}\` });"
red: the cases failed against the mutation (exit 1) (1.6s)
```

The window's words, `src/renderer/view/update.ts`, ran at `ed9453b29` with 12 mutants under `test/view-update.test.ts`:

- Each notice of the download is broken: its percent (1), the check (2), the check passed (3) and the failure (4). Failed first: `updateNotice` "says how far the download is, its check, the check passed, and the update's failure".
- `shownOf` shows `cannot` (5) or `none` (6). Failed first: "shows in the dialog what the status line names".
- The download offered of an available version is taken away (7). Failed first: "says the look runs".
- The download offered of a failed update is taken away (11), and the dialog's words of the download (8), of the check (9), of the check passed (10) and of the failure (12) are broken. Failed first: `updateDialog` "says how far the download is, its check, the check passed, and what failed".

```
agentic mutate src/renderer/view/update.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-update.test.ts --bail=1" --out "<scratch>/mutants-view-update-ts" --replace <12 pairs, as listed above>
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (8.8s)
```

The window's part, `src/renderer/update.ts`, ran at `ed9453b29` with 11 mutants under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1`:

- The download's button is always hidden (1), has no label (2), and "Done" stays the main button beside it (3). Failed first: "offers the download of the version the notice names".
- The notice opens the dialog on an available version alone (4), and the dialog it opens does not say each state told (5). Failed first: "offers the download".
- The dialog of an ask says each state told (6). Failed first: "says at "Check for Updates…"", whose dialog then said "Owlery 9.9.6 is available".
- The word to download does not make the dialog say what is told (7), and does not reach the main process (8). Failed first: "offers the download".
- A state the status line names nothing of is drawn (9), and a state told is drawn whatever the dialog says (10). Failed first: "offers the download" and "says at "Check for Updates…"".
- The button's press is not taken (11). Failed first: "offers the download".

```
agentic mutate src/renderer/update.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-renderer-update-ts" --replace <11 pairs, as listed above>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (181.1s)
```

**Seams the change touches, broken.** Each break ran at `ed9453b29` under `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1`, with `--timeout 500`, one call for each file.

- In `src/main/main.ts`, the handler of `Channel.downloadUpdate` is removed. Failed first: "offers the download", whose call of the main process's own handler answered "No handler registered for 'owlery:download-update'".
- In `src/preload/preload.ts`, `downloadUpdate` asks the channel of the ask. Failed first: "offers the download", which read the answer `{"kind":"cannot"}`.
- In `src/renderer/index.html`, the button `#update-download` is removed. The file's start hook failed first: the window's script stops where it looks the button up, so the status line never said the daemon's state.

```
agentic mutate src/main/main.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-main-ts" --replace <the pair above>
red: the cases failed against the mutation (exit 1) (5.3s)
```

```
agentic mutate src/preload/preload.ts --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-preload-ts" --replace <the pair above>
red: the cases failed against the mutation (exit 1) (5.2s)
```

```
agentic mutate src/renderer/index.html --cwd <root>/apps/desktop --timeout 500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts --bail=1" --out "<scratch>/mutants-index-html" --replace <the pair above>
red: the cases failed against the mutation (exit 1) (35.0s)
```

**Units no case reaches.** No case reaches the following, so each stays with the run of Q1 of `frame/questions.md` and with the row of `gaps.md` *Not verified* that names it:

- In `src/main/main.ts`, the trust module's path to the running app's bundle, three folders above `process.execPath`. The probe above ran the same path from Electron's binary of the checkout.
- The accepted arm of the team's requirement and of `spctl`'s assessment. No app signed with a Developer ID certificate stands on a machine of the run. The case on the Mac's own tools that reaches `spctl` stands in for the team's check, and `spctl` refuses the app signed ad hoc.

**The suites.** Each ran in `apps/desktop` at `cd4d998f9`, whose code is `ed9453b29`'s, but the last. The set is what `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only 26d2784a3 HEAD` named at `ed9453b29`. It named 66 test files, 54 of them of the layer `app`. It includes the cases the plan row names, each test file the phase changed, and the tree-wide files `citations`, `file-sizes`, `tests-reading`, `themes` and `role-bundle-shared-skills`.

- `pnpm run typecheck`: exit 0.
- `node scripts/test-in-electron.mjs <the 12 files of the layers logic and process>`: exit 0, "Test Files  12 passed (12)".
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 54 built-app files>`: exit 0, "Test Files  47 passed | 7 skipped (54)". The skipped files are those that start the app only under a variable of their own, as in phase 2.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/update-app.test.ts`, the run slowed that `docs/testing.md` *The runs of a work item* asks of a phase that adds a case of the layer `app`: exit 0, "Tests  4 passed (4)".
- `node scripts/documents-check.mjs` at `<root>`, for `docs/design.md` and `docs/design.ko.md`: exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."

**The screenshots.** `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots` ran at `ed9453b29` and exited 0, "152 screenshots in <scratch>/shots", in Night watch's two appearances. Each of the six shots of the three new views was opened and read against `docs/design.md`:

- In `update-download`, the dialog over the summary is headed "Owlery 0.9.0 is available", with its sentence, the releases page's address, and "Done" beside "Download", the main button.
- In `update-downloading`, the status line reads the daemon's state and ends, on a line of its own, in "Owlery 0.9.0 is downloading, 37% so far." in the strong ink.
- In `update-failed`, the dialog is headed "The update to Owlery 0.9.0 failed", says "macOS does not accept the downloaded app as notarized." with what follows it, and holds "Done" beside "Download again", the main button. The status line ends in "The update to Owlery 0.9.0 failed.".

The six files stand in the work item's `screenshots/`, committed at `cd4d998f9`. The other themes draw the same forms with their own tokens, so no shot of them was committed. The views of phase 2 draw as they did, and their shots were not committed again. The three views stand in `apps/desktop/test/screenshots-update.ts`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` already names.

**Policy documents.** Phase 3 rewrote the row "The notice of a newer release, and the update's dialog" and added its three views to the list of the screenshot run, in `docs/design.md` and `docs/design.ko.md`, as the gap above states. No other sentence of `docs/` that carries no operation's `from:` was made false: the operation of `frame/design.md` `## Rule changes` that adds the rule of the update to `docs/architecture.md` *Platforms and their order* states the download and its check as this phase built them, and the settle writes it.

**No `Fast checks` key.** `agentory/config.json` declares none, so no run of it was made.
